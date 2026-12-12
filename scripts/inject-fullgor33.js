#!/usr/bin/env node
/**
 * Injeção Canônica Integral de Fúlgor dos Deuses — Edição 33: Visita à Memória (RT20-033)
 *
 * Fonte: `catalogo/materiais/RT20-033/{extracao.json,digest.md}` (PDF RT20-33.pdf, 23 páginas).
 * Arquitetura e valores canônicos: `openspec/changes/integrate-rt20-033-fulgor-33/design.md`.
 *
 * Packs (hierárquicos) em `packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-33/`:
 *  - rt20-033-ameacas  (Actor)        7 documentos: 2 npc + 5 hazard
 *  - rt20-033-diarios  (JournalEntry)  fld33DiarioVisit (7 páginas)
 *  - rt20-033-tabelas  (RollTable)     fld33TabVisaoTom (1d6, 6 resultados)
 *  - rt20-033-macros   (Macro)         fld33MacroVisita (script v12–v14)
 *
 * Observação de IDs: o projeto exige `_id` de exatamente 16 caracteres alfanuméricos
 * (`scripts/audit.js`). Os nomes de ficha do design foram normalizados para o esquema
 * `fld33` (5) + 11 caracteres, como em todas as edições anteriores.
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

const ED33_PACKS_DIR = path.join(
  __dirname,
  '..',
  'packs',
  'revistas',
  'revista-tormenta-20',
  'fulgor-dos-deuses',
  'edicao-33'
);

const TOKENS_DIR = 'modules/compendios-para-t20/assets/tokens/';
const SYSTEM_ICONS = 'systems/tormenta20/icons/';

const statsHeader = {
  coreVersion: '13.351',
  systemId: 'tormenta20',
  systemVersion: '1.5.015',
  createdTime: Date.now(),
  modifiedTime: Date.now(),
  lastModifiedBy: 'kL8nfmJOQTqjeU2x'
};

async function openHierarchicalPack(packName) {
  const packDir = path.join(ED33_PACKS_DIR, packName);
  fs.mkdirSync(packDir, { recursive: true });
  const db = new ClassicLevel(packDir, { valueEncoding: 'json' });
  await db.open();
  return db;
}

// ============================================================================
// 1. AMEAÇAS & PERIGOS (rt20-033-ameacas)
// ============================================================================

/** Probo — Patrulha da Ordem Registrada (p. 21). */
function buildProbo() {
  const atributos = { for: 5, des: 2, con: 3, int: 0, sab: 3, car: 1 };
  const pericias = buildSkills(11, atributos, {
    inic: 7,
    perc: 13,
    fort: 16,
    refl: 9,
    vont: 22,
    conh: 9,
    dipl: 10,
    intu: 10,
    mist: 9,
    nobr: 9,
    reli: 10
  });
  const tracos = buildTracos({ tamanho: 'med', rdGeral: 10, imunidadesDano: ['frio'] });

  const items = [
    buildWeaponAttack({
      name: 'Espada bastarda sagrada',
      img: SYSTEM_ICONS + 'itens/equipamentos/espada-bastarda.webp',
      dano: '1d10+23',
      tipoDano: 'corte',
      criticoMargem: 19,
      danoExtra: '2d6',
      tipoDanoExtra: 'frio',
      periciaAtaque: 'luta',
      ataques: 3,
      description:
        '<p><strong>Ataque Corpo a Corpo:</strong> Espada bastarda sagrada x3 +26 (1d10+23, 19, mais 2d6 frio).</p>',
      flavorPhrase:
        'A cidade não erra. Quando algo não se encaixa, não é a ordem que falha — é o elemento.',
      flavorAction: 'Golpes idênticos e milimetricamente cadenciados descem sobre o intruso'
    }),
    buildSpecialPower({
      name: 'Analisar Suspeito',
      img: SYSTEM_ICONS + 'poderes/ameacas/visao-ampla.webp',
      execucao: 'full',
      custo: 0,
      alcance: 'medium',
      duracao: 'day',
      description:
        '<p>(Completa) O probo analisa uma criatura em alcance médio. Até o fim do dia, ele recebe +3 em testes de perícia contra ela.</p>'
    }),
    buildSpecialPower({
      name: 'Ler seus Direitos',
      img: SYSTEM_ICONS + 'poderes/ameacas/comandar.webp',
      execucao: 'move',
      custo: 3,
      alcance: 'short',
      cd: 31,
      resistencia: 'Fortitude evita',
      duracao: 'round',
      description:
        '<p>(Movimento, 3 PM) Uma criatura em alcance curto fica pasma por 1 rodada, ou atordoada por 1 rodada se for a criatura que o probo deve caçar (Fort CD 31 evita).</p>'
    }),
    buildSpecialPower({
      name: 'Negar Recurso',
      img: SYSTEM_ICONS + 'poderes/ameacas/derrubar.webp',
      execucao: 'move',
      custo: 3,
      alcance: 'medium',
      cd: 31,
      resistencia: 'Vontade evita',
      duracao: 'scene',
      description:
        '<p>(Movimento, 3 PM) Uma criatura em alcance médio do probo faz um teste de Vontade (CD 31). Se falhar, não pode utilizar uma habilidade à escolha do probo até o fim da cena (para esse efeito, cada magia da criatura conta como uma habilidade). Uma mesma criatura só pode ter uma habilidade negada por vez.</p>'
    }),
    buildSpellItem({
      name: 'Disfarce Ilusório',
      img: SYSTEM_ICONS + 'magias/disfarce-ilusorio.webp',
      circulo: 1,
      tipo: 'div',
      escola: 'ilu',
      execucao: 'action',
      custoPM: 3,
      alcance: 'self',
      alvo: 'Você',
      duracao: 'scene',
      resistencia: 'Vontade desacredita',
      description:
        '<p>(Padrão, 3 PM) Até o fim da cena, o probo muda a própria aparência, incluindo seu equipamento e os odores e as sensações que transmite. Isso afeta altura, peso, tom de pele, cor de cabelo, timbre de voz etc. Ele recebe +20 em testes de Enganação para disfarce (Von desacredita).</p>',
      source: 'Fúlgor dos Deuses — Edição 33'
    }),
    buildSpellItem({
      name: 'Dissipar Magia',
      img: SYSTEM_ICONS + 'magias/dissipar-magia.webp',
      circulo: 2,
      tipo: 'div',
      escola: 'abj',
      execucao: 'action',
      custoPM: 3,
      alcance: 'medium',
      alvo: '1 criatura, objeto ou esfera de 3m',
      duracao: 'inst',
      description:
        '<p>(Padrão, 3 PM) O probo escolhe uma criatura, objeto ou esfera de 3m em alcance médio e faz um teste de Misticismo. Todas as magias nesse alvo com CD igual ou menor que o resultado do teste são dissipadas.</p>',
      source: 'Fúlgor dos Deuses — Edição 33'
    }),
    buildSpellItem({
      name: 'Imobilizar',
      img: SYSTEM_ICONS + 'magias/imobilizar.webp',
      circulo: 3,
      tipo: 'div',
      escola: 'enc',
      execucao: 'action',
      custoPM: 7,
      alcance: 'short',
      alvo: '1 criatura',
      duracao: 'scene',
      resistencia: 'Vontade parcial',
      description:
        '<p>(Padrão, 7 PM) Uma criatura em alcance curto fica paralisada (Von muda para lenta). A cada rodada, a vítima pode gastar uma ação completa para fazer um novo teste de Vontade. Se passar, liberta-se do efeito.</p>',
      source: 'Fúlgor dos Deuses — Edição 33'
    }),
    buildSpellItem({
      name: 'Silêncio',
      img: SYSTEM_ICONS + 'magias/silencio.webp',
      circulo: 2,
      tipo: 'div',
      escola: 'ilu',
      execucao: 'action',
      custoPM: 3,
      alcance: 'medium',
      area: 'esfera de 6m',
      duracao: 'sust',
      description:
        '<p>(Padrão, 3 PM, sustentada) O probo cria uma esfera de 6m em alcance médio. Criaturas nessa área ficam surdas e não podem lançar magias.</p>',
      source: 'Fúlgor dos Deuses — Edição 33'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Probo',
    citacao:
      'A cidade não erra. Quando algo não se encaixa, não é a ordem que falha — é o elemento.',
    observador:
      'Não busquem conforto no que verão. Não há justiça no passado. Apenas fatos. Eles não se importam com quem os testemunha.',
    observadorAutor: 'Thalgrimm',
    observadorCargo: 'Espírito Vigilante',
    descricao:
      'integra a Patrulha da Ordem Registrada, a face armada da coerência em Terápolis: corpos altos e angulosos de pedra clara e metal polido, com articulações geométricas que movem sem ruído supérfluo. Runas finas percorrem suas armaduras como linhas de um formulário eterno, reacendendo sempre que algo precisa ser avaliado. O encontro canônico da Cena 3 da Parte 2 é <em>probo x3</em> (p. 12).',
    fonte: 'Fúlgor dos Deuses — Edição 33 (RT20-033), p. 21'
  });

  return buildNpcActor({
    id: 'fld33ProboPatrul',
    name: 'Probo',
    img: SYSTEM_ICONS + 'ameacas/golem-de-ferro.png',
    nd: '11',
    cd: 31,
    papel: 'padrao',
    tipoMonstro: 'con',
    raca: 'Construto (inevitável)',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'visão no escuro',
    tesouro: 'Nenhum.',
    equipamento: 'Espada bastarda sagrada, loriga segmentada.',
    atributos,
    attributes: {
      pv: { value: 550, max: 550 },
      pm: { value: 58, max: 58 },
      defesa: { value: 40, base: 38 },
      cd: 31
    },
    resistencias: tracos,
    resistenciasTexto:
      'cura acelerada 5, imunidade a frio, redução de dano 10, resistência a magia +5',
    pericias,
    items,
    ataquescac: 'Espada bastarda sagrada x3 +26 (1d10+23, 19, mais 2d6 frio)',
    tokenTexture: TOKENS_DIR + 'defensor-rochoso-desperto.png',
    biography
  });
}

/** Klunc, o Bárbaro (p. 22). */
function buildKlunc() {
  const atributos = { for: 11, des: 1, con: 8, int: -3, sab: 1, car: -1 };
  const pericias = buildSkills(13, atributos, {
    inic: 11,
    perc: 13,
    fort: 26,
    refl: 13,
    vont: 20,
    atle: 26,
    inti: 14
  });
  const tracos = buildTracos({ tamanho: 'gra', rdGeral: 15 });

  const items = [
    buildWeaponAttack({
      name: 'Machado de guerra energético',
      img: SYSTEM_ICONS + 'itens/equipamentos/machado-de-guerra.webp',
      dano: '3d6+35',
      tipoDano: 'essencia',
      criticoMultiplicador: 3,
      periciaAtaque: 'luta',
      ataques: 3,
      description:
        '<p><strong>Ataque Corpo a Corpo:</strong> Machado de guerra energético x3 +38 (3d6+35 essência, x3).</p>',
      flavorPhrase: 'Klunc não gosta de livro! Livro sabor ruim!',
      flavorAction: 'O machado desce com a força de quem já quebrou deuses de papel'
    }),
    buildSpecialPower({
      name: 'Amigo de Klunc',
      img: SYSTEM_ICONS + 'poderes/classes/especialistas/inspiracao.webp',
      execucao: 'free',
      custo: 0,
      cd: 35,
      description:
        '<p>(Livre) Uma vez por dia, o espírito do bardo Kadeen surge e lança uma magia arcana de até 4º círculo para ajudar Klunc (CD para resistir 35).</p>'
    }),
    buildSpecialPower({
      name: 'Klunc mais Klunc',
      img: SYSTEM_ICONS + 'poderes/classes/combatentes/furia-titanica.webp',
      execucao: 'move',
      custo: 0,
      duracao: 'scene',
      rolls: [
        {
          name: 'Ataque Colossal (+43)',
          key: 'ataque0',
          type: 'ataque',
          parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']]
        },
        { name: 'Dano Colossal', key: 'dano1', type: 'dano', parts: [['4d6+40', 'essencia', '']] }
      ],
      description:
        '<p>(Movimento) Klunc se torna Colossal até o fim da cena (essa mudança afeta seu equipamento também). Ele recebe Força +5 e seus ataques se tornam +43 (4d6+40 essência, x3).</p>'
    }),
    buildSpecialPower({
      name: 'Klunc não morre',
      img: SYSTEM_ICONS + 'poderes/classes/combatentes/bravura-final.webp',
      execucao: 'reaction',
      custo: 0,
      description: '<p>(Reação) Uma vez por cena, Klunc pode ignorar um dano recém-sofrido.</p>'
    }),
    buildSpecialPower({
      name: 'Klunc quebra',
      img: SYSTEM_ICONS + 'poderes/ameacas/quebrar-tudo.webp',
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Klunc recebe +5 em testes de ataque para quebrar e causa +2d8 pontos de dano em construtos e objetos.</p>'
    }),
    buildSpecialPower({
      name: 'Klunk quase Ogro',
      img: SYSTEM_ICONS + 'poderes/classes/combatentes/casca-grossa.webp',
      execucao: 'passive',
      custo: 0,
      description: '<p>Todo dano que Klunc sofre é reduzido à metade.</p>'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Klunc, o Bárbaro',
    citacao: 'Klunc não gosta de livro! Livro sabor ruim!',
    observador: 'O passado não muda. Mas quem o conhece, sim.',
    observadorAutor: 'Tanna-Toh',
    observadorCargo: 'Deusa do Conhecimento',
    descricao:
      'escapou das páginas de <em>Guerra Artoniana</em> e vaga pela ala de conflitos da Biblioteca dos Planos. É um oponente único (p. 14) que tipicamente inicia o combate tentando quebrar a arma mais perigosa que esteja à vista. Derrotado, desaparece sem deixar tesouro: torna-se névoa e volta para o livro de onde saiu.',
    fonte: 'Fúlgor dos Deuses — Edição 33 (RT20-033), p. 22'
  });

  return buildNpcActor({
    id: 'fld33KluncBarbar',
    name: 'Klunc, o Bárbaro',
    img: SYSTEM_ICONS + 'classes/barbaro.webp',
    nd: '13',
    // CD oficial declarada na ficha (Amigo de Klunc: "CD para resistir 35"); o PDF não traz linha "Magias".
    cd: 35,
    papel: 'solo',
    tipoMonstro: 'hum',
    raca: 'Humanoide (humano)',
    tamanho: 'gra',
    deslocamento: '6m (4q)',
    sentidos: 'visão normal',
    tesouro: 'Nenhum.',
    equipamento:
      'Armadura completa de adamante defensora, machado de guerra aumentado energético magnífico.',
    atributos,
    attributes: {
      pv: { value: 410, max: 410 },
      pm: { value: 0, max: 0 },
      defesa: { value: 42, base: 41 },
      cd: 35
    },
    resistencias: tracos,
    resistenciasTexto: 'redução de dano 15',
    pericias,
    items,
    ataquescac: 'Machado de guerra energético x3 +38 (3d6+35 essência, x3)',
    tokenTexture: TOKENS_DIR + 'gaardak.png',
    biography
  });
}

/** Perigos complexos / desafio social (p. 7, 10–11, 14, 16). */
const HAZARDS = [
  {
    id: 'fld33RuinaLembra',
    name: 'A Ruína que Lembra (Perigo Complexo ND 13)',
    nd: '13',
    img: SYSTEM_ICONS + 'ameacas/aparicao.png',
    token: TOKENS_DIR + 'desabamento-dos-tuneis.png',
    goal:
      'Percorrer as ruínas e alcançar à câmara principal do portal planar, atravessando os setores colapsados do templo e evitando ameaças.',
    effects:
      '<p>O grupo deve acumular 4 sucessos antes de 3 falhas. Cada falha resulta em um encontro aleatório: role na tabela Terreno: Subterrâneo em Ameaças de Arton, p. 427 (+70 por patamar Campeão). Após fazer um teste, o personagem faz também um teste de Vontade (CD 28) para resistir à pressão mental do templo (memórias intrusas, distrações, compulsão de “ler tudo”), ficando frustrado se falhar. Mesmo acumulando 3 falhas nos testes do perigo, os personagens chegam ao destino.</p>',
    actions: `
        <li><strong>Conhecimento CD 28:</strong> Reconhecer o traçado do templo, prever quais passagens levam à câmara do portal (o lugar “se repete” para confundir).</li>
        <li><strong>Investigação CD 28:</strong> Identificar marcações mínimas deixadas por antigos devotos, encontrar portas disfarçadas em inscrições.</li>
        <li><strong>Ladinagem CD 30:</strong> Vencer armadilhas, portas trancadas e passagens secretas.</li>
        <li><strong>Misticismo CD 30:</strong> Ler o pulso do portal à distância, seguir sua “assinatura” através de runas apagadas.</li>
        <li><strong>Ofício (pedreiro) CD 28:</strong> Travar colunas instáveis, mover lajes, abrir caminho sem disparar colapsos.</li>
        <li><strong>Percepção CD 28:</strong> Notar armadilhas passivas (pisos que cedem, poeira que denuncia correntes de ar, placas móveis).</li>
        <li><strong>Religião CD 20:</strong> Reconhecer sinais de extremismo, intolerância e penas severas contra profanadores do conhecimento.</li>
        <li><strong>Religião CD 30:</strong> Identificar inscrições em idiomas arcaicos, avisando sobre a presença de um guardião na câmara do portal. Devotos de Tanna-Toh recebem +5 neste teste. <strong>Conta como dois sucessos.</strong></li>
        <li><strong>Sobrevivência CD 28:</strong> Encontrar sinais de desgaste que denunciam os corredores mais utilizados, apontando o caminho certo.</li>
    `
  },
  {
    id: 'fld33SelvaDePedr',
    name: 'Selva de Pedra (Perigo Complexo ND 13)',
    nd: '13',
    img: SYSTEM_ICONS + 'ameacas/lobo-das-cavernas.png',
    token: TOKENS_DIR + 'isved-tigre.png',
    goal:
      'Atravessar os distritos abandonados de Terápolis e alcançar uma via funcional que conduza de volta à malha ativa da cidade, evitando perder-se, sofrer emboscadas ou provocar uma reação organizada das criaturas locais.',
    effects:
      '<p>O grupo deve acumular 5 sucessos antes de 3 falhas.</p><ul>' +
      '<li><strong>Primeira falha:</strong> o grupo entra em território monitorado: todos sofrem uma penalidade de –2 em testes de Percepção e Furtividade até o fim do perigo complexo.</li>' +
      '<li><strong>Segunda falha:</strong> uma emboscada ocorre: cada personagem sofre 10d6+10 pontos de dano de perfuração.</li>' +
      '<li><strong>Terceira falha:</strong> falha total. A selva reage como um todo; os heróis são cercados, perseguidos, forçados a lutar, escapando por pouco e acabando em uma rota não pretendida. Siga para outra cena restante, se houver.</li>' +
      '</ul><p><strong>Sucessos:</strong></p><ul>' +
      '<li><strong>Primeiro sucesso:</strong> o grupo identifica uma rota estável e evita os piores colapsos.</li>' +
      '<li><strong>Segundo sucesso:</strong> criaturas locais recuam, reconhecendo o grupo como ameaça significativa.</li>' +
      '<li><strong>Terceiro sucesso:</strong> um eixo urbano funcional é encontrado (ponte intacta, avenida elevada, túnel preservado).</li>' +
      '<li><strong>Quarto sucesso:</strong> após espantar predadores e examinar seu covil, o grupo encontra um tesouro de ND 12.</li>' +
      '<li><strong>Quinto sucesso:</strong> os heróis deixam a Selva de Pedra, alcançando uma rota livre e desimpedida para a Biblioteca dos Planos. Siga para a parte 3.</li>' +
      '</ul>',
    actions: `
        <li><strong>Acrobacia CD 30:</strong> Transpor desníveis, pontes improvisadas e colapsos verticais sem chamar atenção.</li>
        <li><strong>Atletismo CD 28:</strong> Escalar estruturas quebradas, mover entulhos, abrir passagens diretas.</li>
        <li><strong>Conhecimento CD 28:</strong> Compreender a lógica original do distrito, prever onde a cidade deveria “continuar”.</li>
        <li><strong>Furtividade CD 30:</strong> Evitar batedores e feras, cruzar áreas dominadas sem confronto.</li>
        <li><strong>Investigação CD 30:</strong> Reconhecer padrões urbanos repetidos, distinguir caminhos verdadeiros de loops arquitetônicos.</li>
        <li><strong>Percepção CD 28:</strong> Identificar rotas usadas recentemente, pontos de observação e sinais de vigilância animal organizada.</li>
        <li><strong>Sobrevivência CD 28:</strong> Navegar pelo “ecossistema urbano”, evitando becos sem saída, zonas instáveis e territórios marcados.</li>
        <li><strong>Vontade CD 28:</strong> Resistir à pressão mental da repetição e sensação de estar andando em círculos.</li>
    `
  },
  {
    id: 'fld33CartorioCom',
    name: 'O Cartório da Compreensão (Desafio Social, sem ND)',
    nd: '',
    img: SYSTEM_ICONS + 'itens/gerais/colecao-de-livros.webp',
    token: TOKENS_DIR + 'reabilitador.png',
    goal:
      'Preencher um Registro de Intenção válido no Cartório da Compreensão, construindo as três declarações obrigatórias sem acionar a segurança do órgão civil.',
    effects:
      '<p>Não há teste único. Os personagens devem construir um Registro de Intenção válido.</p><ul>' +
      '<li><strong>3 sucessos.</strong> Registro plenamente aprovado. Os personagens que fizeram declarações recebem +2 nos próximos testes sociais realizados em Terápolis. Os caminhos se alinham, o grupo alcança uma rota livre para a Biblioteca dos Planos. Siga para a Parte 3.</li>' +
      '<li><strong>2 sucessos.</strong> Registro aprovado. O grupo alcança a Biblioteca dos Planos. Siga para a Parte 3.</li>' +
      '<li><strong>0-1 sucesso.</strong> Registro recusado. A cidade não impede a passagem — simplesmente não responde. Siga para outra cena restante.</li>' +
      '<li><strong>Infração (opcional).</strong> Se os personagens se recusam a responder ou tentam manipular o sistema, o Cartório registra-os como “Intenções Não Confiáveis”, ativando a segurança. Um grupo formado por 1d4 inevitáveis surge e ataca (veja a Cena 3). Após o combate, siga outra cena restante, se houver.</li>' +
      '</ul>',
    actions: `
        <li><strong>1. Propósito — “O que vocês buscam?”</strong> Declarações vagas (“respostas”, “poder”, “verdade”) são automaticamente recusadas. Declarações específicas (“testemunhar Sillaria”, “registrar o ataque do Fullgor”, “compreender Arsenal”) são aceitas.</li>
        <li><strong>2. Responsabilidade — “O que vocês aceitam perder ao saber?”</strong> Aqui o custo é real. Cada personagem escolhe uma opção: revelar um segredo pessoal (narrativo); aceitar uma penalidade temporária (–2 em uma perícia à escolha do mestre até o fim da Parte 2); ou entregar um item consumível (poção, pergaminho...).</li>
        <li><strong>3. Finalidade — “O que será feito com o conhecimento?”</strong> O Cartório rejeita: promessas de heroísmo, intenções emocionais, “ver o que acontece”. O Cartório aceita apenas uso prático definido: testemunho, registro, prevenção, advertência futura.</li>
        <li><strong>Regra de mesa:</strong> cada campo exige uma declaração verbal clara, feita por um personagem diferente.</li>
    `
  },
  {
    id: 'fld33TomosInfini',
    name: 'Tomos Infinitos (Perigo Complexo ND 13)',
    nd: '13',
    img: SYSTEM_ICONS + 'itens/gerais/tomo-hermetico.webp',
    token: TOKENS_DIR + 'mestre-do-pesadelo.png',
    goal:
      'Atravessar os corredores da Biblioteca dos Planos e alcançar a ala correta sem sucumbir à sedução das narrativas, evitando perder-se em leituras que consomem tempo, identidade ou propósito.',
    effects:
      '<p>O grupo deve acumular 5 sucessos antes de 3 falhas. Em caso de falha total, ainda seguem para a cena seguinte, mas com consequências.</p><ul>' +
      '<li><strong>Primeira falha:</strong> o personagem que fez o teste é atraído por uma leitura breve demais para ser inofensiva. Incapaz de afastar os pensamentos do assunto, fica desprevenido durante a próxima cena.</li>' +
      '<li><strong>Segunda falha:</strong> todos os outros personagens também ficam desprevenidos na próxima cena.</li>' +
      '<li><strong>Terceira falha:</strong> falha total. Todos os personagens acabam perdidos em narrativas profundas. Quando a próxima cena acontece, todos são considerados desprevenidos e esmorecidos.</li>' +
      '</ul><p><strong>Sucessos:</strong></p><ul>' +
      '<li><strong>Primeiro sucesso:</strong> o grupo identifica alas “seguras”, onde títulos são mais descritivos, menos tentadores.</li>' +
      '<li><strong>Segundo sucesso:</strong> um assistente menor surge e oferece orientação silenciosa.</li>' +
      '<li><strong>Terceiro sucesso:</strong> os chamados das estantes enfraquecem; a curiosidade deixa de ser constante.</li>' +
      '<li><strong>Quarto sucesso:</strong> um atalho catalogado é encontrado (passarela, elevador de livros, corredor suspenso).</li>' +
      '<li><strong>Quinto sucesso:</strong> os personagens atravessam as prateleiras, preservando identidade, tempo e propósito.</li>' +
      '</ul>',
    actions: `
        <li><strong>Conhecimento CD 30:</strong> Reconhecer títulos perigosos (profecias, autobiografias futuras, verdades proibidas).</li>
        <li><strong>Intuição CD 28:</strong> Reconhecer quando uma curiosidade é saudável — e quando é armadilha.</li>
        <li><strong>Investigação CD 28:</strong> Identificar padrões de catalogação e distinguir alas temáticas legítimas de desvios sedutores.</li>
        <li><strong>Misticismo CD 28:</strong> Sentir livros ativos, conscientes ou predatórios, desviando antes do contato.</li>
        <li><strong>Percepção CD 30:</strong> Notar leitores que já passaram do ponto de retorno — e evitar seus rastros.</li>
        <li><strong>Religião CD 28:</strong> Manter foco devocional, usando oração ou mantra para ancorar a mente.</li>
        <li><strong>Vontade CD 28:</strong> Resistir ao impulso de abrir um tomo que “chama” diretamente o personagem.</li>
    `
  },
  {
    id: 'fld33BatalhasHis',
    name: 'Batalhas Históricas (Perigo Complexo ND 13)',
    nd: '13',
    img: SYSTEM_ICONS + 'ameacas/falange.png',
    token: TOKENS_DIR + 'falange-espectral.png',
    goal:
      'Atravessar a ala de conflitos da Biblioteca dos Planos sem ser arrastado para narrativas bélicas ativas, evitando que personagens históricos escapem de seus tomos e iniciem confrontos.',
    effects:
      '<p>O grupo deve acumular 4 sucessos antes de 3 falhas. Cada falha resulta em um encontro de ND 10+1d4. Mesmo em caso de falha total, os personagens seguem para a cena seguinte — isto é, aqueles que sobreviverem.</p><p><strong>Sucessos:</strong></p><ul>' +
      '<li><strong>Primeiro sucesso:</strong> o grupo identifica alas “frias”, com conflitos já plenamente registrados.</li>' +
      '<li><strong>Segundo sucesso:</strong> selos de contenção se reforçam ao redor do caminho escolhido.</li>' +
      '<li><strong>Terceiro sucesso:</strong> um corredor silencioso surge, evitando choques narrativos.</li>' +
      '<li><strong>Quarto sucesso:</strong> os personagens alcançam a câmara central, onde a presença do Tomo da Memória se faz sentir.</li>' +
      '</ul>',
    actions: `
        <li><strong>Conhecimento CD 30:</strong> Identificar eventos históricos perigosos e contorná-los sem ativação.</li>
        <li><strong>Guerra CD 28:</strong> Reconhecer formações, datas e padrões de conflito para evitar tomos “instáveis”.</li>
        <li><strong>Iniciativa ou Reflexos CD 28:</strong> Agir rápido para fechar um livro antes que este consiga se abrir totalmente, evitando a materialização de adversários.</li>
        <li><strong>Intuição CD 28:</strong> Pressentir quando uma figura histórica pode ser dissuadida sem violência.</li>
        <li><strong>Investigação CD 28:</strong> Seguir a catalogação correta entre campanhas, eras e teatros de guerra.</li>
        <li><strong>Misticismo CD 28:</strong> Conter a energia narrativa que tenta se materializar.</li>
        <li><strong>Percepção CD 30:</strong> Notar livros entreabertos, selos frouxos e ecos de combate iminente.</li>
        <li><strong>Religião CD 28:</strong> Invocar contenções rituais usadas por Tanna-Toh para manter registros fechados.</li>
        <li><strong>Vontade CD 28:</strong> Resistir à atração de feitos heroicos que chamam por participação.</li>
    `
  }
];

async function injectThreats() {
  console.log('\n--- Injetando Ameaças e Perigos da Edição 33 em rt20-033-ameacas ---');
  const db = await openHierarchicalPack('rt20-033-ameacas');

  for (const build of [buildProbo, buildKlunc]) {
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
      `✓ Ator "${actorDoc.name} (ND ${actorDoc.system.attributes.nd})" salvo em rt20-033-ameacas com ${embeddedDocs.length} subdocumentos.`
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
    console.log(`✓ Perigo "${hz.name}" salvo em rt20-033-ameacas.`);
  }

  await db.close();
}
// ============================================================================
// 2. DIÁRIO (rt20-033-diarios)
// ============================================================================

const JOURNAL_ID = 'fld33DiarioVisit';

const JOURNAL_PAGES = [
  {
    _id: 'p33Introducao001',
    name: '1. Introdução',
    sort: 100000,
    content: `<h2>Fúlgor dos Deuses — Edição 33: Visita à Memória</h2>
<p><strong>Criação:</strong> Marcelo Cassaro • <strong>Desenvolvimento:</strong> Daniel Duran • <strong>Revisão:</strong> Vitória Vozniak e Miguel Souza • <strong>Edição 33</strong> | Novembro de 2026 | v.1.0</p>
<p>Aventura para personagens de <strong>13º nível</strong>. Ao final, os heróis chegam ao <strong>14º nível</strong> e a campanha continua em <em>Mundo de Arsenal</em>, a próxima aventura de Fúlgor dos Deuses.</p>
<h3>Na Última Aventura…</h3>
<p>Em <em>Como um Deus</em>, os heróis foram novamente convocados pelo fantasma de Thalgrimm Sangue de Ferro para cumprir uma ordem dura e sem espaço para redenção: destruir um deus menor corrompido pelo Fullgor. O alvo era <strong>Eucharion</strong>, Deus da Gratidão, cuja virtude foi levada ao extremo até se transformar em dívida, culpa e sacrifício compulsório.</p>
<p>Em Santa Graça, cidade erguida sobre milagres reais, os personagens testemunharam como a gratidão deturpada podia arruinar vidas. No centro desse fanatismo estava Lysenne, campeã de Eucharion, uma elfa marcada pela queda de Lenórienn. No templo, os heróis enfrentaram a forma final de Eucharion: um coração divino pulsante, tomado pelo Fullgor.</p>
<p>Com a queda de uma divindade, ficou claro: o Fullgor avança não pela força, mas explorando virtudes. Para enfrentá-lo, será preciso compreender o próprio passado.</p>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;font-style:italic">Poucas coisas superam criar, nomear e descrever, na antiga revista Tormenta em 2003, os Reinos dos Deuses. Tanna-Toh, Deusa do Conhecimento, padroeira das artes, cultura e civilização, merecia um lar à altura. Terápolis seria uma megalópole planetária onde a arquitetura não foi construída — ela apenas surge. Toda escrita é legível, toda informação circula, o conhecimento permeia o ar como lei invisível.<br /><span style="font-weight:bold;color:#800000">— Marcelo Cassaro, caixa “Reino de Tanna-Toh” (p. 3)</span></blockquote>
<h3>Resumo da Aventura</h3>
<p>Procurados pelo espírito de Thalgrimm, os heróis recebem uma missão incomum mesmo para os padrões desta campanha: não apenas lutar por Arsenal, mas <strong>testemunhar seu passado</strong>. Acessar memórias capazes de revelar a verdade sobre o Fullgor e o destino que ameaça Arton. Para alcançá-las é preciso viajar ao <strong>Reino de Tanna-Toh</strong>, onde todo conhecimento é registrado e nenhuma verdade permanece oculta.</p>
<p>A jornada começa em uma antiga ruína dedicada à Deusa do Conhecimento, onde um portal planar esquecido ainda pulsa com poder divino. Do outro lado aguarda <strong>Terápolis</strong>: cidades vazias, ermos de pedra, criaturas mais astutas do que deveriam ser e sociedades que cobram caro por cada informação concedida. Ao final, os heróis alcançam a <strong>Biblioteca dos Planos</strong>, onde livros defendem seus segredos e um tomo sagrado guarda os segredos de Sillaria.</p>
<p><em>A memória é o caminho. E a verdade, o próximo campo de batalha.</em></p>
<ul>
  <li>Perigos desta edição: @UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33RuinaLembra]{A Ruína que Lembra (ND 13)}, @UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33SelvaDePedr]{Selva de Pedra (ND 13)}, @UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33CartorioCom]{O Cartório da Compreensão}, @UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33TomosInfini]{Tomos Infinitos (ND 13)} e @UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33BatalhasHis]{Batalhas Históricas (ND 13)}.</li>
</ul>`
  },
  {
    _id: 'p33Parte1Portal1',
    name: '2. Parte 1 — O Portal Guardado',
    sort: 200000,
    content: `<h2>Parte 1: O Portal Guardado</h2>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;font-style:italic">Depois, não haverá mais ignorância para protegê-los do verdadeiro conhecimento.<br /><span style="font-weight:bold;color:#800000">— Thalgrimm (p. 5)</span></blockquote>
<h3>Cena 1 — Ecos do Mundo Morto (p. 5–6)</h3>
<p>O silêncio chega antes dele. Não há vento, nem presságio visível. Apenas a sensação incômoda de que algo foi decidido longe dali, e agora cobra execução. Então a figura de Thalgrimm se forma, sólida demais para ser lembrança, opaca demais para ser vida. O fantasma do anão não traz cumprimentos.</p>
<p>— <em>Chegamos a esse ponto</em> — diz, sem elevar a voz. — <em>O que falta saber já não pode ser ignorado.</em></p>
<p>Ele revela o plano: alcançar a Biblioteca dos Planos, em Terápolis, e o tomo que não ensina — mostra. <em>“Não busquem conforto no que verão. Não há justiça no passado. Apenas fatos. Eles não se importam com quem os testemunha.”</em></p>
<p>Os personagens podem perguntar sobre Santa Graça, sobre o Fullgor, sobre Terápolis, a Biblioteca dos Planos, a jornada de Arsenal e a localização da ruína; as respostas estão na íntegra nas p. 5–6. Com as instruções de Thalgrimm, um teste de <strong>Religião ou Sobrevivência (CD 20)</strong> revela a localização das ruínas; o teletransporte exige <strong>Misticismo CD 40</strong> (local nunca visitado, conhecido a partir de descrição) e falhar custa um dia extra de viagem, com <strong>Sobrevivência CD 25</strong>.</p>
<p>Os heróis recebem <strong>T$ 5000 em itens alquímicos e poções mágicas</strong>. A Igreja de Arsenal fornece o bastão de estanho (T$ 1.000) caso alguém aprenda <em>Viagem Planar</em>. A sílfide Liriavel não pode ajudar plenamente desta vez: conjura apenas magias até 3º círculo.</p>
<h3>Cena 2 — A Ruína que Lembra (p. 7)</h3>
<p>@UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33RuinaLembra]{A Ruína que Lembra (Perigo Complexo ND 13)}: acumular <strong>4 sucessos antes de 3 falhas</strong>. Cada teste exige também <strong>Vontade CD 28</strong> contra a pressão mental do templo (falha deixa o personagem frustrado). <strong>Religião CD 30</strong> conta como dois sucessos. Mesmo com 3 falhas, os personagens chegam ao destino. Role 1d20 por semana de espera (+1 por rolagem após a primeira): um resultado 20 atrai um encontro aleatório.</p>
<h3>Cena 3 — O Guardião do Portal (p. 8–9)</h3>
<p>Um elemental da terra <strong>tanaloom</strong> está mesclado às ruínas da câmara. Percebê-lo antes do ataque exige <strong>Percepção CD 40</strong>. Use a ficha de <em>Tanalomm</em> (Ameaças de Arton, p. 99). O guardião pode ser derrotado em combate ou detido por <strong>Perícias Úteis</strong>: com sucesso em três testes (pelo menos um de <strong>Religião</strong>), cada um gastando uma <strong>ação padrão</strong>, o tanaloom cessa de lutar e volta a ser parte das ruínas.</p>
<ul>
  <li><strong>Conhecimento ou Misticismo CD 28:</strong> a criatura é um tanaloom, um dos maiores elementais de terra conhecidos.</li>
  <li><strong>Diplomacia CD 28:</strong> revelar que a missão envolve registro, testemunho e verdade perdida, não saque ou profanação (devotos de Tanna-Toh: +5).</li>
  <li><strong>Guerra ou Intuição CD 20:</strong> elementais são caóticos, mas este segue o propósito claro de proteger o portal.</li>
  <li><strong>Intuição CD 28:</strong> o tanaloom reage quando vocês falam, avaliando suas palavras.</li>
  <li><strong>Misticismo CD 28:</strong> o guardião está sob encantos poderosos; <em>Dissipar Magia</em> pode cancelá-los (mas não necessariamente acalmá-lo).</li>
  <li><strong>Percepção CD 20:</strong> símbolos sagrados de Tanna-Toh entalhados na criatura (+5 para devotos) • <strong>Percepção CD 25:</strong> sinais de hesitação e mudanças no “ritmo” do guardião.</li>
  <li><strong>Religião CD 20:</strong> a criatura pode ter sido invocada e aprisionada aqui • <strong>Religião CD 25:</strong> ritos e cânticos a Tanna-Toh parecem acalmá-lo (+5 para devotos).</li>
</ul>
<p>Se libertado do encanto por <em>Dissipar Magia</em>, o tanaloom segue furioso, mas há chance de <strong>5-6 em 1d6 por rodada</strong> de ele desaparecer entre as frestas. Derrotado, deixa <strong>2d4 doses de éter elemental (ácido)</strong>, CD 28 para extrair.</p>`
  },
  {
    _id: 'p33Parte2Cidade1',
    name: '3. Parte 2 — Cidade sem Fim',
    sort: 300000,
    content: `<h2>Parte 2: Cidade sem Fim</h2>
<h3>Cena 1 — A Selva de Pedra (p. 10–11)</h3>
<p><em>Este não é um erro da cidade. É o que acontece quando a civilização é deixada sozinha.</em></p>
<p>@UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33SelvaDePedr]{Selva de Pedra (Perigo Complexo ND 13)}: acumular <strong>5 sucessos antes de 3 falhas</strong>. A primeira falha impõe –2 em Percepção e Furtividade até o fim do perigo; a segunda provoca uma emboscada (<strong>10d6+10</strong> de dano de perfuração em cada personagem); a terceira é falha total e leva a uma rota não pretendida. O quarto sucesso revela um <strong>tesouro de ND 12</strong>.</p>
<h3>Cena 2 — O Cartório da Compreensão (p. 11)</h3>
<p>@UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33CartorioCom]{O Cartório da Compreensão}: não há teste único, e sim um <strong>Registro de Intenção</strong> com três campos obrigatórios (Propósito, Responsabilidade e Finalidade), cada um declarado por um personagem diferente. Declarações vagas são recusadas; o custo da Responsabilidade é real (segredo pessoal, penalidade de –2 em uma perícia até o fim da Parte 2 ou entrega de um consumível). Com <strong>3 sucessos</strong>, os declarantes recebem +2 nos próximos testes sociais em Terápolis. Recusar-se a responder ativa a segurança: <strong>1d4 inevitáveis</strong> atacam.</p>
<h3>Cena 3 — A Patrulha da Ordem Registrada (p. 12)</h3>
<p>A Patrulha da Ordem Registrada é formada por construtos celestiais conhecidos como inevitáveis, modelo <strong>probo</strong> — descritos em detalhe no acessório <em>Deuses de Arton</em> (p. 279) e com ficha no fim desta aventura. O encontro canônico é <strong>probo x3 (p. 21)</strong>: @UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33ProboPatrul]{Probo (ND 11)}.</p>
<p>Antes do combate, os probos exigem registro: qualquer tentativa de burlar a ordem é tratada como infração. Um probo analisa suspeitos, lê direitos e nega recursos — cada habilidade gasta movimento e mana, e uma criatura só pode ter uma habilidade negada por vez.</p>`
  },
  {
    _id: 'p33Parte3Biblio1',
    name: '4. Parte 3 — A Biblioteca dos Planos',
    sort: 400000,
    content: `<h2>Parte 3: A Biblioteca dos Planos</h2>
<h3>Cena 1 — O Panteão (p. 13)</h3>
<p>Diante das estátuas dos padroeiros, cada devoto tem direito a um único teste de <strong>Religião (CD 10)</strong>, que concede a todos os personagens uma bênção. A bênção depende da divindade; efeitos iguais se acumulam e valem <strong>somente na Biblioteca</strong>:</p>
<ul>
  <li><strong>Lena, Thyatis, Valkaria:</strong> todos recuperam PV em quantidade igual ao dobro do resultado do teste.</li>
  <li><strong>Kallyadranoch, Tenebra, Wynna:</strong> todos recuperam PM em quantidade igual ao resultado do teste.</li>
  <li><strong>Hyninn, Sszzaas, Tanna-Toh:</strong> todos recebem +2 em testes de perícias (exceto combate) na Biblioteca.</li>
  <li><strong>Arsenal, Megalokk, Thwor:</strong> todos recebem +2 em testes de ataque na Biblioteca.</li>
  <li><strong>Allihanna, Lin-Wu, Oceano:</strong> todos recebem +5 em testes de resistência na Biblioteca.</li>
  <li><strong>Azgher, Khalmyr, Marah:</strong> todos recebem +5 na Defesa na Biblioteca.</li>
  <li><strong>Aharadak, Nimb:</strong> todos recebem um bônus de +1d4+4 para somar a uma única rolagem por cena na Biblioteca.</li>
</ul>
<h3>Cena 2 — Tomos Infinitos (p. 13–14)</h3>
<p>@UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33TomosInfini]{Tomos Infinitos (Perigo Complexo ND 13)}: acumular <strong>5 sucessos antes de 3 falhas</strong>. A primeira falha deixa o personagem que testou <em>desprevenido</em> na próxima cena; a segunda deixa todos os outros desprevenidos; a terceira deixa todos desprevenidos e <em>esmorecidos</em>. Mesmo na falha total, a história continua — com consequências.</p>
<h3>Cena 3 — Encontro Bárbaro (p. 14–15)</h3>
<p>@UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33KluncBarbar]{Klunc, o Bárbaro (ND 13)} escapou das páginas de <em>Guerra Artoniana</em>. O grupo pode substituí-lo por qualquer outro encontro de <strong>ND 12 a 14</strong>. Com sucesso em pelo menos <strong>três testes diferentes</strong> de Perícias Úteis (ações livres, apenas uma por turno), Klunc é convencido a parar de lutar.</p>
<ul>
  <li><strong>Atuação CD 20:</strong> fingir ser um amigo de Klunc, novo ou antigo.</li>
  <li><strong>Conhecimento CD 25:</strong> recordar e invocar os nomes dos companheiros de Klunc (Lothar, Nargom, Kadeen, Lady Ayleth...), acalmando sua confusão.</li>
  <li><strong>Diplomacia CD 25:</strong> convencer Klunc de que os livros não podem machucá-lo.</li>
  <li><strong>Enganação CD 20:</strong> levá-lo a acreditar que existe uma missão (ou refeição) épica aguardando em outro lugar.</li>
  <li><strong>Guerra CD 20:</strong> reconhecer ou recordar a tática favorita de Klunc: quebrar a arma do oponente.</li>
  <li><strong>Intimidação:</strong> qualquer tentativa de usar esta perícia anula um sucesso — e demonstra burrice ainda maior que Klunc.</li>
  <li><strong>Intuição 20:</strong> perceber quando Klunc está mais confuso que furioso, escolhendo o momento certo para falar.</li>
</ul>
<p>Qualquer oferta de presunto, real ou ilusório, oferece <strong>+5</strong> em testes de perícias sociais contra ele. Derrotado, Klunc desaparece sem deixar tesouro: torna-se névoa e volta para o livro de onde saiu.</p>`
  },
  {
    _id: 'p33Parte4Histor1',
    name: '5. Parte 4 — História Viva',
    sort: 500000,
    content: `<h2>Parte 4: História Viva</h2>
<h3>Cena 1 — Batalhas Históricas (p. 16)</h3>
<p><em>Cada falha materializa história. Cada sucesso a encerra. Aqui, não basta vencer conflitos — é preciso impedir que recomecem.</em></p>
<p>@UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33BatalhasHis]{Batalhas Históricas (Perigo Complexo ND 13)}: acumular <strong>4 sucessos antes de 3 falhas</strong>. Cada falha materializa um encontro de <strong>ND 10+1d4</strong>. Mesmo em falha total os personagens seguem para a cena seguinte — aqueles que sobreviverem. O quarto sucesso leva à câmara central, onde a presença do Tomo da Memória se faz sentir.</p>
<h3>Cena 2 — Deusa do Saber (p. 17–19)</h3>
<p>A câmara se abre como um espaço de conclusão religiosa: piso de mármore azul-profundo, afrescos em ouro pálido narrando eras inteiras e, no centro, sobre um altar simples demais para o que guarda, o <strong>Tomo da Memória</strong> — aberto, com páginas vibrando de poder contido.</p>
<p>Uma anciã de mantos claros e cajado antigo surge: é Tanna-Toh em pessoa. <em>“Chegaram longe — diz, sem solenidade. — E chegaram no momento certo.”</em> Ela responde às perguntas do grupo (p. 17–18), explica que o Fullgor não odeia os deuses, mas o <strong>vínculo</strong> entre divindades e devotos, e avisa: <em>“O Tomo não distingue morte real de morte lembrada; quando a consciência se rompe dentro da memória, não há fio para puxá-la de volta.”</em></p>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;font-style:italic">Assim será, pois são merecedores. Mesmo em missão de armas, você leva a palavra, combate a ignorância, a mentira. Você porta meu símbolo para que eu seja testemunha. Quando desafiar o Fullgor de frente, estarei com você e seus companheiros. Eu os abençoo.<br /><span style="font-weight:bold;color:#006400">— Tanna-Toh (p. 19)</span></blockquote>
<p><strong>Bênção de Tanna-Toh:</strong> nas próximas aventuras, durante uma cena, cada personagem pode escolher receber a magia <em>Mente Divina</em> com seus aprimoramentos máximos (+4 nos três atributos mentais).</p>
<p><strong>Restauração por registro:</strong> Tanna-Toh ressuscita um personagem que tenha morrido em Terápolis — uma única vez, como cortesia a Arsenal (<em>“Farei isso como cortesia a Arsenal, e apenas uma vez”</em>).</p>`
  },
  {
    _id: 'p33TomoConclusa1',
    name: '6. Tomo da Memória e Conclusão',
    sort: 600000,
    content: `<h2>Cena 3 — O Tomo da Memória (p. 19–20)</h2>
<p>O Tomo da Memória brilha e espera. O Mestre pode encerrar a aventura aqui, reservando a descrição do destino para a próxima sessão, ou usar a tabela de visões para uma cena mais longa: cada personagem testemunha brevemente uma cena (<strong>role 1d6</strong>) e faz um teste. Em caso de sucesso, adquire aprendizado valioso e conquista uma vantagem mecânica na próxima aventura.</p>
<p>Tabela: @UUID[Compendium.compendios-para-t20.rt20-033-tabelas.RollTable.fld33TabVisaoTom]{Visões do Tomo da Memória (1d6)}.</p>
<ul>
  <li><strong>1 — A Primeira Cidade:</strong> Conhecimento ou Religião (CD 28) — +5 em testes de Intuição e Vontade.</li>
  <li><strong>2 — Chamado às Armas:</strong> Guerra ou Nobreza (CD 28) — uma vez na próxima aventura, repete um teste de resistência falho.</li>
  <li><strong>3 — O Labirinto Que Ri:</strong> Investigação ou Ladinagem (CD 28) — +5 em testes para evitar armadilhas, ilusões e ser surpreendido.</li>
  <li><strong>4 — Aliança do Caos:</strong> Sobrevivência ou Intuição (CD 28) — uma vez, rola novamente uma falha em um teste.</li>
  <li><strong>5 — Império Renascido:</strong> Conhecimento ou Vontade (CD 28) — uma vez, ignora um dano que o levaria a 0 PV ou menos.</li>
  <li><strong>6 — Horror Aberrante:</strong> Misticismo ou Vontade (<strong>CD 30</strong>) — uma vez, ignora por completo um efeito que exige teste de Vontade.</li>
</ul>
<h2>Conclusão (p. 20)</h2>
<p>Cada passo adiante dentro da memória revela que a história de Arton é feita de escolhas irreversíveis — e que o Fullgor se alimenta exatamente do que deveria proteger os mortais. O grupo retorna com a memória intacta: <em>vocês não sairão iguais</em>.</p>
<p>Os heróis chegam ao <strong>14º nível</strong>. A campanha continua em <strong>Mundo de Arsenal</strong>, a próxima aventura de Fúlgor dos Deuses.</p>
<p>Ferramenta de mesa: @UUID[Compendium.compendios-para-t20.rt20-033-macros.Macro.fld33MacroVisita]{Visita à Memória — Perigos &amp; Visões (Edição 33)}.</p>`
  },
  {
    _id: 'p33NpcsCriatura1',
    name: '7. NPCs e Criaturas',
    sort: 700000,
    content: `<h2>NPCs e Criaturas (p. 21–22)</h2>
<h3>@UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33ProboPatrul]{Probo} — Construto (inevitável) Médio, ND 11</h3>
<ul>
  <li><strong>Iniciativa</strong> +7, <strong>Percepção</strong> +13, visão no escuro • <strong>Deslocamento</strong> 9m (6q).</li>
  <li><strong>Defesa</strong> 40, Fort +16, Ref +9, Von +22; <strong>PV</strong> 550, <strong>PM</strong> 58.</li>
  <li><strong>Resistências:</strong> cura acelerada 5, imunidade a frio, redução de dano 10, resistência a magia +5.</li>
  <li><strong>Corpo a Corpo</strong> Espada bastarda sagrada x3 +26 (1d10+23, 19, mais 2d6 frio).</li>
  <li><strong>Habilidades:</strong> Analisar Suspeito (Completa), Ler seus Direitos (Movimento, 3 PM), Negar Recurso (Movimento, 3 PM).</li>
  <li><strong>Magias</strong> (como um clérigo de 11º nível): Disfarce Ilusório, Dissipar Magia, Imobilizar, Silêncio.</li>
  <li><strong>For</strong> 5, <strong>Des</strong> 2, <strong>Con</strong> 3, <strong>Int</strong> 0, <strong>Sab</strong> 3, <strong>Car</strong> 1 • <strong>Perícias</strong> Conhecimento +9, Diplomacia +10, Intuição +10, Misticismo +9, Nobreza +9, Religião +10.</li>
  <li><strong>Equipamento</strong> Espada bastarda sagrada, loriga segmentada • <strong>Tesouro</strong> Nenhum.</li>
</ul>
<h3>@UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33KluncBarbar]{Klunc, o Bárbaro} — Humanoide (humano) Grande, ND 13</h3>
<ul>
  <li><strong>Iniciativa</strong> +11, <strong>Percepção</strong> +13 • <strong>Deslocamento</strong> 6m (4q) • token 2x2.</li>
  <li><strong>Defesa</strong> 42, Fort +26, Ref +13, Von +20; <strong>PV</strong> 410; <strong>redução de dano 15</strong>.</li>
  <li><strong>Corpo a Corpo</strong> Machado de guerra energético x3 +38 (3d6+35 essência, x3).</li>
  <li><strong>Habilidades:</strong> Amigo de Klunc (Livre, 1×/dia), Klunc mais Klunc (Movimento, Colossal), Klunc não morre (Reação, 1×/cena), Klunc quebra, Klunk quase Ogro.</li>
  <li><strong>For</strong> 11, <strong>Des</strong> 1, <strong>Con</strong> 8, <strong>Int</strong> -3, <strong>Sab</strong> 1, <strong>Car</strong> -1 • <strong>Perícias</strong> Atletismo +26, Intimidação +14.</li>
  <li><strong>Equipamento</strong> Armadura completa de adamante defensora, machado de guerra aumentado energético magnífico • <strong>Tesouro</strong> Nenhum.</li>
</ul>
<p><strong>Criaturas citadas sem ficha nesta edição:</strong> Tanalomm (Ameaças de Arton, p. 99), Thalgrimm Espírito Vigilante, Tanna-Toh e a sílfide Liriavel.</p>`
  }
];

async function injectJournals() {
  console.log('\n--- Injetando Diário da Edição 33 em rt20-033-diarios ---');
  const db = await openHierarchicalPack('rt20-033-diarios');

  const journalDoc = {
    _id: JOURNAL_ID,
    name: 'Fúlgor dos Deuses — Edição 33: Visita à Memória',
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
// 3. TABELAS DE ROLAGEM (rt20-033-tabelas)
// ============================================================================

const TABLE_ID = 'fld33TabVisaoTom';

const VISION_RESULTS = [
  {
    id: 'res33Visoes00001',
    name: 'A Primeira Cidade',
    range: [1, 1],
    text:
      'A visão passa como um corte na memória. Navios de cristal tocam um litoral verde, mãos divinas se afastam da água, torres élficas sobem com a certeza de quem acredita ser eterno. Então o tempo acelera: aulas dadas aos humanos, olhares altivos, muros fechados. O céu escurece sob um eclipse e, num instante impossível, um bugbear solitário atravessa Lenórienn em chamas. Gritos, alianças monstruosas, estandartes negros. A cidade cai. O mundo segue. Por fim, elfos famintos marcham como sombras rumo ao norte, enquanto uma deusa acorrentada baixa os olhos. A cena se desfaz, mas o gosto de perda permanece — antigo, amargo, incurável.',
    test:
      'Conhecimento ou Religião (CD 28). O personagem compreende como a arrogância precede a ruína. Recebe +5 em testes de Intuição e Vontade.'
  },
  {
    id: 'res33Visoes00002',
    name: 'Chamado às Armas',
    range: [2, 2],
    text:
      'A memória se abre para pedra e silêncio. Uma montanha se ergue, austera, então o olhar atravessa rocha como se fosse ar. Túneis se multiplicam em todas as direções, infinitos, vivos, iluminados por fornalhas e fungos luminescentes. Cidadelas surgem e desaparecem no avanço do tempo: salões de honra, conselhos murmurados, um povo que escolhe o subterrâneo não por medo, mas por previsão. Um juramento ecoa — pesado, inquebrável — e crava nas almas como muralha. Depois, guerra. Trolls em maré interminável, aço contra carne, anos de perda. Ao final, vitória sem júbilo. A pedra permanece. A história segue.',
    test:
      'Guerra ou Nobreza (CD 28). O personagem internaliza o espírito aguerrido do povo anão. Uma vez na próxima aventura, pode repetir um teste de resistência falho.'
  },
  {
    id: 'res33Visoes00003',
    name: 'O Labirinto Que Ri',
    range: [3, 3],
    text:
      'A lembrança surge em corredores que não deveriam existir. Pedra sobre pedra, portas demais, ângulos errados. Um hynne sorri enquanto alguém morre longe dali. Armadilhas se armam sozinhas; enigmas se reescrevem quando parecem resolvidos. A masmorra cresce como cidade viva, respirando ganância e riso contido. Vê-se um nobre cair, um deus aprovar, um labirinto receber bênção — e se tornar infinito. Portais piscam pelo mundo, sugando curiosos. Alguns escapam, carregando histórias; muitos ficam, virando decoração. No centro, Rodleck Leverick passa disfarçado, contando moedas e mentiras, satisfeito.',
    test:
      'Investigação ou Ladinagem (CD 28). O personagem aprende a pensar como uma armadilha. Recebe +5 em testes para evitar armadilhas, ilusões e ser surpreendido.'
  },
  {
    id: 'res33Visoes00004',
    name: 'Aliança do Caos',
    range: [4, 4],
    text:
      'A cena irrompe em movimento incessante. Florestas esmagadas por marchas, ruínas humanas reinventadas da noite para o dia, torres tortas cheias de engrenagens que rangem — e funcionam. Um estandarte tremula. O nome de Thwor ecoa como ordem e maldição; vê-se uma queda em fogo e, logo depois, sua ascensão divina, distante, indiferente. Cidades andam. Força decide tudo. Entre chefes rivais, acordos são selados e traídos no mesmo fôlego. O continente não conhece repouso. Lamnor não dorme — se rearranja, esperando o próximo punho forte o bastante para chamá-la de império.',
    test:
      'Sobrevivência ou Intuição (CD 28). O personagem entende a lógica do caos goblinoide organizado. Uma vez na próxima aventura, pode rolar novamente uma falha em um teste, aceitando o novo resultado.'
  },
  {
    id: 'res33Visoes00005',
    name: 'Império Renascido',
    range: [5, 5],
    text:
      'A memória acende em cores e aço. Ilhas serenas curvam sob ventos rituais, espadas katana reluzem em pátios de honra — e então o céu rasga. A Tormenta cai como um deus faminto, devora templos, distorce montanhas, faz do lar um pesadelo vivo. Um imperador ergue o último gesto e desaparece em luz, salvando fragmentos que acordam longe, em Valkaria. Anos passam num piscar: exílio, disciplina, a teimosia de preservar nomes e gestos. Depois, a guerra impossível: dragões, deuses, heróis. A tempestade recua. A ilha respira. Crianças voltam a pisar a terra ferida, cidades renascem, lâminas são erguidas.',
    test:
      'Conhecimento ou Vontade (CD 28). O personagem testemunha a determinação de um povo destruído. Uma vez na próxima aventura, pode ignorar um dano que o levaria a 0 PV ou menos.'
  },
  {
    id: 'res33Visoes00006',
    name: 'Horror Aberrante',
    range: [6, 6],
    text:
      'A visão chega sem bordas. O céu sangra, e o sangue corrói. Demônios-insetos descem como ideias erradas que nunca deveriam ter existido. Uma ilha inteira grita e desaparece. Depois, outras manchas vermelhas brotam pelo mundo, crescendo como feridas que pensam. Pessoas mudam, deuses se maculam, a realidade aprende a doer. Por um instante impossível, vê-se além: um universo que devorou a si mesmo, consciente, faminto, avançando por curiosidade. Um Lorde cai, um Coração se parte — e a chuva cessa, só uma vez. A memória se fecha com um sussurro inevitável, repetido como verdade matemática: no fim, tudo será lefeu.',
    test:
      'Misticismo ou Vontade (CD 30). O personagem encara o horror aberrante sem desviar o olhar. Uma vez na próxima aventura, pode ignorar por completo um efeito que exige teste de Vontade.'
  }
];

async function injectTables() {
  console.log('\n--- Injetando Tabelas de Rolagem da Edição 33 em rt20-033-tabelas ---');
  const db = await openHierarchicalPack('rt20-033-tabelas');

  for await (const [oldResKey] of db.iterator({
    gte: `!tables.results!${TABLE_ID}.`,
    lte: `!tables.results!${TABLE_ID}.\uffff`
  })) {
    await db.del(oldResKey);
  }

  const tableDoc = {
    _id: TABLE_ID,
    name: 'Visões do Tomo da Memória (Edição 33)',
    folder: null,
    sort: 500000,
    formula: '1d6',
    img: SYSTEM_ICONS + 'itens/gerais/tomo-hermetico.webp',
    description:
      '<p>Cada personagem testemunha brevemente uma cena (role 1d6) e faz um teste. Em caso de sucesso, adquire aprendizado valioso e conquista uma vantagem mecânica na próxima aventura (p. 19–20). Atenção: o resultado 6 tem <strong>CD 30</strong>; os demais, CD 28.</p>',
    results: VISION_RESULTS.map(r => r.id),
    replacement: true,
    displayRoll: true,
    flags: {},
    _stats: statsHeader
  };

  await db.put(`!tables!${TABLE_ID}`, tableDoc);
  for (const r of VISION_RESULTS) {
    await db.put(`!tables.results!${TABLE_ID}.${r.id}`, {
      _id: r.id,
      _dbKey: `!tables.results!${TABLE_ID}.${r.id}`,
      type: 'text',
      name: r.name,
      img: 'icons/svg/d20-black.svg',
      description: `<p>${r.text}</p><p><strong>Teste:</strong> ${r.test}</p>`,
      text: r.text,
      weight: 1,
      range: r.range,
      drawn: false,
      flags: {},
      _stats: statsHeader
    });
  }
  console.log(`✓ Tabela "${tableDoc.name}" salva com ${VISION_RESULTS.length} resultados.`);
  await db.close();
}
// ============================================================================
// 4. MACROS (rt20-033-macros)
// ============================================================================

const MACRO_ID = 'fld33MacroVisita';

const macroScript = `/**
 * Visita à Memória — RT20-033 (Fúlgor dos Deuses, Edição 33)
 * Rastreador de perigos complexos (contadores de sucesso/falha), botão dos
 * "2 sucessos" de Religião CD 30 (A Ruína que Lembra) e rolagem 1d6 das
 * visões do Tomo da Memória. Compatível com Foundry VTT v12, v13 e v14.
 */
const FLAG_KEY = "fullgor33Visita";
const PERIGOS = {
  ruina: { nome: "A Ruína que Lembra", suc: 4, fal: 3 },
  selva: { nome: "Selva de Pedra", suc: 5, fal: 3 },
  tomos: { nome: "Tomos Infinitos", suc: 5, fal: 3 },
  batalhas: { nome: "Batalhas Históricas", suc: 4, fal: 3 }
};
const FALHAS = {
  ruina: [
    "1ª falha: encontro aleatório (tabela Terreno: Subterrâneo, Ameaças de Arton p. 427, +70 por patamar Campeão).",
    "2ª falha: novo encontro aleatório; a pressão mental do templo deixa o personagem frustrado (Vontade CD 28).",
    "3ª falha: falha total — o grupo ainda chega à câmara do portal, frustrado."
  ],
  selva: [
    "1ª falha: território monitorado — todos sofrem -2 em Percepção e Furtividade até o fim do perigo.",
    "2ª falha: emboscada — cada personagem sofre 10d6+10 pontos de dano de perfuração.",
    "3ª falha: falha total — cercados e perseguidos, os heróis escapam por pouco e acabam em uma rota não pretendida."
  ],
  tomos: [
    "1ª falha: o personagem que testou fica desprevenido durante a próxima cena.",
    "2ª falha: todos os outros personagens também ficam desprevenidos na próxima cena.",
    "3ª falha: falha total — todos ficam desprevenidos e esmorecidos na próxima cena."
  ],
  batalhas: [
    "1ª falha: um encontro de ND 10+1d4 se materializa.",
    "2ª falha: outro encontro de ND 10+1d4 se materializa.",
    "3ª falha: falha total — só os sobreviventes seguem para a cena seguinte."
  ]
};
const SUCESSOS = {
  ruina: [
    "Sucesso: o grupo avança pelos setores colapsados do templo.",
    "Religião CD 30 (inscrições arcaicas) conta como dois sucessos e revela o guardião da câmara."
  ],
  selva: [
    "1º: rota estável, evitando os piores colapsos.",
    "2º: criaturas locais recuam, reconhecendo o grupo como ameaça.",
    "3º: um eixo urbano funcional é encontrado.",
    "4º: tesouro de ND 12 no covil dos predadores.",
    "5º: rota livre e desimpedida para a Biblioteca dos Planos."
  ],
  tomos: [
    "1º: alas seguras identificadas (títulos mais descritivos).",
    "2º: um assistente menor oferece orientação silenciosa.",
    "3º: os chamados das estantes enfraquecem.",
    "4º: um atalho catalogado é encontrado.",
    "5º: o grupo atravessa as prateleiras preservando identidade, tempo e propósito."
  ],
  batalhas: [
    "1º: alas frias, com conflitos já plenamente registrados.",
    "2º: selos de contenção se reforçam no caminho escolhido.",
    "3º: um corredor silencioso surge.",
    "4º: a câmara central é alcançada — o Tomo da Memória se faz sentir."
  ]
};
const VISOES = [
  { r: 1, nome: "A Primeira Cidade", teste: "Conhecimento ou Religião (CD 28)", vantagem: "Recebe +5 em testes de Intuição e Vontade." },
  { r: 2, nome: "Chamado às Armas", teste: "Guerra ou Nobreza (CD 28)", vantagem: "Uma vez na próxima aventura, pode repetir um teste de resistência falho." },
  { r: 3, nome: "O Labirinto Que Ri", teste: "Investigação ou Ladinagem (CD 28)", vantagem: "Recebe +5 em testes para evitar armadilhas, ilusões e ser surpreendido." },
  { r: 4, nome: "Aliança do Caos", teste: "Sobrevivência ou Intuição (CD 28)", vantagem: "Uma vez na próxima aventura, pode rolar novamente uma falha em um teste." },
  { r: 5, nome: "Império Renascido", teste: "Conhecimento ou Vontade (CD 28)", vantagem: "Uma vez na próxima aventura, pode ignorar um dano que o levaria a 0 PV ou menos." },
  { r: 6, nome: "Horror Aberrante", teste: "Misticismo ou Vontade (CD 30)", vantagem: "Uma vez na próxima aventura, pode ignorar por completo um efeito que exige teste de Vontade." }
];

function estadoAtual() {
  const bruto = game.user.getFlag("world", FLAG_KEY) || {};
  const perigo = PERIGOS[bruto.perigo] ? bruto.perigo : "ruina";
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
  return "<strong>" + cfg.nome + "</strong> — Sucessos: " + p.suc + "/" + cfg.suc + " " +
    marcadores(p.suc, cfg.suc) + "· Falhas: " + p.fal + "/" + cfg.fal + " " + marcadores(p.fal, cfg.fal);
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
    "<p><label>Perigo: <select name='fullgor33Perigo'>" + opcoesHtml(p) + "</select></label></p>" +
    "<p><small>A Ruína que Lembra: cada teste exige também Vontade CD 28; Religião CD 30 vale dois sucessos. " +
    "Selva de Pedra e Tomos Infinitos usam 5 x 3; Batalhas Históricas, 4 x 3.</small></p>" +
    "</form>";
}

async function publicar(texto) {
  await ChatMessage.create({
    content: "<div style='border:2px solid #4a148c;padding:8px;border-radius:6px;'>" + texto + "</div>"
  });
}

function lerPerigo(form, atual) {
  const raiz = form && form.querySelector ? form : (form && form[0] ? form[0] : null);
  if (!raiz || !raiz.querySelector) return atual;
  const campo = raiz.querySelector("[name='fullgor33Perigo']");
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

  if (tipo === "visao") {
    const rolagem = await new Roll("1d6").evaluate();
    const visao = VISOES.filter(function (v) { return v.r === rolagem.total; })[0] || VISOES[0];
    if (rolagem.toMessage) {
      await rolagem.toMessage({ flavor: "Visões do Tomo da Memória — " + visao.nome });
    }
    await publicar("<p><strong>Visão " + visao.r + " — " + visao.nome + "</strong></p>" +
      "<p><strong>Teste:</strong> " + visao.teste + "</p>" +
      "<p><strong>Vantagem:</strong> " + visao.vantagem + "</p>");
    return;
  }

  if (tipo === "dois" && p.perigo !== "ruina") {
    await publicar("<p><strong>2 sucessos</strong> valem apenas em <em>A Ruína que Lembra</em> " +
      "(Religião CD 30, inscrições em idiomas arcaicos). Perigo atual: " + cfg.nome + ".</p>");
    return;
  }

  if (tipo === "fal") {
    p.fal = Math.min(cfg.fal, p.fal + 1);
    await game.user.setFlag("world", FLAG_KEY, p);
    let texto = "<p>" + resumoTexto(p) + "</p>";
    texto += "<p><strong>Falha " + p.fal + ":</strong> " + FALHAS[p.perigo][p.fal - 1] + "</p>";
    if (p.fal >= cfg.fal) {
      texto += "<p style='color:#b71c1c'><strong>Falha total:</strong> a cena continua com as consequências acima.</p>";
    }
    await publicar(texto);
    return;
  }

  const passo = tipo === "dois" ? 2 : 1;
  p.suc = Math.min(cfg.suc, p.suc + passo);
  await game.user.setFlag("world", FLAG_KEY, p);

  let texto = "<p>" + resumoTexto(p) + "</p>";
  texto += "<p><strong>+" + passo + " sucesso" + (passo > 1 ? "s" : "") + ".</strong></p>";
  if (p.perigo !== "ruina" && SUCESSOS[p.perigo][p.suc - 1]) {
    texto += "<p><em>" + SUCESSOS[p.perigo][p.suc - 1] + "</em></p>";
  }
  if (p.suc >= cfg.suc) {
    texto += "<p style='color:#1b5e20'><strong>Perigo superado!</strong></p>";
  }
  await publicar(texto);
}

const dialogoHtml = conteudoDialogo(estadoAtual());

if (foundry && foundry.applications && foundry.applications.api && foundry.applications.api.DialogV2) {
  foundry.applications.api.DialogV2.wait({
    window: { title: "Visita à Memória — Perigos & Visões (Edição 33)" },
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
        action: "dois",
        icon: "fas fa-book-open",
        label: "2 Sucessos (Religião CD 30)",
        callback: function (event, button) {
          return acao("dois", button ? button.form : null);
        }
      },
      {
        action: "visao",
        icon: "fas fa-dice-d6",
        label: "Visão (1d6)",
        callback: function (event, button) {
          return acao("visao", button ? button.form : null);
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
    title: "Visita à Memória — Perigos & Visões (Edição 33)",
    content: dialogoHtml,
    buttons: {
      suc: { icon: "<i class='fas fa-plus'></i>", label: "+ Sucesso", callback: function (html) { return acao("suc", html); } },
      fal: { icon: "<i class='fas fa-minus'></i>", label: "+ Falha", callback: function (html) { return acao("fal", html); } },
      dois: { icon: "<i class='fas fa-book-open'></i>", label: "2 Sucessos (Religião CD 30)", callback: function (html) { return acao("dois", html); } },
      visao: { icon: "<i class='fas fa-dice-d6'></i>", label: "Visão (1d6)", callback: function (html) { return acao("visao", html); } },
      zero: { icon: "<i class='fas fa-rotate-left'></i>", label: "Zerar", callback: function (html) { return acao("zero", html); } }
    },
    default: "suc"
  }).render(true);
}
`;

async function injectMacros() {
  console.log('\n--- Injetando Macro da Edição 33 em rt20-033-macros ---');
  const db = await openHierarchicalPack('rt20-033-macros');

  const macroDoc = {
    _id: MACRO_ID,
    name: 'Visita à Memória — Perigos & Visões (Edição 33)',
    type: 'script',
    folder: null,
    sort: 500000,
    img: SYSTEM_ICONS + 'magias/alterar-memoria.webp',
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
  console.log('🚀 INICIANDO INJEÇÃO CANÔNICA DE FÚLGOR DOS DEUSES — EDIÇÃO 33 (VISITA À MEMÓRIA)');
  console.log('================================================================================');

  await injectThreats();
  await injectJournals();
  await injectTables();
  await injectMacros();

  console.log('================================================================================');
  console.log('🎉 INJEÇÃO DA EDIÇÃO 33 CONCLUÍDA COM SUCESSO NOS COMPÊNDIOS HIERÁRQUICOS!');
  console.log('================================================================================\n');
}

if (require.main === module) {
  runAll().catch(err => {
    console.error('❌ Falha na injeção da Edição 33:', err);
    process.exit(1);
  });
}

module.exports = { runAll, injectThreats, injectJournals, injectTables, injectMacros };
