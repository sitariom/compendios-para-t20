#!/usr/bin/env node
/**
 * Capítulo 3 (Bazar Monstruoso) — Novos Itens Gerais (Tabela 3-3)
 * Fonte: Tormenta 20 — Ameaças de Arton (JdA), pp. 396–399 (PDF pp. 398–401).
 *
 * Total: 45 itens:
 *  - Alimentação (7) — type: 'consumivel', tipo: 'alimentacao'
 *  - Animais (9) — type: 'equipamento', tipo: 'animal'
 *  - Equipamento de Aventura (4) — type: 'equipamento', tipo: 'aventura'
 *  - Esotéricos (3) — type: 'equipamento', tipo: 'esoterico'
 *  - Alquímicos — Preparados (9) — type: 'consumivel', tipo: 'alquimico'
 *  - Alquímicos — Catalisadores (4) — type: 'consumivel', tipo: 'alquimico'
 *  - Alquímicos — Venenos (4) — type: 'consumivel', tipo: 'veneno'
 *  - Vestuário (5) — type: 'equipamento', tipo: 'vestuario'
 */

const {
  ICONS,
  safeIcon,
  makeGearEntry,
  buildActiveEffect
} = require('./helpers');

function eff({ name, img, changes, description, disabled = false, transfer = true, origin = '' }) {
  return buildActiveEffect({
    name,
    img: safeIcon(img, ICONS.defaultWebp),
    transfer,
    disabled,
    description: description || name,
    origin,
    changes
  });
}

function buildItensGerais() {
  return [
    // =========================================================================
    // ALIMENTAÇÃO (7)
    // =========================================================================
    makeGearEntry({
      name: 'Algravia',
      type: 'consumivel',
      tipo: 'alimentacao',
      preco: 3,
      espacos: 0,
      img: ICONS.pocao,
      page: 397,
      tags: ['Ameaças de Arton', 'JdA', 'Alimentação', 'Bebida'],
      folderPath: ['Alimentação'],
      description:
        '<p>Bebida alcoólica adocicada feita da seiva de feras-cactos. Você recebe <strong>+1 em perícias baseadas em Carisma</strong>, cumulativo com outros itens. Múltiplas doses são cumulativas entre si, mas intoxicantes; para cada dose além da primeira no mesmo dia, você deve fazer um teste de Fortitude (CD 15 + 5 para cada dose anterior). Em caso de falha, você fica enjoado e perde todos os bônus de alimentação até o fim do dia.</p>',
      effects: [
        eff({
          name: 'Algravia (+1 perícias de Carisma)',
          img: ICONS.pocao,
          origin: 'Algravia',
          disabled: true,
          description: 'Cumulativo com outros itens.',
          changes: [
            { key: 'system.pericias.ades.outros', mode: 2, value: '1' },
            { key: 'system.pericias.atua.outros', mode: 2, value: '1' },
            { key: 'system.pericias.dipl.outros', mode: 2, value: '1' },
            { key: 'system.pericias.enga.outros', mode: 2, value: '1' },
            { key: 'system.pericias.inti.outros', mode: 2, value: '1' },
            { key: 'system.pericias.joga.outros', mode: 2, value: '1' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Banquete de Canceronte',
      type: 'consumivel',
      tipo: 'alimentacao',
      preco: 36,
      espacos: 0,
      img: ICONS.racao,
      page: 397,
      tags: ['Ameaças de Arton', 'JdA', 'Alimentação'],
      folderPath: ['Alimentação'],
      systemExtra: {
        rolls: [
          { name: 'Quantidade de dados de auxílio', key: 'dano0', type: 'formula', parts: [['1d4+1', '', '']], versatil: '' },
          { name: 'Dado de auxílio (Normal)', key: 'dano1', type: 'formula', parts: [['1d4', '', '']], versatil: '' },
          { name: 'Dado de auxílio (Mestre Cuca)', key: 'dano2', type: 'formula', parts: [['1d6', '', '']], versatil: '' }
        ]
      },
      description:
        '<p>Um canceronte adulto é suficiente para produzir um pequeno banquete. Você recebe <strong>1d4+1 dados de auxílio</strong>. Sempre que realizar um teste de perícia, você pode gastar 1d4 e adicionar o resultado como bônus no teste. Se o banquete for preparado por um personagem com o poder <em>Mestre Cuca</em>, os dados de auxílio se tornam <strong>d6</strong>. Este prato requer carne fresca de canceronte, sendo assim raramente encontrado longe de grandes cidades costeiras.</p>'
    }),
    makeGearEntry({
      name: 'Coc-au-triz',
      type: 'consumivel',
      tipo: 'alimentacao',
      preco: 54,
      espacos: 0,
      img: ICONS.racao,
      page: 397,
      tags: ['Ameaças de Arton', 'JdA', 'Alimentação'],
      folderPath: ['Alimentação'],
      description:
        '<p>Ovos de cocatriz são ingredientes mágicos poderosos, e esta guloseima reflete esse poder; é um ninho de fios de ovos assados e gratinados. Ao consumir, escolha uma habilidade com custo em PM. Seu custo diminui em <strong>–1 PM</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Cozido de Serpe',
      type: 'consumivel',
      tipo: 'alimentacao',
      preco: 12,
      espacos: 0,
      img: ICONS.racao,
      page: 397,
      tags: ['Ameaças de Arton', 'JdA', 'Alimentação'],
      folderPath: ['Alimentação'],
      description:
        '<p>Quando cozida por várias horas em uma sopa específica, a carne da serpe fica livre de seu veneno natural. Diferente de outros alimentos, preparar este cozido é um teste estendido de Ofício (cozinheiro) com CD 20, que requer 3 sucessos antes de 3 falhas. Se preparado com sucesso, fornece <strong>+1 em todos os testes de perícia</strong>, cumulativo com outros itens. Se falhar, os ingredientes são consumidos e você é envenenado (perde 1d12 pontos de vida por rodada durante 3 rodadas; Fort CD 20 reduz para 1 rodada).</p>',
      effects: [
        eff({
          name: 'Cozido de Serpe (+1 em testes de perícia)',
          img: ICONS.racao,
          origin: 'Cozido de Serpe',
          disabled: true,
          description: 'Cumulativo com outros itens.',
          changes: [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Gorlogg Ensopado',
      type: 'consumivel',
      tipo: 'alimentacao',
      preco: 6,
      espacos: 0,
      img: ICONS.racao,
      page: 398,
      tags: ['Ameaças de Arton', 'JdA', 'Alimentação'],
      folderPath: ['Alimentação'],
      description:
        '<p>Criado nas cozinhas de Yuvalin por Rizzelena, chef élfica de grande talento, este é um ensopado altamente nutritivo. Em sua próxima noite de sono, você aumenta a sua recuperação de PV e PM em <strong>+1 por nível</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Omelete Monstruosa',
      type: 'consumivel',
      tipo: 'alimentacao',
      preco: 3,
      espacos: 0,
      img: ICONS.racao,
      page: 398,
      tags: ['Ameaças de Arton', 'JdA', 'Alimentação'],
      folderPath: ['Alimentação'],
      description:
        '<p>Dizem que este prato foi inventado por aventureiros presos em uma caverna cheia de ovos. Desde então, tornou-se popular entre aqueles de baixa seletividade alimentar, ou muita coragem. É feita com ovos de qualquer praga monstruosa, mas variações mais refinadas usam ovos de corcel de Kally e outras feras dracônicas menores. Você recebe <strong>+2 em rolagens de dano e –2 em testes de perícias baseadas em Sabedoria</strong>, cumulativo com outros itens. Se feita com ovos de dragão, muda para <strong>+5 e –5</strong>. E garante que você será caçado por uma mamãe dragoa furiosa…</p>',
      effects: [
        eff({
          name: 'Omelete Monstruosa (+2 dano / –2 perícias de Sab)',
          img: ICONS.racao,
          origin: 'Omelete Monstruosa',
          disabled: true,
          description: 'Ative ao consumir omelete comum (ou ajuste para +5/–5 se de dragão).',
          changes: [
            { key: 'system.modificadores.dano.geral', mode: 2, value: '2' },
            { key: 'system.pericias.cura.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.intu.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.perc.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.reli.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.sobr.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.vont.outros', mode: 2, value: '-2' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Sashimi de Kraken',
      type: 'consumivel',
      tipo: 'alimentacao',
      preco: 60,
      espacos: 0,
      img: ICONS.racao,
      page: 398,
      tags: ['Ameaças de Arton', 'JdA', 'Alimentação'],
      folderPath: ['Alimentação'],
      description:
        '<p>Esta iguaria exótica foi criada pelos maiores chefs de Tamu-ra. Você recebe <strong>+2 em Diplomacia</strong>, cumulativo com outros itens, e <strong>5 PM temporários</strong>. Dificilmente encontrada em cidades longe do mar.</p>',
      effects: [
        eff({
          name: 'Sashimi de Kraken (+2 Diplomacia)',
          img: ICONS.racao,
          origin: 'Sashimi de Kraken',
          disabled: true,
          description: 'Cumulativo com outros itens. Também concede 5 PM temporários.',
          changes: [{ key: 'system.pericias.dipl.outros', mode: 2, value: '2' }]
        })
      ]
    }),

    // =========================================================================
    // ANIMAIS (9)
    // =========================================================================
    makeGearEntry({
      name: 'Bulette',
      type: 'equipamento',
      tipo: 'animal',
      preco: 500,
      espacos: 0,
      img: ICONS.monstros,
      page: 399,
      tags: ['Ameaças de Arton', 'JdA', 'Animal', 'Montaria'],
      folderPath: ['Animais'],
      description:
        '<p>Temperamental e feroz, esta fera pode ser adquirida de mercadores na Grande Savana, no Deserto da Perdição ou em Doherimm — em outros lugares, atinge o dobro do preço. Pode ser usado como um <strong>parceiro montaria iniciante</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Capivara',
      type: 'equipamento',
      tipo: 'animal',
      preco: 60,
      espacos: 0,
      img: ICONS.natureza,
      page: 399,
      tags: ['Ameaças de Arton', 'JdA', 'Animal', 'Montaria'],
      folderPath: ['Animais'],
      description:
        '<p>Simpática, amistosa e dotada de longos e afiados dentes, a capivara é muito apreciada por ginetes Pequenos como hynne e goblins. Pode ser usado como um <strong>parceiro montaria iniciante</strong> por personagens Pequenos e Minúsculos.</p>'
    }),
    makeGearEntry({
      name: 'Corcel do Deserto',
      type: 'equipamento',
      tipo: 'animal',
      preco: 150,
      espacos: 0,
      img: ICONS.natureza,
      page: 399,
      tags: ['Ameaças de Arton', 'JdA', 'Animal', 'Montaria'],
      folderPath: ['Animais'],
      description:
        '<p>Tipo de cavalo insetoide encontrado na Grande Savana e no Deserto da Perdição. Pode ser usado como um <strong>parceiro montaria iniciante</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Dromedário',
      type: 'equipamento',
      tipo: 'animal',
      preco: 75,
      espacos: 0,
      img: ICONS.natureza,
      page: 399,
      tags: ['Ameaças de Arton', 'JdA', 'Animal', 'Montaria'],
      folderPath: ['Animais'],
      description:
        '<p>Disponível em regiões áridas ou montanhosas, pode ser um <strong>parceiro montaria iniciante</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Elefante',
      type: 'equipamento',
      tipo: 'animal',
      preco: 1500,
      espacos: 0,
      img: ICONS.natureza,
      page: 399,
      tags: ['Ameaças de Arton', 'JdA', 'Animal', 'Montaria'],
      folderPath: ['Animais'],
      description:
        '<p>Grande demais para ambientes urbanos, é empregado como animal de trabalho em áreas abertas, como fazendas e áreas de mineração. Pode ser usado como um <strong>parceiro montaria iniciante</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Hiena',
      type: 'equipamento',
      tipo: 'animal',
      preco: 220,
      espacos: 0,
      img: ICONS.monstros,
      page: 399,
      tags: ['Ameaças de Arton', 'JdA', 'Animal', 'Montaria'],
      folderPath: ['Animais'],
      description:
        '<p>Embora sejam mais comuns entre gnolls, hienas podem ocasionalmente ser domesticadas por outros povos. Uma hiena pode ser usada como um <strong>parceiro especial</strong> por personagens treinados em Adestramento, ou <strong>montaria iniciante</strong> por personagens Pequenos e Minúsculos.</p>'
    }),
    makeGearEntry({
      name: 'Leão',
      type: 'equipamento',
      tipo: 'animal',
      preco: 800,
      espacos: 0,
      img: ICONS.monstros,
      page: 399,
      tags: ['Ameaças de Arton', 'JdA', 'Animal', 'Montaria'],
      folderPath: ['Animais'],
      description:
        '<p>Considerado símbolo de nobreza e força, o majestoso leão pode ser treinado para aceitar um cavaleiro, sendo usado como um <strong>parceiro montaria iniciante</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Rinoceronte',
      type: 'equipamento',
      tipo: 'animal',
      preco: 600,
      espacos: 0,
      img: ICONS.monstros,
      page: 399,
      tags: ['Ameaças de Arton', 'JdA', 'Animal', 'Montaria'],
      folderPath: ['Animais'],
      description:
        '<p>Eram animais de gado dos anões quando estes ainda viviam na superfície; hoje são selvagens e perigosos, de difícil domesticação. Podem ser usados como <strong>parceiros montaria iniciantes</strong>, mas raramente são encontrados à venda.</p>'
    }),
    makeGearEntry({
      name: 'Urso Pardo',
      type: 'equipamento',
      tipo: 'animal',
      preco: 300,
      espacos: 0,
      img: ICONS.natureza,
      page: 399,
      tags: ['Ameaças de Arton', 'JdA', 'Animal', 'Montaria'],
      folderPath: ['Animais'],
      description:
        '<p>Este robusto predador pode ser encontrado em várias regiões de Arton. Ainda que incomum, pode ser empregado como um <strong>parceiro montaria iniciante</strong>.</p>'
    }),

    // =========================================================================
    // EQUIPAMENTO DE AVENTURA (4)
    // =========================================================================
    makeGearEntry({
      name: 'Caixa de Voz',
      type: 'equipamento',
      tipo: 'aventura',
      preco: 50,
      espacos: 1,
      img: ICONS.ferramenta,
      page: 396,
      tags: ['Ameaças de Arton', 'JdA', 'Aventura', 'Purista'],
      folderPath: ['Equipamento de Aventura'],
      systemExtra: {
        rolls: [{ name: 'Cargas', key: 'dano0', type: 'formula', parts: [['1d4', '', '']], versatil: '' }]
      },
      description:
        '<p>Este complexo mecanismo tem <strong>1d4 cargas</strong>: quando usa uma habilidade de bardo ou nobre com alcance curto ou médio, você pode gastar uma carga para aumentar seu alcance em um passo. Segredo de engenharia da Supremacia Purista, este item não pode ser fabricado, sendo encontrado apenas nos destroços de corcéis e carruagens de comando.</p>'
    }),
    makeGearEntry({
      name: 'Corda de Teia',
      type: 'equipamento',
      tipo: 'aventura',
      preco: 100,
      espacos: 1,
      img: ICONS.corda,
      page: 396,
      tags: ['Ameaças de Arton', 'JdA', 'Aventura'],
      folderPath: ['Equipamento de Aventura'],
      description:
        '<p>Feita de teia de aranha gigante, esta corda de 10m funciona como uma corda normal, mas é mais resistente. Arrebentá-la exige <strong>5 pontos de dano de corte</strong> ou um teste de <strong>Força (CD 28)</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Dente de Wisphago',
      type: 'equipamento',
      tipo: 'aventura',
      preco: 100,
      espacos: 1,
      img: ICONS.dente,
      page: 396,
      tags: ['Ameaças de Arton', 'JdA', 'Aventura'],
      folderPath: ['Equipamento de Aventura'],
      description:
        '<p>Um dente de wisphago pode ser vestido como um amuleto. Quando faz um teste de resistência contra uma magia arcana, você pode gastar o amuleto para <strong>rolar novamente esse teste com um bônus de +2</strong>. Uma vez ativado, o amuleto se desfaz. Um dente de wisphago não pode ser fabricado.</p>'
    }),
    makeGearEntry({
      name: 'Gema de Força',
      type: 'equipamento',
      tipo: 'aventura',
      preco: 500,
      espacos: 1,
      img: ICONS.gema,
      page: 396,
      tags: ['Ameaças de Arton', 'JdA', 'Aventura', 'Purista'],
      folderPath: ['Equipamento de Aventura'],
      systemExtra: {
        rolls: [{ name: 'Cargas', key: 'dano0', type: 'formula', parts: [['1d4', '', '']], versatil: '' }]
      },
      description:
        '<p>Parte de certos engenhos da Supremacia, esta gema tem <strong>1d4 cargas</strong>. Empunhando a gema, você pode gastar uma ação padrão e uma carga para produzir um domo semelhante ao efeito básico da magia <em>Campo de Força</em>. Alternativamente, quando lança essa magia, você pode empunhá-lo e usar uma carga para reduzir seu custo em <strong>–2 PM</strong>. Encontrada nos destroços de corcéis e carruagens de comando, esta gema não pode ser fabricada.</p><p><em>Nota de preço:</em> na Tabela 3-3 (p. 398) o custo não está listado por lapso tipográfico (listado apenas na errata / raridade de campo); preço sugerido de referência T$ 500 (item não fabricável, apenas saqueado).</p>'
    }),

    // =========================================================================
    // ESOTÉRICOS (3)
    // =========================================================================
    makeGearEntry({
      name: 'Ankh Solar',
      type: 'equipamento',
      tipo: 'esoterico',
      preco: 450,
      espacos: 1,
      img: ICONS.simbolo,
      page: 396,
      tags: ['Ameaças de Arton', 'JdA', 'Esotérico'],
      folderPath: ['Esotéricos'],
      description:
        '<p>Este item raro é encontrado em corpos embalsamados no Deserto da Perdição. Pode ser usado como arma leve simples corpo a corpo (dano <strong>1d6</strong>, crítico <strong>19</strong>, corte). Suas magias que tenham testes de resistência recebem o seguinte aprimoramento: <strong>+2 PM</strong> — além do normal, criaturas que falham na resistência não podem recuperar PV por 1 rodada.</p>'
    }),
    makeGearEntry({
      name: 'Tomo de Guerra',
      type: 'equipamento',
      tipo: 'esoterico',
      preco: 300,
      espacos: 1,
      img: ICONS.grimorio,
      page: 396,
      tags: ['Ameaças de Arton', 'JdA', 'Esotérico'],
      folderPath: ['Esotéricos'],
      description:
        '<p>Quando lança uma magia de <strong>evocação</strong>, você recebe <strong>+1 PM</strong> para gastar em aprimoramentos.</p>'
    }),
    makeGearEntry({
      name: 'Tomo do Rancor',
      type: 'equipamento',
      tipo: 'esoterico',
      preco: 750,
      espacos: 1,
      img: ICONS.livro,
      page: 396,
      tags: ['Ameaças de Arton', 'JdA', 'Esotérico'],
      folderPath: ['Esotéricos'],
      systemExtra: {
        rolls: [{ name: 'Dano adicional (+2 PM)', key: 'dano0', type: 'dano', parts: [['2d8+2', 'corte', '']], versatil: '' }]
      },
      description:
        '<p>Suas magias de dano recebem o seguinte aprimoramento: <strong>+2 PM</strong> — além do normal, quando lança uma magia de dano, ela causa <strong>+2d8+2 pontos de dano de corte, impacto ou perfuração</strong>, a sua escolha.</p>'
    }),

    // =========================================================================
    // ALQUÍMICOS — PREPARADOS (9)
    // =========================================================================
    makeGearEntry({
      name: 'Bálsamo de Drogadora',
      type: 'consumivel',
      tipo: 'alquimico',
      preco: 60,
      espacos: 0.5,
      img: ICONS.balsamo,
      page: 396,
      tags: ['Ameaças de Arton', 'JdA', 'Alquímico', 'Preparado', 'Cura'],
      folderPath: ['Alquímicos', 'Preparados'],
      systemExtra: {
        rolls: [{ name: 'Cura', key: 'dano0', type: 'dano', parts: [['4d6+4', 'curapv', '']], versatil: '' }]
      },
      description:
        '<p>Produzido por curandeiras dos povos-trovão, este pote de cerâmica contém uma pasta gosmenta. Aplicá-la é uma <strong>ação completa</strong> e cura <strong>4d6+4 PV</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Bomba de Fumaça',
      type: 'consumivel',
      tipo: 'alquimico',
      preco: 15,
      espacos: 0.5,
      img: ICONS.bomba,
      page: 396,
      tags: ['Ameaças de Arton', 'JdA', 'Alquímico', 'Preparado'],
      folderPath: ['Alquímicos', 'Preparados'],
      description:
        '<p>Saco de estopa com pavio, contendo uma pólvora especial que produz mais fumaça do que fogo. Segue as mesmas regras da bomba, mas, em vez de causar dano, emite uma nuvem de fumaça espessa com <strong>6m de raio</strong>, que obscurece toda a visão e dura até o fim da cena. Criaturas a até 1,5m têm <strong>camuflagem leve</strong> e criaturas a partir de 3m têm <strong>camuflagem total</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Elixir Quimérico',
      type: 'consumivel',
      tipo: 'alquimico',
      preco: 120,
      espacos: 0.5,
      img: ICONS.pocao,
      page: 396,
      tags: ['Ameaças de Arton', 'JdA', 'Alquímico', 'Preparado'],
      folderPath: ['Alquímicos', 'Preparados'],
      systemExtra: {
        rolls: [{ name: 'Mordida', key: 'dano0', type: 'dano', parts: [['1d6', 'perfuracao', '']], versatil: '' }]
      },
      description:
        '<p>Beber este elixir é uma <strong>ação padrão</strong>; até o fim da cena, você ganha uma arma natural de <strong>mordida</strong> (dano 1d6, crítico x2, perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar <strong>1 PM</strong> para fazer um ataque corpo a corpo extra com a mordida. Se já possui uma mordida, seu dano aumenta em um passo.</p>'
    }),
    makeGearEntry({
      name: 'Éter Elemental',
      type: 'consumivel',
      tipo: 'alquimico',
      preco: 60,
      espacos: 0.5,
      img: ICONS.essencia,
      page: 396,
      tags: ['Ameaças de Arton', 'JdA', 'Alquímico', 'Preparado'],
      folderPath: ['Alquímicos', 'Preparados'],
      systemExtra: {
        rolls: [{ name: 'Dano elemental', key: 'dano0', type: 'dano', parts: [['1d4', 'fogo', '']], versatil: '' }]
      },
      description:
        '<p>Extraído de elementais, este líquido viscoso tem cor e textura relacionados ao elemento de origem. Uma dose é suficiente para cobrir uma arma corpo a corpo ou 20 munições; aplicá-lo é uma <strong>ação padrão</strong> e faz a arma (ou as munições) causar <strong>+1d4 pontos de dano do tipo do dano elemental</strong> até o fim da cena. Múltiplas doses não são cumulativas.</p>'
    }),
    makeGearEntry({
      name: 'Isca Putrefata',
      type: 'consumivel',
      tipo: 'alquimico',
      preco: 60,
      espacos: 0.5,
      img: ICONS.essenciaAbissal,
      page: 397,
      tags: ['Ameaças de Arton', 'JdA', 'Alquímico', 'Preparado'],
      folderPath: ['Alquímicos', 'Preparados'],
      systemExtra: {
        rolls: [{ name: 'Duração (rodadas)', key: 'dano0', type: 'formula', parts: [['1d6', '', '']], versatil: '' }]
      },
      description:
        '<p>Frasco de restos mortais diluídos em uma solução macabra. Você pode gastar uma ação padrão para arremessar a isca em um local ou criatura em alcance médio. A isca se gruda ao alvo (Ref CD Des evita) e dura <strong>1d6 rodadas</strong>. Durante esse tempo, cada morto-vivo não inteligente em alcance curto é atraído (Von CD Des evita), gastando todas as suas ações para se deslocar até a isca. Quando a alcança, fica fascinado ou, se a isca estiver presa a uma criatura, a ataca.</p>'
    }),
    makeGearEntry({
      name: 'Lágrima Pétrea',
      type: 'consumivel',
      tipo: 'alquimico',
      preco: 30,
      espacos: 0.5,
      img: ICONS.pocao,
      page: 397,
      tags: ['Ameaças de Arton', 'JdA', 'Alquímico', 'Preparado'],
      folderPath: ['Alquímicos', 'Preparados'],
      description:
        '<p>Este líquido cristalino tem o poder de devolver criaturas à sua forma original. Você pode gastar uma ação padrão para aplicá-lo em uma criatura adjacente ou arremessá-lo em uma criatura em alcance curto; uma dose remove todos os efeitos de <strong>metamorfose</strong> (Ref CD Des evita).</p>'
    }),
    makeGearEntry({
      name: 'Óleo de Baleia',
      type: 'consumivel',
      tipo: 'alquimico',
      preco: 30,
      espacos: 0.5,
      img: ICONS.oleo,
      page: 397,
      tags: ['Ameaças de Arton', 'JdA', 'Alquímico', 'Preparado'],
      folderPath: ['Alquímicos', 'Preparados'],
      description:
        '<p>Este antigo preparado é um destilado de gordura de baleia. Você pode usar uma ação padrão para aplicar o óleo em uma arma ou pacote de munições para <strong>ignorar penalidades de combate submerso</strong> com esse item até o fim da cena.</p>'
    }),
    makeGearEntry({
      name: 'Óleo de Besouro',
      type: 'consumivel',
      tipo: 'alquimico',
      preco: 50,
      espacos: 0.5,
      img: ICONS.fogoAlquimico,
      page: 397,
      tags: ['Ameaças de Arton', 'JdA', 'Alquímico', 'Preparado', 'Fogo'],
      folderPath: ['Alquímicos', 'Preparados'],
      systemExtra: {
        rolls: [{ name: 'Dano de fogo', key: 'dano0', type: 'dano', parts: [['4d6', 'fogo', '']], versatil: '' }]
      },
      description:
        '<p>O líquido do terrível besouro-do-óleo pode ser usado em lampiões (dobro da duração e área de iluminação) e explosivos. Para usar um frasco, você precisa empunhá-lo, gastar uma ação de movimento para acender seu pavio e uma ação padrão para arremessá-lo em alcance curto. Criaturas a até 3m do ponto atingido sofrem <strong>4d6 pontos de dano de fogo</strong> e ficam em chamas (Ref CD Des reduz o dano à metade e evita a condição).</p>'
    }),
    makeGearEntry({
      name: 'Pó Azul',
      type: 'consumivel',
      tipo: 'alquimico',
      preco: 150,
      espacos: 0.5,
      img: ICONS.essencia,
      page: 397,
      tags: ['Ameaças de Arton', 'JdA', 'Alquímico', 'Preparado', 'Mana'],
      folderPath: ['Alquímicos', 'Preparados'],
      systemExtra: {
        rolls: [{ name: 'Recuperação de PM', key: 'dano0', type: 'dano', parts: [['2d4', 'curapm', '']], versatil: '' }]
      },
      description:
        '<p>Saquinho de couro com pó feito a partir de uma planta exótica de Galrasia, capaz de absorver energia mágica ambiente. Inalar o pó é uma <strong>ação completa</strong> e recupera <strong>2d4 PM</strong>.</p>'
    }),

    // =========================================================================
    // ALQUÍMICOS — CATALISADORES (4)
    // =========================================================================
    makeGearEntry({
      name: 'Corrosivo Mineral',
      type: 'consumivel',
      tipo: 'alquimico',
      preco: 150,
      espacos: 0.5,
      img: ICONS.acido,
      page: 397,
      tags: ['Ameaças de Arton', 'JdA', 'Alquímico', 'Catalisador', 'Ácido'],
      folderPath: ['Alquímicos', 'Catalisadores'],
      description:
        '<p>Pasta mineral corrosiva produzida com ingredientes naturais. Aumenta os dados de dano de magias de <strong>ácido</strong> em uma categoria: d4 para d6, d6 para d8, d8 para d10 e d10 para d12 (máximo).</p>'
    }),
    makeGearEntry({
      name: 'Gelo Extremo',
      type: 'consumivel',
      tipo: 'alquimico',
      preco: 150,
      espacos: 0.5,
      img: ICONS.gema,
      page: 397,
      tags: ['Ameaças de Arton', 'JdA', 'Alquímico', 'Catalisador', 'Frio'],
      folderPath: ['Alquímicos', 'Catalisadores'],
      description:
        '<p>Cristais minerais que eliminam todo o calor ao redor. Aumenta os dados de dano de magias de <strong>frio</strong> em uma categoria: d4 para d6, d6 para d8, d8 para d10 e d10 para d12 (máximo).</p>'
    }),
    makeGearEntry({
      name: 'Pedaço de Língua',
      type: 'consumivel',
      tipo: 'alquimico',
      preco: 30,
      espacos: 0.5,
      img: ICONS.dente,
      page: 397,
      tags: ['Ameaças de Arton', 'JdA', 'Alquímico', 'Catalisador'],
      folderPath: ['Alquímicos', 'Catalisadores'],
      description:
        '<p>Glândulas que podem ser usadas como um catalisador que fornece <strong>+1 na CD dos testes de Fortitude</strong> para resistir a suas magias.</p>'
    }),
    makeGearEntry({
      name: 'Raio Cristalizado',
      type: 'consumivel',
      tipo: 'alquimico',
      preco: 150,
      espacos: 0.5,
      img: ICONS.gema,
      page: 397,
      tags: ['Ameaças de Arton', 'JdA', 'Alquímico', 'Catalisador', 'Eletricidade'],
      folderPath: ['Alquímicos', 'Catalisadores'],
      description:
        '<p>Eletricidade gerada por elementais e outros seres mágicos pode ser solidificada na forma de pequenos cristais. Aumenta os dados de dano de magias de <strong>eletricidade</strong> em uma categoria: d4 para d6, d6 para d8, d8 para d10 e d10 para d12 (máximo).</p>'
    }),

    // =========================================================================
    // ALQUÍMICOS — VENENOS (4)
    // =========================================================================
    makeGearEntry({
      name: 'Esporos de Cogumelo',
      type: 'consumivel',
      tipo: 'veneno',
      preco: 75,
      espacos: 0.5,
      img: ICONS.veneno,
      page: 397,
      tags: ['Ameaças de Arton', 'JdA', 'Alquímico', 'Veneno'],
      folderPath: ['Alquímicos', 'Venenos'],
      description:
        '<p>Extraído de certos cogumelos e criaturas aparentadas, causa breve mas perigosa paralisia. <strong>Inalação</strong>, vítima fica <strong>paralisada</strong> (lenta) por 1 rodada, depois imune a paralisia por este veneno pela cena.</p>'
    }),
    makeGearEntry({
      name: 'Peçonha Anciã',
      type: 'consumivel',
      tipo: 'veneno',
      preco: 1800,
      espacos: 0.5,
      img: ICONS.veneno,
      page: 397,
      tags: ['Ameaças de Arton', 'JdA', 'Alquímico', 'Veneno'],
      folderPath: ['Alquímicos', 'Venenos'],
      systemExtra: {
        rolls: [{ name: 'Perda de PV', key: 'dano0', type: 'dano', parts: [['3d12', 'perda', '']], versatil: '' }]
      },
      description:
        '<p>Veneno poderoso, extraído de serpes anciãs, capaz de afetar até criaturas imunes. <strong>Contato</strong>, perde <strong>3d12 PV por rodada durante 3 rodadas</strong> e ignora imunidade a venenos (passar reduz para perde 3d12 PV).</p>'
    }),
    makeGearEntry({
      name: 'Peçonha Irritante',
      type: 'consumivel',
      tipo: 'veneno',
      preco: 10,
      espacos: 0.5,
      img: ICONS.veneno,
      page: 397,
      tags: ['Ameaças de Arton', 'JdA', 'Alquímico', 'Veneno'],
      folderPath: ['Alquímicos', 'Venenos'],
      systemExtra: {
        rolls: [{ name: 'Perda de PV', key: 'dano0', type: 'dano', parts: [['1d6', 'perda', '']], versatil: '' }]
      },
      description:
        '<p>Este veneno leve, produzido por diversas criaturas, tem efeito brando mas que não pode ser resistido. <strong>Contato</strong>, perde <strong>1d6 PV</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Veneno Batráquio',
      type: 'consumivel',
      tipo: 'veneno',
      preco: 30,
      espacos: 0.5,
      img: ICONS.veneno,
      page: 397,
      tags: ['Ameaças de Arton', 'JdA', 'Alquímico', 'Veneno'],
      folderPath: ['Alquímicos', 'Venenos'],
      systemExtra: {
        rolls: [
          { name: 'Perda de PV (Falha)', key: 'dano0', type: 'dano', parts: [['1d12', 'perda', '']], versatil: '' },
          { name: 'Perda de PV (Sucesso)', key: 'dano1', type: 'dano', parts: [['1d6', 'perda', '']], versatil: '' }
        ]
      },
      description:
        '<p>Produzida a partir da saliva de sapos gigantes, esta gosma machuca e enjoa. <strong>Contato</strong>, perde <strong>1d12 PV</strong> e fica <strong>enjoado por 1 rodada</strong> (passar reduz para perde 1d6 PV).</p>'
    }),

    // =========================================================================
    // VESTUÁRIO (5)
    // =========================================================================
    makeGearEntry({
      name: 'Garra Feroz',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 60,
      espacos: 1,
      img: ICONS.manopla,
      page: 396,
      tags: ['Ameaças de Arton', 'JdA', 'Vestuário'],
      folderPath: ['Vestuário'],
      description:
        '<p>Estas pinças de insetos gigantes, presas com tiras de couro, funcionam como uma manopla (<em>Tormenta20</em>, p. 159), mas seus benefícios também se aplicam a uma garra ou a uma arma natural de um personagem sob efeito de habilidades como <em>Forma Selvagem</em>.</p>'
    }),
    makeGearEntry({
      name: 'Manto do Mantor',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 450,
      espacos: 1,
      img: ICONS.capaEsvoacante,
      page: 396,
      tags: ['Ameaças de Arton', 'JdA', 'Vestuário'],
      folderPath: ['Vestuário'],
      description:
        '<p>Este manto, feito a partir do couro de um mantor, oferece parte de sua furtividade. Na escuridão completa fornece <strong>camuflagem total</strong>, mesmo contra criaturas que vejam no escuro.</p>'
    }),
    makeGearEntry({
      name: 'Manto Pesado',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 10,
      espacos: 1,
      img: ICONS.capaPesada,
      page: 396,
      tags: ['Ameaças de Arton', 'JdA', 'Vestuário'],
      folderPath: ['Vestuário'],
      description:
        '<p>Estas vestes pesadas com um grande capuz oferecem proteção contra o sol e contra claridade em excesso. Você recebe <strong>imunidade à condição ofuscado</strong> e, mesmo durante o dia, não é considerado sob luz solar ou semelhante.</p>'
    }),
    makeGearEntry({
      name: 'Sombreiro',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 10,
      espacos: 1,
      img: ICONS.trajeExplorador,
      page: 396,
      tags: ['Ameaças de Arton', 'JdA', 'Vestuário'],
      folderPath: ['Vestuário'],
      description:
        '<p>Tipo de chapéu com abas muito largas, comum nas proximidades de Smokestone. Fornece <strong>resistência a efeitos de sentidos +2</strong>.</p>',
      effects: [
        eff({
          name: 'Sombreiro (+2 vs. efeitos de sentidos)',
          img: ICONS.trajeExplorador,
          origin: 'Sombreiro',
          disabled: true,
          description: 'Ative em testes de resistência contra efeitos de sentidos.',
          changes: [
            { key: 'system.pericias.fort.outros', mode: 2, value: '2' },
            { key: 'system.pericias.refl.outros', mode: 2, value: '2' },
            { key: 'system.pericias.vont.outros', mode: 2, value: '2' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Traje Selako',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 90,
      espacos: 1,
      img: ICONS.trajeViajante,
      page: 396,
      tags: ['Ameaças de Arton', 'JdA', 'Vestuário'],
      folderPath: ['Vestuário'],
      description:
        '<p>Feito com couro de selako, este traje fornece parte das capacidades desses predadores. Você recebe <strong>+2 em testes de Atletismo para nadar</strong> e <strong>+3m em seu deslocamento de natação</strong>.</p>',
      effects: [
        eff({
          name: 'Traje Selako (+3m natação)',
          img: ICONS.trajeViajante,
          origin: 'Traje Selako',
          description: 'Aumenta o deslocamento de natação em +3m.',
          changes: [{ key: 'system.attributes.movement.swim', mode: 2, value: '3' }]
        }),
        eff({
          name: 'Traje Selako (+2 Atletismo para nadar)',
          img: ICONS.trajeViajante,
          origin: 'Traje Selako',
          disabled: true,
          description: 'Ative ao realizar testes de Atletismo para nadar.',
          changes: [{ key: 'system.pericias.atle.outros', mode: 2, value: '2' }]
        })
      ]
    })
  ];
}

module.exports = buildItensGerais();
