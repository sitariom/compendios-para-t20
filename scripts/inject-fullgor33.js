#!/usr/bin/env node
/**
 * Script Mestre de Injeção Canônica e Completa de
 * Fúlgor dos Deuses — Edição 33: Visita à Memória (`RT20-033`)
 *
 * Compêndios Hierárquicos em:
 * packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-33/
 *  - rt20-033-ameacas  (Probo ND 11, Klunc, o Bárbaro ND 13 + 4 Perigos Complexos ND 13)
 *  - rt20-033-poderes  (7 Bênçãos do Panteão + 6 Visões do Tomo da Memória)
 *  - rt20-033-diarios  (Fúlgor dos Deuses — Edição 33: Visita à Memória — 7 páginas)
 *  - rt20-033-tabelas  (Tomo da Memória 1d6, Cenas de Terápolis 1d6, Frases de Klunc 1d6)
 *  - rt20-033-macros   (Rastreador: Cartório, Klunc & Tomo da Memória — Edição 33)
 */

const {
  buildSkills,
  buildTracos,
  buildWeaponAttack,
  buildSpecialPower,
  buildSpellItem
} = require('./create-entry');
const {
  openHierarchicalPack,
  saveNpcToPack,
  saveHazardToPack,
  saveItemToPack,
  saveJournalToPack,
  saveTableToPack,
  saveMacroToPack
} = require('./hierarchical-pack-utils');

const BASE_PACK = 'packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-33';
const SOURCE_RT20_33 = 'Fúlgor dos Deuses — Edição 33';

function footerHtml(page) {
  return `<p style="font-family:Arial, sans-serif;font-size:0.85em;color:#555;margin-top:12px">Fonte: ${SOURCE_RT20_33}, p. ${page}</p>`;
}

// ============================================================================
// 1. AMEAÇAS & PERIGOS COMPLEXOS (rt20-033-ameacas)
// ============================================================================
async function injectThreats() {
  console.log('\n--- Injetando Ameaças e Perigos da Edição 33 em rt20-033-ameacas ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-033-ameacas`);

  // 1.1 Probo (Patrulha da Ordem Registrada, ND 11, p. 21)
  const proboAtr = { for: 5, des: 2, con: 3, int: 0, sab: 3, car: 1 };
  const proboSkills = buildSkills(11, proboAtr, {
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
    reli: 10,
    luta: 26
  });
  const proboTracos = buildTracos({
    tamanho: 'med',
    rdGeral: 10,
    ic: ['frio']
  });
  const proboItems = [
    buildWeaponAttack({
      name: 'Espada Bastarda Sagrada',
      img: 'systems/tormenta20/icons/itens/equipamentos/espada-bastarda.webp',
      dano: '1d10+23',
      tipoDano: 'corte',
      periciaAtaque: 'luta',
      proposito: 'corpo-a-corpo',
      ataques: 3,
      criticoMargem: 19,
      criticoMultiplicador: 2,
      rolls: [
        { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] },
        { name: 'Dano Corte', key: 'dano1', type: 'dano', parts: [['1d10+23', 'corte', '']] },
        { name: 'Dano Frio', key: 'dano2', type: 'dano', parts: [['2d6', 'frio', '']] }
      ],
      description: '<p><strong>Ataque Corpo a Corpo:</strong> Espada bastarda sagrada x3 +26 (1d10+23 corte, 19, mais 2d6 frio).</p>'
    }),
    buildSpecialPower({
      name: 'Analisar Suspeito',
      img: 'systems/tormenta20/icons/poderes/ameacas/visao-ampla.webp',
      execucao: 'full',
      custo: 0,
      alcance: 'medium',
      description: '<p>(Completa) O probo analisa uma criatura em alcance médio. Até o fim do dia, ele recebe +3 em testes de perícia contra ela.</p>'
    }),
    buildSpecialPower({
      name: 'Ler seus Direitos',
      img: 'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
      execucao: 'move',
      custo: 3,
      alcance: 'short',
      resistencia: 'Fortitude CD 31 evita',
      description: '<p>(Movimento, 3 PM) Uma criatura em alcance curto fica pasma por 1 rodada, ou atordoada por 1 rodada se for a criatura que o probo deve caçar (Fort CD 31 evita).</p>'
    }),
    buildSpecialPower({
      name: 'Negar Recurso',
      img: 'systems/tormenta20/icons/magias/dissipar-magia.webp',
      execucao: 'move',
      custo: 3,
      alcance: 'medium',
      resistencia: 'Vontade CD 31 evita',
      description: '<p>(Movimento, 3 PM) Uma criatura em alcance médio do probo faz um teste de Vontade (CD 31). Se falhar, não pode utilizar uma habilidade à escolha do probo até o fim da cena (para esse efeito, cada magia da criatura conta como uma habilidade). Uma mesma criatura só pode ter uma habilidade negada por vez.</p>'
    }),
    buildSpellItem({
      name: 'Disfarce Ilusório',
      img: 'systems/tormenta20/icons/magias/disfarce-ilusorio.webp',
      circulo: 1,
      tipo: 'arc',
      escola: 'ilu',
      execucao: 'action',
      custoPM: 3,
      alcance: 'self',
      alvo: 'Você',
      duracao: 'scene',
      resistencia: 'Vontade desacredita',
      resistenciaPericia: '',
      resistenciaAtributo: 'sab',
      description: '<p>(Padrão, 3 PM) Até o fim da cena, o probo muda a própria aparência, incluindo equipamento, altura, peso, timbre de voz e odores. Recebe +20 em Enganação para disfarce (Von desacredita).</p>',
      source: SOURCE_RT20_33
    }),
    buildSpellItem({
      name: 'Dissipar Magia',
      img: 'systems/tormenta20/icons/magias/dissipar-magia.webp',
      circulo: 2,
      tipo: 'uni',
      escola: 'abj',
      execucao: 'action',
      custoPM: 3,
      alcance: 'medium',
      alvo: '1 criatura, objeto ou esfera de 3m',
      duracao: 'inst',
      resistencia: '',
      resistenciaPericia: '',
      resistenciaAtributo: 'sab',
      description: '<p>(Padrão, 3 PM) O probo escolhe uma criatura, objeto ou esfera de 3m em alcance médio e faz um teste de Misticismo para dissipar magias com CD igual ou menor que o resultado.</p>',
      source: SOURCE_RT20_33
    }),
    buildSpellItem({
      name: 'Imobilizar',
      img: 'systems/tormenta20/icons/magias/imobilizar.webp',
      circulo: 3,
      tipo: 'uni',
      escola: 'enc',
      execucao: 'action',
      custoPM: 7,
      alcance: 'short',
      alvo: '1 criatura',
      duracao: 'scene',
      resistencia: 'Vontade parcial',
      resistenciaPericia: '',
      resistenciaAtributo: 'sab',
      description: '<p>(Padrão, 7 PM) Uma criatura em alcance curto fica paralisada (Von muda para lenta). A cada rodada, a vítima pode gastar uma ação completa para um novo teste de Vontade.</p>',
      source: SOURCE_RT20_33
    }),
    buildSpellItem({
      name: 'Silêncio',
      img: 'systems/tormenta20/icons/magias/silencio.webp',
      circulo: 2,
      tipo: 'div',
      escola: 'ilu',
      execucao: 'action',
      custoPM: 3,
      alcance: 'medium',
      area: 'esfera de 6m de raio',
      duracao: 'sust',
      resistencia: '',
      resistenciaPericia: '',
      resistenciaAtributo: 'sab',
      description: '<p>(Padrão, 3 PM, sustentada) O probo cria uma esfera de 6m em alcance médio. Criaturas nessa área ficam surdas e não podem lançar magias.</p>',
      source: SOURCE_RT20_33
    })
  ];

  // 1.2 Klunc, o Bárbaro (ND 13, p. 22)
  const kluncAtr = { for: 11, des: 1, con: 8, int: -3, sab: 1, car: -1 };
  const kluncSkills = buildSkills(13, kluncAtr, {
    inic: 11,
    perc: 13,
    fort: 26,
    refl: 13,
    vont: 20,
    atle: 26,
    inti: 14,
    luta: 38
  });
  const kluncTracos = buildTracos({
    tamanho: 'grd',
    rdGeral: 15
  });
  const kluncItems = [
    buildWeaponAttack({
      name: 'Machado de Guerra Energético',
      img: 'systems/tormenta20/icons/itens/equipamentos/machado-de-guerra.webp',
      dano: '3d6+35',
      tipoDano: 'essencia',
      periciaAtaque: 'luta',
      proposito: 'corpo-a-corpo',
      ataques: 3,
      criticoMargem: 20,
      criticoMultiplicador: 3,
      rolls: [
        { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] },
        { name: 'Dano Essência', key: 'dano1', type: 'dano', parts: [['3d6+35', 'essencia', '']] }
      ],
      description: '<p><strong>Ataque Corpo a Corpo:</strong> Machado de guerra energético x3 +38 (3d6+35 essência, x3).</p>'
    }),
    buildSpecialPower({
      name: 'Amigo de Klunc',
      img: 'systems/tormenta20/icons/classes/bardo.webp',
      execucao: 'free',
      custo: 0,
      description: '<p>(Livre) Uma vez por dia, o espírito do bardo Kadeen surge e lança uma magia arcana de até 4º círculo para ajudar Klunc (CD para resistir 35).</p>'
    }),
    buildSpecialPower({
      name: 'Klunc Mais Klunc',
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/furia.webp',
      execucao: 'move',
      custo: 0,
      rolls: [
        { name: 'Ataque Colossal (+43)', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['5', '', '']] },
        { name: 'Dano Colossal', key: 'dano1', type: 'dano', parts: [['4d6+40', 'essencia', '']] }
      ],
      description: '<p>(Movimento) Klunc se torna Colossal até o fim da cena (essa mudança afeta seu equipamento também). Ele recebe Força +5 e seus ataques se tornam +43 (4d6+40 essência, x3).</p>'
    }),
    buildSpecialPower({
      name: 'Klunc Não Morre',
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/durao.webp',
      execucao: 'reaction',
      custo: 0,
      description: '<p>(Reação) Uma vez por cena, Klunc pode ignorar um dano recém-sofrido.</p>'
    }),
    buildSpecialPower({
      name: 'Klunc Quebra',
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp',
      execucao: 'passive',
      custo: 0,
      rolls: [
        { name: 'Dano Extra Construtos/Objetos', key: 'dano0', type: 'dano', parts: [['2d8', 'essencia', '']] }
      ],
      description: '<p>Klunc recebe +5 em testes de ataque para quebrar e causa +2d8 pontos de dano em construtos e objetos.</p>'
    }),
    buildSpecialPower({
      name: 'Klunc Quase Ogro',
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/durao.webp',
      execucao: 'passive',
      custo: 0,
      description: '<p>Todo dano que Klunc sofre é reduzido à metade.</p>'
    })
  ];

  const npcs = [
    {
      id: 'fld33ProboOrdemA',
      name: 'Probo',
      img: 'systems/tormenta20/icons/ameacas/capitao-baluarte.png',
      nd: '11',
      papel: 'solo',
      tipoMonstro: 'con',
      raca: 'Construto (inevitável)',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Nenhum.',
      equipamento: 'Espada bastarda sagrada, loriga segmentada.',
      atributos: proboAtr,
      attributes: {
        pv: { value: 550, max: 550 },
        pm: { value: 58, max: 58 },
        defesa: { value: 40, base: 38 },
        cd: 31
      },
      resistencias: proboTracos,
      resistenciasTexto: 'cura acelerada 5, imunidade a frio, redução de dano 10, resistência a magia +5',
      pericias: proboSkills,
      items: proboItems,
      ataquescac: 'Espada bastarda sagrada x3 +26 (1d10+23, 19, mais 2d6 frio).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/probo.png',
      source: SOURCE_RT20_33,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"A cidade não erra. Quando algo não se encaixa, não é a ordem que falha — é o elemento."<br /><span style="font-weight:bold;color:#800000">— Patrulha da Ordem Registrada (RT20 #33, p. 21)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Visitantes sem registro completo, ações fora de propósito, narrativas que não se encaixam — tudo é tratado como erro a ser sanado."<br /><span style="font-weight:bold;color:#006400">— Visita à Memória (RT20 #33, p. 21)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Agente da <span style="color:#800000;font-weight:bold">Patrulha da Ordem Registrada</span> em Terápolis: um construto inevitável de pedra clara, metal polido e runas que analisa e corrige desvios.</p>${footerHtml(21)}`
    },
    {
      id: 'fld33KluncBarbar',
      name: 'Klunc, o Bárbaro',
      img: 'systems/tormenta20/icons/classes/barbaro.webp',
      nd: '13',
      papel: 'solo',
      tipoMonstro: 'hum',
      raca: 'Humanoide (humano)',
      tamanho: 'grd',
      deslocamento: '6m (4q)',
      sentidos: 'visão normal',
      tesouro: 'Nenhum.',
      equipamento: 'Armadura completa de adamante defensora, machado de guerra aumentado energético magnífico.',
      atributos: kluncAtr,
      attributes: {
        pv: { value: 410, max: 410 },
        pm: { value: 0, max: 0 },
        defesa: { value: 42, base: 41 },
        cd: 35
      },
      resistencias: kluncTracos,
      resistenciasTexto: 'redução de dano 15',
      pericias: kluncSkills,
      items: kluncItems,
      ataquescac: 'Machado de guerra energético x3 +38 (3d6+35 essência, x3).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/klunc-o-barbaro.png',
      source: SOURCE_RT20_33,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Klunc não gosta de livro! Livro sabor ruim!"<br /><span style="font-weight:bold;color:#800000">— Klunc, o Bárbaro (RT20 #33, p. 22)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"NÃO TEM PRESUNTO! NÃO TEM AMIGOS DE KLUNC! KLUNC FICA MAAAIS KLUNC!"<br /><span style="font-weight:bold;color:#006400">— Klunc (RT20 #33, p. 14)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Um construto divino temporário nascido dos tomos sobre a Guerra Artoniana na Biblioteca dos Planos, com toda a fúria e o machado energético do lendário <span style="color:#800000;font-weight:bold">Klunc, o Bárbaro</span>.</p>${footerHtml(22)}`
    }
  ];

  for (const npc of npcs) {
    const subCount = await saveNpcToPack(db, npc);
    console.log(`✓ Ator "${npc.name} (ND ${npc.nd})" salvo com ${subCount} subdocumentos.`);
  }

  // 1.3 4 Perigos Complexos ND 13
  const hazards = [
    {
      id: 'fld33RuinaLembra',
      name: 'A Ruína que Lembra (Perigo Complexo ND 13)',
      nd: '13',
      img: 'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
      token: 'modules/compendios-para-t20/assets/tokens/ruina-que-lembra.png',
      source: SOURCE_RT20_33,
      goal: 'Percorrer as ruínas e alcançar a câmara principal do portal planar, atravessando os setores colapsados do templo e evitando ameaças.',
      effects: 'O grupo deve acumular 4 sucessos antes de 3 falhas. Cada falha resulta em encontro aleatório (Terreno: Subterrâneo, Ameaças de Arton p. 427, +70 patamar Campeão). Após cada teste, o personagem faz Vontade CD 28 ou fica frustrado pela pressão mental do templo.',
      actions: `
        <li><strong>Conhecimento CD 28:</strong> Prever passagens que se repetem até o portal.</li>
        <li><strong>Investigação CD 28:</strong> Encontrar portas disfarçadas em inscrições.</li>
        <li><strong>Ladinagem CD 30:</strong> Vencer armadilhas, portas trancadas e passagens secretas.</li>
        <li><strong>Misticismo CD 30:</strong> Seguir a assinatura do portal através de runas apagadas.</li>
        <li><strong>Ofício (Pedreiro) CD 28:</strong> Travar colunas e abrir caminho sem colapsos.</li>
        <li><strong>Percepção CD 28:</strong> Notar pisos que cedem e armadilhas passivas.</li>
        <li><strong>Religião CD 20 / CD 30:</strong> CD 20 reconhece penas extremistas; CD 30 (+5 devotos de Tanna-Toh, conta como 2 sucessos) alerta sobre o guardião.</li>
        <li><strong>Sobrevivência CD 28:</strong> Identificar desgaste nos corredores corretos.</li>
      `
    },
    {
      id: 'fld33SelvaPedraA',
      name: 'Selva de Pedra (Perigo Complexo ND 13)',
      nd: '13',
      img: 'systems/tormenta20/icons/magias/controlar-terra.webp',
      token: 'modules/compendios-para-t20/assets/tokens/selva-de-pedra.png',
      source: SOURCE_RT20_33,
      goal: 'Atravessar os distritos abandonados de Terápolis e alcançar uma via funcional até a malha ativa da cidade, evitando emboscadas.',
      effects: 'O grupo deve acumular 5 sucessos antes de 3 falhas. 1ª falha: –2 em Percepção e Furtividade até o fim do perigo. 2ª falha: emboscada causa 10d6+10 perfuração em cada personagem. 3ª falha: falha total, cercados e forçados a recuar para outra cena. Sucessos 4º e 5º: tesouro ND 12 e rota livre à Biblioteca.',
      actions: `
        <li><strong>Acrobacia CD 30:</strong> Transpor pontes improvisadas e desníveis em silêncio.</li>
        <li><strong>Atletismo CD 28:</strong> Escalar estruturas quebradas e mover entulhos.</li>
        <li><strong>Conhecimento CD 28:</strong> Prever a lógica original do distrito.</li>
        <li><strong>Furtividade CD 30:</strong> Evitar batedores e feras urbanas sem confronto.</li>
        <li><strong>Investigação CD 30:</strong> Distinguir caminhos verdadeiros de loops arquitetônicos.</li>
        <li><strong>Percepção CD 28:</strong> Identificar vigias animais e rotas recentes.</li>
        <li><strong>Sobrevivência CD 28:</strong> Navegar pelo ecossistema urbano sem zonas instáveis.</li>
        <li><strong>Vontade CD 28:</strong> Resistir à pressão mental da repetição infinita.</li>
      `
    },
    {
      id: 'fld33TomosInfini',
      name: 'Tomos Infinitos (Perigo Complexo ND 13)',
      nd: '13',
      img: 'systems/tormenta20/icons/itens/gerais/grimorio.webp',
      token: 'modules/compendios-para-t20/assets/tokens/tomos-infinitos.png',
      source: SOURCE_RT20_33,
      goal: 'Atravessar os corredores da Biblioteca dos Planos sem sucumbir à sedução das narrativas.',
      effects: 'O grupo deve acumular 5 sucessos antes de 3 falhas. 1ª falha: o testador fica desprevenido na próxima cena. 2ª falha: todo o grupo fica desprevenido. 3ª falha: falha total, todo o grupo inicia a próxima cena desprevenido e esmorecido.',
      actions: `
        <li><strong>Conhecimento CD 30:</strong> Reconhecer títulos perigosos e profecias proibidas.</li>
        <li><strong>Intuição CD 28:</strong> Distinguir curiosidade saudável de armadilha narrativa.</li>
        <li><strong>Investigação CD 28:</strong> Seguir padrões de catalogação reais.</li>
        <li><strong>Misticismo CD 28:</strong> Sentir livros predadores ativos antes do contato.</li>
        <li><strong>Percepção CD 30:</strong> Notar e evitar rastros de leitores perdidos.</li>
        <li><strong>Religião CD 28:</strong> Ancorar a mente com orações e mantras devocionais.</li>
        <li><strong>Vontade CD 28:</strong> Resistir ao chamado direto de um tomo.</li>
      `
    },
    {
      id: 'fld33BatalhasHis',
      name: 'Batalhas Históricas (Perigo Complexo ND 13)',
      nd: '13',
      img: 'systems/tormenta20/icons/magias/preparacao-de-batalha.webp',
      token: 'modules/compendios-para-t20/assets/tokens/batalhas-historicas.png',
      source: SOURCE_RT20_33,
      goal: 'Atravessar a ala de conflitos da Biblioteca dos Planos sem libertar guerras e personagens históricos de seus tomos.',
      effects: 'O grupo deve acumular 4 sucessos antes de 3 falhas. Cada falha resulta em um encontro aleatório de ND 10+1d4 (ou Klunc). Mesmo após 3 falhas, os sobreviventes avançam para a cena seguinte.',
      actions: `
        <li><strong>Conhecimento CD 30:</strong> Contornar eventos históricos perigosos sem ativá-los.</li>
        <li><strong>Guerra CD 28:</strong> Reconhecer formações e padrões bélicos em tomos instáveis.</li>
        <li><strong>Iniciativa ou Reflexos CD 28:</strong> Fechar livros antes que adversários se materializem.</li>
        <li><strong>Intuição CD 28:</strong> Pressentir quando uma ficção está prestes a invadir o real.</li>
        <li><strong>Misticismo CD 30:</strong> Estabilizar selos e correntes de luz dos volumes.</li>
        <li><strong>Religião CD 28:</strong> Invocar autoridade divina de Tanna-Toh para conter narrativas.</li>
        <li><strong>Vontade CD 28:</strong> Resistir ao chamado heroico ou sangrento de conflitos antigos.</li>
      `
    }
  ];

  for (const hz of hazards) {
    await saveHazardToPack(db, hz);
    console.log(`✓ Perigo Complexo "${hz.name}" salvo em rt20-033-ameacas.`);
  }

  await db.close();
}

// ============================================================================
// 2. BÊNÇÃOS DO PANTEÃO & MEMÓRIAS DE SILLARIA (rt20-033-poderes)
// ============================================================================
async function injectPowers() {
  console.log('\n--- Injetando Bênçãos e Visões da Edição 33 em rt20-033-poderes ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-033-poderes`);

  const powers = [
    {
      _id: 'fld33BencaoVidaA',
      name: 'Bênção do Panteão: Lena, Thyatis, Valkaria (Biblioteca)',
      img: 'systems/tormenta20/icons/magias/curar-ferimentos.webp',
      description: '<p><strong>O Panteão (Parte 3, Cena 1, p. 13):</strong> Prece com Religião CD 10 diante da estátua do padroeiro concede a todos os personagens recuperação de PV igual ao dobro do resultado do teste.</p>',
      system: { type: 'poder', tipo: 'concedido', source: SOURCE_RT20_33, tags: ['fulgor', 'edicao-33', 'bencao'] }
    },
    {
      _id: 'fld33BencaoManaA',
      name: 'Bênção do Panteão: Kallyadranoch, Tenebra, Wynna (Biblioteca)',
      img: 'systems/tormenta20/icons/poderes/classes/conjuradores/alta-arcana.webp',
      description: '<p><strong>O Panteão (Parte 3, Cena 1, p. 13):</strong> Prece com Religião CD 10 diante da estátua do padroeiro faz todos os personagens recuperarem PM igual ao resultado do teste.</p>',
      system: { type: 'poder', tipo: 'concedido', source: SOURCE_RT20_33, tags: ['fulgor', 'edicao-33', 'bencao'] }
    },
    {
      _id: 'fld33BencaoPeric',
      name: 'Bênção do Panteão: Hyninn, Sszzaas, Tanna-Toh (Biblioteca)',
      img: 'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
      description: '<p><strong>O Panteão (Parte 3, Cena 1, p. 13):</strong> Todos os personagens recebem <strong>+2 em testes de perícias (exceto combate)</strong> enquanto estiverem na Biblioteca dos Planos.</p>',
      system: { type: 'poder', tipo: 'concedido', source: SOURCE_RT20_33, tags: ['fulgor', 'edicao-33', 'bencao'] }
    },
    {
      _id: 'fld33BencaoGuerr',
      name: 'Bênção do Panteão: Arsenal, Megalokk, Thwor (Biblioteca)',
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp',
      description: '<p><strong>O Panteão (Parte 3, Cena 1, p. 13):</strong> Todos os personagens recebem <strong>+2 em testes de ataque</strong> enquanto estiverem na Biblioteca dos Planos.</p>',
      rawEffects: [
        {
          _id: 'eff33BenGuerraAA',
          name: 'Bênção na Biblioteca (+2 Ataque)',
          disabled: true,
          changes: [{ key: 'system.pericias.luta.bonus', mode: 2, value: '2', priority: 20 }, { key: 'system.pericias.pont.bonus', mode: 2, value: '2', priority: 20 }]
        }
      ],
      system: { type: 'poder', tipo: 'concedido', source: SOURCE_RT20_33, tags: ['fulgor', 'edicao-33', 'bencao'] }
    },
    {
      _id: 'fld33BencaoResis',
      name: 'Bênção do Panteão: Allihanna, Lin-Wu, Oceano (Biblioteca)',
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/baluarte.webp',
      description: '<p><strong>O Panteão (Parte 3, Cena 1, p. 13):</strong> Todos os personagens recebem <strong>+5 em testes de resistência</strong> enquanto estiverem na Biblioteca dos Planos.</p>',
      rawEffects: [
        {
          _id: 'eff33BenResisAAA',
          name: 'Bênção na Biblioteca (+5 Resistências)',
          disabled: true,
          changes: [
            { key: 'system.pericias.fort.bonus', mode: 2, value: '5', priority: 20 },
            { key: 'system.pericias.refl.bonus', mode: 2, value: '5', priority: 20 },
            { key: 'system.pericias.vont.bonus', mode: 2, value: '5', priority: 20 }
          ]
        }
      ],
      system: { type: 'poder', tipo: 'concedido', source: SOURCE_RT20_33, tags: ['fulgor', 'edicao-33', 'bencao'] }
    },
    {
      _id: 'fld33BencaoDefes',
      name: 'Bênção do Panteão: Azgher, Khalmyr, Marah (Biblioteca)',
      img: 'systems/tormenta20/icons/magias/escudo-da-fe.webp',
      description: '<p><strong>O Panteão (Parte 3, Cena 1, p. 13):</strong> Todos os personagens recebem <strong>+5 na Defesa</strong> enquanto estiverem na Biblioteca dos Planos.</p>',
      rawEffects: [
        {
          _id: 'eff33BenDefesaAA',
          name: 'Bênção na Biblioteca (+5 Defesa)',
          disabled: true,
          changes: [{ key: 'system.attributes.defesa.bonus', mode: 2, value: '5', priority: 20 }]
        }
      ],
      system: { type: 'poder', tipo: 'concedido', source: SOURCE_RT20_33, tags: ['fulgor', 'edicao-33', 'bencao'] }
    },
    {
      _id: 'fld33BencaoCaosA',
      name: 'Bênção do Panteão: Aharadak, Nimb (Biblioteca)',
      img: 'systems/tormenta20/icons/magias/alterar-destino.webp',
      description: '<p><strong>O Panteão (Parte 3, Cena 1, p. 13):</strong> Todos os personagens recebem um bônus de <strong>+1d4+4</strong> para somar a uma única rolagem por cena na Biblioteca dos Planos.</p>',
      rolls: [{ name: 'Bônus do Caos', key: 'formula0', type: 'formula', parts: [['1d4+4', '', '']] }],
      system: { type: 'poder', tipo: 'concedido', source: SOURCE_RT20_33, tags: ['fulgor', 'edicao-33', 'bencao'] }
    },
    // 6 Visões do Tomo da Memória (p. 19-20)
    {
      _id: 'fld33MemPrimCidA',
      name: 'Tomo da Memória: A Primeira Cidade',
      img: 'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
      description: '<p><strong>Tomo da Memória (p. 19) — Conhecimento ou Religião (CD 28):</strong> O personagem compreende como a arrogância precede a ruína e recebe <strong>+5 em testes de Intuição e Vontade</strong>.</p>',
      rawEffects: [
        {
          _id: 'eff33MemPrimCidE',
          name: 'A Primeira Cidade (+5 Intuição e Vontade)',
          changes: [
            { key: 'system.pericias.intu.bonus', mode: 2, value: '5', priority: 20 },
            { key: 'system.pericias.vont.bonus', mode: 2, value: '5', priority: 20 }
          ]
        }
      ],
      system: { type: 'poder', tipo: 'geral', source: SOURCE_RT20_33, tags: ['fulgor', 'edicao-33', 'tomo-da-memoria'] }
    },
    {
      _id: 'fld33MemChamArmA',
      name: 'Tomo da Memória: Chamado às Armas',
      img: 'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
      description: '<p><strong>Tomo da Memória (p. 19) — Guerra ou Nobreza (CD 28):</strong> O personagem internaliza o espírito aguerrido do povo anão. Uma vez na próxima aventura, pode repetir um teste de resistência falho.</p>',
      system: { type: 'poder', tipo: 'geral', source: SOURCE_RT20_33, tags: ['fulgor', 'edicao-33', 'tomo-da-memoria'] }
    },
    {
      _id: 'fld33MemLabirint',
      name: 'Tomo da Memória: O Labirinto Que Ri',
      img: 'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
      description: '<p><strong>Tomo da Memória (p. 19) — Investigação ou Ladinagem (CD 28):</strong> O personagem aprende a pensar como uma armadilha. Recebe <strong>+5 em testes para evitar armadilhas, ilusões e ser surpreendido</strong>.</p>',
      system: { type: 'poder', tipo: 'geral', source: SOURCE_RT20_33, tags: ['fulgor', 'edicao-33', 'tomo-da-memoria'] }
    },
    {
      _id: 'fld33MemAliancaC',
      name: 'Tomo da Memória: Aliança do Caos',
      img: 'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
      description: '<p><strong>Tomo da Memória (p. 19–20) — Sobrevivência ou Intuição (CD 28):</strong> O personagem entende a lógica do caos goblinoide organizado. Uma vez na próxima aventura, pode rolar novamente uma falha em um teste, aceitando o novo resultado.</p>',
      system: { type: 'poder', tipo: 'geral', source: SOURCE_RT20_33, tags: ['fulgor', 'edicao-33', 'tomo-da-memoria'] }
    },
    {
      _id: 'fld33MemImperioR',
      name: 'Tomo da Memória: Império Renascido',
      img: 'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
      description: '<p><strong>Tomo da Memória (p. 20) — Conhecimento ou Vontade (CD 28):</strong> O personagem testemunha a determinação de um povo destruído. Uma vez na próxima aventura, pode ignorar um dano que o levaria a 0 PV ou menos.</p>',
      system: { type: 'poder', tipo: 'geral', source: SOURCE_RT20_33, tags: ['fulgor', 'edicao-33', 'tomo-da-memoria'] }
    },
    {
      _id: 'fld33MemHorrorAb',
      name: 'Tomo da Memória: Horror Aberrante',
      img: 'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
      description: '<p><strong>Tomo da Memória (p. 20) — Misticismo ou Vontade (CD 30):</strong> O personagem encara o horror aberrante sem desviar o olhar. Uma vez na próxima aventura, pode ignorar por completo um efeito que exige teste de Vontade.</p>',
      system: { type: 'poder', tipo: 'geral', source: SOURCE_RT20_33, tags: ['fulgor', 'edicao-33', 'tomo-da-memoria'] }
    }
  ];

  for (const pw of powers) {
    await saveItemToPack(db, pw);
  }
  console.log(`✓ ${powers.length} poderes/bênçãos salvos em rt20-033-poderes.`);
  await db.close();
}

// ============================================================================
// 3. DIÁRIO DA AVENTURA (rt20-033-diarios)
// ============================================================================
async function injectJournals() {
  console.log('\n--- Injetando Diário da Edição 33 em rt20-033-diarios ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-033-diarios`);

  const journal = {
    _id: 'fld33DiarioVisit',
    name: 'Fúlgor dos Deuses — Edição 33: Visita à Memória',
    sort: 400000,
    pages: [
      {
        _id: 'pg33Sinopse00001',
        name: '1. Sinopse, Créditos & Contexto',
        content: `<h2>Fúlgor dos Deuses — Edição 33: Visita à Memória</h2>
<p><em>Criação: Marcelo Cassaro • Desenvolvimento: Daniel Duran • Novembro de 2026.</em></p>
<p>Após a queda de Eucharion em Santa Graça (<em>Edição 32</em>), os heróis chegam ao <strong>13º nível</strong> e partem para Terápolis, Reino de Tanna-Toh, para consultar o <strong>Tomo da Memória</strong> sobre o Fullgor e a origem de Arsenal antes da ida a Sillaria.</p>`
      },
      {
        _id: 'pg33Parte1Portal',
        name: '2. Parte 1: O Portal Guardado',
        content: `<h2>Parte 1: O Portal Guardado</h2>
<h3>Cena 1 — Ecos do Mundo Morto</h3>
<p>O fantasma de Thalgrimm fornece orientações sobre Terápolis, a Biblioteca dos Planos e entrega <strong>T$ 5.000 em itens alquímicos e poções mágicas</strong> (ou bastão de estanho de T$ 1.000 para <em>Viagem Planar</em>). Liriavel permanece na Academia Arcana.</p>
<h3>Cena 2 — A Ruína que Lembra</h3>
<p>Localizar ruínas: Religião ou Sobrevivência CD 20 (Teletransporte CD 40). Enfrente o perigo @UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33RuinaLembra]{A Ruína que Lembra (ND 13)} (4 sucessos antes de 3 falhas).</p>
<h3>Cena 3 — O Guardião do Portal</h3>
<p><strong>Tanalomm</strong> (<em>Ameaças de Arton, p. 99</em>; Percepção CD 40 para notar antes do ataque). Pode ser acalmado com <strong>3 testes de Perícias Úteis</strong> (ao menos 1 de Religião; ação padrão cada) ou <em>Dissipar Magia</em> (5–6 em 1d6/rodada desaparece). Tesouro: 2d4 doses de éter elemental (ácido), CD 28.</p>`
      },
      {
        _id: 'pg33Parte2Terap0',
        name: '3. Parte 2: Cidade sem Fim (Terápolis)',
        content: `<h2>Parte 2: Cidade sem Fim</h2>
<p>Execute as cenas em qualquer ordem ou role em @UUID[Compendium.compendios-para-t20.rt20-033-tabelas.RollTable.fld33TabTerapoli]{Cenas em Terápolis (1d6)}.</p>
<ul>
  <li><strong>Cena 1 — A Selva de Pedra:</strong> Perigo @UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33SelvaPedraA]{Selva de Pedra (ND 13)} (5 sucessos antes de 3 falhas).</li>
  <li><strong>Cena 2 — O Cartório da Compreensão:</strong> Registro de Intenção (<em>Propósito</em>, <em>Responsabilidade</em>, <em>Finalidade</em> — use o @UUID[Compendium.compendios-para-t20.rt20-033-macros.Macro.fld33MacroVisitM]{Rastreador}).</li>
  <li><strong>Cena 3 — A Patrulha da Ordem Registrada:</strong> Encontro com @UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33ProboOrdemA]{Probo (ND 11)} — 3 testes diferentes de Perícias Úteis (ação livre 1x/turno) encerram o combate.</li>
</ul>`
      },
      {
        _id: 'pg33Parte3Biblio',
        name: '4. Parte 3: A Biblioteca dos Planos',
        content: `<h2>Parte 3: A Biblioteca dos Planos</h2>
<h3>Cena 1 — O Panteão</h3>
<p>Devotos que rezam espontaneamente (Religião CD 10) concedem ao grupo as <strong>7 Bênçãos do Panteão</strong> disponíveis em <strong>rt20-033-poderes</strong>.</p>
<h3>Cena 2 — Tomos Infinitos</h3>
<p>Perigo complexo @UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33TomosInfini]{Tomos Infinitos (ND 13)} (5 sucessos antes de 3 falhas).</p>
<h3>Cena 3 — Encontro Bárbaro</h3>
<p>Combate ou apaziguamento contra @UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33KluncBarbar]{Klunc, o Bárbaro (ND 13)} (3 testes diferentes de Perícias Úteis como ação livre; presunto concede +5 em testes sociais; Intimidação anula 1 sucesso). Use @UUID[Compendium.compendios-para-t20.rt20-033-tabelas.RollTable.fld33TabKluncFra]{Frases de Klunc (1d6)}.</p>`
      },
      {
        _id: 'pg33Parte4Hist01',
        name: '5. Parte 4: História Viva & Tanna-Toh',
        content: `<h2>Parte 4: História Viva</h2>
<h3>Cena 1 — Batalhas Históricas</h3>
<p>Perigo complexo @UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33BatalhasHis]{Batalhas Históricas (ND 13)} (4 sucessos antes de 3 falhas; falha gera encontro ND 10+1d4).</p>
<h3>Cena 2 — Deusa do Saber</h3>
<p>Diálogo direto com <strong>Tanna-Toh</strong> antes do altar do Tomo da Memória: revelações sobre Sillaria, Arsenal quando mortal e a natureza do Fullgor como corrosão do vínculo entre deuses e devotos. Se houver devoto com símbolo sagrado de Tanna-Toh, ela abençoou todas as aventuras até aqui (conforme Bênção de Tanna-Toh / restauração única por saber como cortesia a Arsenal).</p>`
      },
      {
        _id: 'pg33TomoMemoria1',
        name: '6. O Tomo da Memória (6 Visões) & Epílogo',
        content: `<h2>Cena 3 — O Tomo da Memória (p. 19–20)</h2>
<p>Cada personagem vivencia ou rola 1 entre as 6 memórias em @UUID[Compendium.compendios-para-t20.rt20-033-tabelas.RollTable.fld33TabTomoMemo]{Tomo da Memória (1d6)} e recebe seu respectivo poder permanente se passar no teste (CD 28 / CD 30):</p>
<ul>
  <li>1. @UUID[Compendium.compendios-para-t20.rt20-033-poderes.Item.fld33MemPrimCidA]{A Primeira Cidade}</li>
  <li>2. @UUID[Compendium.compendios-para-t20.rt20-033-poderes.Item.fld33MemChamArmA]{Chamado às Armas}</li>
  <li>3. @UUID[Compendium.compendios-para-t20.rt20-033-poderes.Item.fld33MemLabirint]{O Labirinto Que Ri}</li>
  <li>4. @UUID[Compendium.compendios-para-t20.rt20-033-poderes.Item.fld33MemAliancaC]{Aliança do Caos}</li>
  <li>5. @UUID[Compendium.compendios-para-t20.rt20-033-poderes.Item.fld33MemImperioR]{Império Renascido}</li>
  <li>6. @UUID[Compendium.compendios-para-t20.rt20-033-poderes.Item.fld33MemHorrorAb]{Horror Aberrante}</li>
</ul>
<p><strong>Conclusão:</strong> Ao serem envolvidos pela memória, Terápolis dá lugar a <strong>Sillaria</strong>. Os personagens chegam ao <strong>14º nível</strong> rumo a <em>Mundo de Arsenal</em>.</p>`
      },
      {
        _id: 'pg33Bestiario007',
        name: '7. Bestiário & Links Rápidos',
        content: `<h2>Bestiário &amp; Recursos da Edição 33</h2>
<ul>
  <li>@UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33ProboOrdemA]{Probo — Patrulha da Ordem Registrada (ND 11)}</li>
  <li>@UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33KluncBarbar]{Klunc, o Bárbaro (ND 13)}</li>
  <li>Perigos: @UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33RuinaLembra]{A Ruína que Lembra} • @UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33SelvaPedraA]{Selva de Pedra} • @UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33TomosInfini]{Tomos Infinitos} • @UUID[Compendium.compendios-para-t20.rt20-033-ameacas.Actor.fld33BatalhasHis]{Batalhas Históricas}</li>
  <li>Macro: @UUID[Compendium.compendios-para-t20.rt20-033-macros.Macro.fld33MacroVisitM]{Rastreador: Visita à Memória (Edição 33)}</li>
</ul>`
      }
    ]
  };

  await saveJournalToPack(db, journal);
  console.log(`✓ Diário "${journal.name}" salvo com ${journal.pages.length} páginas.`);
  await db.close();
}

// ============================================================================
// 4. TABELAS DE ROLAGEM (rt20-033-tabelas)
// ============================================================================
async function injectTables() {
  console.log('\n--- Injetando Tabelas da Edição 33 em rt20-033-tabelas ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-033-tabelas`);

  const tables = [
    {
      id: 'fld33TabTomoMemo',
      name: 'Tomo da Memória — As Seis Visões (Edição 33)',
      formula: '1d6',
      img: 'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
      description: '<p>Visões históricas invocadas pelo Tomo da Memória (RT20 #33, p. 19–20).</p>',
      results: [
        { id: 'res33Tomo0000001', name: '1. A Primeira Cidade (Tilann)', text: '<strong>1. A Primeira Cidade:</strong> Conhecimento ou Religião CD 28 → +5 em Intuição e Vontade.', range: [1, 1] },
        { id: 'res33Tomo0000002', name: '2. Chamado às Armas (Doherimm)', text: '<strong>2. Chamado às Armas:</strong> Guerra ou Nobreza CD 28 → 1x na próxima aventura, repetir um teste de resistência falho.', range: [2, 2] },
        { id: 'res33Tomo0000003', name: '3. O Labirinto Que Ri (Rodleck Leverick)', text: '<strong>3. O Labirinto Que Ri:</strong> Investigação ou Ladinagem CD 28 → +5 para evitar armadilhas, ilusões e ser surpreendido.', range: [3, 3] },
        { id: 'res33Tomo0000004', name: '4. Aliança do Caos (Thwor / Lamnor)', text: '<strong>4. Aliança do Caos:</strong> Sobrevivência ou Intuição CD 28 → 1x na próxima aventura, rolar novamente uma falha.', range: [4, 4] },
        { id: 'res33Tomo0000005', name: '5. Império Renascido (Tamu-ra)', text: '<strong>5. Império Renascido:</strong> Conhecimento ou Vontade CD 28 → 1x na próxima aventura, ignorar dano que levaria a 0 PV ou menos.', range: [5, 5] },
        { id: 'res33Tomo0000006', name: '6. Horror Aberrante (A Tormenta)', text: '<strong>6. Horror Aberrante:</strong> Misticismo ou Vontade CD 30 → 1x na próxima aventura, ignorar efeito que exige teste de Vontade.', range: [6, 6] }
      ]
    },
    {
      id: 'fld33TabTerapoli',
      name: 'Terápolis — Seleção de Cenas (Edição 33)',
      formula: '1d6',
      img: 'systems/tormenta20/icons/magias/viagem-planar.webp',
      description: '<p>Sorteio de cena para a Parte 2: Cidade sem Fim (p. 10).</p>',
      results: [
        { id: 'res33Tera0000001', name: '1-2) A Selva de Pedra', text: '<strong>Cena 1 — A Selva de Pedra (ND 13):</strong> Perigo complexo urbano de 5 sucessos antes de 3 falhas.', range: [1, 2] },
        { id: 'res33Tera0000002', name: '3-4) O Cartório da Compreensão', text: '<strong>Cena 2 — O Cartório da Compreensão:</strong> Registro burocrático de Propósito, Responsabilidade e Finalidade.', range: [3, 4] },
        { id: 'res33Tera0000003', name: '5-6) A Patrulha da Ordem Registrada', text: '<strong>Cena 3 — Patrulha da Ordem Registrada:</strong> Encontro com Probo (ND 11).', range: [5, 6] }
      ]
    },
    {
      id: 'fld33TabKluncFra',
      name: 'Klunc, o Bárbaro — Falas & Reações (Edição 33)',
      formula: '1d6',
      img: 'systems/tormenta20/icons/classes/barbaro.webp',
      description: '<p>Falas e reações literais de Klunc, o Bárbaro (RT20 #33, p. 14–15 e 22).</p>',
      results: [
        { id: 'res33Klun0000001', name: 'Mim Klunc!', text: '"MIM KLUNC! KLUNC O BÁRBARO!"', range: [1, 1] },
        { id: 'res33Klun0000002', name: 'Lugar Cheio de Livro', text: '"LUGAR CHEIO DE LIVRO, CHEIO DE LETRA! KLUNC NÃO GOSTA! CABEÇA DE KLUNC DÓI!"', range: [2, 2] },
        { id: 'res33Klun0000003', name: 'Sem Presunto', text: '"NÃO TEM PRESUNTO! NÃO TEM AMIGOS DE KLUNC! KLUNC FICA MAAAIS KLUNC!"', range: [3, 3] },
        { id: 'res33Klun0000004', name: 'Livro Sabor Ruim', text: '"Klunc não gosta de livro! Livro sabor ruim!"', range: [4, 4] },
        { id: 'res33Klun0000005', name: 'Presunto +5', text: 'Oferta de presunto (real ou ilusória) concede +5 em testes de perícias sociais contra Klunc!', range: [5, 5] },
        { id: 'res33Klun0000006', name: 'Quebra Arma', text: 'Klunc avança para quebrar a arma mais perigosa à vista (+5 em quebrar, +2d8 vs construtos/objetos).', range: [6, 6] }
      ]
    }
  ];

  for (const t of tables) {
    await saveTableToPack(db, t);
    console.log(`✓ Tabela "${t.name}" salva com ${t.results.length} resultados.`);
  }

  await db.close();
}

// ============================================================================
// 5. MACRO INTERATIVA (rt20-033-macros)
// ============================================================================
async function injectMacros() {
  console.log('\n--- Injetando Macro da Edição 33 em rt20-033-macros ---');
  const db = await openHierarchicalPack(`${BASE_PACK}/rt20-033-macros`);

  const macroScript = `
const KLUNC_FLAG = "rt20_033_klunc_acertos";
const CART_FLAG = "rt20_033_cartorio_sucessos";
const kluncAcertos = Number(game.user.getFlag("world", KLUNC_FLAG) || 0);
const cartSucessos = Number(game.user.getFlag("world", CART_FLAG) || 0);

const dialogHtml = \`
  <div style="font-family: Arial, sans-serif; line-height: 1.5;">
    <h3 style="margin-top:0;color:#4a148c;">📖 Visita à Memória — Rastreador (Edição 33)</h3>
    <p><strong>Cartório da Compreensão (Campos Válidos):</strong> \${cartSucessos} / 3 (2+ aprova)</p>
    <p><strong>Apaziguar Klunc (Perícias Úteis, min. 3):</strong> \${kluncAcertos} / 3 (+5 com presunto; Intimidação anula 1!)</p>
    <hr />
    <p style="font-size:0.9em;color:#555;">Inclui rolagem rápida <strong>1d6</strong> no <strong>Tomo da Memória</strong> (Sillaria).</p>
  </div>
\`;

async function addCart(delta) {
  const next = Math.max(0, Math.min(3, cartSucessos + delta));
  await game.user.setFlag("world", CART_FLAG, next);
  ChatMessage.create({ content: \`<p><strong>📜 Cartório da Compreensão (Ed. 33):</strong> Campos válidos: <strong>\${next} / 3</strong>\${next >= 2 ? " — <em>Registro Aprovado!</em>" : ""}</p>\` });
}

async function addKlunc(delta) {
  const next = Math.max(0, Math.min(3, kluncAcertos + delta));
  await game.user.setFlag("world", KLUNC_FLAG, next);
  ChatMessage.create({ content: \`<p><strong>🪓 Encontro com Klunc (Ed. 33):</strong> Perícias Úteis: <strong>\${next} / 3</strong>\${next >= 3 ? " — <em>Klunc volta para o livro resmungando!</em>" : ""}</p>\` });
}

async function rollTomo() {
  const roll = await new Roll("1d6").evaluate();
  const visoes = [
    "1. A Primeira Cidade (Conh/Reli CD 28 -> +5 Intu/Von)",
    "2. Chamado às Armas (Guer/Nobr CD 28 -> repetir TR falho 1x)",
    "3. O Labirinto Que Ri (Inve/Ladi CD 28 -> +5 vs armadilhas/ilusões/surpresa)",
    "4. Aliança do Caos (Sobr/Intu CD 28 -> rerrolar falha 1x)",
    "5. Império Renascido (Conh/Von CD 28 -> ignorar dano letal 1x)",
    "6. Horror Aberrante (Mist/Von CD 30 -> ignorar efeito de Vontade 1x)"
  ];
  await roll.toMessage({ flavor: "Tomo da Memória (Ed. 33): " + (visoes[roll.total - 1] || "") });
}

if (foundry?.applications?.api?.DialogV2) {
  foundry.applications.api.DialogV2.wait({
    window: { title: "Edição 33 — Visita à Memória" },
    content: dialogHtml,
    buttons: [
      { action: "cart", icon: "fas fa-scroll", label: "+1 Cartório", callback: () => addCart(1) },
      { action: "klunc", icon: "fas fa-axe", label: "+1 Klunc", default: true, callback: () => addKlunc(1) },
      { action: "tomo", icon: "fas fa-book-open", label: "Tomo (1d6)", callback: rollTomo },
      { action: "reset", icon: "fas fa-rotate-left", label: "Zerar", callback: async () => { await addCart(-cartSucessos); await addKlunc(-kluncAcertos); } }
    ]
  });
} else {
  new Dialog({
    title: "Edição 33 — Visita à Memória",
    content: dialogHtml,
    buttons: {
      cart: { icon: '<i class="fas fa-scroll"></i>', label: "+1 Cartório", callback: () => addCart(1) },
      klunc: { icon: '<i class="fas fa-axe"></i>', label: "+1 Klunc", callback: () => addKlunc(1) },
      tomo: { icon: '<i class="fas fa-book-open"></i>', label: "Tomo (1d6)", callback: rollTomo },
      reset: { icon: '<i class="fas fa-rotate-left"></i>', label: "Zerar", callback: async () => { await addCart(-cartSucessos); await addKlunc(-kluncAcertos); } }
    },
    default: "klunc"
  }).render(true);
}
`;

  await saveMacroToPack(db, {
    _id: 'fld33MacroVisitM',
    name: 'Rastreador: Cartório da Compreensão, Klunc & Tomo da Memória (Edição 33)',
    img: 'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
    sort: 400000,
    command: macroScript
  });
  console.log('✓ Macro salva em rt20-033-macros.');
  await db.close();
}

async function runAll() {
  console.log('================================================================================');
  console.log('🚀 INICIANDO INJEÇÃO CANÔNICA DE FÚLGOR DOS DEUSES — EDIÇÃO 33 (VISITA À MEMÓRIA)');
  console.log('================================================================================');

  await injectThreats();
  await injectPowers();
  await injectJournals();
  await injectTables();
  await injectMacros();

  console.log('================================================================================');
  console.log('🎉 INJEÇÃO DA EDIÇÃO 33 CONCLUÍDA COM SUCESSO NOS COMPÊNDIOS HIERÁRQUICOS!');
  console.log('================================================================================\n');
}

if (require.main === module) {
  runAll().catch((err) => {
    console.error('❌ Falha na injeção da Edição 33:', err);
    process.exit(1);
  });
}

module.exports = { runAll, injectThreats, injectPowers, injectJournals, injectTables, injectMacros };
