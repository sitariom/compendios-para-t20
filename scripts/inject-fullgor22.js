#!/usr/bin/env node
/**
 * Injeção Canônica Integral de Fúlgor dos Deuses — Edição 22: Promessa de Cinzas (RT20-022)
 *
 * Fonte única: `catalogo/materiais/RT20-022/digest.md` (conferido contra o PDF, com página de origem).
 * Templates canônicos seguidos: `scripts/inject-fullgor33.js` (edição mais recente).
 *
 * Packs (hierárquicos) em `packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-22/`:
 *  - rt20-022-ameacas   (Actor)        5 documentos: 3 npc + 2 perigos complexos (hazard)
 *  - rt20-022-diarios   (JournalEntry) fld022DiarioProm (7 páginas com @UUID)
 *  - rt20-022-tabelas   (RollTable)    3 tabelas dN do PDF (1d8 encontros, 1d6 terriers, 1d6 fuga)
 *  - rt20-022-macros    (Macro)        fld022MacroGolem (script v12–v14, DialogV2 + Dialog)
 *  - rt20-022-poderes   (Item)         fld022ParMiriane (parceira médica com regra própria, p. 15)
 *
 * Fidelidade: todo texto de ficha, habilidade, tabela de perícia e resultado de tabela é
 * VERBATIM do digest. Onde o PDF não declara o dado (PM, CD de magias, role, Int do Avatar,
 * perícias do Avatar) o campo recebe o valor neutro e a ausência é registrada em
 * `system.detalhes.info` do ator — nunca preenchida por fórmula.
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

const ED22_PACKS_DIR = path.join(
  __dirname,
  '..',
  'packs',
  'revistas',
  'revista-tormenta-20',
  'fulgor-dos-deuses',
  'edicao-22'
);

const TOKENS_DIR = 'modules/compendios-para-t20/assets/tokens/';
const SYSTEM_ICONS = 'systems/tormenta20/icons/';
const PACK_AMEACAS = 'Compendium.compendios-para-t20.rt20-022-ameacas';
const PACK_TABELAS = 'Compendium.compendios-para-t20.rt20-022-tabelas';
const PACK_MACROS = 'Compendium.compendios-para-t20.rt20-022-macros';
const PACK_PODERES = 'Compendium.compendios-para-t20.rt20-022-poderes';

const statsHeader = {
  coreVersion: '13.351',
  systemId: 'tormenta20',
  systemVersion: '1.5.015',
  createdTime: Date.now(),
  modifiedTime: Date.now(),
  lastModifiedBy: 'kL8nfmJOQTqjeU2x'
};

async function openHierarchicalPack(packName) {
  const packDir = path.join(ED22_PACKS_DIR, packName);
  fs.mkdirSync(packDir, { recursive: true });
  const db = new ClassicLevel(packDir, { valueEncoding: 'json' });
  await db.open();
  return db;
}

// ============================================================================
// 1. AMEAÇAS & PERIGOS (rt20-022-ameacas)
// ============================================================================

/** Slark — p. 24 (ND 1). "sensibilidade a luz, visão no escuro". */
function buildSlark() {
  const atributos = { for: -1, des: 3, con: 2, int: -1, sab: 1, car: -2 };
  const pericias = buildSkills(1, atributos, {
    inic: 7,
    perc: 4,
    furt: 8,
    fort: 8,
    refl: 1,
    vont: 4
  });
  const tracos = buildTracos({ tamanho: 'med', resistencias: { acido: 5 }, idiomas: [] });

  const items = [
    buildWeaponAttack({
      name: 'Garras',
      img: SYSTEM_ICONS + 'poderes/ameacas/garras.webp',
      dano: '1d6+9',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 3,
      periciaAtaque: 'luta',
      ataques: 1,
      description: '<p><strong>Corpo a Corpo:</strong> Garras +10 (1d6+9, 19/x3).</p>',
      flavorPhrase: 'Eles não olham como feras. Olham como coisas que lembram ter sido gente… e odeiam isso.',
      flavorAction: 'Garras feitas para escalar pedra e rasgar carne descem sobre a presa'
    }),
    buildSpecialPower({
      name: 'Queda Livre',
      img: SYSTEM_ICONS + 'poderes/ameacas/investida.webp',
      execucao: 'completa',
      custo: 0,
      description:
        '<p>(Completa) Se estiver em terreno elevado, o slark cai sobre uma criatura e faz um ataque de garras. Ele recebe o bônus por terreno elevado (+2 no teste de ataque) e, se a criatura estiver surpreendida, causa +2d6 pontos de dano.</p>'
    }),
    buildSpecialPower({
      name: 'Saliva',
      img: SYSTEM_ICONS + 'magias/anular-luz.webp',
      execucao: 'padrao',
      custo: 0,
      alcance: 'short',
      cd: 14,
      resistencia: 'Reflexos evita',
      duracao: 'round',
      description:
        '<p>(Padrão) O slark cospe em uma criatura em alcance curto. A criatura fica cega por 1 rodada e qualquer fonte de iluminação mundana que esteja empunhando se apaga (Ref CD 14 evita ambos os efeitos).</p>'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Slark',
    citacao: 'Eles não olham como feras. Olham como coisas que lembram ter sido gente… e odeiam isso.',
    citacaoAutor: 'Promessa de Cinzas (RT20-022), p. 24',
    observador:
      'Criaturas que jamais deveriam ter deixado o submundo, os slarks são deformidades ambulantes — humanoides altos, magros, de pele úmida e pálida, olhos vazios e garras feitas para escalar pedra e rasgar carne. Não falam, não rugem; apenas avançam, estalando articulações tortas, movidos por instinto antigo e inevitável.',
    observadorAutor: 'Promessa de Cinzas (RT20-022), p. 24',
    descricao:
      'é o slark base desta edição (p. 24), tratado como ficha própria. Nas Minas de Pedrassol aparece como <em>Slarks x1d4</em> na Patrulha Slark (p. 11) e na Emboscada Slark (p. 12), e como <em>1d4</em> novos slarks por rodada no Corredor Sinistro (p. 12). A ficha não traz linha de Pontos de Mana, magias, <em>role</em> nem equipamento (ausentes no PDF extraído).',
    fonte: 'Promessa de Cinzas — Fúlgor dos Deuses, Edição 22 (RT20-022), p. 24'
  });

  return buildNpcActor({
    id: 'fld022SlarkMedio',
    name: 'Slark',
    img: SYSTEM_ICONS + 'ameacas/trog.png',
    nd: '1',
    // A ficha não declara CD de magia alguma (nenhuma criatura conjura): 0 e ausência registrada.
    cd: 0,
    papel: 'padrao',
    tipoMonstro: 'hum',
    raca: 'Humanoide (slark)',
    tamanho: 'med',
    deslocamento: '6m (4q), escalada 6m (4q)',
    sentidos: 'sensibilidade a luz, visão no escuro',
    tesouro: 'Nenhum.',
    equipamento: '',
    atributos,
    attributes: {
      pv: { value: 15, max: 15 },
      pm: { value: 0, max: 0 },
      defesa: { value: 12, base: 9 },
      cd: 0
    },
    resistencias: tracos,
    resistenciasTexto: 'redução de ácido 5',
    pericias,
    items,
    ataquescac: 'Garras +10 (1d6+9, 19/x3)',
    tokenTexture: TOKENS_DIR + 'slark.png',
    biography
  });
}

/** Slark Fullgori — p. 25 (ND 1) + caixa "Habilidades Fullgori" (p. 25). */
function buildSlarkFullgori() {
  const atributos = { for: -1, des: 3, con: 2, int: -1, sab: 1, car: -2 };
  const pericias = buildSkills(1, atributos, {
    inic: 7,
    perc: 4,
    furt: 8,
    fort: 8,
    refl: 1,
    vont: 4
  });
  const tracos = buildTracos({
    tamanho: 'med',
    resistencias: { acido: 5, luz: 5 },
    idiomas: [],
    ic: ['critico', 'cansaco', 'metabolismo', 'metamorfose', 'paralisia']
  });

  const items = [
    buildWeaponAttack({
      name: 'Garras',
      img: SYSTEM_ICONS + 'poderes/ameacas/garras.webp',
      dano: '1d6+9',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 3,
      periciaAtaque: 'luta',
      ataques: 1,
      description: '<p><strong>Corpo a Corpo:</strong> Garras +10 (1d6+9, 19/x3).</p>',
      flavorPhrase: 'O Fullgor retorce as leis naturais dos deuses — e o slark cai em qualquer direção.',
      flavorAction: 'O salto vem de um ângulo impossível, com garras abertas'
    }),
    buildSpecialPower({
      name: 'Queda Livre',
      img: SYSTEM_ICONS + 'poderes/ameacas/investida.webp',
      execucao: 'completa',
      custo: 0,
      description:
        '<p>(Completa) O slark fullgori não precisa estar em terreno elevado para usar esta habilidade — o Fullgor retorce as leis naturais dos deuses, permite “cair” em qualquer direção. Ele ainda recebe +2 por “terreno elevado” para este ataque.</p>'
    }),
    buildSpecialPower({
      name: 'Saliva Luminosa',
      img: SYSTEM_ICONS + 'magias/luz.webp',
      execucao: 'padrao',
      custo: 0,
      alcance: 'short',
      cd: 14,
      resistencia: 'Reflexos evita',
      duracao: 'round',
      description:
        '<p>(Padrão) O slark cospe em uma criatura em alcance curto. A criatura fica cega por 1 rodada, sofre 1d6 pontos de dano de luz e qualquer fonte de iluminação mundana que esteja empunhando se apaga (Ref CD 14 evita). O dano de luz persiste por 1 rodada adicional, exceto se o personagem usar uma ação padrão para “apagar” a luz.</p>'
    }),
    buildSpecialPower({
      name: 'Detonação Fulgurante',
      img: SYSTEM_ICONS + 'magias/explosao-caleidoscopica.webp',
      execucao: 'reacao',
      custo: 0,
      cd: 14,
      resistencia: 'Reflexos parcial',
      duracao: 'round',
      description:
        '<p>(Reação) Quando o slark sofre um acerto crítico, o local do ferimento explode em luz líquida, e criaturas adjacentes sofrem 1d6 pontos de dano de luz e ficam cegas por 1 rodada (Ref CD 14 reduz à metade e evita a condição). O dano de luz persiste por 1 rodada adicional, exceto se o personagem usar uma ação padrão para “apagar” a luz.</p>'
    }),
    buildSpecialPower({
      name: 'Teofagia',
      img: SYSTEM_ICONS + 'magias/deflagracao-de-mana.webp',
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Quando um fullgori causa dano a um devoto, o devoto perde 1 PM por patamar do fullgori. Se o devoto for reduzido a 0 PM dessa forma, perde acesso a todos os seus poderes concedidos e às magias fornecidas por sua divindade por 24 horas.</p>'
    }),
    buildSpecialPower({
      name: 'Imunidades Fullgori',
      img: SYSTEM_ICONS + 'poderes/ameacas/imunidade-magia.webp',
      execucao: 'passive',
      custo: 0,
      description: '<p>Fullgori são imunes a acertos críticos, cansaço, metabolismo, metamorfose e paralisia.</p>'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Slark Fullgori',
    citacao:
      'Os slarks fullgori se desfazem quando mortos, cada um deixando uma estilha de cristal dourado (como o protetor fullgori em A Cripta de Keenn), com veios de luz pulsante. A natureza e utilidade desse material são ainda desconhecidas.',
    citacaoAutor: 'Promessa de Cinzas (RT20-022), p. 17',
    observador:
      'Criaturas que jamais deveriam ter deixado o submundo, os slarks são deformidades ambulantes — humanoides altos, magros, de pele úmida e pálida, olhos vazios e garras feitas para escalar pedra e rasgar carne. Não falam, não rugem; apenas avançam, estalando articulações tortas, movidos por instinto antigo e inevitável.',
    observadorAutor: 'Promessa de Cinzas (RT20-022), p. 24',
    descricao:
      'pertence a esta edição e chega pelas Oferendas Esquecidas: <em>Slark fullgori (um por personagem)</em> e <em>Slark fullgori x 1d4+2</em> (p. 17), com um novo emergindo do portal no início de cada rodada até que Miriane seja detida (p. 17-18). Destruir o portal transforma todos os slarks fullgori ainda restantes em slarks comuns, que tentam imediatamente fugir (p. 18). Compartilha as habilidades fullgori da caixa da p. 25 (Teofagia e Imunidades). A ficha não traz linha de Pontos de Mana, magias, <em>role</em> nem equipamento (ausentes no PDF extraído).',
    fonte: 'Promessa de Cinzas — Fúlgor dos Deuses, Edição 22 (RT20-022), p. 25'
  });

  return buildNpcActor({
    id: 'fld022SlarkFullg',
    name: 'Slark Fullgori',
    img: SYSTEM_ICONS + 'ameacas/aparicao.png',
    nd: '1',
    // Nenhuma CD declarada na ficha (a criatura não conjura): 0 e ausência registrada.
    cd: 0,
    papel: 'padrao',
    tipoMonstro: 'hum',
    raca: 'Humanoide (slark)',
    tamanho: 'med',
    deslocamento: '6m (4q), escalada 6m (4q)',
    sentidos: 'visão no escuro',
    tesouro: 'Nenhum.',
    equipamento: '',
    atributos,
    attributes: {
      pv: { value: 15, max: 15 },
      pm: { value: 0, max: 0 },
      defesa: { value: 12, base: 9 },
      cd: 0
    },
    resistencias: tracos,
    resistenciasTexto: 'redução de ácido e luz 5',
    pericias,
    items,
    ataquescac: 'Garras +10 (1d6+9, 19/x3)',
    tokenTexture: TOKENS_DIR + 'slark.png',
    biography
  });
}

/** Avatar da Promessa — p. 25 (ND 3). */
function buildAvatarPromessa() {
  // Int –@@ no PDF (placeholder não resolvido): 0 no sistema, registrado em detalhes.info.
  const atributos = { for: 4, des: 2, con: 3, int: 0, sab: 1, car: -2 };
  const pericias = buildSkills(3, atributos, {
    inic: 7,
    perc: 5
  });
  const tracos = buildTracos({
    tamanho: 'med',
    rdGeral: 5,
    idiomas: [],
    ic: ['medo', 'critico', 'cansaco', 'metabolismo', 'metamorfose', 'paralisia']
  });

  const items = [
    buildWeaponAttack({
      name: 'Promessa das Cinzas',
      img: SYSTEM_ICONS + 'itens/equipamentos/alabarda.webp',
      dano: '1d10+9',
      tipoDano: 'corte',
      criticoMultiplicador: 3,
      danoExtra: '1d6',
      tipoDanoExtra: 'luz',
      periciaAtaque: 'luta',
      ataques: 1,
      description:
        '<p><strong>Corpo a Corpo:</strong> Promessa das Cinzas +14 (1d10+9, x3, mais 1d6 luz).</p>',
      flavorPhrase:
        'Não é anjo, nem demônio, nem criatura viva. É o brilho da fé que foi esquecida — e agora quer lembrar.',
      flavorAction: 'A alabarda desce como extensão de um julgamento eterno'
    }),
    buildSpecialPower({
      name: 'Investida Fulgaz',
      img: SYSTEM_ICONS + 'poderes/ameacas/investida.webp',
      execucao: 'completa',
      custo: 0,
      description:
        '<p>(Completa) O Avatar da Promessa faz uma investida contra uma criatura. Se acertar esse ataque, ele causa +2d6 pontos de dano de luz e a vítima fica ofuscada.</p>'
    }),
    buildSpecialPower({
      name: 'Julgamento Brutal',
      img: SYSTEM_ICONS + 'poderes/ameacas/dilacerar.webp',
      execucao: 'reacao',
      custo: 0,
      duracao: 'round',
      description:
        '<p>(Reação) Uma vez por rodada, o Avatar faz um ataque corpo a corpo contra uma criatura que entre em seu alcance natural.</p>'
    }),
    buildSpecialPower({
      name: 'Promessa das Cinzas (habilidade)',
      img: SYSTEM_ICONS + 'itens/itens-magicos/lamina-da-luz.webp',
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Enquanto o Avatar estiver empunhando essa alabarda mágica, seu alcance natural é de 3m, ele causa +5 pontos de dano e +1d6 pontos de dano de luz (já contabilizados).</p>'
    }),
    buildSpecialPower({
      name: 'Apego Fanático',
      img: SYSTEM_ICONS + 'poderes/ameacas/vulnerabilidade.webp',
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Se sofrer a manobra desarmar, o Avatar fica abalado (mesmo sendo imune a medo) por 1 rodada, mas não solta a Promessa das Cinzas. Se sofrer uma segunda manobra desarmar enquanto estiver abalado, ele solta a arma. Enquanto estiver sem a Promessa das Cinzas, o Avatar fica debilitado, lento e tem vulnerabilidade a todo tipo de dano até empunhar novamente a arma.</p>'
    }),
    buildSpecialPower({
      name: 'Teofagia',
      img: SYSTEM_ICONS + 'magias/deflagracao-de-mana.webp',
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Quando um fullgori causa dano a um devoto, o devoto perde 1 PM por patamar do fullgori. Se o devoto for reduzido a 0 PM dessa forma, perde acesso a todos os seus poderes concedidos e às magias fornecidas por sua divindade por 24 horas.</p>'
    }),
    buildSpecialPower({
      name: 'Imunidades Fullgori',
      img: SYSTEM_ICONS + 'poderes/ameacas/imunidade-magia.webp',
      execucao: 'passive',
      custo: 0,
      description: '<p>Fullgori são imunes a acertos críticos, cansaço, metabolismo, metamorfose e paralisia.</p>'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Avatar da Promessa',
    citacao:
      'Não é anjo, nem demônio, nem criatura viva. É o brilho da fé que foi esquecida — e agora quer lembrar.',
    citacaoAutor: 'Promessa de Cinzas (RT20-022), p. 25',
    observador:
      'O avatar prioriza inimigos mais bem armados ou blindados, com aspecto de guerreiros, por lembrarem o próprio Arsenal. Utiliza golpes poderosos com a alabarda, fortalecidos por suas habilidades. Não muda de alvo mesmo sofrendo ataques de conjuradores e outros personagens. Luta até ser destruído. Sua destruição purifica a arma, livrando-a do Fullgor.',
    observadorAutor: 'Promessa de Cinzas (RT20-022), p. 21',
    descricao:
      'não nasceu: foi forjado. Uma aparição de luz dourada viva, sem rosto humano, mas com presença divina. Veste-se em radiância, empunha a alabarda como extensão de um julgamento eterno. Não fala. Não hesita. Pune com o brilho. É a criatura da Cena 2 da Parte 4 — <em>“Criatura. Avatar da Promessa (p. @@).”</em> (p. 20) — e, após se desintegrar, também deixa uma estilha de cristal dourado, como os slarks fullgori (p. 21). A ficha não traz linha de Perícias, Pontos de Mana nem magias (ausentes no PDF extraído).',
    fonte: 'Promessa de Cinzas — Fúlgor dos Deuses, Edição 22 (RT20-022), p. 25'
  });

  const built = buildNpcActor({
    id: 'fld022AvatarProm',
    name: 'Avatar da Promessa',
    img: SYSTEM_ICONS + 'racas/suraggel.webp',
    nd: '3',
    // Nenhuma CD de magia declarada (a criatura não conjura): 0 e ausência registrada.
    cd: 0,
    papel: 'padrao',
    tipoMonstro: 'esp',
    raca: 'Espírito (fullgori)',
    tamanho: 'med',
    deslocamento: '12m (8q)',
    sentidos: 'percepção às cegas',
    tesouro: 'Nenhum.',
    equipamento: 'Promessa das Cinzas',
    atributos,
    attributes: {
      pv: { value: 120, max: 120 },
      pm: { value: 0, max: 0 },
      defesa: { value: 20, base: 18 },
      cd: 0
    },
    resistencias: tracos,
    resistenciasTexto: 'redução de dano 5, resistência a magia divina +5',
    pericias,
    items,
    ataquescac: 'Promessa das Cinzas +14 (1d10+9, x3, mais 1d6 luz)',
    tokenTexture: TOKENS_DIR + 'jardineiro-dourado.png',
    biography
  });

  // Registra explicitamente o que o PDF não traz (nada calculado por fórmula).
  built.actorDoc.system.detalhes.info =
    'Int –@@ (placeholder não resolvido no PDF, p. 25); adotado 0 no sistema. ' +
    'Perícias: o PDF traz apenas Iniciativa +7 e Percepção +5; as demais ficam sem treino. ' +
    'Pontos de Mana e CD de magias ausentes no PDF extraído (0).';
  return built;
}

/** Perigos complexos formalizados (p. 10 e p. 22). ND é etiqueta da ficha, não texto de habilidade. */
const HAZARDS = [
  {
    id: 'fld022GolemCaido',
    name: 'Golem Caído (Perigo Complexo ND 2)',
    nd: '2',
    img: SYSTEM_ICONS + 'ameacas/golem-de-ferro.png',
    token: TOKENS_DIR + 'defensor-rochoso-desperto.png',
    goal: 'Remover o golem para desbloquear a entrada.',
    effects: `<p>Os personagens devem acumular quatro sucessos antes de quatro falhas. Cada sucesso ou falha tem um efeito (veja adiante).</p>
<p><strong>Efeitos de Falhas</strong></p>
<ul>
  <li><strong>Primeira falha.</strong> Ocorre um pequeno tremor, algumas pedras caem, prenunciando um possível desabamento.</li>
  <li><strong>Segunda falha.</strong> Faíscas elementais denunciam que um pouco de energia residual vazou, desperdiçada. A CD dos testes seguintes aumenta em +5.</li>
  <li><strong>Terceira falha.</strong> Um braço do golem convulsiona e desfere um ataque. O personagem que falhou faz um teste de Reflexos (CD 15); se falhar, sofre 2d6 pontos de dano de impacto.</li>
  <li><strong>Quarta falha.</strong> O golem estremece, causando um desabamento que atinge todos os personagens adjacentes, causando 2d6 pontos de dano de impacto a todos os personagens (Reflexos CD 20 reduz à metade). O perigo complexo deve ser reiniciado.</li>
</ul>
<p><strong>Efeitos de Sucessos</strong></p>
<ul>
  <li><strong>Primeiro sucesso.</strong> O golem produz um rangido, demonstrando leve ativação.</li>
  <li><strong>Segundo sucesso.</strong> Frestas na couraça do golem brilham com energia elemental por um momento.</li>
  <li><strong>Terceiro sucesso.</strong> O golem olha em volta, começando a mover-se, mas ainda está entalado.</li>
  <li><strong>Quarto sucesso.</strong> O golem se liberta completamente, liberando o caminho.</li>
</ul>
<p><em>“O golem é robusto demais para ser deslocado ou destruído pelos personagens jogadores com ataques (mas deixe-os tentar assim mesmo). Sua remoção exige métodos diferentes, por meio de um perigo complexo.” (p. 9)</em></p>`,
    actions: `<ul>
  <li><strong>Atletismo</strong> CD 20 — Com alavancas e esforço coordenado, pode-se deslocar ou remover partes do golem para abrir passagem.</li>
  <li><strong>Conhecimento</strong> CD 15 — Identifica ser um golem trabalhador enviado por Deheon, provavelmente para ajudar na extração de arenito em tempos de prosperidade.</li>
  <li><strong>Intuição</strong> CD 15 — Deduz o comportamento e funções originais do golem, incluindo comandos verbais da época.</li>
  <li><strong>Investigação</strong> CD 20 — Um botão secreto liberta um elemental ínfimo que reativa o golem por instantes.</li>
  <li><strong>Ladinagem</strong> CD 20 — Pode-se sabotar o mecanismo do golem para que funcione por mais alguns instantes antes de pifar por completo.</li>
  <li><strong>Luta ou Pontaria</strong> CD 20 — Ataques contra o golem podem ativar rotinas de autodefesa, reiniciando seu funcionamento.</li>
  <li><strong>Misticismo</strong> CD 18 — Permite canalizar energia elemental no núcleo e acordar o golem temporariamente.</li>
  <li><strong>Ofício (Engenharia)</strong> CD 15 — Permite consertar ou liberar mecanismos para destravar o corpo.</li>
  <li><strong>Percepção</strong> CD 15 — Revela destroços que podem ser afastados para ajudar na remoção do golem.</li>
  <li><strong>Pilotagem</strong> CD 15 — Este golem foi projetado para também servir como veículo, sendo possível manobrá-lo.</li>
</ul>`
  },
  {
    id: 'fld022FugaDasMin',
    name: 'Fuga das Minas (Perigo Complexo ND 2)',
    nd: '2',
    img: SYSTEM_ICONS + 'magias/terremoto.webp',
    token: TOKENS_DIR + 'desabamento-dos-tuneis.png',
    goal: 'Escapar das minas antes que tudo desabe.',
    effects: `<p>A mina desmorona completamente em 5 rodadas. No início de cada rodada, role 1d6 para definir um dos efeitos a seguir.</p>
<ul>
  <li><strong>1-2) Destroços.</strong> Destroços caem do teto. Cada personagem deve fazer um teste de Reflexos (CD 15). Se falhar, sofre 2d6 pontos de dano de impacto.</li>
  <li><strong>3-4) Fenda no chão.</strong> Rachaduras se abrem no chão. Cada personagem deve fazer um teste de Acrobacia ou Atletismo (CD 15). Se falhar, tropeça e sofre –5 em seu próximo teste contra o perigo.</li>
  <li><strong>5) Bloqueio.</strong> Um desabamento está prestes a bloquear o caminho! Cada personagem pode escolher entre desistir desta rota e procurar outra (perde a ação nesta rodada, mas age normalmente a partir da próxima) ou tentar correr antes que o desabamento termine. Neste caso, precisa fazer um teste de Atletismo (CD 15). Se passar, pode fazer sua ação nesta rodada. Se falhar, perde a ação e sofre 2d6 pontos de dano de impacto.</li>
  <li><strong>6) Passagem livre.</strong> Este túnel foi reforçado, mas as paredes estão perto de ruir. Os personagens não sofrem qualquer efeito neste turno, mas devem continuar correndo ou serão soterrados.</li>
</ul>
<p>No fim da quinta rodada, qualquer personagem que não tenha acumulado 3 sucessos em avançar será atingido pelo desabamento da construção, sofrendo 10d6 pontos de dano de impacto e ficando soterrado.</p>
<p>Personagens soterrados ficam imóveis e sofrem 1d6 pontos de dano de impacto no início de cada um de seus turnos. Soltar-se (ou soltar um aliado soterrado) exige um teste de Força (CD 15). Vários personagens podem ajudar nesse teste.</p>
<p><em>“Para evitar essa tragédia, você pode empregar este perigo complexo para representar a fuga das minas com sucesso — pois estas, como tradicionalmente acontece após a derrota do vilão, ficam instáveis e começam a desabar!” (p. 21)</em></p>`,
    actions: `<ul>
  <li><strong>Avançar (Acrobacia ou Atletismo)</strong> CD 18 — O personagem avança em direção à saída. Um sucesso por 10 ou mais (ou um 20 natural no teste) conta como 2 sucessos.</li>
  <li><strong>Carregar Outro (Atletismo)</strong> CD 23 — O personagem carrega um aliado. Isto funciona como a ação avançar. Se passar, o personagem acumula 1 sucesso para si e para o aliado.</li>
  <li><strong>Motivar Aliados (Atuação ou Diplomacia)</strong> CD 20 — O personagem eleva os espíritos dos companheiros de grupo. Se passar, fornece +2 em todos os testes dos outros personagens até o fim do perigo.</li>
  <li><strong>Procurar Caminho (Investigação ou Percepção)</strong> CD 15 — O personagem analisa o terreno em busca de uma rota de fuga. Se passar, recebe +5 em todos os testes para avançar ou carregar outro realizados durante o perigo.</li>
</ul>`
  }
];

async function injectThreats() {
  console.log('\n--- Injetando Ameaças e Perigos da Edição 22 em rt20-022-ameacas ---');
  const db = await openHierarchicalPack('rt20-022-ameacas');

  for (const build of [buildSlark, buildSlarkFullgori, buildAvatarPromessa]) {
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
      `✓ Ator "${actorDoc.name} (ND ${actorDoc.system.attributes.nd})" salvo em rt20-022-ameacas com ${embeddedDocs.length} subdocumentos.`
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
    console.log(`✓ Perigo "${hz.name}" salvo em rt20-022-ameacas.`);
  }

  await db.close();
}

// ============================================================================
// 2. PARCEIRA (rt20-022-poderes)
// ============================================================================

const MIRIANE_ID = 'fld022ParMiriane';

function buildMirianeParceira() {
  return buildSpecialPower({
    name: 'Parceira: Miriane de Thyatis',
    img: SYSTEM_ICONS + 'racas/hynne.webp',
    tipo: 'geral',
    subtipo: 'parceiro',
    execucao: 'passive',
    custo: 0,
    duracao: 'inst',
    rolls: [
      {
        name: 'Cura de Miriane (1d8+1 PV)',
        key: 'cura0',
        type: 'cura',
        parts: [['1d8+1', 'curapv', '']]
      }
    ],
    description:
      '<p><strong>Parceira médica iniciante (p. 15):</strong> A pequena Miriane de Thyatis acompanha o grupo como um parceiro médico iniciante: uma vez por rodada, o personagem auxiliado por Miriane pode gastar 1 PM para curar 1d8+1 PV de uma criatura adjacente.</p>' +
      '<p><strong>Apresentação (p. 14):</strong> “Vocês vieram. Como eu vi... no escuro. Quando a fome era tudo... ele me mostrou vocês. Thyatis.”</p>' +
      '<p><strong>No combate final (p. 17):</strong> Intuição CD 30 (Movimento) — Notar que Miriane não participa do combate e hesita em curar os personagens (sua cura se reduz a 2 PV).</p>' +
      '<p><strong>Mini-regras de NPC (p. 18):</strong> Miriane não realiza ações, nem mesmo em autodefesa, apenas ora para acelerar a conjuração de slarks. A hynne possui 25 PV, Defesa 14 e falha automaticamente em todos os testes opostos e de resistência. Reduzida a 0 PV ela cai, desfalecida, mas estável. O mesmo acontece caso o portal seja destruído antes que ela seja detida.</p>'
  });
}

async function injectItems() {
  console.log('\n--- Injetando Parceira da Edição 22 em rt20-022-poderes ---');
  const db = await openHierarchicalPack('rt20-022-poderes');
  const doc = buildMirianeParceira();
  doc._id = MIRIANE_ID;
  doc.folder = null;
  doc.sort = 500000;
  await db.put(`!items!${MIRIANE_ID}`, doc);
  for await (const [oldEffKey] of db.iterator({
    gte: `!items.effects!${MIRIANE_ID}.`,
    lte: `!items.effects!${MIRIANE_ID}.\uffff`
  })) {
    await db.del(oldEffKey);
  }
  console.log(`✓ Item "${doc.name}" salvo em rt20-022-poderes.`);
  await db.close();
}

// ============================================================================
// 3. DIÁRIO (rt20-022-diarios) — 7 páginas
// ============================================================================

const JOURNAL_ID = 'fld022DiarioProm';

const JOURNAL_PAGES = [
  {
    _id: 'p022IntroducaoAA',
    name: '1. Promessa de Cinzas — Abertura',
    sort: 100000,
    content: `<h2>Promessa de Cinzas — Abertura</h2>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;font-style:italic">“Aceitos por Arsenal, os heróis deram o primeiro passo em sua jornada divina — mas ainda precisam provar seu valor.”<br /><span style="font-weight:bold;color:#800000">— Promessa de Cinzas (RT20-022), p. 4</span></blockquote>
<p><strong>Edição 22 | Dezembro de 2025</strong> (p. 2) • Criação: Marcelo Cassaro • Desenvolvimento: Daniel Duran (p. 2).</p>
<p><em>Promessa de Cinzas</em> é a segunda aventura da campanha <strong>Fulgor dos Deuses</strong>. Estrutura declarada (p. 4): “Trata-se de uma clássica exploração de masmorra — com inimigos evidentes e outros ocultos — dividida em quatro partes jogáveis, cada uma composta por três cenas: combate, desafio não combativo e interação com NPC.”</p>
<p><strong>Nível:</strong> “Promessa de Cinzas é a segunda aventura da campanha Fulgor dos Deuses, destinada a quatro personagens de 2º nível.” (p. 4) — “Os personagens alcançam o 2º nível.” (p. 5). Encerramento (p. 23): “Todos os personagens chegam ao 3º nível. Fulgor dos Deuses continua na próxima aventura, Glória à Humanidade.”</p>
<h3>Na Última Aventura…</h3>
<p>Recapitulação de <em>A Cripta de Keenn</em> (p. 3): “Entre ruínas, confrontaram um anjo quebrado — antigo protetor de Keenn, transformado em criatura desconhecida, o primeiro fullgori.” E ainda: “Ali, provaram coragem, decifraram enigmas e enfrentaram os Cicatrizes de Keenn, bárbaros que se recusavam a aceitar a queda de seu deus.”</p>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;font-style:italic">“Eles chegam devagar. Emergem das paredes, lentos, sem palavras, só aquele chiado. Não correm. Não hesitam. Isso é o pior. Você pode correr — mas eles não precisam. Porque, quando você cansar e parar, eles estarão lá.”<br /><span style="font-weight:bold;color:#006400">— Marcelo Cassaro (p. 3)</span></blockquote>
<h3>Partes e cenas</h3>
<ul>
  <li><strong>Parte 1: Vozes de Pedra</strong> (p. 5) — Cena 1 <em>Eco de Glórias Mortas</em> (p. 5), Cena 2 <em>Presa ou Predador</em> (p. 6), Cena 3 <em>O Último Mineiro</em> (p. 8).</li>
  <li><strong>Parte 2: As Minas de Pedrassol</strong> (p. 9) — Cena 1 <em>Guardião Adormecido</em> (p. 9), Cena 2 <em>Entre Fendas e Garras</em> (p. 10), Cena 3 <em>Luz nas Trevas</em> (p. 14).</li>
  <li><strong>Parte 3: Segredos Soterrados</strong> (p. 16) — Cena 1 <em>A Boca do Covil</em> (p. 16), Cena 2 <em>Deturpação</em> (p. 16), Cena 3 <em>Oferendas Esquecidas</em> (p. 17).</li>
  <li><strong>Parte 4: Promessa Deturpada</strong> (p. 19) — Cena 1 <em>Veneno na Fé</em> (p. 19), Cena 2 <em>Luz que Trai</em> (p. 20), Cena 3 <em>Cinzas ou Glória</em> (p. 22).</li>
</ul>
<h3>Criaturas, perigos e ferramentas desta edição</h3>
<ul>
  <li>@UUID[${PACK_AMEACAS}.Actor.fld022SlarkMedio]{Slark (ND 1)}</li>
  <li>@UUID[${PACK_AMEACAS}.Actor.fld022SlarkFullg]{Slark Fullgori (ND 1)}</li>
  <li>@UUID[${PACK_AMEACAS}.Actor.fld022AvatarProm]{Avatar da Promessa (ND 3)}</li>
  <li>@UUID[${PACK_AMEACAS}.Actor.fld022GolemCaido]{Golem Caído (Perigo Complexo ND 2)}</li>
  <li>@UUID[${PACK_AMEACAS}.Actor.fld022FugaDasMin]{Fuga das Minas (Perigo Complexo ND 2)}</li>
  <li>@UUID[${PACK_TABELAS}.RollTable.fld022TabEnconts]{Encontros Aleatórios das Minas de Pedrassol (1d8)}</li>
  <li>@UUID[${PACK_TABELAS}.RollTable.fld022TabTerrier]{Reação dos Terriers (1d6)}</li>
  <li>@UUID[${PACK_TABELAS}.RollTable.fld022TabFugaMin]{Fuga das Minas — Efeitos por Rodada (1d6)}</li>
  <li>@UUID[${PACK_MACROS}.Macro.fld022MacroGolem]{Promessa de Cinzas — Perigos &amp; Fugas (Edição 22)}</li>
  <li>@UUID[${PACK_PODERES}.Item.fld022ParMiriane]{Parceira: Miriane de Thyatis}</li>
</ul>`
  },
  {
    _id: 'p022ParteUmAAAAA',
    name: '2. Parte 1 — Vozes de Pedra',
    sort: 200000,
    content: `<h2>Parte 1: Vozes de Pedra (p. 5-8)</h2>
<h3>Cena 1 — Eco de Glórias Mortas (p. 5)</h3>
<p>A aventura abre com a carta de Thalgrimm Sangue de Ferro, transcrita na íntegra na p. 5 do PDF.</p>
<h3>Cena 2 — Presa ou Predador (p. 6-8)</h3>
<p>“A criatura que vem matando os porcos de Yorgun é um lagarto perseguidor, descrito em Ameaças de Arton, p. 110.” … “(Caso não tenha acesso a Ameaças de Arton, substitua por um lobo-das-cavernas, presente no livro básico Tormenta20, p. 292.)” (p. 7)</p>
<p>“O animal pode ser rastreado e encontrado com um teste de Sobrevivência (CD 20, somente treinado). Em vez de um único teste de Sobrevivência, a caça ao lagarto perseguidor pode ser resolvida de forma mais elaborada:” (p. 7)</p>
<table border="1" cellspacing="0"><thead><tr><th>Etapa</th><th>Teste</th><th>CD</th></tr></thead><tbody>
<tr><td>Analisar as presas</td><td>Cura ou Sobrevivência</td><td>CD 17</td></tr>
<tr><td>Rastrear o predador</td><td>Sobrevivência</td><td>CD 20</td></tr>
<tr><td>Identificar a criatura</td><td>Sobrevivência</td><td>CD 17</td></tr>
<tr><td>Armar uma emboscada</td><td>Adestramento, Furtividade ou Sobrevivência</td><td>CD 20</td></tr>
<tr><td>Encontrar o lagarto</td><td>Percepção contra Furtividade (+7) do lagarto</td><td>—</td></tr>
<tr><td>Encontrar o covil</td><td>Sobrevivência</td><td>CD 20</td></tr>
</tbody></table>
<ul>
  <li><strong>Analisar as presas — Sucesso.</strong> “Existem porcos abatidos, mas não devorados. O personagem nota que estes apresentam marcas de mordida larga, sem sinais de luta prolongada. A carne ao redor das feridas começou a necrosar — indício de toxina ou infecção.” <em>Sucesso por 5 ou mais.</em> “O agressor morde e foge. É um predador paciente.”</li>
  <li><strong>Rastrear o predador — Sucesso.</strong> “Encontra pegadas com cinco dedos longos e garras curvas, indo da mata rala para os fundos do chiqueiro.” <em>Sucesso por 5 ou mais.</em> “As pegadas voltam para o sul, em direção a um afloramento rochoso — onde o predador pode se aquecer ao sol durante o dia. Um segundo teste bem-sucedido ali (mesma CD) revela a localização de seu covil (veja adiante).”</li>
  <li><strong>Identificar a criatura — Sucesso.</strong> “O personagem identifica o lagarto perseguidor, predador típico de regiões quentes, conhecido por sua saliva infecciosa e método de caçada furtivo.” <em>Sucesso por 5 ou mais.</em> “Sua tática é morder, fugir e esperar o veneno fazer efeito, rastreando a presa mais tarde.”</li>
  <li><strong>Armar uma emboscada — Sucesso.</strong> “Os heróis constroem uma armadilha improvisada (laço, buraco camuflado, isca com cheiro de sangue...). Em caso de sucesso, o combate inicia e o lagarto sofre –5 em Iniciativa. Se um dos personagens possuir um poder de armadilha, além do efeito acima, o lagarto perseguidor também sofre o efeito deste poder.” <em>Falha.</em> “A armadilha é ignorada ou disparada antes da hora, sem efeito.”</li>
  <li><strong>Encontrar o lagarto — Sucesso.</strong> “Este teste pode ser realizado apenas após três outros testes bem-sucedidos. O lagarto espreita os aventureiros, mas estes percebem sua presença e o combate inicia.” <strong>Tática.</strong> “O lagarto ataca com sua mordida até causar dano. Assim que isso acontece, ele tenta fugir. Se bem-sucedido, continua por perto usando Furtividade, para espreitar e atacar de surpresa mais tarde. Se perder metade de seus PV, o lagarto foge para seu covil.” <em>Falha.</em> “O combate inicia e os personagens são surpreendidos na primeira rodada.”</li>
  <li><strong>Encontrar o covil — Sucesso.</strong> “Este teste pode ser realizado apenas após passar no teste de rastrear o predador. Os heróis seguem o rastro por uma trilha estreita até uma pequena caverna sob um afloramento rochoso, com ossos de animais e cheiro de bile seca. Se lutaram com o lagarto antes, ele estará agora no covil e o combate inicia, mas apenas um personagem pode atacar corpo a corpo por rodada.” <em>Sucesso por 5 ou mais.</em> “O lagarto estará no covil mesmo sem luta anterior. O combate inicia, um personagem por vez.” <em>Falha.</em> “O grupo se perde por horas entre pedras e arbustos. Ao retornarem, um dos porcos mortos desapareceu, outro porco está morto, e Yorgun xinga bastante.”</li>
</ul>
<h3>Cena 3 — O Último Mineiro (p. 8)</h3>
<p>Yorgun, o osteon, tem apenas mini-regras (p. 7): “Por outro lado, se houver combate e Yorgun acabar reduzido a 0 PV (ele tem apenas 1 PV e Defesa 10), ainda poderá ser restaurado com curas próprias para mortos-vivos. Mesmo destruído, o crânio segue capaz de falar (e fazer exigências, que agora ele tem em abundância!)”</p>
<p><em>Ferramenta de mesa desta edição:</em> @UUID[${PACK_MACROS}.Macro.fld022MacroGolem]{Promessa de Cinzas — Perigos &amp; Fugas (Edição 22)}.</p>`
  },
  {
    _id: 'p022ParteDoisAAA',
    name: '3. Parte 2 — As Minas de Pedrassol',
    sort: 300000,
    content: `<h2>Parte 2: As Minas de Pedrassol (p. 9-15)</h2>
<h3>Cena 1 — Guardião Adormecido (p. 9-10)</h3>
<p>“O golem é robusto demais para ser deslocado ou destruído pelos personagens jogadores com ataques (mas deixe-os tentar assim mesmo). Sua remoção exige métodos diferentes, por meio de um perigo complexo.” (p. 9)</p>
<p>@UUID[${PACK_AMEACAS}.Actor.fld022GolemCaido]{Golem Caído (Perigo Complexo ND 2)} — acumular <strong>quatro sucessos antes de quatro falhas</strong>. A segunda falha aumenta a CD dos testes seguintes em +5; a terceira fere com Reflexos CD 15 (2d6 de impacto); a quarta atinge todos os adjacentes (2d6, Reflexos CD 20 reduz à metade) e reinicia o perigo.</p>
<ul>
  <li><strong>Atletismo CD 20:</strong> Com alavancas e esforço coordenado, pode-se deslocar ou remover partes do golem para abrir passagem.</li>
  <li><strong>Conhecimento CD 15:</strong> Identifica ser um golem trabalhador enviado por Deheon, provavelmente para ajudar na extração de arenito em tempos de prosperidade.</li>
  <li><strong>Intuição CD 15:</strong> Deduz o comportamento e funções originais do golem, incluindo comandos verbais da época.</li>
  <li><strong>Investigação CD 20:</strong> Um botão secreto liberta um elemental ínfimo que reativa o golem por instantes.</li>
  <li><strong>Ladinagem CD 20:</strong> Pode-se sabotar o mecanismo do golem para que funcione por mais alguns instantes antes de pifar por completo.</li>
  <li><strong>Luta ou Pontaria CD 20:</strong> Ataques contra o golem podem ativar rotinas de autodefesa, reiniciando seu funcionamento.</li>
  <li><strong>Misticismo CD 18:</strong> Permite canalizar energia elemental no núcleo e acordar o golem temporariamente.</li>
  <li><strong>Ofício (Engenharia) CD 15:</strong> Permite consertar ou liberar mecanismos para destravar o corpo.</li>
  <li><strong>Percepção CD 15:</strong> Revela destroços que podem ser afastados para ajudar na remoção do golem.</li>
  <li><strong>Pilotagem CD 15:</strong> Este golem foi projetado para também servir como veículo, sendo possível manobrá-lo.</li>
</ul>
<h3>Cena 2 — Entre Fendas e Garras (p. 10-14)</h3>
<p>“A exploração é resolvida com um teste estendido em grupo de Sobrevivência (CD 18, 3 sucessos). Cada sucesso representa um avanço efetivo através de túneis e câmaras; cada falha será um caminho errado, andança em círculos, combate ou armadilha evitável. Cada teste, bem-sucedido ou não, resulta em um encontro aleatório (role 1d8 no quadro; se rolar um mesmo encontro duas vezes seguidas, role outra vez). Em caso de falha total, o teste estendido recomeça.” (p. 11)</p>
<p>“<strong>A Sobrevivente</strong> — Ao final do terceiro sucesso no teste estendido, os personagens enfim alcançam algo — ou alguém — importante.” (p. 14)</p>
<p>Encontros: @UUID[${PACK_TABELAS}.RollTable.fld022TabEnconts]{Encontros Aleatórios das Minas de Pedrassol (1d8)}; reação da matilha: @UUID[${PACK_TABELAS}.RollTable.fld022TabTerrier]{Reação dos Terriers (1d6)}.</p>
<ul>
  <li><strong>Vasculhar a câmara:</strong> Percepção (CD 15) encontra 1d4 tochas intactas ou 1 lampião com combustível suficiente para uma cena, 1d6 bálsamos restauradores e 1d4 essências de mana. (p. 11)</li>
  <li><strong>Investigar a câmara:</strong> Investigação (CD 20) encontra um baú trancado (Ladinagem contra CD 15 para abrir). Contém um mapa parcial da mina: +2 nos próximos testes de Sobrevivência. (p. 11)</li>
</ul>
<h3>Cena 3 — Luz nas Trevas (p. 14-15)</h3>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;font-style:italic">“Vocês vieram. Como eu vi... no escuro. Quando a fome era tudo... ele me mostrou vocês. Thyatis.”<br /><span style="font-weight:bold;color:#800000">— Miriane de Thyatis (p. 14)</span></blockquote>
<p>@UUID[${PACK_PODERES}.Item.fld022ParMiriane]{Parceira: Miriane de Thyatis} (p. 15): “A pequena Miriane de Thyatis acompanha o grupo como um parceiro médico iniciante: uma vez por rodada, o personagem auxiliado por Miriane pode gastar 1 PM para curar 1d8+1 PV de uma criatura adjacente.”</p>`
  },
  {
    _id: 'p022ParteTresAAA',
    name: '4. Parte 3 — Segredos Soterrados',
    sort: 400000,
    content: `<h2>Parte 3: Segredos Soterrados (p. 16-18)</h2>
<h3>Cena 1 — A Boca do Covil (p. 16)</h3>
<p>“A descida é resolvida com testes de Atletismo para escalar. O fosso é formado por uma caverna natural (equivalente a um muro com reentrâncias; CD 20) e tem 30m de profundidade.”</p>
<p>“Além dos perigos inerentes a uma escalada nessas condições, se os personagens acumularem três falhas nos testes de Atletismo (mesmo sem quedas), chamam a atenção de uma patrulha slark formada por 1d4 criaturas em sentido contrário. Slarks têm deslocamento de escalada e dispensam os testes de Atletismo.”</p>
<h3>Cena 2 — Deturpação (p. 16)</h3>
<p>@UUID[${PACK_AMEACAS}.Actor.fld022SlarkFullg]{Slark Fullgori (ND 1)}: “Os slarks fullgori se desfazem quando mortos, cada um deixando uma estilha de cristal dourado (como o protetor fullgori em A Cripta de Keenn), com veios de luz pulsante. A natureza e utilidade desse material são ainda desconhecidas.” (p. 17) “Novamente, slarks fullgori destruídos deixam cada um uma estilha cristalina misteriosa.” (p. 18)</p>
<h3>Cena 3 — Oferendas Esquecidas (p. 17-18)</h3>
<p><strong>Portal Fullgori (p. 18):</strong></p>
<ul>
  <li>Misticismo (CD 20) revela que o portal é uma estrutura mágica semiorgânica, feita de secreção luminosa fullgori e restos mortais de aventureiros.</li>
  <li>Destruir as bordas do portal (30 PV, RD 5/magia) fecha a passagem e encerra de vez a conjuração de slarks.</li>
  <li>Personagens que caiam no portal, sejam empurrados nele, ou tentem entrar por vontade própria, sofrem dano igual a imersão em lava (20d6, persistindo por 1 rodada adicional após sair), exceto que esse dano será de luz.</li>
  <li>A Promessa de Cinzas paira a 6m de altura, acima do portal. Neste estado a arma é imune a ataques, dano e outros efeitos. Também não pode ser removida de sua posição.</li>
  <li>Destruir o portal transforma todos os slarks fullgori ainda restantes em slarks comuns. Eles tentam imediatamente fugir.</li>
</ul>
<p><strong>Invocação (p. 17):</strong> “Um novo slark fullgori emerge do portal no início de cada rodada, agindo em sua própria iniciativa, até que Miriane seja detida por qualquer meio.” • “Deter Miriane não impede a chegada de novos slarks, mas o ritmo se reduz para uma criatura a cada 1d4 rodadas.” • “A chegada de slarks é interrompida apenas com a destruição completa do portal.”</p>
<p><strong>Testes Úteis: Slarks Fullgori (p. 17)</strong></p>
<ul>
  <li><strong>Cura ou Misticismo</strong> CD 16 (Padrão) — Reconhecer perigo na saliva de luz líquida que goteja dos monstros (+2 no teste de Reflexos para evitar).</li>
  <li><strong>Intuição</strong> CD 30 (Movimento) — Notar que Miriane não participa do combate e hesita em curar os personagens (sua cura se reduz a 2 PV).</li>
  <li><strong>Luta ou Pontaria</strong> CD 15 (Reação) — Após um acerto crítico, um segundo teste de Luta evita a detonação fulgurante (o personagem atinge um ponto mais estável). Pode ser tentado apenas após testemunhar a detonação pelo menos uma vez.</li>
  <li><strong>Religião</strong> CD 25 (Movimento) — Reconhecer versões distorcidas do símbolo sagrado de Thyatis traçado com veias luminosas nos corpos dos slarks.</li>
</ul>
<p><strong>Miriane de Thyatis (p. 18):</strong> “Miriane não realiza ações, nem mesmo em autodefesa, apenas ora para acelerar a conjuração de slarks. A hynne possui 25 PV, Defesa 14 e falha automaticamente em todos os testes opostos e de resistência.” • “Reduzida a 0 PV ela cai, desfalecida, mas estável. O mesmo acontece caso o portal seja destruído antes que ela seja detida.”</p>
<p><strong>Interrogatório (p. 18):</strong> “Diplomacia, Intimidação ou Religião (CD 20) permite questionar seus dogmas e abalar sua fé por um instante apenas, evitando um novo slark durante 1 rodada.”</p>`
  },
  {
    _id: 'p022ParteQuatAAA',
    name: '5. Parte 4 — Promessa Deturpada',
    sort: 500000,
    content: `<h2>Parte 4: Promessa Deturpada (p. 19-23)</h2>
<h3>Cena 1 — Veneno na Fé (p. 19-20)</h3>
<p>O interrogatório de Miriane e a revelação da deturpação. “Diplomacia, Intimidação ou Religião (CD 20) permite questionar seus dogmas e abalar sua fé por um instante apenas, evitando um novo slark durante 1 rodada.” (p. 18)</p>
<h3>Cena 2 — Luz que Trai (p. 20-22)</h3>
<p>Encontro canônico: “Criatura. Avatar da Promessa (p. @@).” (p. 20) — @UUID[${PACK_AMEACAS}.Actor.fld022AvatarProm]{Avatar da Promessa (ND 3)}.</p>
<p><strong>Táticas de Combate (p. 21)</strong></p>
<ul>
  <li>O avatar prioriza inimigos mais bem armados ou blindados, com aspecto de guerreiros, por lembrarem o próprio Arsenal.</li>
  <li>Utiliza golpes poderosos com a alabarda, fortalecidos por suas habilidades.</li>
  <li>Não muda de alvo mesmo sofrendo ataques de conjuradores e outros personagens.</li>
  <li>Luta até ser destruído. Sua destruição purifica a arma, livrando-a do Fullgor.</li>
</ul>
<p><strong>Testes Úteis: Avatar da Promessa (p. 21)</strong></p>
<ul>
  <li><strong>Religião</strong> CD 18 (Padrão) — Deduz que a arma pode ser purificada e retornada ao normal com a destruição da criatura.</li>
  <li><strong>Misticismo</strong> CD 18 (Padrão) — Reconhece as imunidades da criatura.</li>
  <li><strong>Guerra ou Percepção</strong> CD 20 (Padrão) — Deduz que desarmar a criatura, separando-a da alabarda, pode destruí-la de vez.</li>
</ul>
<p><strong>Elementos de Cenário (p. 21)</strong></p>
<ul>
  <li>A câmara está ainda mais afetada pelo Fullgor.</li>
  <li><strong>Pilares dourados fraturados.</strong> Um teste de Força (CD 15) ou um ataque contra Defesa 15 (causando pelo menos 20 pontos de dano) derruba um pilar sobre a criatura, causando 2d6 pontos de dano de impacto.</li>
  <li><strong>Movimento planar.</strong> Deslizando ao longo das ramificações douradas que preenchem o lugar, a criatura pode se movimentar livremente através de áreas ocupadas por inimigos (mas não as ocupar).</li>
  <li><strong>Ecos de Fé.</strong> A cada 1d4 rodadas, surge uma visão falsa de um dos companheiros mortos de Miriane, horrivelmente mutilados. Cada personagem faz um teste de Vontade (CD 18) para não ficar abalado por 1 rodada.</li>
</ul>
<p><strong>Fuga das Minas:</strong> “Para evitar essa tragédia, você pode empregar este perigo complexo para representar a fuga das minas com sucesso — pois estas, como tradicionalmente acontece após a derrota do vilão, ficam instáveis e começam a desabar!” (p. 21)</p>
<p>@UUID[${PACK_AMEACAS}.Actor.fld022FugaDasMin]{Fuga das Minas (Perigo Complexo ND 2)} — 5 rodadas, 3 sucessos por personagem, 1d6 por rodada: @UUID[${PACK_TABELAS}.RollTable.fld022TabFugaMin]{Fuga das Minas — Efeitos por Rodada (1d6)}. Ferramenta de mesa: @UUID[${PACK_MACROS}.Macro.fld022MacroGolem]{Promessa de Cinzas — Perigos &amp; Fugas (Edição 22)}.</p>
<h3>Cena 3 — Cinzas ou Glória (p. 22-23)</h3>
<p>Thalgrimm sobre as estilhas de cristal dourado: “Arsenal diz para mantê-las. Nas mãos certas, são recurso valioso. A oportunidade se apresentará.” (p. 22)</p>
<p><strong>Promessa de Cinzas (p. 23):</strong> “A arma Promessa de Cinzas é uma alabarda formidável. Empunhada por um devoto de Arsenal, é uma alabarda magnífica.”</p>
<p>“Quanto à aventura Promessa de Cinzas, ela termina aqui. Os personagens ficam com a alabarda mágica, se assim escolheram, e quaisquer outros tesouros encontrados.” (p. 23)</p>
<p><strong>Caixa “Promessa de Cinzas” — consequências por decisão (p. 23):</strong> “Estas regras trazem efeitos mecânicos para a decisão dos personagens quanto à Promessa de Cinzas. Cada decisão tem sua consequência:”</p>
<ul>
  <li><strong>Manter a arma.</strong> “Se há braço forte e fé no aço… que a Promessa continue marchando.” Existindo no grupo alguém proficiente no uso da alabarda (ou disposto a torna-se), especialmente um devoto de Arsenal, será permitido que esse personagem mantenha e use a arma em futuras aventuras.</li>
  <li><strong>Ofertar a arma a Arsenal.</strong> “A lâmina sagrada volta ao altar. Não há honra maior. Será bem guardada. E bem lembrada.” Thalgrimm aceita receber a arma em nome da Igreja de Arsenal, para ser celebrada como relíquia santa. Arsenal abençoa cada personagem com um bônus de +5 em uma perícia à sua escolha durante uma cena na próxima aventura.</li>
  <li><strong>Ofertar a arma a outro deus.</strong> “Não algo que eu faria. Mas Arsenal respeita quem conhece seu lugar nos jogos maiores. Se serve à guerra, que sirva — mesmo com escudo alheio.” Um personagem devoto faz a oferenda com um teste de Religião (CD 20). Em caso de sucesso, todos no grupo recebem 5 PM temporários na próxima aventura. (Em caso de falha, pode-se ouvir uma gargalhada distante nos céus.)</li>
  <li><strong>Destruir a arma.</strong> “Foi feita pra cortar, não pra ser cortada. Entendo o medo. Mas entender não é o mesmo que aceitar. Arsenal vê. E não esquece.” Cada personagem sofre um efeito da magia Rogar Maldição durante a próxima aventura.</li>
  <li><strong>Negociar a arma.</strong> “Ouse barganhar essa lâmina… e pode esquecer qualquer bênção de Arsenal. Relíquias santas não têm preço. Só peso. E sangue.” Cada personagem sofre todos os efeitos da magia Rogar Maldição até que a arma seja recuperada e receba um destino digno.</li>
</ul>`
  },
  {
    _id: 'p022NpcsCriaAAAA',
    name: '6. NPCs & Criaturas',
    sort: 600000,
    content: `<h2>NPCs &amp; Criaturas (p. 24-25)</h2>
<p>A seção traz <strong>três statblocks completos</strong> e duas criaturas/NPCs com apenas mini-regras (Miriane e Yorgun).</p>
<h3>@UUID[${PACK_AMEACAS}.Actor.fld022SlarkMedio]{Slark} — Humanoide (slark) Médio, ND 1 (p. 24)</h3>
<ul>
  <li><strong>Iniciativa</strong> +7, <strong>Percepção</strong> +4, sensibilidade a luz, visão no escuro • <strong>Deslocamento</strong> 6m (4q), escalada 6m (4q).</li>
  <li><strong>Defesa</strong> 12, Fort +8, Ref +1, Von +4, redução de ácido 5 • <strong>PV</strong> 15.</li>
  <li><strong>Corpo a Corpo</strong> Garras +10 (1d6+9, 19/x3).</li>
  <li><strong>Habilidades:</strong> Queda Livre (Completa), Saliva (Padrão).</li>
  <li><strong>For</strong> –1, <strong>Des</strong> 3, <strong>Con</strong> 2, <strong>Int</strong> –1, <strong>Sab</strong> 1, <strong>Car</strong> –2 • <strong>Perícias</strong> Furtividade +8.</li>
  <li><strong>Tesouro</strong> Nenhum.</li>
</ul>
<h3>@UUID[${PACK_AMEACAS}.Actor.fld022SlarkFullg]{Slark Fullgori} — Humanoide (slark) Médio, ND 1 (p. 25)</h3>
<ul>
  <li><strong>Iniciativa</strong> +7, <strong>Percepção</strong> +4, visão no escuro • <strong>Deslocamento</strong> 6m (4q), escalada 6m (4q).</li>
  <li><strong>Defesa</strong> 12, Fort +8, Ref +1, Von +4, redução de ácido e luz 5 • <strong>PV</strong> 15.</li>
  <li><strong>Corpo a Corpo</strong> Garras +10 (1d6+9, 19/x3).</li>
  <li><strong>Habilidades:</strong> Queda Livre (Completa), Saliva Luminosa (Padrão), Detonação Fulgurante (Reação).</li>
  <li><strong>For</strong> –1, <strong>Des</strong> 3, <strong>Con</strong> 2, <strong>Int</strong> –1, <strong>Sab</strong> 1, <strong>Car</strong> –2 • <strong>Perícias</strong> Furtividade +8.</li>
  <li><strong>Tesouro</strong> Nenhum.</li>
</ul>
<h3>@UUID[${PACK_AMEACAS}.Actor.fld022AvatarProm]{Avatar da Promessa} — Espírito (fullgori) Médio, ND 3 (p. 25)</h3>
<ul>
  <li><strong>Iniciativa</strong> +7, <strong>Percepção</strong> +5, percepção às cegas • <strong>Deslocamento</strong> 12m (8q).</li>
  <li><strong>Defesa</strong> 20, Fort +12, Ref +9, Von +6, redução de dano 5, resistência a magia divina +5 • <strong>PV</strong> 120.</li>
  <li><strong>Corpo a Corpo</strong> Promessa das Cinzas +14 (1d10+9, x3, mais 1d6 luz).</li>
  <li><strong>Habilidades:</strong> Investida Fulgaz (Completa), Julgamento Brutal (Reação), Promessa das Cinzas, Apego Fanático.</li>
  <li><strong>For</strong> 4, <strong>Des</strong> 2, <strong>Con</strong> 3, <strong>Int</strong> –@@ (placeholder do PDF), <strong>Sab</strong> 1, <strong>Car</strong> -2 • <strong>Equipamento</strong> Promessa das Cinzas.</li>
  <li><strong>Tesouro</strong> Nenhum.</li>
</ul>
<h3>Caixa: Habilidades Fullgori (p. 25)</h3>
<p>Todos os fullgori partilham as seguintes habilidades.</p>
<p><strong>Teofagia.</strong> Quando um fullgori causa dano a um devoto, o devoto perde 1 PM por patamar do fullgori. Se o devoto for reduzido a 0 PM dessa forma, perde acesso a todos os seus poderes concedidos e às magias fornecidas por sua divindade por 24 horas.</p>
<p><strong>Imunidades.</strong> Fullgori são imunes a acertos críticos, cansaço, metabolismo, metamorfose e paralisia.</p>
<h3>NPCs com mini-regras</h3>
<ul>
  <li><strong>Miriane de Thyatis (p. 18):</strong> 25 PV, Defesa 14; não realiza ações, nem mesmo em autodefesa; falha automaticamente em todos os testes opostos e de resistência. @UUID[${PACK_PODERES}.Item.fld022ParMiriane]{Parceira: Miriane de Thyatis}</li>
  <li><strong>Yorgun (p. 7):</strong> 1 PV e Defesa 10; mesmo destruído, o crânio segue capaz de falar.</li>
</ul>
<p><strong>Criaturas citadas sem ficha nesta edição:</strong> lagarto perseguidor (Ameaças de Arton, p. 110), terriers (Ameaças de Arton, p. 97), aranha gigante (Tormenta20), slarks genéricos de encontro. O Protetor de Keenn e o protetor fullgori aparecem apenas como referência narrativa (p. 3, p. 17-18).</p>`
  },
  {
    _id: 'p022ReferRapidaA',
    name: '7. Referência rápida & créditos',
    sort: 700000,
    content: `<h2>Referência rápida &amp; créditos</h2>
<h3>Tabela 1d8 — Encontros Aleatórios (p. 11)</h3>
<p>Role 1d8 a cada teste da exploração: @UUID[${PACK_TABELAS}.RollTable.fld022TabEnconts]{Encontros Aleatórios das Minas de Pedrassol (1d8)} — 1-2 Câmara Vazia, 3 Patrulha Slark, 4 Emboscada Slark, 5 Corredor Sinistro, 6 Desmoronamento, 7 Aranha Gigante, 8 Matilha Terrier. (A tabela grafa “Desmoronamento”; a seção equivalente da p. 14 chama-se “7. Desabamento” — divergência do próprio PDF, preservada.)</p>
<h3>Tabela 1d6 — Reação dos Terriers (p. 13)</h3>
<p>“Role 1d6 para a reação dos terriers:” — @UUID[${PACK_TABELAS}.RollTable.fld022TabTerrier]{Reação dos Terriers (1d6)}</p>
<ul>
  <li><strong>1-3)</strong> Atacam. Apenas aqueles ainda imóveis e não percebidos agem na primeira rodada, os personagens ficam surpreendidos.</li>
  <li><strong>4-5)</strong> Fogem, mergulhando na pedra ou sumindo nos túneis.</li>
  <li><strong>6)</strong> Ignoram os personagens, voltam a ser montes de pedras dormentes. Um terrier neste estado pode ser capturado e tornado um familiar (veja em Ameaças de Arton). Ao fazê-lo, os demais fogem.</li>
</ul>
<h3>Tabela 1d6 — Fuga das Minas (p. 22)</h3>
<p>“No início de cada rodada, role 1d6 para definir um dos efeitos a seguir.” — @UUID[${PACK_TABELAS}.RollTable.fld022TabFugaMin]{Fuga das Minas — Efeitos por Rodada (1d6)}</p>
<h3>CDs de referência</h3>
<ul>
  <li><strong>Exploração das Minas:</strong> teste estendido em grupo de Sobrevivência (CD 18, 3 sucessos); falha total reinicia. (p. 11)</li>
  <li><strong>Descida ao Covil:</strong> Atletismo para escalar, muro com reentrâncias CD 20, fosso de 30m; três falhas chamam uma patrulha slark de 1d4 criaturas. (p. 16)</li>
  <li><strong>Portal Fullgori:</strong> Misticismo CD 20; 30 PV, RD 5/magia; imersão equivale a lava, mas de luz (20d6). (p. 18)</li>
  <li><strong>Vasculhar a câmara:</strong> Percepção CD 15; <strong>Investigar a câmara:</strong> Investigação CD 20 (baú trancado, Ladinagem CD 15). (p. 11)</li>
  <li><strong>Tesouro:</strong> Investigação (CD 15) nos pertences dos antigos aventureiros equivale a um tesouro de ND 3 (tabela 8-1, Tormenta20, p. 328). (p. 18)</li>
</ul>
<h3>Ferramenta de mesa</h3>
<p>@UUID[${PACK_MACROS}.Macro.fld022MacroGolem]{Promessa de Cinzas — Perigos &amp; Fugas (Edição 22)}: controla os contadores do Golem Caído (4 x 4, com +5 na CD após a 2ª falha), da Exploração das Minas (CD 18, 3 sucessos, 1d8 sem repetir em sequência), da Descida ao Covil (3 falhas) e da Fuga das Minas (5 rodadas, 3 sucessos, 1d6 por rodada).</p>
<h3>Créditos (p. 2)</h3>
<p>Criação: Marcelo Cassaro. Desenvolvimento: Daniel Duran. Head Editorial: Tiago Orib. Revisão: Camila Villalba, José Cerqueira e Rafael Dei Svaldi. Direção de Arte e Projeto Gráfico: Dan Ramos. Diagramação: Vic Terra e José Cerqueira. Arte: Janio Garcia e Pietro Antognioni. Assistente de Produção: Laura Reginin. Cartografia: Filipe Borin e Gabriela “Louie” Oliveira. Editora-chefe: Karen Soarele. Diretor-geral: Guilherme Dei Svaldi.</p>
<p><em>As páginas 26-29 (listas “conselheiros” e “desbravadores”) e as páginas 1-2 (capa, créditos e sumário) não são material jogável.</em></p>`
  }
];

async function injectJournals() {
  console.log('\n--- Injetando Diário da Edição 22 em rt20-022-diarios ---');
  const db = await openHierarchicalPack('rt20-022-diarios');

  const journalDoc = {
    _id: JOURNAL_ID,
    name: 'Fúlgor dos Deuses — Edição 22: Promessa de Cinzas',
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
// 4. TABELAS DE ROLAGEM (rt20-022-tabelas)
// ============================================================================

const TABLES = [
  {
    // 1d8 — Encontros Aleatórios (p. 11). Exatamente 8 resultados (5 linhas numéricas + 3 singelas).
    id: 'fld022TabEnconts',
    name: 'Encontros Aleatórios das Minas de Pedrassol (1d8)',
    formula: '1d8',
    img: SYSTEM_ICONS + 'ameacas/trog.png',
    description:
      '<p>“Cada teste, bem-sucedido ou não, resulta em um encontro aleatório (role 1d8 no quadro; se rolar um mesmo encontro duas vezes seguidas, role outra vez).” (p. 11)</p>',
    results: [
      {
        id: 'res022Enc0000001',
        name: 'Câmara Vazia',
        range: [1, 2],
        text: 'Câmara Vazia',
        description:
          '<p><strong>Câmara Vazia</strong> (descanso, p. 11).</p><p>“Descanso ligeiro. Recupera 1 PV e 1 PM.” — e +2 em Iniciativa ou +2 em Sobrevivência, conforme as escolhas do grupo (p. 11).</p>'
      },
      {
        id: 'res022Enc0000002',
        name: 'Patrulha Slark',
        range: [3, 3],
        text: 'Patrulha Slark',
        description:
          '<p><strong>Criaturas.</strong> Slarks x1d4 (p. @@).</p><ul><li>Os slarks iniciam o ataque com sua saliva, visando personagens que carregam fontes de iluminação.</li><li>Caso reduzidos à metade de seu número original ou menos, slarks sobreviventes tentam fugir. Se bem-sucedidos, estarão reunidos ao próximo grupo encontrado pelos personagens, aumentando seus números.</li></ul><p>(p. 11)</p>'
      },
      {
        id: 'res022Enc0000003',
        name: 'Emboscada Slark',
        range: [4, 4],
        text: 'Emboscada Slark',
        description:
          '<p><strong>Criaturas.</strong> Slarks x1d4 (p. @@).</p><ul><li>Os personagens fazem testes de Percepção oposto a Furtividade dos slarks (teste +8) para evitar ficarem surpresos.</li></ul><p>(p. 12)</p>'
      },
      {
        id: 'res022Enc0000004',
        name: 'Corredor Sinistro',
        range: [5, 5],
        text: 'Corredor Sinistro',
        description:
          '<ul><li>Caso uma batalha se inicie aqui, 1d4 novos slarks despertam por rodada.</li><li>Fugir com sucesso depois que os slarks despertam exige uma ação completa e um teste de Atletismo ou Reflexos (CD 20). Em caso de falha, antes o personagem sofre 1d6+9 pontos de dano do ataque de garras das criaturas. Se sobreviver, ainda consegue fugir.</li></ul><p>(p. 12)</p>'
      },
      {
        id: 'res022Enc0000005',
        name: 'Desmoronamento',
        range: [6, 6],
        text: 'Desmoronamento',
        description:
          '<ul><li>Em caso de desabamento, todos os personagens sofrem 6d6 pontos de dano de impacto e são soterrados, sofrendo mais 1d6 pontos de dano de impacto nas rodadas seguintes enquanto soterrados; Reflexos CD 20 reduz à metade.</li></ul><p>Seção “7. Desabamento” (p. 14). A tabela grafa “Desmoronamento” — divergência do próprio PDF, preservada.</p>'
      },
      {
        id: 'res022Enc0000006',
        name: 'Aranha Gigante',
        range: [7, 7],
        text: 'Aranha Gigante',
        description:
          '<ul><li>Uma aranha gigante, como descrita no livro básico Tormenta20, tomou esta câmara com covil e armadilha.</li><li>Os personagens também fazem testes de Percepção contra a Furtividade da aranha (+9) para não ficarem surpreendidos na primeira rodada contra a aranha.</li><li>Um personagem enredado pode se soltar com uma ação completa e um teste de Força ou Acrobacia (CD 20), ou cortando a teia (5 PV, RD 5).</li></ul><p>(p. 13)</p>'
      },
      {
        id: 'res022Enc0000007',
        name: 'Matilha Terrier',
        range: [8, 8],
        text: 'Matilha Terrier',
        description:
          '<ul><li>Estas criaturas são terriers, pequenos elementais da terra descritos em Ameaças de Arton (p. 97).</li><li>Existem 1d4 terriers na câmara, mas apenas 1 se ergue. Diferenciar os outros de pedras comuns é dificílimo, exige um teste de Percepção (CD 30).</li></ul><p>(p. 13)</p>'
      }
    ]
  },
  {
    // 1d6 — Reação dos Terriers (p. 13). Exatamente 3 resultados (faixas).
    id: 'fld022TabTerrier',
    name: 'Reação dos Terriers (1d6)',
    formula: '1d6',
    img: SYSTEM_ICONS + 'racas/golem.webp',
    description: '<p>“Role 1d6 para a reação dos terriers:” (p. 13)</p>',
    results: [
      {
        id: 'res022Ter0000001',
        name: '1-3) Atacam',
        range: [1, 3],
        text: 'Atacam. Apenas aqueles ainda imóveis e não percebidos agem na primeira rodada, os personagens ficam surpreendidos.',
        description:
          '<p>Atacam. Apenas aqueles ainda imóveis e não percebidos agem na primeira rodada, os personagens ficam surpreendidos.</p>'
      },
      {
        id: 'res022Ter0000002',
        name: '4-5) Fogem',
        range: [4, 5],
        text: 'Fogem, mergulhando na pedra ou sumindo nos túneis.',
        description: '<p>Fogem, mergulhando na pedra ou sumindo nos túneis.</p>'
      },
      {
        id: 'res022Ter0000003',
        name: '6) Ignoram os personagens',
        range: [6, 6],
        text:
          'Ignoram os personagens, voltam a ser montes de pedras dormentes. Um terrier neste estado pode ser capturado e tornado um familiar (veja em Ameaças de Arton). Ao fazê-lo, os demais fogem.',
        description:
          '<p>Ignoram os personagens, voltam a ser montes de pedras dormentes. Um terrier neste estado pode ser capturado e tornado um familiar (veja em Ameaças de Arton). Ao fazê-lo, os demais fogem.</p>'
      }
    ]
  },
  {
    // 1d6 — Fuga das Minas (p. 22). Exatamente 4 resultados (faixas).
    id: 'fld022TabFugaMin',
    name: 'Fuga das Minas — Efeitos por Rodada (1d6)',
    formula: '1d6',
    img: SYSTEM_ICONS + 'magias/terremoto.webp',
    description:
      '<p>“No início de cada rodada, role 1d6 para definir um dos efeitos a seguir.” (p. 22) O perigo dura 5 rodadas: @UUID[' +
      PACK_AMEACAS +
      '.Actor.fld022FugaDasMin]{Fuga das Minas (Perigo Complexo ND 2)}.</p>',
    results: [
      {
        id: 'res022Fuga000001',
        name: '1-2) Destroços',
        range: [1, 2],
        text:
          'Destroços. Destroços caem do teto. Cada personagem deve fazer um teste de Reflexos (CD 15). Se falhar, sofre 2d6 pontos de dano de impacto.',
        description:
          '<p><strong>Destroços.</strong> Destroços caem do teto. Cada personagem deve fazer um teste de Reflexos (CD 15). Se falhar, sofre 2d6 pontos de dano de impacto.</p>'
      },
      {
        id: 'res022Fuga000002',
        name: '3-4) Fenda no chão',
        range: [3, 4],
        text:
          'Fenda no chão. Rachaduras se abrem no chão. Cada personagem deve fazer um teste de Acrobacia ou Atletismo (CD 15). Se falhar, tropeça e sofre –5 em seu próximo teste contra o perigo.',
        description:
          '<p><strong>Fenda no chão.</strong> Rachaduras se abrem no chão. Cada personagem deve fazer um teste de Acrobacia ou Atletismo (CD 15). Se falhar, tropeça e sofre –5 em seu próximo teste contra o perigo.</p>'
      },
      {
        id: 'res022Fuga000003',
        name: '5) Bloqueio',
        range: [5, 5],
        text:
          'Bloqueio. Um desabamento está prestes a bloquear o caminho! Cada personagem pode escolher entre desistir desta rota e procurar outra (perde a ação nesta rodada, mas age normalmente a partir da próxima) ou tentar correr antes que o desabamento termine. Neste caso, precisa fazer um teste de Atletismo (CD 15). Se passar, pode fazer sua ação nesta rodada. Se falhar, perde a ação e sofre 2d6 pontos de dano de impacto.',
        description:
          '<p><strong>Bloqueio.</strong> Um desabamento está prestes a bloquear o caminho! Cada personagem pode escolher entre desistir desta rota e procurar outra (perde a ação nesta rodada, mas age normalmente a partir da próxima) ou tentar correr antes que o desabamento termine. Neste caso, precisa fazer um teste de Atletismo (CD 15). Se passar, pode fazer sua ação nesta rodada. Se falhar, perde a ação e sofre 2d6 pontos de dano de impacto.</p>'
      },
      {
        id: 'res022Fuga000004',
        name: '6) Passagem livre',
        range: [6, 6],
        text:
          'Passagem livre. Este túnel foi reforçado, mas as paredes estão perto de ruir. Os personagens não sofrem qualquer efeito neste turno, mas devem continuar correndo ou serão soterrados.',
        description:
          '<p><strong>Passagem livre.</strong> Este túnel foi reforçado, mas as paredes estão perto de ruir. Os personagens não sofrem qualquer efeito neste turno, mas devem continuar correndo ou serão soterrados.</p>'
      }
    ]
  }
];

async function injectTables() {
  console.log('\n--- Injetando Tabelas de Rolagem da Edição 22 em rt20-022-tabelas ---');
  const db = await openHierarchicalPack('rt20-022-tabelas');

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
      formula: table.formula,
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
        description: r.description,
        text: r.text,
        weight: 1,
        range: r.range,
        drawn: false,
        flags: {},
        _stats: statsHeader
      });
    }
    console.log(`✓ Tabela "${table.name}" salva com ${table.results.length} resultados.`);
  }

  await db.close();
}

// ============================================================================
// 5. MACROS (rt20-022-macros)
// ============================================================================

const MACRO_ID = 'fld022MacroGolem';

const macroScript = `/**
 * Promessa de Cinzas — RT20-022 (Fúlgor dos Deuses, Edição 22)
 * Rastreador dos perigos complexos com estado: Golem Caído (4 x 4, CD +5 após a 2ª
 * falha), Exploração das Minas (CD 18, 3 sucessos, 1d8 sem repetir em sequência),
 * Descida ao Covil (3 falhas) e Fuga das Minas (5 rodadas, 3 sucessos, 1d6/rodada).
 * Compatível com Foundry VTT v12, v13 e v14.
 */
const FLAG_KEY = "fullgor22Promessa";
const PERIGOS = {
  golem: { nome: "Golem Caído", suc: 4, fal: 4 },
  exploracao: { nome: "Exploração das Minas", suc: 3, fal: 3 },
  descida: { nome: "Descida ao Covil", suc: 3, fal: 3 },
  fuga: { nome: "Fuga das Minas", suc: 3, fal: 5 }
};
const FALHAS = {
  golem: [
    "1ª falha: pequeno tremor, algumas pedras caem, prenunciando um possível desabamento.",
    "2ª falha: faíscas elementais denunciam energia residual desperdiçada — a CD dos testes seguintes aumenta em +5.",
    "3ª falha: um braço do golem convulsiona e desfere um ataque. Reflexos (CD 15); se falhar, 2d6 pontos de dano de impacto.",
    "4ª falha: desabamento atinge todos os personagens adjacentes — 2d6 pontos de dano de impacto (Reflexos CD 20 reduz à metade). O perigo complexo deve ser reiniciado."
  ],
  exploracao: [
    "1ª falha: caminho errado, andança em círculos, combate ou armadilha evitável (p. 11).",
    "2ª falha: novo desvio — role outro encontro aleatório na tabela 1d8.",
    "3ª falha: falha total — o teste estendido recomeça."
  ],
  descida: [
    "1ª falha nos testes de Atletismo (CD 20).",
    "2ª falha nos testes de Atletismo (CD 20).",
    "3ª falha: a escalada chama a atenção de uma patrulha slark de 1d4 criaturas em sentido contrário."
  ],
  fuga: [
    "Rodada 1 de 5.",
    "Rodada 2 de 5.",
    "Rodada 3 de 5.",
    "Rodada 4 de 5.",
    "Rodada 5 de 5: quem não acumulou 3 sucessos em avançar sofre 10d6 pontos de dano de impacto e fica soterrado (1d6 por turno; soltar-se com Força CD 15)."
  ]
};
const SUCESSOS = {
  golem: [
    "1º: o golem produz um rangido, demonstrando leve ativação.",
    "2º: frestas na couraça do golem brilham com energia elemental por um momento.",
    "3º: o golem olha em volta, começando a mover-se, mas ainda está entalado.",
    "4º: o golem se liberta completamente, liberando o caminho."
  ],
  exploracao: [
    "1º: avanço efetivo através de túneis e câmaras.",
    "2º: novo avanço efetivo — role um encontro aleatório (1d8).",
    "3º: ao final do terceiro sucesso os personagens enfim alcançam algo — ou alguém — importante (A Sobrevivente, p. 14)."
  ],
  descida: [
    "1º: progresso na descida do fosso de 30m.",
    "2º: progresso na descida do fosso de 30m.",
    "3º: o grupo alcança a boca do covil."
  ],
  fuga: [
    "1 sucesso em avançar (Acrobacia ou Atletismo CD 18).",
    "2 sucessos em avançar.",
    "3 sucessos: o personagem escapa do desabamento."
  ]
};
const ENCONTROS = [
  "1-2: Câmara Vazia",
  "3: Patrulha Slark",
  "4: Emboscada Slark",
  "5: Corredor Sinistro",
  "6: Desmoronamento",
  "7: Aranha Gigante",
  "8: Matilha Terrier"
];
const FUGA_D6 = [
  "1-2) Destroços — Reflexos (CD 15); se falhar, 2d6 pontos de dano de impacto.",
  "3-4) Fenda no chão — Acrobacia ou Atletismo (CD 15); se falhar, tropeça e sofre –5 no próximo teste contra o perigo.",
  "5) Bloqueio — desistir da rota ou Atletismo (CD 15); se falhar, perde a ação e sofre 2d6 pontos de dano de impacto.",
  "6) Passagem livre — nenhum efeito neste turno, mas é preciso continuar correndo."
];

function estadoAtual() {
  const bruto = game.user.getFlag("world", FLAG_KEY) || {};
  const perigo = PERIGOS[bruto.perigo] ? bruto.perigo : "golem";
  return {
    perigo: perigo,
    suc: Number(bruto.suc || 0),
    fal: Number(bruto.fal || 0),
    rodada: Number(bruto.rodada || 0),
    ultimoEncontro: Number(bruto.ultimoEncontro || 0)
  };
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
  let texto = "<strong>" + cfg.nome + "</strong> — Sucessos: " + p.suc + "/" + cfg.suc + " " +
    marcadores(p.suc, cfg.suc) + "· Falhas: " + p.fal + "/" + cfg.fal + " " + marcadores(p.fal, cfg.fal);
  if (p.perigo === "fuga") {
    texto += "· Rodada: " + p.rodada + "/5";
  }
  if (p.perigo === "golem" && p.fal >= 2 && p.fal < 4) {
    texto += "<br><em>CD dos testes seguintes: +5 (2ª falha sofrida).</em>";
  }
  return texto;
}

function opcoesHtml(p) {
  let html = "";
  for (const chave of Object.keys(PERIGOS)) {
    const cfg = PERIGOS[chave];
    html += "<option value='" + chave + "'" + (chave === p.perigo ? " selected" : "") + ">" +
      cfg.nome + " (" + cfg.suc + " x " + cfg.fal + ")</option>";
  }
  return html;
}

function conteudoDialogo(p) {
  return "<form>" +
    "<p>" + resumoTexto(p) + "</p>" +
    "<p><label>Perigo: <select name='fullgor22Perigo'>" + opcoesHtml(p) + "</select></label></p>" +
    "<p><small>Golem Caído: 4 sucessos x 4 falhas. Exploração: Sobrevivência CD 18, 3 sucessos, 1d8 a cada teste. " +
    "Descida ao Covil: Atletismo CD 20, 3 falhas chamam 1d4 slarks. Fuga das Minas: 5 rodadas, 3 sucessos por personagem, 1d6 por rodada.</small></p>" +
    "</form>";
}

async function publicar(texto) {
  await ChatMessage.create({
    content: "<div style='border:2px solid #8a6d1f;padding:8px;border-radius:6px;'>" + texto + "</div>"
  });
}

function lerPerigo(form, atual) {
  const raiz = form && form.querySelector ? form : (form && form[0] ? form[0] : null);
  if (!raiz || !raiz.querySelector) return atual;
  const campo = raiz.querySelector("[name='fullgor22Perigo']");
  return campo && PERIGOS[campo.value] ? campo.value : atual;
}

async function rolarDado(lados, rotulo) {
  const rolagem = await new Roll("1d" + lados).evaluate();
  if (rolagem.toMessage) {
    await rolagem.toMessage({ flavor: rotulo });
  }
  return rolagem.total;
}

async function acao(tipo, form) {
  const p = estadoAtual();
  const escolhido = lerPerigo(form, p.perigo);
  if (escolhido !== p.perigo) {
    p.perigo = escolhido;
    p.suc = 0;
    p.fal = 0;
    p.rodada = 0;
    await publicar("<p>Perigo alterado para <strong>" + PERIGOS[escolhido].nome + "</strong> — contadores zerados.</p>");
  }
  const cfg = PERIGOS[p.perigo];

  if (tipo === "zero") {
    await game.user.setFlag("world", FLAG_KEY, { perigo: p.perigo, suc: 0, fal: 0, rodada: 0, ultimoEncontro: 0 });
    await publicar("<p><strong>" + cfg.nome + "</strong>: contadores zerados.</p>");
    return;
  }

  if (tipo === "encontro") {
    let total = await rolarDado(8, "Encontros Aleatórios das Minas de Pedrassol (1d8)");
    if (total === p.ultimoEncontro) {
      await publicar("<p>Mesmo encontro em sequência — role outra vez (p. 11).</p>");
      total = await rolarDado(8, "Encontros Aleatórios das Minas de Pedrassol (1d8, repetição)");
    }
    p.ultimoEncontro = total;
    await game.user.setFlag("world", FLAG_KEY, p);
    await publicar("<p><strong>Encontro " + total + ":</strong> " + ENCONTROS[total - 1] + "</p>");
    return;
  }

  if (tipo === "rodada") {
    p.rodada = Math.min(5, p.rodada + 1);
    const d6 = await rolarDado(6, "Fuga das Minas — efeito da rodada");
    await game.user.setFlag("world", FLAG_KEY, p);
    await publicar("<p>" + resumoTexto(p) + "</p><p><strong>Efeito da rodada (1d6 = " + d6 + "):</strong> " + FUGA_D6[d6 - 1] + "</p>");
    return;
  }

  if (tipo === "fal") {
    p.fal = Math.min(cfg.fal, p.fal + 1);
    await game.user.setFlag("world", FLAG_KEY, p);
    let texto = "<p>" + resumoTexto(p) + "</p>";
    texto += "<p><strong>Falha " + p.fal + ":</strong> " + FALHAS[p.perigo][p.fal - 1] + "</p>";
    if (p.perigo === "golem" && p.fal >= cfg.fal) {
      texto += "<p style='color:#b71c1c'><strong>Quarta falha:</strong> o perigo complexo deve ser reiniciado.</p>";
      p.suc = 0;
      p.fal = 0;
      await game.user.setFlag("world", FLAG_KEY, p);
    }
    if (p.perigo === "exploracao" && p.fal >= cfg.fal) {
      texto += "<p style='color:#b71c1c'><strong>Falha total:</strong> o teste estendido recomeça.</p>";
      p.suc = 0;
      p.fal = 0;
      await game.user.setFlag("world", FLAG_KEY, p);
    }
    await publicar(texto);
    return;
  }

  p.suc = Math.min(cfg.suc, p.suc + 1);
  await game.user.setFlag("world", FLAG_KEY, p);
  let texto = "<p>" + resumoTexto(p) + "</p>";
  texto += "<p><strong>+1 sucesso.</strong> " + (SUCESSOS[p.perigo][p.suc - 1] || "") + "</p>";
  if (p.suc >= cfg.suc) {
    texto += "<p style='color:#1b5e20'><strong>Perigo superado!</strong></p>";
  }
  await publicar(texto);
}

const dialogoHtml = conteudoDialogo(estadoAtual());

if (foundry && foundry.applications && foundry.applications.api && foundry.applications.api.DialogV2) {
  foundry.applications.api.DialogV2.wait({
    window: { title: "Promessa de Cinzas — Perigos & Fugas (Edição 22)" },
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
        action: "rodada",
        icon: "fas fa-hourglass-half",
        label: "Rodada (1d6)",
        callback: function (event, button) {
          return acao("rodada", button ? button.form : null);
        }
      },
      {
        action: "encontro",
        icon: "fas fa-dice-d8",
        label: "Encontro (1d8)",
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
    title: "Promessa de Cinzas — Perigos & Fugas (Edição 22)",
    content: dialogoHtml,
    buttons: {
      suc: { icon: "<i class='fas fa-plus'></i>", label: "+ Sucesso", callback: function (html) { return acao("suc", html); } },
      fal: { icon: "<i class='fas fa-minus'></i>", label: "+ Falha", callback: function (html) { return acao("fal", html); } },
      rodada: { icon: "<i class='fas fa-hourglass-half'></i>", label: "Rodada (1d6)", callback: function (html) { return acao("rodada", html); } },
      encontro: { icon: "<i class='fas fa-dice-d8'></i>", label: "Encontro (1d8)", callback: function (html) { return acao("encontro", html); } },
      zero: { icon: "<i class='fas fa-rotate-left'></i>", label: "Zerar", callback: function (html) { return acao("zero", html); } }
    },
    default: "suc"
  }).render(true);
}
`;

async function injectMacros() {
  console.log('\n--- Injetando Macro da Edição 22 em rt20-022-macros ---');
  const db = await openHierarchicalPack('rt20-022-macros');

  const macroDoc = {
    _id: MACRO_ID,
    name: 'Promessa de Cinzas — Perigos & Fugas (Edição 22)',
    type: 'script',
    folder: null,
    sort: 500000,
    img: SYSTEM_ICONS + 'poderes/ameacas/quebrar-tudo.webp',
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
  console.log('🚀 INICIANDO INJEÇÃO CANÔNICA DE FÚLGOR DOS DEUSES — EDIÇÃO 22 (PROMESSA DE CINZAS)');
  console.log('================================================================================');

  await injectThreats();
  await injectJournals();
  await injectTables();
  await injectMacros();
  await injectItems();

  console.log('================================================================================');
  console.log('🎉 INJEÇÃO DA EDIÇÃO 22 CONCLUÍDA COM SUCESSO NOS COMPÊNDIOS HIERÁRQUICOS!');
  console.log('================================================================================\n');
}

if (require.main === module) {
  runAll().catch(err => {
    console.error('❌ Falha na injeção da Edição 22:', err);
    process.exit(1);
  });
}

module.exports = { runAll, injectThreats, injectJournals, injectTables, injectMacros, injectItems };





