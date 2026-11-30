#!/usr/bin/env node
/**
 * Injetor e Revalidador Canônico: Coleção Arton — Encartes (PUB-COLECAO-ARTON-ENCARTES)
 *
 * 1. Revalida e migra os 4 atores legados de "Ameaças de Arton / Encarte" (Ameacas_T20):
 *    Shatrur (ND 6), Orc do Rosnado (ND —), Soldado (ND 1) e Guardião (ND 3),
 *    preservando seus _id originais, tokens 2MTT PNG distintos, 34/34 perícias,
 *    ícones verificados de valid-system-icons.json e Couro Batido Reforçado em Shatrur.
 * 2. Migra, deduplica e revalida os 11 preparados alquímicos do Empório Purpúrea
 *    originalmente dispersos em Itens_T20/Consumível (incluindo consolidação da
 *    duplicata 77CAlj6vSwNj19TQ -> Vx8uenRWQ1woKlPt), corrigindo ativacao.custo=0,
 *    ícones verificados, rolagens de PM e ActiveEffects canônicos.
 * 3. Gera Diário completo de 8 páginas (100% das 16 páginas do PDF) e 3 Tabelas de Rolagem.
 * 4. Remove as 4 cópias de Ameacas_T20 e os 12 registros antigos de Itens_T20,
 *    reescrevendo eventuais referências @UUID em todos os compêndios.
 */

const path = require('path');
const {
  buildActiveEffect,
  buildItem
} = require('./create-entry');
const {
  extractFromLegacyPack,
  revalidateLegacyActor,
  commitHierarchicalAndPurgeLegacy,
  VALID_STATS_AUTHOR
} = require('./legacy-revalidator');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUB_PACKS_DIR = path.join(ROOT_DIR, 'packs', 'publicacoes', 'colecao-arton-encartes');
const SOURCE_REF = 'Coleção Arton — Encartes (Tormenta20 JdA)';

const statsHeader = {
  coreVersion: '13.351',
  systemId: 'tormenta20',
  systemVersion: '1.5.015',
  createdTime: Date.now(),
  modifiedTime: Date.now(),
  lastModifiedBy: VALID_STATS_AUTHOR
};

const LEGACY_ACTOR_IDS = [
  'JXiITgEfK6d7L7fw', // Shatrur (ND 6)
  'arEC9ghmprJ6VMhR', // Orc do Rosnado (ND —)
  'lmZnrFbOJLNpTflR', // Soldado (ND 1)
  'sjv7gBGpUd8gTlXa'  // Guardião (ND 3)
];

const LEGACY_CONSUMABLE_PURGE_IDS = [
  'S7H1tzpMy3rRwUJ0', // Cosmético Feérico
  '27SYpe5hVypaJkNN', // Desengripante Ósseo
  'qao6mSSNJkGzBbts', // Desescamidificador
  'Vx8uenRWQ1woKlPt', // Essência de Mana (aguada) - canônico mantido
  '77CAlj6vSwNj19TQ', // Essência de mana aguada - duplicata consolidada em Vx8uenRWQ1woKlPt
  'H4MGaPbzlPCO45nJ', // Essência de Mana (concentrada)
  'fqeh9UZHBIxikzK9', // Essência de Mana (pura)
  '8W86r0JoJbqXo3KV', // Lubrificante de Ouvido
  'BstDI4Arm9IhFItt', // Panaceia para todos os males
  'jHGWkW6xIodNddSm', // Perfume Purpúrea
  'QK2NoWkYVVt9LXpu', // Poção da Coragem
  'D3d44x5IQyLP5tFw'  // Primer Defesa Blindada
];

const ICON = {
  // Armas e armaduras dos atores
  lanca: 'systems/tormenta20/icons/itens/equipamentos/lanca.webp',
  escudoPesado: 'systems/tormenta20/icons/itens/equipamentos/escudo-pesado.webp',
  espadaCurta: 'systems/tormenta20/icons/itens/equipamentos/espada-curta.webp',
  espadaLonga: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
  alabarda: 'systems/tormenta20/icons/itens/equipamentos/alabarda.webp',
  couroBatido: 'systems/tormenta20/icons/itens/equipamentos/couro-batido.webp',
  brunea: 'systems/tormenta20/icons/itens/equipamentos/brunea.webp',
  meiaArmadura: 'systems/tormenta20/icons/itens/equipamentos/meia-armadura.webp',
  // Habilidades dos atores
  gritarOrdens: 'systems/tormenta20/icons/poderes/classes/especialistas/gritar-ordens.webp',
  bandoRosnado: 'systems/tormenta20/icons/poderes/concedidos-goblinoides.webp',
  combate: 'systems/tormenta20/icons/poderes/combate.webp',
  estocadaAtroz: 'systems/tormenta20/icons/poderes/ameacas/ataque-perfuracao.webp',
  baluarte: 'systems/tormenta20/icons/poderes/classes/combatentes/baluarte.webp',
  // Alquímicos do Empório Purpúrea
  cosmetico: 'systems/tormenta20/icons/itens/gerais/po-de-cristal.webp',
  desengripante: 'systems/tormenta20/icons/itens/gerais/oleo.webp',
  desescamidificador: 'systems/tormenta20/icons/itens/itens-magicos/pocao-oleo.webp',
  essenciaMana: 'systems/tormenta20/icons/itens/gerais/essencia-mana.webp',
  lubrificante: 'systems/tormenta20/icons/itens/itens-magicos/pocao-oleo.webp',
  panaceia: 'systems/tormenta20/icons/itens/itens-magicos/pocao.webp',
  perfume: 'systems/tormenta20/icons/itens/gerais/elixir-do-amor.webp',
  coragem: 'systems/tormenta20/icons/itens/itens-magicos/pocao.webp',
  primer: 'systems/tormenta20/icons/itens/gerais/bandoleira-de-pocoes.webp',
  // Diário e tabelas
  diario: 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp',
  tabela: 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp',
  procurados: 'systems/tormenta20/icons/poderes/concedidos-justica.webp',
  noiteMascaras: 'systems/tormenta20/icons/poderes/concedidos-trapaca.webp'
};

function getActorOverrides(existingById) {
  const shatrurOld = existingById.get('JXiITgEfK6d7L7fw')?.subDocs || [];
  const orcOld = existingById.get('arEC9ghmprJ6VMhR')?.subDocs || [];
  const soldadoOld = existingById.get('lmZnrFbOJLNpTflR')?.subDocs || [];
  const guardiaoOld = existingById.get('sjv7gBGpUd8gTlXa')?.subDocs || [];

  const pick = (list, name) => list.find(i => i.name.toLowerCase() === name.toLowerCase());

  const couroBatidoReforcado = buildItem({
    name: 'Couro Batido Reforçado',
    type: 'equipamento',
    img: ICON.couroBatido,
    description: '<p>Armadura de couro fervido reforçada utilizada por Shatrur (Coleção Arton — Encartes, p. 12).</p>',
    system: {
      tipo: 'leve',
      equipado: false,
      espacos: 2,
      preco: 135,
      armadura: { valor: 4, penalidade: -1 },
      source: SOURCE_REF
    }
  });
  couroBatidoReforcado._id = 'shatrurCouroBtd1';
  couroBatidoReforcado._stats = statsHeader;

  const escudoPesadoArma = buildItem({
    name: 'Escudo Pesado',
    type: 'arma',
    img: ICON.escudoPesado,
    description: '<p>Ataque corpo a corpo com escudo pesado de Shatrur: +21 (1d6+12 impacto). Atordoa por 1 rodada com Escudo Atordoante (Fort CD 22 evita).</p>',
    system: {
      proposito: 'corpo-a-corpo',
      empunhadura: 'uma',
      alcance: 'none',
      criticoM: 20,
      criticoX: 2,
      source: SOURCE_REF,
      rolls: [
        // `parts[1][0]` é a perícia do teste de ataque (luta = +21 na ficha de Shatrur),
        // nunca o total numérico — o Tormenta20 faz `pericias[key].value` em getAttackToHit.
        { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] },
        { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d6+12', 'impacto', ''], ['', '', ''], ['', '', '']] }
      ]
    }
  });
  escudoPesadoArma._id = 'DArJh6IoL2yN0sjO';
  escudoPesadoArma._stats = statsHeader;

  return {
    'JXiITgEfK6d7L7fw': {
      tokenPath: 'modules/compendios-para-t20/assets/tokens/shatrur.png',
      atributos: { for: 5, des: 1, con: 5, int: 0, sab: 1, car: 2 },
      defesa: 27,
      pv: 252,
      pm: 0,
      nd: '6',
      cd: 22,
      skills: { inic: 8, perc: 4, fort: 16, refl: 12, vont: 8, guer: 7, luta: 21 },
      resistencias: 'Imunidade a atordoado e cansaço; +2 contra medo e efeitos mentais',
      equipamento: 'Couro batido reforçado, escudo pesado, lança',
      tesouro: 'Dobro',
      source: SOURCE_REF,
      replaceOrAddItems: [
        { ...pick(shatrurOld, 'Grito de Guerra'), img: ICON.gritarOrdens },
        { ...pick(shatrurOld, 'Bando do Rosnado'), img: ICON.bandoRosnado },
        escudoPesadoArma,
        { ...pick(shatrurOld, 'Lança'), img: ICON.lanca },
        { ...pick(shatrurOld, 'Escudo Atordoante'), img: ICON.baluarte },
        { ...pick(shatrurOld, 'Estocada Atroz'), img: ICON.estocadaAtroz },
        couroBatidoReforcado
      ].filter(Boolean)
    },
    'arEC9ghmprJ6VMhR': {
      tokenPath: 'modules/compendios-para-t20/assets/tokens/orc-do-rosnado.png',
      atributos: { for: 2, des: 1, con: 2, int: -1, sab: -1, car: -1 },
      defesa: 15,
      pv: 1,
      pm: 0,
      nd: '—',
      skills: { inic: 4, perc: 1, fort: -2, refl: -1, vont: -1, luta: 9 },
      resistencias: 'Nenhuma',
      equipamento: 'Couro batido, espada curta',
      tesouro: 'Nenhum',
      source: SOURCE_REF,
      replaceOrAddItems: [
        { ...pick(orcOld, 'Couro Batido'), img: ICON.couroBatido, system: { ...pick(orcOld, 'Couro Batido')?.system, equipado: false } },
        { ...pick(orcOld, 'Espada Curta'), img: ICON.espadaCurta }
      ].filter(Boolean)
    },
    'lmZnrFbOJLNpTflR': {
      tokenPath: 'modules/compendios-para-t20/assets/tokens/soldado-reinado.png',
      atributos: { for: 3, des: 1, con: 2, int: 0, sab: 0, car: 0 },
      defesa: 17,
      pv: 15,
      pm: 0,
      nd: '1',
      skills: { inic: 3, perc: 2, fort: 10, refl: 5, vont: 2, atle: 5, luta: 10 },
      resistencias: 'Nenhuma',
      equipamento: 'Alabarda, brunea',
      tesouro: 'Metade',
      source: SOURCE_REF,
      replaceOrAddItems: [
        { ...pick(soldadoOld, 'Brunea'), img: ICON.brunea, system: { ...pick(soldadoOld, 'Brunea')?.system, equipado: false } },
        { ...pick(soldadoOld, 'Alabarda'), img: ICON.alabarda },
        { ...pick(soldadoOld, 'Valentia'), img: ICON.combate }
      ].filter(Boolean)
    },
    'sjv7gBGpUd8gTlXa': {
      tokenPath: 'modules/compendios-para-t20/assets/tokens/guardiao-reinado.png',
      atributos: { for: 3, des: 1, con: 3, int: 0, sab: 1, car: 0 },
      defesa: 21,
      pv: 20,
      pm: 0,
      nd: '3',
      skills: { inic: 4, perc: 4, fort: 14, refl: 9, vont: 6, atle: 6, luta: 16 },
      resistencias: 'Nenhuma',
      equipamento: 'Escudo pesado, espada longa, meia armadura',
      tesouro: 'Metade',
      source: SOURCE_REF,
      replaceOrAddItems: [
        { ...pick(guardiaoOld, 'Meia Armadura'), img: ICON.meiaArmadura, system: { ...pick(guardiaoOld, 'Meia Armadura')?.system, equipado: false } },
        { ...pick(guardiaoOld, 'Escudo Pesado'), img: ICON.escudoPesado, system: { ...pick(guardiaoOld, 'Escudo Pesado')?.system, equipado: false } },
        { ...pick(guardiaoOld, 'Espada Longa'), img: ICON.espadaLonga },
        { ...pick(guardiaoOld, 'Valentia'), img: ICON.combate }
      ].filter(Boolean)
    }
  };
}

function makeConsumable(id, name, img, description, system, rawEffects = []) {
  const built = buildItem({
    name,
    type: 'consumivel',
    img,
    description,
    system: {
      tipo: 'alchemy',
      subtipo: 'Alquímico',
      qtd: 1,
      espacos: 0.5,
      source: SOURCE_REF,
      ...system
    },
    rolls: system?.rolls || []
  });
  built._id = id;
  built.img = img;
  built.folder = null;
  built._stats = statsHeader;
  return { ...built, rawEffects };
}

function buildEmporioConsumables() {
  return [
    makeConsumable(
      'S7H1tzpMy3rRwUJ0',
      'Cosmético Feérico',
      ICON.cosmetico,
      '<p>A "carruagem-chefe" do Empório Purpúrea, esta maquiagem faz aflorar a beleza natural de qualquer um. Aplicá-la é uma ação completa e fornece <strong>+1 em Carisma por 1 dia</strong> (esse aumento não fornece PM extras).</p><p><strong>Preço:</strong> T$ 150 (T$ 75 para membros) | <strong>Espaços:</strong> 0,5</p>',
      {
        preco: 150,
        ativacao: { execucao: 'full', custo: 0, qtd: '', condicao: '', special: '' },
        duracao: { value: 1, units: 'day', special: '' }
      },
      [
        {
          _id: 'effColCosmetico1',
          name: 'Cosmético Feérico (+1 Carisma)',
          changes: [{ key: 'system.atributos.car.bonus', mode: 2, value: '1', priority: 20 }]
        }
      ]
    ),
    makeConsumable(
      '27SYpe5hVypaJkNN',
      'Desengripante Ósseo',
      ICON.desengripante,
      '<p>Este unguento para osteon faz seus ossos deslizarem como nunca! Fornece <strong>+1 em Destreza por 1 dia</strong>, mas se você rolar <strong>1 natural</strong> em qualquer teste, escorrega e cai no chão, por não estar acostumado com a fluidez de seu esqueleto. Usar o desengripante é uma ação completa.</p><p><strong>Preço:</strong> T$ 30 (T$ 15 para membros) | <strong>Espaços:</strong> 0,5</p>',
      {
        preco: 30,
        ativacao: { execucao: 'full', custo: 0, qtd: '', condicao: '', special: '' },
        duracao: { value: 1, units: 'day', special: '' }
      },
      [
        {
          _id: 'effColDesengrip1',
          name: 'Desengripante Ósseo (+1 Destreza)',
          changes: [{ key: 'system.atributos.des.bonus', mode: 2, value: '1', priority: 20 }]
        }
      ]
    ),
    makeConsumable(
      'qao6mSSNJkGzBbts',
      'Desescamidificador',
      ICON.desescamidificador,
      '<p>Um creme para medusas, trogs, kallyanach e outros seres escamosos (a critério do mestre). Fornece <strong>+2 em Diplomacia</strong>, <strong>+5 em Enganação para se disfarçar de outra raça</strong> e <strong>–2 em Defesa por 1 dia</strong>. Usar o desescamidificador é uma ação completa.</p><p><strong>Preço:</strong> T$ 30 (T$ 15 para membros) | <strong>Espaços:</strong> 0,5</p>',
      {
        preco: 30,
        ativacao: { execucao: 'full', custo: 0, qtd: '', condicao: '', special: '' },
        duracao: { value: 1, units: 'day', special: '' }
      },
      [
        {
          _id: 'effColDesescam01',
          name: 'Desescamidificador (+2 Diplomacia, –2 Defesa)',
          changes: [
            { key: 'system.pericias.dipl.bonus', mode: 2, value: '2', priority: 20 },
            { key: 'system.attributes.defesa.bonus', mode: 2, value: '-2', priority: 20 }
          ]
        }
      ]
    ),
    makeConsumable(
      'Vx8uenRWQ1woKlPt',
      'Essência de Mana (Aguada)',
      ICON.essenciaMana,
      '<p>Para aventureiros cansados de ter muita energia, esta essência de sabor leve e refrescante do Empório Purpúrea é ideal. Exige uma ação padrão e recupera <strong>1d4 PM</strong>, mas se o valor rolado for 4, deve ser rolado novamente uma vez.</p><p><strong>Preço:</strong> T$ 30 (T$ 15 para membros) | <strong>Espaços:</strong> 0,5</p>',
      {
        preco: 30,
        ativacao: { execucao: 'action', custo: 0, qtd: '', condicao: '', special: '' },
        duracao: { value: null, units: 'inst', special: '' },
        rolls: [{ name: 'Recuperar PM', key: 'pm0', type: 'formula', parts: [['1d4', '', 'PM (se 4, rerrolar)']] }]
      }
    ),
    makeConsumable(
      'H4MGaPbzlPCO45nJ',
      'Essência de Mana (Concentrada)',
      ICON.essenciaMana,
      '<p>Para veteranos exigentes, o Empório Purpúrea traz o que há de melhor. Exige uma ação padrão e recupera <strong>2d4 PM</strong>.</p><p><em>Erro de empacotamento:</em> ao usar, role 1d6; em um resultado 1, gera os efeitos de uma essência aguada (sem reembolso).</p><p><strong>Preço:</strong> T$ 150 (T$ 75 para membros) | <strong>Espaços:</strong> 0,5</p>',
      {
        preco: 150,
        ativacao: { execucao: 'action', custo: 0, qtd: '', condicao: '', special: '' },
        duracao: { value: null, units: 'inst', special: '' },
        rolls: [{ name: 'Recuperar PM', key: 'pm0', type: 'formula', parts: [['2d4', '', 'PM (1d6=1 vira Aguada)']] }]
      }
    ),
    makeConsumable(
      'fqeh9UZHBIxikzK9',
      'Essência de Mana (Pura)',
      ICON.essenciaMana,
      '<p>Fórmula exclusiva do Empório Purpúrea e mantida em segredo pela fundadora Aylarianna Purpúrea. Exige uma ação padrão e recupera impressionantes <strong>3d4 PM</strong>.</p><p><em>Erro de empacotamento:</em> ao usar, role 1d6; em um resultado 1, gera os efeitos de uma essência aguada (sem reembolso).</p><p><strong>Preço:</strong> T$ 750 (T$ 375 para membros) | <strong>Espaços:</strong> 0,5</p>',
      {
        preco: 750,
        ativacao: { execucao: 'action', custo: 0, qtd: '', condicao: '', special: '' },
        duracao: { value: null, units: 'inst', special: '' },
        rolls: [{ name: 'Recuperar PM', key: 'pm0', type: 'formula', parts: [['3d4', '', 'PM (1d6=1 vira Aguada)']] }]
      }
    ),
    makeConsumable(
      '8W86r0JoJbqXo3KV',
      'Lubrificante de Ouvido',
      ICON.lubrificante,
      '<p>Com uma gota disto no ouvido, você escutará como nunca! Usar o lubrificante é uma ação completa e fornece <strong>+2 em Iniciativa e Percepção</strong> e <strong>vulnerabilidade a impacto</strong> (por conta de sua sensibilidade auricular) por 1 dia.</p><p><strong>Preço:</strong> T$ 30 (T$ 15 para membros) | <strong>Espaços:</strong> 0,5</p>',
      {
        preco: 30,
        ativacao: { execucao: 'full', custo: 0, qtd: '', condicao: '', special: '' },
        duracao: { value: 1, units: 'day', special: '' }
      },
      [
        {
          _id: 'effColLubrific01',
          name: 'Lubrificante de Ouvido (+2 Inic/Perc)',
          changes: [
            { key: 'system.pericias.inic.bonus', mode: 2, value: '2', priority: 20 },
            { key: 'system.pericias.perc.bonus', mode: 2, value: '2', priority: 20 }
          ]
        }
      ]
    ),
    makeConsumable(
      'BstDI4Arm9IhFItt',
      'Panaceia para Todos os Males',
      ICON.panaceia,
      '<p>Um jarro com líquido adocicado do Empório Purpúrea. Uma pessoa que beba a panaceia (ação padrão) deve fazer um teste de <strong>Intuição (CD 20)</strong>. Se <strong>falhar</strong>, cura-se de condições prejudiciais que a estejam afetando, como o efeito da magia <em>Purificação</em> aprimorada para todas as condições listadas. Se <strong>passar</strong>, percebe que os únicos ingredientes especiais do líquido eram açúcar e corante, não recebendo nenhum benefício.</p><p><strong>Preço:</strong> T$ 60 (T$ 30 para membros) | <strong>Espaços:</strong> 0,5</p>',
      {
        preco: 60,
        ativacao: { execucao: 'action', custo: 0, qtd: '', condicao: 'Falhar em Intuição CD 20 para efeito placebo milagroso.', special: '' },
        duracao: { value: null, units: 'inst', special: '' }
      }
    ),
    makeConsumable(
      'jHGWkW6xIodNddSm',
      'Perfume Purpúrea',
      ICON.perfume,
      '<p>Este vidrinho possui um líquido cheiroso que pode ser aplicado em qualquer criatura adjacente com uma ação padrão. Fornece <strong>+2 em perícias baseadas em Carisma</strong> e <strong>–5 em Furtividade</strong> até o fim da cena. Contra criaturas com <em>Faro</em>, <em>Sentidos Aguçados</em> ou habilidades similares (a critério do mestre), os modificadores mudam para <strong>+5 e –10</strong>.</p><p><strong>Preço:</strong> T$ 30 (T$ 15 para membros) | <strong>Espaços:</strong> 0,5</p>',
      {
        preco: 30,
        ativacao: { execucao: 'action', custo: 0, qtd: '', condicao: '', special: '' },
        duracao: { value: 1, units: 'scene', special: '' }
      },
      [
        {
          _id: 'effColPerfumeP01',
          name: 'Perfume Purpúrea (+2 Carisma perícias, –5 Furtividade)',
          changes: [
            { key: 'system.pericias.atua.bonus', mode: 2, value: '2', priority: 20 },
            { key: 'system.pericias.dipl.bonus', mode: 2, value: '2', priority: 20 },
            { key: 'system.pericias.enga.bonus', mode: 2, value: '2', priority: 20 },
            { key: 'system.pericias.inti.bonus', mode: 2, value: '2', priority: 20 },
            { key: 'system.pericias.joga.bonus', mode: 2, value: '2', priority: 20 },
            { key: 'system.pericias.nobr.bonus', mode: 2, value: '2', priority: 20 },
            { key: 'system.pericias.furt.bonus', mode: 2, value: '-5', priority: 20 }
          ]
        }
      ]
    ),
    makeConsumable(
      'QK2NoWkYVVt9LXpu',
      'Poção da Coragem',
      ICON.coragem,
      '<p>O rótulo diz: "Esta poderosa poção deve ser ingerida após se ouvir um discurso encorajador". Se você beber a poção (ação padrão) até uma rodada após outra pessoa ter feito um discurso (ação completa e teste de Atuação ou Diplomacia, CD 20), o efeito placebo fornece <strong>+1 em testes de perícia</strong> e <strong>+5 em testes de resistência contra medo</strong> até o fim da cena. Se você a beber em qualquer outra situação, nada acontece — afinal, a "poderosa poção" é apenas água.</p><p><strong>Preço:</strong> T$ 30 (T$ 15 para membros) | <strong>Espaços:</strong> 0,5</p>',
      {
        preco: 30,
        ativacao: { execucao: 'action', custo: 0, qtd: '', condicao: 'Até 1 rodada após ouvir discurso encorajador (CD 20).', special: '' },
        duracao: { value: 1, units: 'scene', special: '' }
      },
      [
        {
          _id: 'effColPocaoCor01',
          name: 'Poção da Coragem (+1 em Perícias)',
          changes: [
            { key: 'system.modificadores.pericias.geral', mode: 2, value: '1', priority: 20 }
          ]
        }
      ]
    ),
    makeConsumable(
      'D3d44x5IQyLP5tFw',
      'Primer Defesa Blindada',
      ICON.primer,
      '<p>Este frasco decorado com um escudo contém um preparado do Empório Purpúrea que aumenta a dureza da pele. Aplicá-lo é uma ação completa e fornece <strong>RD 5</strong> e <strong>penalidade de armadura –2 por 1 dia</strong>. Entretanto, sempre que você sofrer dano, a RD fornecida pelo preparado diminui em –1.</p><p><strong>Preço:</strong> T$ 90 (T$ 45 para membros) | <strong>Espaços:</strong> 0,5</p>',
      {
        preco: 90,
        ativacao: { execucao: 'full', custo: 0, qtd: '', condicao: '', special: '' },
        duracao: { value: 1, units: 'day', special: '' }
      },
      [
        {
          _id: 'effColPrimerDf01',
          name: 'Primer Defesa Blindada (RD 5)',
          changes: [{ key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5', priority: 20 }]
        }
      ]
    )
  ];
}

function buildJournal() {
  const journalId = 'pubColArtDiario1';
  const pageDefs = [
    {
      _id: 'pubColArtPg01Cor',
      name: '1. A Corte de Shivara (p. 2)',
      sort: 100000,
      content: `<h2>O Conselho da Rainha-Imperatriz Shivara</h2>
<ul>
  <li><strong>Reynard — Mago Imperial:</strong> Ex-líder da Companhia Rubra, pioneiro na pesquisa da Tormenta (primeiro contato com Aharadak em Zakharov) e veterano contra o Dragão da Tormenta. Auxilia Shivara em protocolos arcanos e invasões aberrantes.</li>
  <li><strong>Kelandra — Mestra das Armas:</strong> Meia-giganta ex-clériga de Keenn durante a Marcha de Arsenal; rompeu com os puristas na Guerra Artoniana, liderou mercenários contra a Supremacia e conquistou perdão imperial como conselheira de guerra.</li>
  <li><strong>Hennd Kalamar — Capelão da Corte:</strong> Sumo-sacerdote de Valkaria e um dos Libertadores; reconhece promessas entre aventureiros iniciantes e mantém contato divino direto para a coroa.</li>
  <li><strong>Leon Galtran — Ministro das Sombras:</strong> Conhecido como o maior ladrão do mundo e pai de Sandro Galtran; coordena informantes e agentes em cortes e covis por toda Arton.</li>
  <li><strong>Lorde Niebling — Imaginador Imperial:</strong> Inventor gnomo vindo de outro mundo; projetou o primeiro atracadouro de Vectora em Valkaria, as naus aéreas, os muros móveis e as rodas d'água da capital.</li>
  <li><strong>Trixya — Financista-Mor:</strong> Golem desperto originalmente criado como ábaco em um templo de Tibar; gerencia os cofres do Reinado com cognição matemática ilimitada.</li>
</ul>`
    },
    {
      _id: 'pubColArtPg02Exe',
      name: '2. O Exército do Reinado (p. 3–4)',
      sort: 200000,
      content: `<h2>O Exército do Reinado</h2>
<p>Formado em 1400 contra a Tormenta e reestruturado por Shivara após a Guerra Artoniana para defender os Sete Reinos contra ameaças mundanas.</p>
<ul>
  <li><strong>Contingente Máximo:</strong> 5 escudos, 20 flâmulas, 200 companhias (20 mil soldados).</li>
  <li><strong>Contingente Atual:</strong> 5 escudos, 18 flâmulas, 175 companhias (18 mil soldados).</li>
  <li><strong>Estrutura:</strong> 1 companhia (~100 combatentes: 1 capitão, 1–2 tenentes, 4–6 sargentos, 8–12 guardiões, 80–85 soldados, mais clérigo e mago eventuais). 10 companhias formam 1 flâmula.</li>
</ul>
<h3>Os Cinco Condestáveis</h3>
<p>Respondem ao Arquiduque Marechal Sir Bradwen Lança Dourada ou à Rainha-Imperatriz:</p>
<ul>
  <li><strong>Escudo do Norte:</strong> Lorde Condestável Ariel Vrokar (dahllan druida).</li>
  <li><strong>Escudo da Deusa:</strong> Lady Condestablessa Drika Ravas (humana cavaleira).</li>
  <li><strong>Escudo do Leste:</strong> Lady Condestablessa Adyla Liamenor (meia-elfa marinheira).</li>
  <li><strong>Escudo do Sul:</strong> Lorde Condestável Bertin Dondinas (hynne arqueiro).</li>
  <li><strong>Escudo do Oeste:</strong> Lady Condestablessa Tallarinka (anã nunca vista sem armadura).</li>
</ul>
<h3>Combatentes</h3>
<p>@UUID[Compendium.compendios-para-t20.pub-col-arton-ameacas.Actor.lmZnrFbOJLNpTflR]{Soldado (ND 1)} e @UUID[Compendium.compendios-para-t20.pub-col-arton-ameacas.Actor.sjv7gBGpUd8gTlXa]{Guardião (ND 3)}.</p>`
    },
    {
      _id: 'pubColArtPg03Her',
      name: '3. A Heráldica de Arton (p. 5–6)',
      sort: 300000,
      content: `<h2>Brasões e Flâmulas das Nações de Arton</h2>
<p><strong>O Reinado:</strong> Valkaria (capital), Ahlen, Bielefeld, Deheon, Namalkah, Pondsmânia, Vectora, Wynlla, A Academia Arcana, Zakharov.</p>
<p><strong>Fora do Reinado:</strong> Aslothia, Doherimm, Feudos de Trebuck, Halak-Tûr, Império de Tauron, Khalifor, Khubar, Lenórienn, Nova Malpetrim, República Livre de Sambúrdia, Salistick, Sckharshantallas, Smokestone, Supremacia Purista, Svalas, Tamu-ra, Triunphus e Ubani.</p>`
    },
    {
      _id: 'pubColArtPg04Mas',
      name: '4. A Noite das Máscaras em Ahlen (p. 7–8)',
      sort: 400000,
      content: `<h2>A Noite das Máscaras (Ahlen)</h2>
<ul>
  <li><strong>Sedarius Trivus & Coroa de Tauron:</strong> Minotauro ex-lutador da Arena de Tiberus, rival de Maquius, invicto no esporte em que dois competidores carregam humanoides nos ombros e chocam chifres.</li>
  <li><strong>Delírio Verde:</strong> Veneno caro derivado do achbuld (euforia e fascínio → obediência → doença letal em até 1 dia se não receber o antídoto — ironicamente, o próprio delírio verde).</li>
  <li><strong>Anel com Pupila de Beluhga:</strong> Joia azul com agulha que congela e neutraliza venenos no sangue de nobres ahlenienses.</li>
  <li><strong>Flâmulas com Detalhes Dourados:</strong> Indicam festas restritas, leilões clandestinos e encontros de assassinos em mansões durante o festival.</li>
  <li><strong>Gladro & Gangue dos Goblins Mascarados:</strong> Ladrões especializados em bebidas caras revendidas em leilões clandestinos.</li>
  <li><strong>Taglia Maglia:</strong> Barda que transferiu sua mente para um golem de seis braços para tocar todos os instrumentos ao mesmo tempo.</li>
  <li><strong>Molusso:</strong> Goblin de família ladina que coloca presentes discretamente nas bolsas alheias para tentar redimir seus antepassados junto a Khalmyr.</li>
  <li><strong>Palácio Rishantor & Devotos de Marah:</strong> Etiqueta nobre exige visitar o Rishantor; devotos de Marah tentam aprovar uma lei que anule votos matrimoniais durante a festa.</li>
</ul>`
    },
    {
      _id: 'pubColArtPg05Tri',
      name: '5. Triunphus — Um Bom Lugar para Morrer (p. 9–10)',
      sort: 500000,
      content: `<h2>Pontos de Interesse de Triunphus (Cartografia: Leonel Domingos)</h2>
<ol>
  <li><strong>Muralha Nordeste:</strong> Face mais alta e robusta, palco dos embates contra a Horda Moóck.</li>
  <li><strong>Parte Velha:</strong> Vila noroeste além do Rio Morqua; reduto de crime e apostas onde até a Guarda da Fênix evita entrar.</li>
  <li><strong>Templo de Thyatis:</strong> Acolhe e ressuscita os mortos; venera também Khalmyr, Lena, Valkaria e Tanna-Toh.</li>
  <li><strong>Mansão Alan:</strong> Casarões de veraneio de Salini Alan cercados por fosso inundado e proteções mágicas (talvez até um gênio vigilante).</li>
  <li><strong>O Martelo de Ouro:</strong> Forja do anão Gaius Denastonramm, referência para armas, armaduras e lore de itens mágicos.</li>
  <li><strong>O Alquimista:</strong> Empório do mago élfico Draugin Enghatdynawsul; poções baratas com efeitos colaterais imprevisíveis.</li>
  <li><strong>Palácio Municipal:</strong> Centro administrativo e quartéis da Guarda da Fênix, voltado para a frente contra o Moóck.</li>
  <li><strong>Avenida Central:</strong> Grande avenida circular que cruza o Rio Morqua; recebe mercados, caçadores de monstros, bigas e gladiadores.</li>
  <li><strong>O Monólito:</strong> Monumento mais antigo que a própria cidade, vigiado por clérigos de Thyatis em busca de profecias.</li>
</ol>`
    },
    {
      _id: 'pubColArtPg06Sha',
      name: '6. Shatrur e o Rosnado (p. 11–12)',
      sort: 600000,
      content: `<h2>Shatrur e o Rosnado</h2>
<p>Nascido em uma tribo sobrevivente de Lomatubar, <strong>@UUID[Compendium.compendios-para-t20.pub-col-arton-ameacas.Actor.JXiITgEfK6d7L7fw]{Shatrur}</strong> tentou emular Thwor Khoshkothruk ao reunir orcs marginalizados das minas na facção nômade conhecida como <strong>o Rosnado</strong>.</p>
<p>Raptou o cavaleiro da Luz aposentado <strong>Lewark</strong> para treinar seu bando e busca secretamente o esquecido deus menor <strong>Hurlaagh</strong>, criador original dos hobgoblins, para torná-lo o Deus Menor dos Orcs.</p>
<p>Sempre acompanhado de 4x @UUID[Compendium.compendios-para-t20.pub-col-arton-ameacas.Actor.arEC9ghmprJ6VMhR]{Orc do Rosnado} (sem XP/tesouro extra no encontro).</p>`
    },
    {
      _id: 'pubColArtPg07Emp',
      name: '7. Empório Purpúrea (p. 13–14)',
      sort: 700000,
      content: `<h2>Empório Purpúrea (1420, Colinas Centrais)</h2>
<p>Fundado pela sílfide <strong>Aylarianna Purpúrea</strong> (Ayla), mistura venda de preparados alquímicos com recrutamento de revendedores mediante taxa mensal de T$ 10 (membros compram pela metade do preço).</p>
<ul>
  <li>@UUID[Compendium.compendios-para-t20.pub-col-arton-consumiveis.Item.S7H1tzpMy3rRwUJ0]{Cosmético Feérico} — T$ 150</li>
  <li>@UUID[Compendium.compendios-para-t20.pub-col-arton-consumiveis.Item.27SYpe5hVypaJkNN]{Desengripante Ósseo} — T$ 30</li>
  <li>@UUID[Compendium.compendios-para-t20.pub-col-arton-consumiveis.Item.qao6mSSNJkGzBbts]{Desescamidificador} — T$ 30</li>
  <li>@UUID[Compendium.compendios-para-t20.pub-col-arton-consumiveis.Item.Vx8uenRWQ1woKlPt]{Essência de Mana (Aguada)} — T$ 30</li>
  <li>@UUID[Compendium.compendios-para-t20.pub-col-arton-consumiveis.Item.H4MGaPbzlPCO45nJ]{Essência de Mana (Concentrada)} — T$ 150*</li>
  <li>@UUID[Compendium.compendios-para-t20.pub-col-arton-consumiveis.Item.fqeh9UZHBIxikzK9]{Essência de Mana (Pura)} — T$ 750*</li>
  <li>@UUID[Compendium.compendios-para-t20.pub-col-arton-consumiveis.Item.8W86r0JoJbqXo3KV]{Lubrificante de Ouvido} — T$ 30</li>
  <li>@UUID[Compendium.compendios-para-t20.pub-col-arton-consumiveis.Item.BstDI4Arm9IhFItt]{Panaceia para Todos os Males} — T$ 60</li>
  <li>@UUID[Compendium.compendios-para-t20.pub-col-arton-consumiveis.Item.jHGWkW6xIodNddSm]{Perfume Purpúrea} — T$ 30</li>
  <li>@UUID[Compendium.compendios-para-t20.pub-col-arton-consumiveis.Item.QK2NoWkYVVt9LXpu]{Poção da Coragem} — T$ 30</li>
  <li>@UUID[Compendium.compendios-para-t20.pub-col-arton-consumiveis.Item.D3d44x5IQyLP5tFw]{Primer Defesa Blindada} — T$ 90</li>
</ul>
<p><em>*Erro de empacotamento: role 1d6 ao usar essência concentrada ou pura; resultado 1 aplica efeito de essência aguada (sem reembolso).</em></p>`
    },
    {
      _id: 'pubColArtPg08Pro',
      name: '8. Procurados pela Supremacia Purista (p. 15–16)',
      sort: 800000,
      content: `<h2>Por Crimes Contra a Supremacia Purista (Cartazes de Recompensa)</h2>
<ul>
  <li><strong>Lothar Algherulff — T$ 200.000:</strong> Cavaleiro sem honra, agressão contra o General Supremo, suspeito de conluio em Sckharshantallas; porta braço metálico, espada com espírito preso e monstro extraplanar.</li>
  <li><strong>Nargom Mandíbula — Mais qualquer tesouro que o pirata possua:</strong> Pirata usuário de armas de pólvora, roubo de nau purista e suposto casamento em Svalas.</li>
  <li><strong>Ayleth Karst — Regência sobre a província de Svalas:</strong> Nobre rebelde que se autointitula rainha de Svalas e abriga não humanos.</li>
  <li><strong>Kadeen — T$ 100.000:</strong> Menestrel de raça ilegal culpado de propaganda subversiva e magia arcana contra tropas puristas (consta como morto pelo General Supremo Hermann Von Krauser).</li>
  <li><strong>Aeripharian — Um baronato e promoção imediata a coronel:</strong> Elfo instrutor da Academia Arcana, atualmente refugiado em seu semiplano.</li>
  <li><strong>Klunc, o Bárbaro — T$ 70.000:</strong> Bárbaro que absorveu o coração de um monstro e massacrou tropas puristas; visto pela última vez rumo às Sanguinárias.</li>
</ul>`
    }
  ];

  const pages = pageDefs.map(p => ({
    _id: p._id,
    name: p.name,
    type: 'text',
    sort: p.sort,
    ownership: { default: -1 },
    text: { format: 1, content: p.content },
    _stats: statsHeader
  }));

  return {
    root: {
      _id: journalId,
      name: 'Coleção Arton — Encartes (Compilado Completo)',
      img: ICON.diario,
      folder: null,
      ownership: { default: -1 },
      pages: pages.map(p => p._id),
      _stats: statsHeader
    },
    subEntries: pages.map(p => ({ key: `!journal.pages!${journalId}.${p._id}`, val: p }))
  };
}

function buildTables() {
  const buildResult = (id, range, text, img = ICON.tabela) => ({
    _id: id,
    type: 'text',
    weight: 1,
    range,
    drawn: false,
    name: text.replace(/<[^>]+>/g, '').slice(0, 80),
    description: text,
    documentCollection: '',
    documentId: '',
    img,
    flags: {},
    _stats: statsHeader
  });

  return [
    {
      root: {
        _id: 'pubColArtTabMasc',
        name: 'A Noite das Máscaras — Rumores e Encontros em Ahlen',
        img: ICON.noiteMascaras,
        folder: null,
        description: '<p>Rumores e encontros temáticos durante o festival da Noite das Máscaras em Ahlen (Coleção Arton — Encartes, p. 8).</p>',
        formula: '1d8',
        replacement: true,
        displayRoll: true,
        results: Array.from({ length: 8 }, (_, i) => `pubColT1R000000${i + 1}`),
        _stats: statsHeader
      },
      results: [
        buildResult('pubColT1R0000001', [1, 1], 'Sedarius Trivus desafia duplas para uma rodada pública da Coroa de Tauron.', ICON.noiteMascaras),
        buildResult('pubColT1R0000002', [2, 2], 'Um nobre mascarado procura discretamente por um anel com Pupila de Beluhga após suspeitar de Delírio Verde.', ICON.noiteMascaras),
        buildResult('pubColT1R0000003', [3, 3], 'Atrações itinerantes disputam o palco de uma praça ao som da banda de seis braços de Taglia Maglia.', ICON.noiteMascaras),
        buildResult('pubColT1R0000004', [4, 4], 'Uma flâmula com detalhes dourados surge na fachada de uma mansão indicando festa restrita ou leilão clandestino.', ICON.noiteMascaras),
        buildResult('pubColT1R0000005', [5, 5], 'A gangue de goblins mascarados de Gladro tenta surrupiar vinhos caros de uma adega nobre.', ICON.noiteMascaras),
        buildResult('pubColT1R0000006', [6, 6], 'Molusso coloca sorrateiramente um pequeno presente na mochila de um dos aventureiros sem ser percebido.', ICON.noiteMascaras),
        buildResult('pubColT1R0000007', [7, 7], 'Seguranças de taverna exigem que todos os presentes usem máscaras sob pena de expulsão imediata.', ICON.noiteMascaras),
        buildResult('pubColT1R0000008', [8, 8], 'Devotos de Marah fazem discurso em praça pública pela suspensão dos votos matrimoniais durante a festa.', ICON.noiteMascaras)
      ]
    },
    {
      root: {
        _id: 'pubColArtTabProc',
        name: 'Cartazes da Supremacia Purista — Alvo Procurado',
        img: ICON.procurados,
        folder: null,
        description: '<p>Determina aleatoriamente um cartaz de procurado afixado por agentes da Supremacia Purista (Coleção Arton — Encartes, p. 15–16).</p>',
        formula: '1d6',
        replacement: true,
        displayRoll: true,
        results: Array.from({ length: 6 }, (_, i) => `pubColT2R000000${i + 1}`),
        _stats: statsHeader
      },
      results: [
        buildResult('pubColT2R0000001', [1, 1], 'Lothar Algherulff — Recompensa: T$ 200.000 (subversão em Svalas, agressão ao General Supremo).', ICON.procurados),
        buildResult('pubColT2R0000002', [2, 2], 'Nargom Mandíbula — Recompensa: Qualquer tesouro que o pirata possua (roubo de nau purista).', ICON.procurados),
        buildResult('pubColT2R0000003', [3, 3], 'Ayleth Karst — Recompensa: Regência sobre a província de Svalas (rebelião e abrigo de não humanos).', ICON.procurados),
        buildResult('pubColT2R0000004', [4, 4], 'Kadeen — Recompensa: T$ 100.000 (propaganda subversiva; declarado morto por Hermann Von Krauser).', ICON.procurados),
        buildResult('pubColT2R0000005', [5, 5], 'Aeripharian — Recompensa: Um baronato e promoção imediata a coronel (Academia Arcana).', ICON.procurados),
        buildResult('pubColT2R0000006', [6, 6], 'Klunc, o Bárbaro — Recompensa: T$ 70.000 (massacre de tropas, avistado rumo às Sanguinárias).', ICON.procurados)
      ]
    },
    {
      root: {
        _id: 'pubColArtTabLogi',
        name: 'Empório Purpúrea — Falha Logística nas Essências',
        img: ICON.essenciaMana,
        folder: null,
        description: '<p>Role 1d6 ao consumir uma Essência de Mana Concentrada ou Pura do Empório Purpúrea (Coleção Arton — Encartes, p. 14).</p>',
        formula: '1d6',
        replacement: true,
        displayRoll: true,
        results: ['pubColT3R0000001', 'pubColT3R0000002'],
        _stats: statsHeader
      },
      results: [
        buildResult('pubColT3R0000001', [1, 1], 'Erro de empacotamento! A dose gera apenas os efeitos de uma Essência de Mana Aguada (1d4 PM; se 4, rerrole). Sem reembolso.', ICON.essenciaMana),
        buildResult('pubColT3R0000002', [2, 6], 'Lote autêntico: aplique normalmente os efeitos da Essência Concentrada (2d4 PM) ou Pura (3d4 PM).', ICON.essenciaMana)
      ]
    }
  ];
}

async function run() {
  console.log('================================================================================');
  console.log('📖 PROCESSANDO PUBLICAÇÃO #3 (T20_valido): COLEÇÃO ARTON — ENCARTES');
  console.log('================================================================================');

  // 1. Ler os 4 atores legados (de Ameacas_T20 ou já em pub-col-arton-ameacas se re-execução)
  let legacyActors = await extractFromLegacyPack('Ameacas_T20', { ids: LEGACY_ACTOR_IDS });
  const migratingActors = legacyActors.length > 0;
  if (legacyActors.length === 0) {
    legacyActors = await extractFromLegacyPack('publicacoes/colecao-arton-encartes/pub-col-arton-ameacas', { ids: LEGACY_ACTOR_IDS });
  }
  if (legacyActors.length !== LEGACY_ACTOR_IDS.length) {
    throw new Error(`Esperado ${LEGACY_ACTOR_IDS.length} atores de Encartes, encontrado ${legacyActors.length}.`);
  }

  const byId = new Map(legacyActors.map(b => [b._id, b]));
  const overridesMap = getActorOverrides(byId);
  const actorEntries = [];
  const uuidMap = new Map();

  for (const id of LEGACY_ACTOR_IDS) {
    const bundle = byId.get(id);
    const reval = revalidateLegacyActor(bundle, overridesMap[id]);
    const subEntries = [];
    for (const sd of reval.subDocs) {
      subEntries.push({ key: `!actors.items!${reval.actor._id}.${sd._id}`, val: sd });
    }
    for (const se of reval.subEffects) {
      subEntries.push({ key: `!actors.items.effects!${reval.actor._id}.${se.itemId}.${se.effect._id}`, val: se.effect });
    }
    for (const ae of reval.actorEffects) {
      subEntries.push({ key: `!actors.effects!${reval.actor._id}.${ae._id}`, val: ae });
    }
    actorEntries.push({ root: reval.actor, subEntries });

    if (migratingActors) {
      uuidMap.set(
        `Compendium.compendios-para-t20.Ameacas_T20.Actor.${id}`,
        `Compendium.compendios-para-t20.pub-col-arton-ameacas.Actor.${id}`
      );
      uuidMap.set(
        `Compendium.compendios-para-t20.Ameacas_T20.${id}`,
        `Compendium.compendios-para-t20.pub-col-arton-ameacas.Actor.${id}`
      );
    }
    console.log(`✓ Revalidado ator "${reval.actor.name}" (${id}): ${reval.subDocs.length} subitens, 34 perícias.`);
  }

  // 2. Construir os 11 consumíveis canônicos do Empório Purpúrea + mapear purga das 12 entradas em Itens_T20
  const legacyItemsCheck = await extractFromLegacyPack('Itens_T20', { ids: LEGACY_CONSUMABLE_PURGE_IDS });
  const consumables = buildEmporioConsumables();
  const consumableEntries = consumables.map(it => {
    const subEntries = (it.rawEffects || []).map(raw => {
      const eff = buildActiveEffect({
        id: raw._id,
        name: raw.name,
        img: it.img,
        origin: `Item.${it._id}`,
        changes: raw.changes || []
      });
      return { key: `!items.effects!${it._id}.${eff._id}`, val: eff };
    });
    const clean = { ...it, effects: subEntries.map(s => s.val._id) };
    delete clean.rawEffects;
    return { root: clean, subEntries };
  });

  if (legacyItemsCheck.length > 0) {
    for (const oldId of LEGACY_CONSUMABLE_PURGE_IDS) {
      const targetId = oldId === '77CAlj6vSwNj19TQ' ? 'Vx8uenRWQ1woKlPt' : oldId;
      uuidMap.set(
        `Compendium.compendios-para-t20.Itens_T20.Item.${oldId}`,
        `Compendium.compendios-para-t20.pub-col-arton-consumiveis.Item.${targetId}`
      );
      uuidMap.set(
        `Compendium.compendios-para-t20.Itens_T20.${oldId}`,
        `Compendium.compendios-para-t20.pub-col-arton-consumiveis.Item.${targetId}`
      );
    }
  }
  console.log(`✓ Preparados ${consumableEntries.length} consumíveis do Empório Purpúrea (duplicata 77CAlj6vSwNj19TQ consolidada em Vx8uenRWQ1woKlPt).`);

  // 3. Diário & Tabelas
  const journalEntry = buildJournal();
  const tableEntries = buildTables().map(t => ({
    root: t.root,
    subEntries: t.results.map(r => ({ key: `!tables.results!${t.root._id}.${r._id}`, val: r }))
  }));

  // 4. Commit atômico e limpeza legada
  const legacyPurges = [];
  if (migratingActors) {
    legacyPurges.push({ sourcePack: 'Ameacas_T20', docType: 'Actor', ids: LEGACY_ACTOR_IDS });
  }
  if (legacyItemsCheck.length > 0) {
    legacyPurges.push({ sourcePack: 'Itens_T20', docType: 'Item', ids: LEGACY_CONSUMABLE_PURGE_IDS });
  }

  await commitHierarchicalAndPurgeLegacy({
    packsToWrite: [
      { absPath: path.join(PUB_PACKS_DIR, 'pub-col-arton-ameacas'), type: 'Actor', entries: actorEntries },
      { absPath: path.join(PUB_PACKS_DIR, 'pub-col-arton-consumiveis'), type: 'Item', entries: consumableEntries },
      { absPath: path.join(PUB_PACKS_DIR, 'pub-col-arton-diarios'), type: 'JournalEntry', entries: [journalEntry] },
      { absPath: path.join(PUB_PACKS_DIR, 'pub-col-arton-tabelas'), type: 'RollTable', entries: tableEntries }
    ],
    legacyPurges,
    uuidMap
  });

  console.log('✓ Persistência concluída e cópias antigas de Ameacas_T20/Itens_T20 removidas com sucesso!');
}

run().catch(err => {
  console.error('❌ Erro fatal na injeção PUB-COLECAO-ARTON-ENCARTES:', err);
  process.exit(1);
});
