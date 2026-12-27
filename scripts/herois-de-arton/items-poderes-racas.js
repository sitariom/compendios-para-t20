#!/usr/bin/env node
/**
 * Habilidades das 5 Novas Raças + Todos os Novos Poderes de Raça
 * Tormenta 20 — Heróis de Arton (JdA) — PUB-HEROIS-DE-ARTON
 *
 * Fontes (PDF page = livro page + 2):
 *  - Novas Raças (pp. 8–15; PDF pp. 10–17):
 *      Duende (24), Eiradaan (4), Galokk (3), Meio-Elfo (3), Sátiro (4)
 *  - Novos Poderes de Raça (pp. 84–91; PDF pp. 86–93; Tabela 1-22 p. 85 / PDF p. 87):
 *      77 poderes únicos (inclui Ginete de Javali, presente no corpo na p. 88 e omitido
 *      da Tabela 1-22, e Valentia Inata, nome da Tabela 1-22 / p. 85; grafado como "Valentia Nata" no corpo da p. 91).
 *
 * Exporta `module.exports = () => entries;`
 * Todas as entradas usam `type: 'poder'`, `system.tipo: 'racial'`,
 * `system.subtipo: '<racaSlug>'` (ou `'outros'` para poderes multirraça/universais).
 * ActiveEffects usam exclusivamente chaves oficiais `tormenta20` `1.5.015`.
 */

const { makePowerEntry, buildActiveEffect, ICONS } = require('./helpers');

const R = (slug) => `systems/tormenta20/icons/racas/${slug}.webp`;

const RACE_ICO = {
  anao: R('anao'),
  dahllan: R('dahllan'),
  elfo: R('elfo'),
  goblin: R('goblin'),
  golem: R('golem'),
  humano: R('humano'),
  hynne: R('hynne'),
  kliren: R('kliren'),
  lefou: R('lefou'),
  medusa: R('medusa'),
  minotauro: R('minotauro'),
  osteon: R('osteon'),
  qareen: R('qareen'),
  sereia: R('sereia'),
  silfide: R('silfide'),
  suraggel: R('suraggel'),
  trog: R('trog'),
  // Novas raças (sem ícone próprio em systems/tormenta20/icons/racas/)
  duende: ICONS.magiaPoder,
  eiradaan: ICONS.magiaPoder,
  galokk: ICONS.combate,
  'meio-elfo': R('elfo'),
  satiro: 'systems/tormenta20/icons/poderes/ameacas/marrada.webp',
  outros: ICONS.svgSkills,
  // Ícones temáticos verificados em scripts/valid-system-icons.json
  asas: 'systems/tormenta20/icons/poderes/ameacas/asas.webp',
  cascos: 'systems/tormenta20/icons/poderes/ameacas/cascos.webp',
  chifres: 'systems/tormenta20/icons/poderes/ameacas/chifres.webp',
  marrada: 'systems/tormenta20/icons/poderes/ameacas/marrada.webp',
  mordida: 'systems/tormenta20/icons/poderes/ameacas/mordida.webp',
  olhar: 'systems/tormenta20/icons/poderes/ameacas/olhar-petrificante.webp',
  veneno: 'systems/tormenta20/icons/poderes/ameacas/veneno.webp',
  garras: 'systems/tormenta20/icons/poderes/ameacas/garras.webp',
  auraAterradora: 'systems/tormenta20/icons/poderes/ameacas/aura-aterradora.webp',
  magias: 'systems/tormenta20/icons/poderes/ameacas/magias.webp',
  concedidoLuz: 'systems/tormenta20/icons/poderes/concedidos-deus-sol.webp',
  concedidoTrevas: 'systems/tormenta20/icons/poderes/concedidos-trevas.webp',
  concedidoNatureza: 'systems/tormenta20/icons/poderes/concedidos-natureza.webp',
  concedidoMagia: 'systems/tormenta20/icons/poderes/concedidos-magia.webp',
  concedidoVida: 'systems/tormenta20/icons/poderes/concedidos-vida.webp',
  concedidoTormenta: 'systems/tormenta20/icons/poderes/concedidos-tormenta.webp'
};

function fx(name, img, description, changes, disabled = false) {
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

function fxOn(name, img, description, changes) {
  return fx(name, img, description, changes, false);
}

function fxOff(name, img, description, changes) {
  return fx(name, img, description, changes, true);
}

function racPower(subtipo, name, {
  page,
  execucao = 'passive',
  custo = 0,
  description,
  requisitos = '',
  magico = false,
  img = null,
  tags = [],
  effects = []
}) {
  const chosenImg = img || RACE_ICO[subtipo] || ICONS.svgSkills;
  const htmlDesc = description.startsWith('<') ? description : `<p>${description}</p>`;
  const finalDesc = magico ? `${htmlDesc}<p><em>Efeito mágico.</em></p>` : htmlDesc;
  const normEffects = effects.map((ef) => (ef.img ? ef : { ...ef, img: chosenImg }));
  const allTags = ['racial', subtipo, ...tags].filter((v, i, a) => v && a.indexOf(v) === i);
  return makePowerEntry({
    name,
    tipo: 'racial',
    subtipo,
    execucao,
    custo,
    description: finalDesc,
    requisitos,
    img: chosenImg,
    page,
    tags: allTags,
    effects: normEffects
  });
}

// Perícias originalmente baseadas em Carisma em Tormenta 20 (JdA)
const CARISMA_SKILLS = ['ades', 'atua', 'dipl', 'enga', 'inti', 'joga'];
const CARISMA_SKILLS_NO_ADES = ['atua', 'dipl', 'enga', 'inti', 'joga'];

// =============================================================================
// 1. HABILIDADES DE RAÇA DAS 5 NOVAS RAÇAS (pp. 8–15; PDF pp. 10–17)
// =============================================================================

function buildDuende() {
  const r = 'duende';
  const ico = RACE_ICO.duende;
  return [
    // Passo 1: Natureza (3 opções)
    racPower(r, 'Natureza: Animal (Duende)', {
      page: 9,
      tags: ['habilidade-raca', 'natureza'],
      description: '<p>Você é uma criatura do tipo espírito feita de carne e osso. Seu corpo é humanoide, mas sua aparência varia: pode ser similar a um elfo ou sílfide, um animal que anda sobre duas patas ou uma mistura dessas possibilidades. Você recebe +1 em um atributo a sua escolha (pode ser combinado com um dos +1 do passo Dons).</p>'
    }),
    racPower(r, 'Natureza: Vegetal (Duende)', {
      page: 9,
      img: RACE_ICO.concedidoNatureza,
      tags: ['habilidade-raca', 'natureza'],
      description: '<p>Você é uma criatura do tipo espírito feita de folhas, vinhas, cortiça ou madeira. Você recebe as habilidades <strong>Natureza Vegetal</strong> (é imune a atordoamento e metamorfose, mas é afetado por efeitos que afetam plantas monstruosas — se o efeito não tiver um teste de resistência, você tem direito a um teste de Fortitude) e <strong>Florescer Feérico</strong> (uma vez por rodada, pode gastar uma quantidade de PM limitada pela sua Constituição para curar 2d8 PV por PM gasto no início do seu próximo turno).</p>'
    }),
    racPower(r, 'Natureza: Mineral (Duende)', {
      page: 9,
      tags: ['habilidade-raca', 'natureza'],
      description: '<p>Você é uma criatura do tipo espírito feita de material inorgânico, como argila, rocha, cristal ou vidro. Você recebe imunidade a efeitos de metabolismo e redução de corte, fogo e perfuração 5, mas não se beneficia de itens da categoria alimentação.</p>',
      effects: [
        fxOn('Natureza Mineral (RD 5 corte/fogo/perfuração)', ico, 'Concede redução de dano 5 contra corte, fogo e perfuração.', [
          { key: 'system.tracos.resistencias.corte.bonus', mode: 2, value: '5' },
          { key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: '5' },
          { key: 'system.tracos.resistencias.perfuracao.bonus', mode: 2, value: '5' }
        ])
      ]
    }),

    // Passo 2: Tamanho (4 opções)
    racPower(r, 'Tamanho: Minúsculo (Duende)', {
      page: 9,
      tags: ['habilidade-raca', 'tamanho'],
      description: '<p>Você é miudinho e fofinho (como uma caneca falante, um gato de monóculo ou um corvo com cara de velho). Seu tamanho é <strong>Minúsculo</strong> (+5 em testes de Furtividade, –5 em testes de manobras de combate, usa armas reduzidas), possui deslocamento base 6m e sofre –1 em Força.</p>',
      effects: [
        fxOn('Tamanho Minúsculo (6m, +5 Furtividade, –1 For)', ico, 'Deslocamento base 6m, +5 em Furtividade e –1 em Força (além de –5 em manobras de combate e armas reduzidas).', [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '6' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '5' },
          { key: 'system.atributos.for.bonus', mode: 2, value: '-1' }
        ])
      ]
    }),
    racPower(r, 'Tamanho: Pequeno (Duende)', {
      page: 9,
      tags: ['habilidade-raca', 'tamanho'],
      description: '<p>Você tem o tamanho de um hynne, de uma criança, de um cachorro ou de um barril. Seu tamanho é <strong>Pequeno</strong> (+2 em testes de Furtividade, –2 em testes de manobra) e possui deslocamento base 6m.</p>',
      effects: [
        fxOn('Tamanho Pequeno (6m, +2 Furtividade)', ico, 'Deslocamento base 6m e +2 em Furtividade (além de –2 em manobras de combate).', [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '6' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower(r, 'Tamanho: Médio (Duende)', {
      page: 9,
      tags: ['habilidade-raca', 'tamanho'],
      description: '<p>Seu tamanho é <strong>Médio</strong> (sem modificadores por tamanho) e possui deslocamento base 9m.</p>',
      effects: [
        fxOn('Tamanho Médio (Deslocamento 9m)', ico, 'Deslocamento terrestre base de 9m.', [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' }
        ])
      ]
    }),
    racPower(r, 'Tamanho: Grande (Duende)', {
      page: 9,
      tags: ['habilidade-raca', 'tamanho'],
      description: '<p>Você é <strong>Grande</strong> (–2 em testes de Furtividade, +2 em testes de manobra, usa armas aumentadas), possui deslocamento base 9m e sofre –1 em Destreza.</p>',
      effects: [
        fxOn('Tamanho Grande (9m, –2 Furtividade, –1 Des)', ico, 'Deslocamento base 9m, –2 em Furtividade e –1 em Destreza (além de +2 em manobras de combate e armas aumentadas).', [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '9' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '-2' },
          { key: 'system.atributos.des.bonus', mode: 2, value: '-1' }
        ])
      ]
    }),

    // Passo 3: Dons & Sonhos Malucos
    racPower(r, 'Dons (Duende)', {
      page: 9,
      tags: ['habilidade-raca', 'atributos'],
      description: '<p>Escolha dois atributos diferentes. Você recebe +1 em cada atributo escolhido (não pode ser +2 em um único atributo). Porém, se você for de natureza Animal, pode adicionar um desses +1 no mesmo atributo que aumentou pela natureza.</p><p>Na criação aleatória (<em>Sonhos Malucos</em>), role 2d6 (1 = Força, 2 = Destreza, 3 = Constituição, 4 = Inteligência, 5 = Sabedoria, 6 = Carisma), rolando novamente resultados repetidos.</p>'
    }),
    racPower(r, 'Sonhos Malucos (Duende)', {
      page: 9,
      tags: ['habilidade-raca', 'regra-opcional'],
      description: '<p>Se você criar seu duende de forma aleatória (rolando 1d3 para natureza, 1d4 para tamanho, 2d6 para dons e 3d12 para presentes, re-rolando repetições), começa o jogo com <strong>+2 PM</strong> — um presente de Nimb por sua ousadia. Você ainda recebe as três limitações e precisa definir seu tabu junto com o mestre.</p>',
      effects: [
        fxOff('Sonhos Malucos (+2 PM)', ico, 'Ative se criou seu duende aleatoriamente com Sonhos Malucos.', [
          { key: 'system.attributes.pm.bonus.total', mode: 2, value: '2' }
        ])
      ]
    }),

    // Passo 4: Presentes de Magia e de Caos (12 opções)
    racPower(r, 'Afinidade Elemental', {
      page: 9,
      magico: true,
      tags: ['habilidade-raca', 'presente-fada'],
      description: '<p>Você possui ligação com um elemento natural: escolha água, fogo ou vegetação. Seu atributo-chave para as magias a seguir é Carisma; caso aprenda novamente qualquer uma delas, seu custo diminui em –1 PM.</p><ul><li><strong>Água.</strong> Deslocamento de natação igual ao seu deslocamento base e pode lançar <em>Criar Elementos</em> (apenas água) e <em>Névoa</em>.</li><li><strong>Fogo.</strong> Redução de fogo 5 e pode lançar <em>Criar Elementos</em> (apenas fogo) e <em>Explosão de Chamas</em>.</li><li><strong>Vegetação.</strong> Atravessa terrenos difíceis naturais sem redução no deslocamento e pode lançar <em>Armamento da Natureza</em> e <em>Controlar Plantas</em>.</li></ul>',
      effects: [
        fxOff('Afinidade Elemental — Água (Natação 9m)', ico, 'Ative se escolheu Água (ajuste o valor caso seu deslocamento base seja diferente de 9m).', [
          { key: 'system.attributes.movement.swim.base', mode: 5, value: '9' }
        ]),
        fxOff('Afinidade Elemental — Fogo (RD Fogo 5)', ico, 'Ative se escolheu Fogo.', [
          { key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    racPower(r, 'Encantar Objetos', {
      page: 10,
      execucao: 'move',
      custo: 3,
      magico: true,
      tags: ['habilidade-raca', 'presente-fada'],
      description: '<p>Você pode gastar uma ação de movimento e 3 PM para tocar um item e colocar nele um encanto pertinente a sua escolha (por exemplo, um encanto de arma em uma arma). O encanto não pode ter pré-requisitos e dura até o fim da cena ou até você usar este poder novamente.</p>'
    }),
    racPower(r, 'Enfeitiçar (Presente de Duende)', {
      page: 10,
      magico: true,
      tags: ['habilidade-raca', 'presente-fada'],
      description: '<p>Suas feições feéricas podem deslumbrar outros seres. Você pode lançar <em>Enfeitiçar</em> (CD Car) e usar seus aprimoramentos como se tivesse acesso aos mesmos círculos de magia que um arcanista de seu nível.</p>'
    }),
    racPower(r, 'Invisibilidade (Presente de Duende)', {
      page: 10,
      magico: true,
      tags: ['habilidade-raca', 'presente-fada'],
      description: '<p>Você pode lançar <em>Invisibilidade</em> e usar seus aprimoramentos como se tivesse acesso aos mesmos círculos de magia que um arcanista de seu nível.</p>'
    }),
    racPower(r, 'Língua da Natureza', {
      page: 10,
      magico: true,
      img: RACE_ICO.concedidoNatureza,
      tags: ['habilidade-raca', 'presente-fada'],
      description: '<p>Você recebe +2 em Adestramento e Sobrevivência e pode falar com animais e plantas (como o efeito da magia <em>Voz Divina</em>).</p>',
      effects: [
        fxOn('Língua da Natureza (+2 Adestramento e Sobrevivência)', RACE_ICO.concedidoNatureza, 'Concede +2 em Adestramento e Sobrevivência permanentemente.', [
          { key: 'system.pericias.ades.outros', mode: 2, value: '2' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower(r, 'Maldição (Presente de Duende)', {
      page: 10,
      execucao: 'action',
      custo: 3,
      magico: true,
      img: RACE_ICO.concedidoTrevas,
      tags: ['habilidade-raca', 'presente-fada'],
      description: '<p>Você pode gastar uma ação padrão e 3 PM para amaldiçoar uma criatura em alcance curto (Fortitude ou Vontade, escolhido na criação, CD Car; se passar, fica imune a este presente por um dia). A maldição é permanente, pode ser cancelada como ação livre e curada por <em>Purificação</em> com aprimoramento de +7 PM. Você só pode manter uma maldição por vez. Escolha um efeito na criação:</p><ul><li><strong>Apatia Profunda.</strong> A criatura fica alquebrada e frustrada.</li><li><strong>Coração de Geleia.</strong> A criatura fica abalada e, na primeira vez que tentar fazer uma ação hostil em cada cena, deve repetir o teste de resistência; se falhar, perde sua ação.</li><li><strong>Envelhecimento Súbito.</strong> A criatura fica fraca e lenta.</li><li><strong>Loucura do Verão.</strong> No início de cada cena, deve repetir o teste de resistência ou fica confusa.</li><li><strong>Mil Verrugas.</strong> Sofre –2 em Carisma e, na primeira vez em cada cena que outra criatura iniciar seu turno em alcance curto, essa criatura deve passar em Vontade ou sua atitude em relação à vítima piora em uma categoria.</li><li><strong>Ruína do Corpo.</strong> A criatura fica fatigada e vulnerável.</li></ul>'
    }),
    racPower(r, 'Mais Lá do que Aqui', {
      page: 10,
      execucao: 'action',
      custo: 2,
      magico: true,
      tags: ['habilidade-raca', 'presente-fada'],
      description: '<p>Você pode gastar uma ação padrão e 2 PM para fazer seu corpo, exceto por uma parte (como a cabeça ou uma cauda), desaparecer pela cena. Nesse estado, recebe camuflagem leve e +5 em Furtividade.</p>',
      effects: [
        fxOff('Mais Lá do que Aqui (+5 Furtividade)', ico, 'Ative enquanto seu corpo estiver parcialmente desaparecido (também concede camuflagem leve).', [
          { key: 'system.pericias.furt.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    racPower(r, 'Metamorfose Animal', {
      page: 10,
      execucao: 'full',
      custo: 3,
      magico: true,
      tags: ['habilidade-raca', 'presente-fada'],
      description: '<p>Escolha uma forma selvagem do druida (como ágil ou veloz; <em>Tormenta20</em>, p. 63). Você pode gastar uma ação completa e 3 PM para assumir essa forma, recebendo todos seus modificadores. Ao contrário de um druida, você pode falar e lançar magias nessa forma, mas assume apenas a forma escolhida em sua versão básica.</p>'
    }),
    racPower(r, 'Sonhos Proféticos', {
      page: 10,
      execucao: 'free',
      custo: 3,
      magico: true,
      tags: ['habilidade-raca', 'presente-fada'],
      description: '<p>Uma vez por cena, você pode gastar 3 PM para ter uma visão profética. Role 1d20. Até o fim da cena, você pode substituir o resultado do d20 de um teste realizado por uma criatura em alcance curto pelo resultado do dado que rolou.</p>'
    }),
    racPower(r, 'Velocidade do Pensamento', {
      page: 10,
      execucao: 'free',
      custo: 2,
      magico: true,
      tags: ['habilidade-raca', 'presente-fada'],
      description: '<p>Em seu primeiro turno em cada cena, você pode gastar 2 PM para realizar uma ação padrão adicional. Se fizer isso, você pula seu turno na segunda rodada.</p>'
    }),
    racPower(r, 'Visão Feérica', {
      page: 10,
      magico: true,
      tags: ['habilidade-raca', 'presente-fada'],
      description: '<p>Você recebe visão na penumbra e está permanentemente sob efeito da magia <em>Visão Mística</em> com o aprimoramento de enxergar criaturas e objetos invisíveis.</p>'
    }),
    racPower(r, 'Voo (Presente de Duende)', {
      page: 10,
      execucao: 'free',
      custo: 1,
      magico: true,
      img: RACE_ICO.asas,
      tags: ['habilidade-raca', 'presente-fada'],
      description: '<p>Você possui asas ou outra fonte de voo mágico. Consegue flutuar 1,5m acima do chão com deslocamento igual ao seu deslocamento base +3m, ignorando terreno difícil e tornando-se imune a dano por queda (exceto inconsciente). Você também pode gastar 1 PM por rodada para voar com deslocamento igual ao seu deslocamento base +6m.</p>',
      effects: [
        fxOn('Voo — Flutuar (+3m deslocamento)', RACE_ICO.asas, 'Flutua 1,5m acima do chão com deslocamento base +3m, ignorando terreno difícil e dano de queda.', [
          { key: 'system.attributes.movement.walk.bonus', mode: 2, value: '3' }
        ]),
        fxOff('Voo — Voar (15m, 1 PM/rodada)', RACE_ICO.asas, 'Ative ao gastar 1 PM por rodada para voar (15m se deslocamento base for 9m; ajuste para base +6m).', [
          { key: 'system.attributes.movement.fly.base', mode: 5, value: '15' }
        ])
      ]
    }),

    // Passo 5: Limitações (3 habilidades)
    racPower(r, 'Aversão a Ferro', {
      page: 11,
      tags: ['habilidade-raca', 'limitacao'],
      description: '<p>O ferro é nocivo a duendes. Você sofre 1 ponto de dano adicional por dado de dano de ataques com armas de ferro e sofre 1d6 pontos de dano por rodada se estiver empunhando ou vestindo um item de ferro. Isso também se aplica a aço, que inclui ferro em sua composição. Na prática, duendes usam apenas armas de madeira ou materiais especiais, como mitral.</p>'
    }),
    racPower(r, 'Aversão a Sinos', {
      page: 11,
      tags: ['habilidade-raca', 'limitacao'],
      description: '<p>Se você escutar o badalar de um sino, fica alquebrado e esmorecido até o fim da cena. No início de qualquer cena em ambiente urbano onde haja igrejas ou templos, role 1d6: em um resultado 1, você escuta um sino badalando em algum lugar.</p>',
      effects: [
        fxOff('Aversão a Sinos (Alquebrado e Esmorecido)', ico, 'Ative ao ouvir o badalar de um sino (alquebrado e esmorecido: penalidades aplicadas manualmente conforme condições).', [
          { key: 'system.modificadores.custoPM', mode: 2, value: '1' }
        ])
      ]
    }),
    racPower(r, 'Tabu (Duende)', {
      page: 11,
      tags: ['habilidade-raca', 'limitacao'],
      description: '<p>Você possui um tabu — algo que nunca pode fazer (ou deixar de fazer), definido com o mestre. A esquisitice do tabu impõe <strong>–5</strong> em Diplomacia, Iniciativa, Luta ou Percepção, a sua escolha. Se desrespeitar seu tabu, fica fatigado por um dia (mesmo se imune; incurável); no segundo dia consecutivo, exausto; no terceiro dia, morre.</p>' +
        '<h4>Exemplos de Tabus de Duendes</h4><ul>' +
        '<li>Sempre remenda as roupas de qualquer mortal que esteja dormindo sob o mesmo teto que ele.</li>' +
        '<li>Come apenas carne crua.</li>' +
        '<li>Nunca pode ouvir um agradecimento.</li>' +
        '<li>Sempre entra em qualquer lugar de costas.</li>' +
        '<li>Não revela o próprio nome.</li>' +
        '<li>Compõe um pequeno poema para todos que encontra, descrevendo a morte de cada um.</li>' +
        '<li>Não pode ver crianças em noites de lua cheia.</li>' +
        '<li>Nunca senta em cadeiras.</li>' +
        '<li>Carrega sempre consigo um pote fechado. Diz que ali dentro está seu coração.</li>' +
        '<li>Usa sapatos muito pequenos e reclama de dor nos pés o tempo todo. Fica enfurecido se alguém sugerir ou oferecer sapatos diferentes.</li>' +
        '<li>Age como se estivesse paralisado se qualquer quantidade de sal tocar sua pele.</li>' +
        '<li>Um dia por semana, atende por um nome diferente e demonstra personalidade um pouco diferente. Diz não lembrar de seu outro nome.</li>' +
        '<li>Varre qualquer cômodo onde esteja.</li>' +
        '<li>Tem pavor do próprio reflexo.</li>' +
        '<li>Nunca pode aceitar um favor sem pagar pelo menos uma moeda.</li>' +
        '<li>Ao passar na frente de qualquer templo, cobre os olhos com uma venda.</li>' +
        '<li>Rouba um garfo de qualquer casa na qual entre.</li>' +
        '<li>Precisa atravessar todos os espinheiros que encontra em seu caminho.</li>' +
        '<li>Sempre responde uma pergunta com outra pergunta.</li>' +
        '<li>Não pode falar a verdade durante um dia inteiro por mês. Esse dia varia a cada mês. Não pode avisar ninguém sobre a chegada desse dia, ou sobre este tabu.</li>' +
        '<li>Em intervalos de tempo aleatórios, lembra-se de que está atrasado para um compromisso importante e corre para longe, sumindo por algumas horas.</li>' +
        '<li>Não pode olhar pessoas feridas nos olhos.</li>' +
        '</ul>',
      effects: [
        fxOff('Tabu (–5 Diplomacia)', ico, 'Ative se escolheu penalidade do tabu em Diplomacia.', [
          { key: 'system.pericias.dipl.outros', mode: 2, value: '-5' }
        ]),
        fxOff('Tabu (–5 Iniciativa)', ico, 'Ative se escolheu penalidade do tabu em Iniciativa.', [
          { key: 'system.pericias.inic.outros', mode: 2, value: '-5' }
        ]),
        fxOff('Tabu (–5 Luta)', ico, 'Ative se escolheu penalidade do tabu em Luta.', [
          { key: 'system.pericias.luta.outros', mode: 2, value: '-5' }
        ]),
        fxOff('Tabu (–5 Percepção)', ico, 'Ative se escolheu penalidade do tabu em Percepção.', [
          { key: 'system.pericias.perc.outros', mode: 2, value: '-5' }
        ])
      ]
    })
  ];
}

function buildEiradaan() {
  const r = 'eiradaan';
  const ico = RACE_ICO.eiradaan;
  return [
    racPower(r, 'Essência Feérica', {
      page: 12,
      tags: ['habilidade-raca'],
      description: '<p>Você é uma criatura do tipo espírito, recebe visão na penumbra e pode falar com animais livremente.</p>'
    }),
    racPower(r, 'Magia Instintiva', {
      page: 12,
      magico: true,
      tags: ['habilidade-raca'],
      description: '<p>Você pode usar Sabedoria no lugar de seu atributo-chave de magias arcanas e Misticismo. Além disso, quando lança uma magia, você recebe +1 PM para gastar em seus aprimoramentos (não cumulativo com outros efeitos que fornecem PM para aprimoramentos, como <em>bolsa de pó</em>; <em>Tormenta20</em>, p. 159).</p>',
      effects: [
        fxOff('Magia Instintiva (Misticismo usa Sab)', ico, 'Ative para usar Sabedoria como atributo-chave de Misticismo.', [
          { key: 'system.pericias.mist.atributo', mode: 5, value: 'sab' }
        ])
      ]
    }),
    racPower(r, 'Sentidos Místicos', {
      page: 12,
      magico: true,
      tags: ['habilidade-raca'],
      description: '<p>Você está sempre sob o efeito básico da magia <em>Visão Mística</em>.</p>'
    }),
    racPower(r, 'Canção da Melancolia', {
      page: 12,
      tags: ['habilidade-raca'],
      description: '<p>Quando faz um teste de Vontade contra efeitos mentais, você rola dois dados e usa o pior resultado.</p>'
    })
  ];
}

function buildGalokk() {
  const r = 'galokk';
  const ico = RACE_ICO.galokk;
  return [
    racPower(r, 'Força dos Titãs', {
      page: 13,
      execucao: 'free',
      custo: 1,
      tags: ['habilidade-raca'],
      description: '<p>Quando acerta um ataque corpo a corpo ou de arremesso, você pode gastar 1 PM. Se fizer isso, sempre que rolar o resultado máximo em um dado de dano da arma, role um dado extra, até um limite de dados extras igual à sua Força.</p>'
    }),
    racPower(r, 'Meio-Gigante', {
      page: 13,
      tags: ['habilidade-raca'],
      description: '<p>Você é uma criatura do tipo humanoide (gigante). Seu tamanho é <strong>Grande</strong> e você pode usar Força como atributo-chave de Intimidação.</p>',
      effects: [
        fxOff('Meio-Gigante (Intimidação usa For)', ico, 'Ative para usar Força como atributo-chave de Intimidação.', [
          { key: 'system.pericias.inti.atributo', mode: 5, value: 'for' }
        ])
      ]
    }),
    racPower(r, 'Infância entre os Pequenos', {
      page: 13,
      tags: ['habilidade-raca'],
      description: '<p>Você se torna treinado em uma perícia a sua escolha.</p>'
    })
  ];
}

function buildMeioElfo() {
  const r = 'meio-elfo';
  const ico = RACE_ICO['meio-elfo'];
  return [
    racPower(r, 'Ambição Herdada', {
      page: 14,
      tags: ['habilidade-raca'],
      description: '<p>Você recebe um poder geral ou poder único de origem (<em>Tormenta20</em>, p. 85) a sua escolha.</p>'
    }),
    racPower(r, 'Entre Dois Mundos', {
      page: 14,
      tags: ['habilidade-raca'],
      description: '<p>Você recebe +1 em perícias baseadas em Carisma (Adestramento, Atuação, Diplomacia, Enganação, Intimidação e Jogatina).</p>',
      effects: [
        fxOn('Entre Dois Mundos (+1 Perícias de Carisma)', ico, 'Concede +1 em todas as perícias baseadas em Carisma.', CARISMA_SKILLS.map((s) => ({
          key: `system.pericias.${s}.outros`,
          mode: 2,
          value: '1'
        })))
      ]
    }),
    racPower(r, 'Sangue Élfico', {
      page: 14,
      tags: ['habilidade-raca'],
      description: '<p>Você recebe visão na penumbra e +1 ponto de mana a cada nível ímpar (incluindo o 1º). Além disso, é considerado um elfo para efeitos relacionados a raça.</p>',
      effects: [
        fxOn('Sangue Élfico (+1 PM/nível ímpar)', ico, 'Concede +1 ponto de mana em cada nível ímpar, incluindo o 1º (ceil(@nivel / 2)).', [
          { key: 'system.attributes.pm.bonus.total', mode: 2, value: 'ceil(@nivel / 2)' }
        ])
      ]
    })
  ];
}

function buildSatiro() {
  const r = 'satiro';
  const ico = RACE_ICO.satiro;
  return [
    racPower(r, 'Festeiro Feérico', {
      page: 15,
      tags: ['habilidade-raca'],
      description: '<p>Você é uma criatura do tipo espírito, recebe visão na penumbra e +2 em Atuação e Fortitude.</p>',
      effects: [
        fxOn('Festeiro Feérico (+2 Atuação e Fortitude)', ico, 'Concede +2 em Atuação e Fortitude permanentemente.', [
          { key: 'system.pericias.atua.outros', mode: 2, value: '2' },
          { key: 'system.pericias.fort.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower(r, 'Instrumentista Mágico', {
      page: 15,
      magico: true,
      img: RACE_ICO.magias,
      tags: ['habilidade-raca'],
      description: '<p>Se estiver empunhando um instrumento musical, você pode lançar as magias <em>Amedrontar</em>, <em>Enfeitiçar</em>, <em>Hipnotismo</em> e <em>Sono</em> (atributo-chave Carisma). Caso aprenda novamente uma dessas magias, seu custo diminui em –1 PM.</p>'
    }),
    racPower(r, 'Marrada', {
      page: 15,
      execucao: 'free',
      custo: 1,
      img: RACE_ICO.marrada,
      tags: ['habilidade-raca', 'arma-natural'],
      description: '<p>Você possui uma arma natural de marrada (dano 1d6, crítico x2, impacto). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com a marrada.</p>'
    }),
    racPower(r, 'Pernas Caprinas', {
      page: 15,
      img: RACE_ICO.cascos,
      tags: ['habilidade-raca'],
      description: '<p>Seu deslocamento é 12m e você pode usar Destreza como atributo-chave de Atletismo (em vez de Força).</p>',
      effects: [
        fxOn('Pernas Caprinas (Deslocamento 12m)', RACE_ICO.cascos, 'Seu deslocamento terrestre base é 12m.', [
          { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
        ]),
        fxOff('Pernas Caprinas (Atletismo usa Des)', RACE_ICO.cascos, 'Ative para usar Destreza como atributo-chave de Atletismo.', [
          { key: 'system.pericias.atle.atributo', mode: 5, value: 'des' }
        ])
      ]
    })
  ];
}

// =============================================================================
// 2. NOVOS PODERES DE RAÇA (pp. 84–91; PDF pp. 86–93; Tabela 1-22 p. 85)
// =============================================================================

function buildNovosPoderesRaca() {
  return [
    // --- PDF p. 86 (Livro p. 84) ---
    racPower('qareen', 'Ajudante Nato', {
      page: 84,
      description: '<p>Quando você passa em um teste para ajudar, o bônus fornecido aumenta em +1. Além disso, se você estiver flanqueando um inimigo, o bônus que seus aliados recebem em testes de ataque contra esse inimigo por flanquear aumenta em +1 (para um total de +3).</p>',
      requisitos: 'Qareen.'
    }),
    racPower('qareen', 'Amo', {
      page: 84,
      description: '<p>Escolha um personagem (jogador ou NPC). Você adotou esse personagem como seu amo. Quando usa a habilidade <em>Desejos</em> a pedido do seu amo, o custo da magia diminui em –2 PM (em vez de apenas –1). Contudo, sempre que seu amo estiver presente em uma situação de perigo (como um combate) ou sob efeito de uma condição, você sofre –2 em testes de perícias. Se o amo morrer, essa penalidade permanece até o fim da aventura (quando então você pode escolher um novo amo).</p>',
      requisitos: 'Qareen.',
      effects: [
        fxOff('Amo (–2 PM em Desejos do amo)', RACE_ICO.qareen, 'Ative ao lançar magia pedida pelo seu amo (substitui o –1 PM padrão de Desejos).', [
          { key: 'system.modificadores.custoPM', mode: 2, value: '-2' }
        ]),
        fxOff('Amo em Perigo (–2 perícias)', RACE_ICO.qareen, 'Ative quando seu amo estiver em situação de perigo, sob condição ou morto na aventura.', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '-2' }
        ])
      ]
    }),
    racPower('outros', 'Arma Amada', {
      page: 84,
      img: ICONS.combate,
      tags: ['anao', 'hobgoblin'],
      description: '<p>Escolha uma arma. Com essa arma, você recebe +2 em rolagens de dano e +5 em testes de manobra para resistir a desarmar e quebrar.</p>',
      requisitos: 'Anão ou Hobgoblin.',
      effects: [
        fxOff('Arma Amada (+2 dano)', ICONS.combate, 'Ative ao atacar com a arma escolhida (também concede +5 para resistir a desarmar e quebrar).', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower('outros', 'Arma Natural Aprimorada', {
      page: 84,
      img: RACE_ICO.garras,
      tags: ['varias', 'minotauro', 'satiro', 'trog'],
      description: '<p>Escolha uma de suas armas naturais fornecidas por raça. O dano dessa arma aumenta em um passo e sua margem de ameaça aumenta em +1. Você pode escolher este poder outras vezes para armas naturais diferentes.</p>',
      requisitos: 'Arma natural fornecida por uma habilidade de raça.'
    }),
    racPower('outros', 'Arma Natural Hábil', {
      page: 84,
      img: RACE_ICO.garras,
      tags: ['varias', 'minotauro', 'satiro', 'trog'],
      description: '<p>Escolha uma arma natural fornecida por raça com a qual você possa gastar 1 PM para fazer um ataque corpo a corpo extra quando faz a ação agredir. Você não precisa gastar pontos de mana para isso. Você continua só podendo fazer isso uma vez por rodada.</p>',
      requisitos: 'Arma natural fornecida por uma habilidade de raça.'
    }),
    racPower('elfo', 'Arquearia Élfica', {
      page: 84,
      description: '<p>Para você, todos os arcos são armas simples. Além disso, você recebe +2 nas rolagens de dano com arcos.</p>',
      requisitos: 'Elfo.',
      effects: [
        fxOff('Arquearia Élfica (+2 dano com arcos)', RACE_ICO.elfo, 'Ative ao atacar com arcos.', [
          { key: 'system.modificadores.dano.ad', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower('dahllan', 'Arsenal de Lisandra', {
      page: 84,
      magico: true,
      description: '<p>Você aprende e pode lançar <em>Armamento da Natureza</em>. Caso aprenda novamente essa magia, seu custo diminui em –1 PM. Além disso, ao usar sua habilidade <em>Armadura de Allihanna</em>, você recebe um bônus na Defesa adicional de +1 por patamar (ou seja, Defesa +3 no patamar iniciante, +4 no veterano e assim por diante).</p>',
      requisitos: 'Dahllan.',
      effects: [
        fxOff('Arsenal de Lisandra (+1 Def Iniciante; +1/patamar)', RACE_ICO.dahllan, 'Ative junto com Armadura de Allihanna. Ajuste para +2 (veterano), +3 (campeão) ou +4 (lenda).', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '1' }
        ])
      ]
    }),
    racPower('outros', 'Asas de Aço', {
      page: 84,
      execucao: 'free',
      custo: 1,
      img: RACE_ICO.asas,
      tags: ['harpia', 'kallyanach', 'pteros', 'suraggel'],
      description: '<p>Suas asas são sobrenaturalmente resistentes. Elas fornecem +2 na Defesa e podem ser usadas como armas naturais (dano 2d4, crítico x2, impacto). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, você pode gastar 1 PM para fazer um ataque corpo a corpo extra com as asas (exceto se as estiver usando para voar).</p>',
      requisitos: 'Harpia, Kallyanach, Pteros ou Suraggel; possuir asas.',
      effects: [
        fxOn('Asas de Aço (+2 Defesa)', RACE_ICO.asas, 'Suas asas reforçadas concedem +2 na Defesa permanentemente.', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower('suraggel', 'Asas Extraplanares', {
      page: 84,
      execucao: 'free',
      custo: 1,
      img: RACE_ICO.asas,
      description: '<p>Você desenvolve um par de asas adequado à sua herança planar — normalmente emplumadas (aggelus) ou coriáceas (sulfure). Você pode gastar 1 PM por rodada para voar com deslocamento de 12m. Enquanto estiver voando dessa forma, você fica vulnerável.</p>',
      requisitos: 'Suraggel.',
      effects: [
        fxOff('Asas Extraplanares (Voo 12m / Vulnerável)', RACE_ICO.asas, 'Ative ao gastar 1 PM por rodada para voar (12m, condição vulnerável: –2 na Defesa).', [
          { key: 'system.attributes.movement.fly.base', mode: 5, value: '12' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '-2' }
        ])
      ]
    }),
    racPower('outros', 'Atração pela Pólvora', {
      page: 84,
      img: ICONS.combate,
      tags: ['anao', 'goblin', 'hobgoblin', 'kliren'],
      description: '<p>Você recebe +1 em testes de ataque e +2 em rolagens de dano com armas de fogo. Com bombas e itens similares baseados em pólvora, você causa +1 de dano por dado de dano.</p>',
      requisitos: 'Anão, Goblin, Hobgoblin ou Kliren; treinado em Ofício (alquimista).',
      effects: [
        fxOff('Atração pela Pólvora (+1 ataque / +2 dano armas de fogo)', ICONS.combate, 'Ative ao atacar com armas de fogo.', [
          { key: 'system.modificadores.ataque.ad', mode: 2, value: '1' },
          { key: 'system.modificadores.dano.ad', mode: 2, value: '2' }
        ])
      ]
    }),

    // --- PDF p. 88 (Livro p. 86) ---
    racPower('outros', 'Camuflagem Mimética', {
      page: 86,
      execucao: 'move',
      custo: 2,
      img: ICONS.destino,
      tags: ['sereia', 'trog'],
      description: '<p>Você pode gastar uma ação de movimento e 2 PM para mudar sua cor e textura, recebendo um bônus em Furtividade até o fim da cena conforme o que estiver vestindo: <strong>+10</strong> sem armadura e com no máximo um item vestido; <strong>+5</strong> de armadura leve e/ou com até dois itens vestidos; <strong>+2</strong> de armadura pesada e/ou com mais de dois itens vestidos.</p>',
      requisitos: 'Sereia/Tritão ou Trog.',
      effects: [
        fxOff('Camuflagem Mimética (+10 Furtividade)', ICONS.destino, 'Ative se estiver sem armadura e com no máximo 1 item vestido.', [
          { key: 'system.pericias.furt.outros', mode: 2, value: '10' }
        ]),
        fxOff('Camuflagem Mimética (+5 Furtividade)', ICONS.destino, 'Ative se estiver de armadura leve e/ou até 2 itens vestidos.', [
          { key: 'system.pericias.furt.outros', mode: 2, value: '5' }
        ]),
        fxOff('Camuflagem Mimética (+2 Furtividade)', ICONS.destino, 'Ative se estiver de armadura pesada e/ou mais de 2 itens vestidos.', [
          { key: 'system.pericias.furt.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower('sereia', 'Canto da Sereia', {
      page: 86,
      description: '<p>Você recebe +2 em Atuação. Além disso, o alcance das magias adquiridas por sua <em>Canção dos Mares</em> aumenta em um passo (de curto para médio e de médio para longo) e a CD para resistir a elas aumenta em +2.</p>',
      requisitos: 'Sereia/Tritão.',
      effects: [
        fxOn('Canto da Sereia (+2 Atuação)', RACE_ICO.sereia, 'Concede +2 em Atuação permanentemente.', [
          { key: 'system.pericias.atua.outros', mode: 2, value: '2' }
        ]),
        fxOff('Canto da Sereia (+2 CD Canção dos Mares)', RACE_ICO.sereia, 'Ative ao lançar magias de Canção dos Mares.', [
          { key: 'system.attributes.cd', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower('outros', 'Cascos Poderosos', {
      page: 86,
      execucao: 'free',
      custo: 1,
      img: RACE_ICO.cascos,
      tags: ['centauro', 'minotauro', 'satiro'],
      description: '<p>Quando faz um ataque desarmado, você pode gastar 1 PM para desferir esse ataque usando seus cascos. Se fizer isso, causa +1 dado de dano do mesmo tipo, mas não pode escolher causar dano não letal.</p>',
      requisitos: 'Centauro, Minotauro ou Sátiro.'
    }),
    racPower('golem', 'Chassi Gracioso', {
      page: 86,
      description: '<p>Seu corpo artificial foi feito com materiais leves e belos. Você recebe +2 em Diplomacia e não possui a penalidade de armadura da habilidade <em>Chassi</em>.</p>',
      requisitos: 'Golem.',
      effects: [
        fxOn('Chassi Gracioso (+2 Diplomacia, remove PDA do Chassi)', RACE_ICO.golem, 'Concede +2 em Diplomacia e anula a penalidade de armadura –2 do Chassi (Acrobacia, Furtividade, Ladinagem).', [
          { key: 'system.pericias.dipl.outros', mode: 2, value: '2' },
          { key: 'system.pericias.acro.outros', mode: 2, value: '2' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '2' },
          { key: 'system.pericias.ladi.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower('outros', 'Citadino', {
      page: 86,
      img: ICONS.destino,
      tags: ['humano', 'hynne', 'kliren', 'meio-elfo'],
      description: '<p>Você foi criado em uma metrópole, onde se acostumou a lidar com várias pessoas — mas também às facilidades da civilização. Você recebe +2 em testes de perícias baseadas em Carisma (exceto Adestramento).</p>',
      requisitos: 'Humano, Hynne, Kliren ou Meio-Elfo.',
      effects: [
        fxOn('Citadino (+2 Carisma exceto Adestramento)', ICONS.destino, 'Concede +2 em Atuação, Diplomacia, Enganação, Intimidação e Jogatina.', CARISMA_SKILLS_NO_ADES.map((s) => ({
          key: `system.pericias.${s}.outros`,
          mode: 2,
          value: '2'
        })))
      ]
    }),
    racPower('humano', 'Comandar Aprimorado', {
      page: 86,
      execucao: 'free',
      custo: 2,
      description: '<p>Quando usa <em>Comandar</em>, você pode gastar +2 PM para aumentar o bônus fornecido pelo poder em +1.</p>',
      requisitos: 'Humano; Car 2, Comandar.'
    }),
    racPower('anao', 'Conforto do Aço', {
      page: 86,
      description: '<p>Você não sofre penalidade de armadura por usar armaduras (mas ainda sofre por escudos). Além disso, se estiver usando armadura pesada, recebe +2 na Defesa.</p>',
      requisitos: 'Anão.',
      effects: [
        fxOff('Conforto do Aço (+2 Defesa em armadura pesada)', RACE_ICO.anao, 'Ative enquanto estiver usando uma armadura pesada.', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower('dahllan', 'Constrição Atroz', {
      page: 86,
      execucao: 'move',
      custo: 1,
      description: '<p>Você pode gastar uma ação de movimento e 1 PM para expelir gavinhas de seu corpo. No início de cada um de seus turnos, qualquer inimigo em alcance curto deve fazer um teste de Reflexos (CD Sab). Se falhar, fica enredado. Um inimigo enredado pode escapar gastando uma ação padrão e passando em um teste de Acrobacia ou Atletismo (CD Sab), ou afastando-se 9m de você. Este poder tem duração sustentada.</p>',
      requisitos: 'Dahllan.'
    }),
    racPower('outros', 'Coração de Pedra', {
      page: 86,
      img: RACE_ICO.anao,
      tags: ['anao', 'medusa'],
      description: '<p>Você recebe +1 PV por nível e imunidade a petrificação.</p>',
      requisitos: 'Anão ou Medusa.',
      effects: [
        fxOn('Coração de Pedra (+1 PV/nível)', RACE_ICO.anao, 'Concede +1 ponto de vida por nível (@nivel). Também concede imunidade a petrificação.', [
          { key: 'system.attributes.pv.bonus.total', mode: 2, value: '@nivel' }
        ])
      ]
    }),
    racPower('medusa', 'Coro Sibilante', {
      page: 86,
      execucao: 'free',
      custo: 1,
      description: '<p>Você pode gastar 1 PM para fazer suas serpentes ecoarem suas palavras. Até o fim da cena, você recebe +2 em testes de perícias originalmente baseadas em Carisma (exceto testes de ataque).</p>',
      requisitos: 'Medusa.',
      effects: [
        fxOff('Coro Sibilante (+2 perícias de Carisma)', RACE_ICO.medusa, 'Ative até o fim da cena após gastar 1 PM (exceto testes de ataque).', CARISMA_SKILLS.map((s) => ({
          key: `system.pericias.${s}.outros`,
          mode: 2,
          value: '2'
        })))
      ]
    }),
    racPower('outros', 'Crescimento Feérico', {
      page: 86,
      execucao: 'move',
      custo: 1,
      img: RACE_ICO.silfide,
      tags: ['duende', 'silfide'],
      description: '<p>Você pode gastar uma ação de movimento e 1 PM para aumentar uma categoria de tamanho e receber +1 em Força (máximo Grande). A partir do patamar veterano, pode gastar 3 PM para aumentar duas categorias de tamanho e receber +2 em Força (máximo Enorme). Seu equipamento muda com você. Dura até reverter (ação livre), ficar inconsciente ou morrer.</p>',
      requisitos: 'Duende ou Sílfide.',
      effects: [
        fxOff('Crescimento Feérico (+1 categoria / +1 For)', RACE_ICO.silfide, 'Ative ao gastar 1 PM (aumenta 1 categoria de tamanho, máx. Grande).', [
          { key: 'system.atributos.for.bonus', mode: 2, value: '1' }
        ]),
        fxOff('Crescimento Feérico Veterano (+2 categorias / +2 For)', RACE_ICO.silfide, 'Ative ao gastar 3 PM a partir do patamar veterano (aumenta 2 categorias de tamanho, máx. Enorme).', [
          { key: 'system.atributos.for.bonus', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower('suraggel', 'Criança da Luz', {
      page: 86,
      img: RACE_ICO.concedidoLuz,
      tags: ['aggelus'],
      description: '<p>O sangue extraplanar é mais forte em você. Seu bônus racial em Diplomacia e Intuição aumenta para +5 (+3 além do +2 de <em>Luz Sagrada</em>) e você recebe redução de eletricidade e frio 5.</p>',
      requisitos: 'Aggelus (Suraggel).',
      effects: [
        fxOn('Criança da Luz (+3 Dipl/Intu, RD Elt/Frio 5)', RACE_ICO.concedidoLuz, 'Eleva o bônus racial em Diplomacia e Intuição para +5 (soma +3 ao +2 de Luz Sagrada) e concede RD 5 a eletricidade e frio.', [
          { key: 'system.pericias.dipl.outros', mode: 2, value: '3' },
          { key: 'system.pericias.intu.outros', mode: 2, value: '3' },
          { key: 'system.tracos.resistencias.eletricidade.bonus', mode: 2, value: '5' },
          { key: 'system.tracos.resistencias.frio.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    racPower('suraggel', 'Criança das Trevas', {
      page: 86,
      img: RACE_ICO.concedidoTrevas,
      tags: ['sulfure'],
      description: '<p>O sangue extraplanar é mais forte em você. Seu bônus racial em Enganação e Furtividade aumenta para +5 (+3 além do +2 de <em>Sombras Profanas</em>) e você recebe redução de fogo e trevas 5.</p>',
      requisitos: 'Sulfure (Suraggel).',
      effects: [
        fxOn('Criança das Trevas (+3 Enga/Furt, RD Fogo/Trevas 5)', RACE_ICO.concedidoTrevas, 'Eleva o bônus racial em Enganação e Furtividade para +5 (soma +3 ao +2 de Sombras Profanas) e concede RD 5 a fogo e trevas.', [
          { key: 'system.pericias.enga.outros', mode: 2, value: '3' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '3' },
          { key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: '5' },
          { key: 'system.tracos.resistencias.trevas.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    racPower('outros', 'Devoção Iluminada', {
      page: 86,
      img: RACE_ICO.concedidoLuz,
      tags: ['varias'],
      description: '<p>Você recebe +2 em Vontade, perde a sensibilidade a luz causada por sua raça e não pode mais ser ofuscado.</p>',
      requisitos: 'Sensibilidade a luz como habilidade racial, devoto de uma divindade que canalize energia positiva.',
      effects: [
        fxOn('Devoção Iluminada (+2 Vontade)', RACE_ICO.concedidoLuz, 'Concede +2 em Vontade permanentemente (além de remover sensibilidade a luz e impedir a condição ofuscado).', [
          { key: 'system.pericias.vont.outros', mode: 2, value: '2' }
        ])
      ]
    }),

    // --- PDF p. 89 (Livro p. 87) ---
    racPower('outros', 'Duas Cabeças', {
      page: 87,
      execucao: 'free',
      custo: 1,
      img: RACE_ICO.mordida,
      tags: ['gnoll', 'kaijin', 'lefou', 'orc', 'trog'],
      description: '<p>Você nasceu com duas cabeças (ou uma segunda brotou de seu corpo). Sempre que fizer um teste de Vontade, pode gastar 1 PM para rolar dois dados e usar o melhor resultado. Além disso, se tiver uma arma natural de mordida, recebe uma arma natural extra do mesmo tipo e estatísticas (se gasta 1 PM para ataque extra, pode fazer um com cada mordida gastando 2 PM). Se um efeito modificar uma de suas mordidas, escolha qual é afetada.</p>',
      requisitos: 'Gnoll, Kaijin, Lefou, Orc ou Trog.'
    }),
    racPower('outros', 'Dupla Conjuração', {
      page: 87,
      execucao: 'free',
      custo: 5,
      img: ICONS.magiaPoder,
      tags: ['gnoll', 'kaijin', 'lefou', 'orc', 'trog'],
      description: '<p>Uma vez por rodada, quando lança uma magia usando uma ação padrão, você pode gastar 5 PM para lançar uma magia adicional (somente magias cuja execução seja ação de movimento ou padrão). Você precisa gesticular com duas mãos livres para isso.</p>',
      requisitos: 'Gnoll, Kaijin, Lefou, Orc ou Trog; Des 2, lançar magias, Dupla Inteligência.'
    }),
    racPower('outros', 'Dupla Inteligência', {
      page: 87,
      execucao: 'free',
      custo: 2,
      img: ICONS.destino,
      tags: ['gnoll', 'kaijin', 'lefou', 'orc', 'trog'],
      description: '<p>Quando faz um teste de Inteligência ou de perícias baseadas nesse atributo, você pode gastar 2 PM para rolar dois dados e usar o melhor resultado.</p>',
      requisitos: 'Gnoll, Kaijin, Lefou, Orc ou Trog; Int 2, Duas Cabeças.'
    }),
    racPower('outros', 'Dupla Prontidão', {
      page: 87,
      img: ICONS.visao,
      tags: ['gnoll', 'kaijin', 'lefou', 'orc', 'trog'],
      description: '<p>Com campo de visão superior e órgãos sensoriais duplicados, você recebe +2 em Percepção, nunca fica desprevenido e não pode ser flanqueado.</p>',
      requisitos: 'Gnoll, Kaijin, Lefou, Orc ou Trog; Sab 2, Duas Cabeças.',
      effects: [
        fxOn('Dupla Prontidão (+2 Percepção)', ICONS.visao, 'Concede +2 em Percepção permanentemente (também nunca fica desprevenido e não pode ser flanqueado).', [
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower('anao', 'Duro como Aço', {
      page: 87,
      description: '<p>Se estiver usando armadura pesada, você pode somar sua Constituição na Defesa. Se fizer isso, não pode somar sua Destreza, mesmo que outras habilidades ou efeitos permitam isso.</p>',
      requisitos: 'Anão; 11º nível de personagem.',
      effects: [
        fxOff('Duro como Aço (Con – Des na Defesa)', RACE_ICO.anao, 'Ative enquanto usar armadura pesada para trocar Destreza por Constituição na Defesa (ajuste manualmente se houver limite de Des).', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '@con - @des' }
        ])
      ]
    }),
    racPower('outros', 'Entre as Pernas', {
      page: 87,
      img: RACE_ICO.hynne,
      tags: ['goblin', 'hynne', 'kobolds'],
      description: '<p>Você pode ocupar o mesmo espaço de criaturas duas categorias de tamanho maiores que você (em vez de três). Enquanto estiver ocupando o mesmo espaço que uma criatura maior que você, ataques contra você têm 25% de chance de acertar a criatura maior (inclusive ataques feitos pela própria criatura!).</p>',
      requisitos: 'Goblin, Hynne ou Kobolds; treinado em Acrobacia.'
    }),
    racPower('outros', 'Escapada Criativa', {
      page: 87,
      execucao: 'reaction',
      custo: 2,
      img: RACE_ICO.goblin,
      tags: ['goblin', 'meio-elfo'],
      description: '<p>Quando faz um teste de resistência, você pode gastar 2 PM para somar sua Inteligência ao resultado do teste.</p>',
      requisitos: 'Goblin ou Meio-Elfo.',
      effects: [
        fxOff('Escapada Criativa (+Int em resistência)', RACE_ICO.goblin, 'Ative ao gastar 2 PM em um teste de resistência.', [
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '@int' }
        ])
      ]
    }),
    racPower('elfo', 'Esgrima Élfica', {
      page: 87,
      description: '<p>Você recebe +1 em testes de ataque com espadas e, para você, todas as espadas são consideradas armas ágeis.</p>',
      requisitos: 'Elfo.',
      effects: [
        fxOff('Esgrima Élfica (+1 ataque com espadas)', RACE_ICO.elfo, 'Ative ao atacar com espadas (também considera todas as espadas armas ágeis).', [
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '1' }
        ])
      ]
    }),
    racPower('humano', 'Estilo Clássico', {
      page: 87,
      description: '<p>Enquanto estiver empunhando uma espada e um escudo, você recebe +2 nas rolagens de dano com sua arma e +2 na Defesa.</p>',
      requisitos: 'Humano.',
      effects: [
        fxOff('Estilo Clássico (+2 dano CaC / +2 Defesa)', RACE_ICO.humano, 'Ative enquanto estiver empunhando uma espada e um escudo.', [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '2' },
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower('outros', 'Estirpe Arcana', {
      page: 87,
      img: RACE_ICO.concedidoMagia,
      tags: ['elfo', 'eiradaan', 'nagah'],
      description: '<p>Você recebe +2 pontos de mana por patamar e +2 em Misticismo.</p>',
      requisitos: 'Elfo, Eiradaan ou Nagah (fêmea).',
      effects: [
        fxOn('Estirpe Arcana (+2 Misticismo)', RACE_ICO.concedidoMagia, 'Concede +2 em Misticismo permanentemente.', [
          { key: 'system.pericias.mist.outros', mode: 2, value: '2' }
        ]),
        fxOn('Estirpe Arcana (+2 PM Iniciante; +2/patamar)', RACE_ICO.concedidoMagia, 'Concede +2 PM por patamar. Ajuste para 4 (veterano), 6 (campeão) ou 8 (lenda).', [
          { key: 'system.attributes.pm.bonus.total', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower('outros', 'Exaltação do Rejeitado', {
      page: 87,
      img: RACE_ICO.concedidoTormenta,
      tags: ['kaijin', 'lefou'],
      description: '<p>Quando lança uma magia divina, você recebe um bônus em testes de resistência igual ao círculo da magia lançada, até o início do seu próximo turno.</p>',
      requisitos: 'Kaijin ou Lefou; lançar magias divinas.'
    }),
    racPower('osteon', 'Explosão Óssea', {
      page: 87,
      execucao: 'reaction',
      custo: 2,
      description: '<p>Sempre que você sofre dano, pode gastar 2 PM para fazer alguns de seus ossos se soltarem, absorvendo o choque. Isso reduz o dano sofrido à metade, mas o deixa <strong>fraco</strong> (cumulativo: duas vezes = <strong>debilitado</strong>; três vezes = <strong>inconsciente</strong>). Essas condições duram até você recolher seus ossos (ação completa) ou até o fim do dia.</p>',
      requisitos: 'Osteon.'
    }),
    racPower('goblin', 'Falatório Criativo', {
      page: 87,
      description: '<p>Escolha uma perícia originalmente baseada em Carisma. Você pode usar Inteligência como atributo-chave dessa perícia.</p>',
      requisitos: 'Goblin.'
    }),

    // --- PDF p. 90 (Livro p. 88) ---
    racPower('qareen', 'Familiar de <Elemento>', {
      page: 88,
      img: RACE_ICO.concedidoMagia,
      description: '<p>Seu familiar se transforma em uma criatura elemental do mesmo tipo que sua ascendência (água, ar, fogo ou terra). Ele se torna imune a dano desse elemento e, sempre que você lança uma magia que gere um efeito desse elemento, recebe +1 PM para gastar em aprimoramentos. Mantém seus benefícios originais.</p>',
      requisitos: 'Qareen da Água, Ar, Fogo ou Terra; possuir um familiar.'
    }),
    racPower('outros', 'Familiar de Luz', {
      page: 88,
      img: RACE_ICO.concedidoLuz,
      tags: ['aggelus', 'suraggel', 'qareen'],
      description: '<p>Seu familiar se transforma em uma criatura celestial. Além dos benefícios normais, torna-se imune a dano de luz e, sempre que você lança uma magia que gere um efeito de luz, recebe +1 PM para gastar em aprimoramentos.</p>',
      requisitos: 'Aggelus (Suraggel) ou Qareen da Luz; possuir um familiar.'
    }),
    racPower('outros', 'Familiar de Trevas', {
      page: 88,
      img: RACE_ICO.concedidoTrevas,
      tags: ['sulfure', 'suraggel', 'qareen'],
      description: '<p>Seu familiar se transforma em uma criatura abissal. Além dos benefícios normais, torna-se imune a dano de trevas e, sempre que você lança uma magia que gere um efeito de trevas, recebe +1 PM para gastar em aprimoramentos.</p>',
      requisitos: 'Sulfure (Suraggel) ou Qareen das Trevas; possuir um familiar.'
    }),
    racPower('outros', 'Faro Aprimorado', {
      page: 88,
      img: RACE_ICO.minotauro,
      tags: ['minotauro', 'moreau-do-lobo'],
      description: '<p>Você recebe +2 em Intuição, Investigação e Percepção, +5 em testes de Sobrevivência para rastrear e percebe automaticamente a presença de criaturas em alcance curto (mas não sua localização). Criaturas sem cheiro podem ser indetectáveis, a critério do mestre.</p>',
      requisitos: 'Minotauro ou Moreau do Lobo.',
      effects: [
        fxOn('Faro Aprimorado (+2 Intuição, Investigação e Percepção)', RACE_ICO.minotauro, 'Concede +2 em Intuição, Investigação e Percepção permanentemente.', [
          { key: 'system.pericias.intu.outros', mode: 2, value: '2' },
          { key: 'system.pericias.inve.outros', mode: 2, value: '2' },
          { key: 'system.pericias.perc.outros', mode: 2, value: '2' }
        ]),
        fxOff('Faro Aprimorado (+5 Sobrevivência para rastrear)', RACE_ICO.minotauro, 'Ative ao realizar testes de Sobrevivência para rastrear.', [
          { key: 'system.pericias.sobr.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    racPower('outros', 'Fragrância de Rosas', {
      page: 88,
      execucao: 'action',
      custo: 2,
      img: RACE_ICO.dahllan,
      tags: ['dahllan', 'duende'],
      description: '<p>Você recebe +2 em Diplomacia e pode gastar uma ação padrão e 2 PM para forçar todas as criaturas em alcance curto a fazerem um teste de Fortitude (CD Car). Uma criatura que falhe fica <strong>pasma</strong> por 1 rodada (apenas uma vez por cena) como um efeito metabólico.</p>',
      requisitos: 'Dahllan ou Duende.',
      effects: [
        fxOn('Fragrância de Rosas (+2 Diplomacia)', RACE_ICO.dahllan, 'Concede +2 em Diplomacia permanentemente.', [
          { key: 'system.pericias.dipl.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower('outros', 'Fúria Aterrorizante', {
      page: 88,
      img: RACE_ICO.auraAterradora,
      tags: ['galokk', 'ogro'],
      description: '<p>Quando você entra em fúria, inimigos em alcance curto ficam <strong>abalados</strong> até o fim da cena (Vontade CD Con reduz para 1 rodada).</p>',
      requisitos: 'Galokk ou Ogro; Fúria ou Fúria Divina.'
    }),
    racPower('outros', 'Fúria Natural', {
      page: 88,
      img: RACE_ICO.garras,
      tags: ['varias', 'minotauro', 'trog'],
      description: '<p>Quando você está em fúria, o dano de suas armas naturais aumenta em um passo e a margem de ameaça delas aumenta em +1.</p>',
      requisitos: 'Fúria, arma natural fornecida por uma habilidade de raça.'
    }),
    racPower('dahllan', 'Gavinhas', {
      page: 88,
      execucao: 'free',
      custo: 1,
      description: '<p>Quando você usa <em>Armadura de Allihanna</em>, duas gavinhas crescem de suas costas. Cada gavinha é uma arma natural (dano 1d4 cada, crítico x2, impacto) com 3m de alcance e versátil, fornecendo +2 em testes para desarmar e derrubar. Uma vez por rodada, quando usa a ação agredir para atacar com uma arma, você pode gastar 1 PM por gavinha para fazer um ataque corpo a corpo extra com ela (desde que já não tenha sido usada na rodada).</p>',
      requisitos: 'Dahllan; 5º nível de personagem.'
    }),
    racPower('anao', 'Ginete de Javali', {
      page: 88,
      tags: ['parceiro', 'montaria'],
      description: '<p>Você recebe um <strong>javali doherita</strong> iniciante (parceiro montaria Grande), com o qual possui +2 em Adestramento e Cavalgar. Se perder seu javali, pode obter outro com uma semana de busca e T$ 100.</p><p><strong>Javali Doherita:</strong> <em>Iniciante:</em> deslocamento 9m e +1d8 dano em investida montada. <em>Veterano:</em> ação de movimento extra por turno (apenas para deslocar) e +2d6 dano em investida montada. <em>Mestre:</em> deslocamento 12m e ignora 10 pontos de RD em investida montada.</p><p><em>Nota: poder presente no corpo do livro (p. 88) e omitido da Tabela 1-22 (p. 85).</em></p>',
      requisitos: 'Anão.',
      effects: [
        fxOff('Ginete de Javali (+2 Adestramento e Cavalgar)', RACE_ICO.anao, 'Ative em testes de Adestramento ou Cavalgar com seu javali doherita.', [
          { key: 'system.pericias.ades.outros', mode: 2, value: '2' },
          { key: 'system.pericias.cava.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower('outros', 'Glamour', {
      page: 88,
      magico: true,
      img: RACE_ICO.magias,
      tags: ['duende', 'eiradaan', 'silfide'],
      description: '<p>Escolha três magias de 1º círculo, arcanas ou divinas. Você pode lançá-las (atributo-chave Carisma) com as seguintes mudanças:</p><ul><li>Contam como magias de ilusão além de suas escolas normais.</li><li>Ao lançar uma magia de glamour sem teste de resistência, role 1d6: em 1, falha (PM gastos) e você não pode mais lançar magias de glamour até o fim da cena.</li><li>Ao lançar uma magia de glamour que permita Fortitude ou Reflexos, os alvos podem substituir o teste por Vontade; se um alvo passar, você não pode mais lançar magias de glamour até o fim da cena.</li></ul><p>Se aprender uma magia de glamour novamente, pode lançá-la normalmente ou como glamour (custo –1 PM).</p>',
      requisitos: 'Duende, Eiradaan ou Sílfide.'
    }),

    // --- PDF p. 91 (Livro p. 89) ---
    racPower('outros', 'Glamour Maior', {
      page: 89,
      magico: true,
      img: RACE_ICO.magias,
      tags: ['duende', 'eiradaan', 'silfide'],
      description: '<p>Você aprende mais três magias, de 1º ou 2º círculo, arcanas ou divinas, que pode lançar como magias de glamour (veja o poder <em>Glamour</em>).</p>',
      requisitos: 'Duende, Eiradaan ou Sílfide; Glamour, 5º nível de personagem.'
    }),
    racPower('galokk', 'Golpe dos Titãs', {
      page: 89,
      description: '<p>Quando você usa <em>Força dos Titãs</em>, resultados um ponto abaixo do máximo (por exemplo, 9 ao rolar 1d10) também permitem rolar o dado extra.</p>',
      requisitos: 'Galokk.'
    }),
    racPower('outros', 'Golpe no Joelho', {
      page: 89,
      img: ICONS.combate,
      tags: ['goblin', 'hynne', 'kobolds'],
      description: '<p>Se você fizer um ataque corpo a corpo contra uma criatura maior que você enquanto ocupa o mesmo espaço que ela, o dano desse ataque aumenta em um passo e você recebe +2 na margem de ameaça.</p>',
      requisitos: 'Goblin, Hynne ou Kobolds; Entre as Pernas.'
    }),
    racPower('qareen', 'Grande Marca de Wynna', {
      page: 89,
      magico: true,
      description: '<p>Sua tatuagem mística é especialmente grande e chamativa. Você pode lançar uma magia de 1º círculo a sua escolha (atributo-chave Carisma), além daquela fornecida por <em>Tatuagem Mística</em>, e pode usar os aprimoramentos de ambas como se tivesse acesso aos mesmos círculos de magia que um feiticeiro do seu nível.</p>',
      requisitos: 'Qareen.'
    }),
    racPower('outros', 'Herança Erudita', {
      page: 89,
      img: ICONS.destino,
      tags: ['eiradaan', 'elfo', 'kallyanach'],
      description: '<p>Escolha uma perícia originalmente baseada em Inteligência. Você soma seu Carisma nessa perícia.</p>',
      requisitos: 'Eiradaan, Elfo ou Kallyanach.'
    }),
    racPower('kliren', 'Lógica Gnômica', {
      page: 89,
      execucao: 'free',
      custo: 3,
      description: '<p>Uma vez por cena, quando faz um teste de perícia (exceto testes de ataque), você pode gastar 3 PM para substituir o atributo-chave dessa perícia por Inteligência.</p>',
      requisitos: 'Kliren.'
    }),
    racPower('outros', 'Magia Ofídica', {
      page: 89,
      img: RACE_ICO.veneno,
      tags: ['medusa', 'moreau-da-serpente', 'nagah'],
      description: '<p>Para cada círculo de magia que você é capaz de lançar, a CD para resistir a seus efeitos de veneno aumenta em +1 e esses venenos causam +1 ponto de perda de vida por dado.</p>',
      requisitos: 'Medusa, Moreau da Serpente ou Nagah; lançar magias.'
    }),
    racPower('osteon', 'Manipulação Esquelética', {
      page: 89,
      execucao: 'move',
      custo: 1,
      description: '<p>Você pode gastar uma ação de movimento e 1 PM para: estender seus braços (+1,5m de alcance natural), estender suas pernas (+3m de deslocamento terrestre) ou se transformar numa pilha de ossos (+5 em Furtividade; só pode fazer reações ou cancelar). Dura até o fim da cena, usar outra manipulação ou cancelar (ação livre).</p>',
      requisitos: 'Osteon.',
      effects: [
        fxOff('Manipulação Esquelética (+3m deslocamento)', RACE_ICO.osteon, 'Ative ao estender as pernas.', [
          { key: 'system.attributes.movement.walk.bonus', mode: 2, value: '3' }
        ]),
        fxOff('Manipulação Esquelética (Pilha de Ossos: +5 Furtividade)', RACE_ICO.osteon, 'Ative ao virar uma pilha de ossos (apenas reações ou cancelar).', [
          { key: 'system.pericias.furt.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    racPower('outros', 'Marrada Poderosa', {
      page: 89,
      execucao: 'free',
      custo: 1,
      img: RACE_ICO.marrada,
      tags: ['minotauro', 'satiro'],
      description: '<p>Quando você faz uma investida com seus chifres e acerta o ataque, o dano deles aumenta em um passo e você pode gastar 1 PM para fazer um ataque corpo a corpo desarmado ou com uma arma que esteja empunhando (também recebe o bônus de +2 por investida).</p>',
      requisitos: 'Minotauro ou Sátiro.'
    }),
    racPower('outros', 'Meditação Mística', {
      page: 89,
      img: RACE_ICO.concedidoMagia,
      tags: ['eiradaan', 'elfo'],
      description: '<p>Uma vez por dia, você pode entrar em um transe místico por 1d4 minutos. Enquanto medita, fica <strong>fascinado</strong>. Pode interromper a qualquer momento, mas, se concluí-la, recupera um número de pontos de mana igual ao seu nível.</p>',
      requisitos: 'Eiradaan ou Elfo; Sab 1, treinado em Vontade.'
    }),
    racPower('medusa', 'Olhar Petrificante', {
      page: 89,
      execucao: 'action',
      custo: 3,
      img: RACE_ICO.olhar,
      description: '<p>Você pode gastar uma ação padrão e 3 PM para forçar uma criatura em alcance curto a fazer um teste de Fortitude (CD Car). Se falhar, fica <strong>lenta</strong> por 1d4 rodadas. Se já estiver lenta por este efeito, em vez disso é <strong>petrificada permanentemente</strong> (estátua inerte, RD 8, mesmos PV que tinha em vida; morre se a estátua for quebrada).</p>',
      requisitos: 'Medusa; 9º nível de personagem.'
    }),

    // --- PDF p. 92 (Livro p. 90) ---
    racPower('osteon', 'Ossos Afiados', {
      page: 90,
      description: '<p>Você recebe +2 em Intimidação e +2 em rolagens de dano com armas naturais e ataques desarmados.</p>',
      requisitos: 'Osteon.',
      effects: [
        fxOn('Ossos Afiados (+2 Intimidação)', RACE_ICO.osteon, 'Concede +2 em Intimidação permanentemente.', [
          { key: 'system.pericias.inti.outros', mode: 2, value: '2' }
        ]),
        fxOff('Ossos Afiados (+2 dano natural/desarmado)', RACE_ICO.osteon, 'Ative ao atacar com armas naturais ou ataques desarmados.', [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower('sereia', 'Pirata Oceânico', {
      page: 90,
      description: '<p>Sua habilidade <em>Mestre do Tridente</em> passa a afetar também arpões. Além disso, você recebe +2 em testes de ataque com todas as armas afetadas por essa habilidade e as considera armas ágeis.</p>',
      requisitos: 'Sereia/Tritão.',
      effects: [
        fxOff('Pirata Oceânico (+2 ataque azagaia/lança/tridente/arpão)', RACE_ICO.sereia, 'Ative ao atacar com armas afetadas por Mestre do Tridente (inclui arpões).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    racPower('golem', 'Programação de Combate', {
      page: 90,
      execucao: 'move',
      custo: 3,
      description: '<p>Você pode gastar uma ação de movimento e 3 PM para ativar um modo de análise de inimigos, com duração sustentada. Enquanto estiver com esse modo ativo, quando faz um ataque você rola dois dados e usa o melhor resultado.</p>',
      requisitos: 'Golem.'
    }),
    racPower('golem', 'Programação Holística', {
      page: 90,
      execucao: 'full',
      custo: 2,
      description: '<p>Você pode gastar uma ação completa e 2 PM para se tornar treinado em uma perícia a sua escolha até o fim do dia. Sempre que usa este poder, role 1d4: em um resultado 1, você sobrecarrega seu cérebro artificial — até o fim do dia, fica <strong>frustrado</strong> e não pode mais usar este poder.</p>',
      requisitos: 'Golem.'
    }),
    racPower('minotauro', 'Protetor Eterno', {
      page: 90,
      description: '<p>Enquanto tiver pelo menos um aliado adjacente, você continua consciente mesmo se estiver com 0 ou menos pontos de vida. Você ainda morre caso seus PV cheguem no limite negativo, como normal.</p>',
      requisitos: 'Minotauro; Protetor Táurico.'
    }),
    racPower('minotauro', 'Protetor Táurico', {
      page: 90,
      execucao: 'move',
      description: '<p>Você pode gastar uma ação de movimento para carregar consigo (no colo, sobre os ombros…) um aliado adjacente Médio ou menor. Precisa de uma mão livre, que fica ocupada. O aliado carregado recebe cobertura leve (Defesa +5) e qualquer ataque contra ele tem 50% de chance de ter você como alvo.</p>',
      requisitos: 'Minotauro.'
    }),
    racPower('outros', 'Quadridestria', {
      page: 90,
      execucao: 'free',
      custo: 2,
      img: ICONS.combate,
      tags: ['kaijin', 'lefou', 'nagah', 'orc', 'trog'],
      description: '<p>Uma vez por rodada, quando usa o poder <em>Estilo de Duas Armas</em>, você pode gastar 2 PM para fazer um ataque com cada arma que estiver empunhando, desde que todas, com exceção de uma, sejam leves. Poderes que modificam <em>Estilo de Duas Armas</em> (como <em>Arma Secundária Grande</em> e <em>Ambidestria</em>) também se aplicam aos seus braços extras.</p>',
      requisitos: 'Kaijin, Lefou, Nagah, Orc ou Trog; Estilo de Duas Armas, Quatro Braços, 5º nível de personagem.'
    }),

    // --- PDF p. 93 (Livro p. 91) ---
    racPower('outros', 'Quatro Braços', {
      page: 91,
      img: ICONS.combate,
      tags: ['kaijin', 'lefou', 'nagah', 'orc', 'trog'],
      description: '<p>Você possui um par de braços extras. Isso permite que você empunhe até quatro objetos, mas não fornece ações extras (por exemplo, você continua fazendo apenas um ataque com a ação agredir; veja <em>Quadridestria</em>).</p>',
      requisitos: 'Kaijin, Lefou, Nagah, Orc ou Trog.'
    }),
    racPower('trog', 'Saliva Corrosiva', {
      page: 91,
      execucao: 'move',
      custo: 0,
      img: RACE_ICO.mordida,
      description: '<p>Sua mordida causa +1d6 pontos de dano de ácido. Além disso, você pode gastar uma ação de movimento para cobrir de saliva uma arma que esteja usando; ela causa +1d6 pontos de dano de ácido até você acertar um ataque ou até o fim da cena.</p>',
      requisitos: 'Trog.'
    }),
    racPower('outros', 'Sangue Mágico', {
      page: 91,
      magico: true,
      img: RACE_ICO.concedidoMagia,
      tags: ['eiradaan', 'qareen', 'silfide'],
      description: '<p>Uma vez por dia, você pode receber um número de PM a sua escolha, limitado pela sua Constituição. Se lançar uma magia no mesmo turno, esses PM podem ultrapassar seu limite de PM por nível. No final do seu turno, você perde 1d4 PV por PM recebido.</p>',
      requisitos: 'Eiradaan, Qareen ou Sílfide.'
    }),
    racPower('dahllan', 'Saraivada Florestal', {
      page: 91,
      execucao: 'move',
      custo: 2,
      description: '<p>Se estiver sob efeito de sua <em>Armadura de Allihanna</em>, você pode gastar uma ação de movimento e 2 PM para disparar folhas afiadas e lascas de madeira em um cone de 9m. Todas as criaturas na área sofrem 2d8+2 pontos de dano de corte (Ref CD Sab reduz à metade). Para cada patamar acima de iniciante, pode gastar +1 PM para aumentar o dano em +1d8+1.</p>',
      requisitos: 'Dahllan.'
    }),
    racPower('golem', 'Soco Foguete', {
      page: 91,
      execucao: 'free',
      custo: 1,
      description: '<p>Quando faz um ataque corpo a corpo, você pode gastar 1 PM para disparar seu punho e atingir um alvo em alcance curto. Após o ataque, sua mão volta voando para você. Esse ataque não pode ser usado para agarrar.</p>',
      requisitos: 'Golem.'
    }),
    racPower('hynne', 'Valentia Inata', {
      page: 91,
      tags: ['valentia-inata'],
      description: '<p>Seu povo não tem medo. Nem juízo. Você recebe imunidade a medo e +5 em Iniciativa.</p><p><em>Nota: listado como "Valentia Inata" na Tabela 1-22 (p. 85), mas grafado como "Valentia Nata" no corpo do texto (p. 91).</em></p>',
      requisitos: 'Hynne.',
      effects: [
        fxOn('Valentia Inata (+5 Iniciativa)', RACE_ICO.hynne, 'Concede +5 em Iniciativa permanentemente (além de imunidade a medo).', [
          { key: 'system.pericias.inic.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    racPower('anao', 'Tradição de Ayrelynn', {
      page: 91,
      description: '<p>Você recebe proficiência com armas de fogo e pode usar Sabedoria em vez de Destreza nos testes de ataque com essas armas (e, caso possua o poder <em>Estilo de Disparo</em>, nas rolagens de dano).</p>',
      requisitos: 'Anão.',
      effects: [
        fxOff('Tradição de Ayrelynn (Sab no lugar de Des)', RACE_ICO.anao, 'Ative ao atacar com armas de fogo (aplica diferença @sab - @des nos ataques à distância).', [
          { key: 'system.modificadores.ataque.ad', mode: 2, value: '@sab - @des' }
        ])
      ]
    }),
    racPower('outros', 'Tradição Perdida', {
      page: 91,
      img: RACE_ICO.concedidoMagia,
      tags: ['varias'],
      description: '<p>Escolha um atributo (Força, Destreza, Constituição, Inteligência, Sabedoria ou Carisma) e uma de suas classes com a habilidade <em>Magias</em>. Para essa classe, você soma o atributo escolhido no seu total de PM, em vez do atributo determinado por ela, até um limite de 6 pontos de atributo (+2 pontos por patamar acima de iniciante). Aumentos temporários nesse atributo não fornecem PM adicionais.</p>',
      requisitos: 'Não humano, habilidade de classe Magias.'
    }),
    racPower('outros', 'Tradição Perdida Aprimorada', {
      page: 91,
      img: RACE_ICO.concedidoMagia,
      tags: ['varias'],
      description: '<p>Seu atributo-chave para lançar magias para a classe escolhida para <em>Tradição Perdida</em> passa a ser o atributo escolhido para esse poder (sujeito aos mesmos limites desse poder).</p>',
      requisitos: 'Tradição Perdida.'
    }),
    racPower('medusa', 'Veneno Aprimorado', {
      page: 91,
      img: RACE_ICO.veneno,
      description: '<p>O veneno que você aplica com sua habilidade <em>Natureza Venenosa</em> passa a causar a perda de 2d12 PV.</p>',
      requisitos: 'Medusa; Con 1.'
    }),
    racPower('outros', 'Vigilância Élfica', {
      page: 91,
      img: RACE_ICO.elfo,
      tags: ['elfo', 'meio-elfo', 'naidora'],
      description: '<p>Em seu primeiro turno de cada combate, você recebe uma ação de movimento adicional.</p>',
      requisitos: 'Elfo, Meio-Elfo ou Naidora.'
    }),
    racPower('outros', 'Vitalidade das Fadas', {
      page: 91,
      img: RACE_ICO.concedidoVida,
      tags: ['dahllan', 'duende', 'satiro', 'silfide'],
      description: '<p>Você soma seu Carisma em seus pontos de vida iniciais e em Fortitude, e recebe +1 PV por nível a partir do 2º.</p>',
      requisitos: 'Dahllan, Duende, Sátiro ou Sílfide.',
      effects: [
        fxOn('Vitalidade das Fadas (+Car PV iniciais, +1 PV/nível a partir do 2º, +Car Fort)', RACE_ICO.concedidoVida, 'Soma Carisma aos PV iniciais e à Fortitude, mais +1 PV por nível a partir do 2º (@car + @nivel - 1).', [
          { key: 'system.attributes.pv.bonus.total', mode: 2, value: '@car + @nivel - 1' },
          { key: 'system.pericias.fort.outros', mode: 2, value: '@car' }
        ])
      ]
    })
  ];
}

function buildPoderesRacas() {
  return [
    ...buildDuende(),
    ...buildEiradaan(),
    ...buildGalokk(),
    ...buildMeioElfo(),
    ...buildSatiro(),
    ...buildNovosPoderesRaca()
  ];
}

const { enrichPowerEntries } = require('./power-enrichment');
module.exports = () => enrichPowerEntries(buildPoderesRacas());
