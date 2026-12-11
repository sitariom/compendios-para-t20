#!/usr/bin/env node
/**
 * Injeção Canônica de Ameaças e Perigo Complexo da DB #233 (Breves Jornadas: Coração de Aço)
 * Pack hierárquico: packs/revistas/dragao-brasil/edicao-233/db-0233-ameacas
 */

const {
  buildSkills,
  buildTracos,
  buildWeaponAttack,
  buildSpecialPower
} = require('./create-entry');
const {
  openHierarchicalPack,
  saveNpcToPack,
  saveHazardToPack
} = require('./hierarchical-pack-utils');

const PACK_AMEACAS = 'packs/revistas/dragao-brasil/edicao-233/db-0233-ameacas';
const SOURCE_DB233 = 'Dragão Brasil #233';

function footerHtml(page) {
  return `<p style="font-family:Arial, sans-serif;font-size:0.85em;color:#555;margin-top:12px">Fonte: ${SOURCE_DB233}, p. ${page}</p>`;
}

async function injectThreats() {
  console.log('\n--- Injetando Ameaças e Perigo Complexo da DB #233 em db-0233-ameacas ---');
  const db = await openHierarchicalPack(PACK_AMEACAS);

  // 1. Glop de Óleo (ND 1/2)
  const glopAtr = { for: 0, des: 2, con: 1, int: -4, sab: 1, car: -3 };
  const glopSkills = buildSkills(0.5, glopAtr, {
    inic: 0,
    perc: 0,
    fort: 3,
    refl: 5,
    vont: -4,
    luta: 9
  });
  const glopTracos = buildTracos({
    tamanho: 'peq',
    ic: ['fogo']
  });
  const glopItems = [
    buildWeaponAttack({
      name: 'Pancada',
      img: 'systems/tormenta20/icons/itens/equipamentos/ataque-desarmado.webp',
      dano: '1d6+3',
      tipoDano: 'impacto',
      periciaAtaque: 'luta',
      proposito: 'corpo-a-corpo',
      rolls: [
        { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] },
        { name: 'Dano Impacto', key: 'dano1', type: 'dano', parts: [['1d6+3', 'impacto', '']] },
        { name: 'Dano Fogo', key: 'dano2', type: 'dano', parts: [['1d6', 'fogo', '']] }
      ],
      description: '<p><strong>Ataque Corpo a Corpo:</strong> Pancada +9 (1d6+3 impacto, mais 1d6 fogo).</p>'
    }),
    buildSpecialPower({
      name: 'Corpo Combustível',
      img: 'systems/tormenta20/icons/magias/explosao-de-chamas.webp',
      execucao: 'reaction',
      custo: 0,
      description: '<p>(Reação) Quando for alvo de um efeito que cause dano de fogo, mesmo sem sofrer dano, o glop de óleo fica em chamas e, quando acerta um ataque em uma criatura, ela também fica em chamas.</p>'
    })
  ];

  // 2. Braço Mecânico (ND 1)
  const bracoAtr = { for: 4, des: -2, con: 4, int: -5, sab: 0, car: -5 };
  const bracoSkills = buildSkills(1, bracoAtr, {
    inic: 0,
    perc: 0,
    fort: 11,
    refl: 0,
    vont: 5,
    luta: 9
  });
  const bracoTracos = buildTracos({
    tamanho: 'grd',
    rdGeral: 5
  });
  const bracoItems = [
    buildWeaponAttack({
      name: 'Pancada',
      img: 'systems/tormenta20/icons/itens/equipamentos/ataque-desarmado.webp',
      dano: '1d6+4',
      tipoDano: 'impacto',
      periciaAtaque: 'luta',
      proposito: 'corpo-a-corpo',
      rolls: [
        { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] },
        { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d6+4', 'impacto', '']] }
      ],
      description: '<p><strong>Ataque Corpo a Corpo:</strong> Pancada +9 (1d6+4 impacto).</p>'
    }),
    buildSpecialPower({
      name: 'Agarrar Aprimorado',
      img: 'systems/tormenta20/icons/poderes/ameacas/agarrar.webp',
      execucao: 'free',
      custo: 0,
      rolls: [
        { name: 'Agarrar (+11)', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['2', '', '']] }
      ],
      description: '<p>(Livre) Pancada (teste +11).</p>'
    }),
    buildSpecialPower({
      name: 'Constrição',
      img: 'systems/tormenta20/icons/poderes/ameacas/agarrar.webp',
      execucao: 'free',
      custo: 0,
      rolls: [
        { name: 'Dano Constrição', key: 'dano0', type: 'dano', parts: [['2d6+4', 'impacto', '']] }
      ],
      description: '<p>(Livre) No início de cada um de seus turnos, o braço mecânico causa 2d6+4 pontos de dano de impacto em cada criatura que esteja agarrando.</p>'
    })
  ];

  // 3. Axel (ND 4)
  const axelAtr = { for: 5, des: 0, con: 4, int: 3, sab: 1, car: 2 };
  const axelSkills = buildSkills(4, axelAtr, {
    inic: 4,
    perc: 5,
    fort: 15,
    refl: 5,
    vont: 10,
    conh: 7,
    mist: 7,
    intu: 5,
    arte: 7,
    luta: 14
  });
  const axelTracos = buildTracos({
    tamanho: 'med',
    ic: ['fogo']
  });
  const axelItems = [
    buildWeaponAttack({
      name: 'Duas Pancadas',
      img: 'systems/tormenta20/icons/itens/equipamentos/ataque-desarmado.webp',
      dano: '2d6+5',
      tipoDano: 'impacto',
      periciaAtaque: 'luta',
      proposito: 'corpo-a-corpo',
      ataques: 2,
      rolls: [
        { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] },
        { name: 'Dano', key: 'dano1', type: 'dano', parts: [['2d6+5', 'impacto', '']] }
      ],
      description: '<p><strong>Ataque Corpo a Corpo:</strong> Duas pancadas +14 (2d6+5 impacto).</p>'
    }),
    buildSpecialPower({
      name: 'Combatente Misericordioso',
      img: 'systems/tormenta20/icons/poderes/combate.webp',
      execucao: 'passive',
      custo: 0,
      description: '<p>Todo o dano causado por Axel é não letal.</p>'
    }),
    buildSpecialPower({
      name: 'Fonte Elemental do Fogo',
      img: 'systems/tormenta20/icons/magias/explosao-de-chamas.webp',
      execucao: 'passive',
      custo: 0,
      description: '<p>Quando for alvo de um efeito que cause dano de fogo, mesmo sem sofrer dano, Axel cura PV em quantidade igual à metade do dano que sofreria se não fosse imune.</p>'
    }),
    buildSpecialPower({
      name: 'Pancada Atordoante',
      img: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp',
      execucao: 'passive',
      custo: 0,
      resistencia: 'Fortitude CD 18 evita',
      description: '<p>Uma criatura que sofra dano da pancada de Axel fica atordoada (Fort CD 18 evita). Uma criatura só pode ser atordoada por essa habilidade uma vez por cena.</p>'
    })
  ];

  // 4. Kharad Mecanizado (ND 4)
  const kharadAtr = { for: 4, des: -2, con: 5, int: 6, sab: 2, car: 1 };
  const kharadSkills = buildSkills(4, kharadAtr, {
    inic: 2,
    perc: 6,
    fort: 10,
    refl: 4,
    vont: 16,
    atle: 8,
    conh: 10,
    mist: 10,
    arte: 12,
    arme: 12,
    enge: 12,
    pilo: 8,
    luta: 14
  }, {
    ofic_engenhoqueiro: {
      label: 'Ofício (Engenhoqueiro)',
      atributo: 'int',
      value: 12,
      outros: 4,
      treinado: true,
      custom: true
    }
  });
  const kharadTracos = buildTracos({
    tamanho: 'grd',
    rdGeral: 5
  });
  const kharadItems = [
    buildWeaponAttack({
      name: 'Pancada',
      img: 'systems/tormenta20/icons/itens/equipamentos/ataque-desarmado.webp',
      dano: '2d8+5',
      tipoDano: 'impacto',
      periciaAtaque: 'luta',
      proposito: 'corpo-a-corpo',
      rolls: [
        { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] },
        { name: 'Dano Impacto', key: 'dano1', type: 'dano', parts: [['2d8+5', 'impacto', '']] },
        { name: 'Dano Eletricidade', key: 'dano2', type: 'dano', parts: [['1d6', 'eletricidade', '']] }
      ],
      description: '<p><strong>Ataque Corpo a Corpo:</strong> Pancada +14 (2d8+5 impacto, mais 1d6 eletricidade).</p>'
    }),
    buildSpecialPower({
      name: 'Liberar Vapor',
      img: 'systems/tormenta20/icons/poderes/ameacas/sopro-gas.webp',
      execucao: 'move',
      custo: 0,
      alcance: 'self',
      area: 'esfera de 6m de raio',
      description: '<p>(Movimento) Kharad mecanizado cria uma nuvem de vapor (uma esfera de 6m de raio), onde criaturas a até 1,5m têm camuflagem leve e criaturas a partir de 3m têm camuflagem total. Um vento forte dispersa a nuvem em 4 rodadas e um vendaval a dispersa em 1 rodada.</p>'
    }),
    buildSpecialPower({
      name: 'Marcha do Progresso',
      img: 'systems/tormenta20/icons/poderes/ameacas/investida.webp',
      execucao: 'full',
      custo: 0,
      rolls: [
        { name: 'Ataque em Linha', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] }
      ],
      description: '<p>(Completa) Kharad mecanizado percorre até o dobro do seu deslocamento, golpeando todas as criaturas em seu caminho. Ele faz um único teste de ataque corpo a corpo e compara com a Defesa de cada criatura nos espaços por onde passou.</p>'
    }),
    buildSpecialPower({
      name: 'Pulso Elétrico',
      img: 'systems/tormenta20/icons/magias/relampago.webp',
      execucao: 'action',
      custo: 0,
      alcance: 'short',
      rolls: [
        { name: 'Dano Elétrico', key: 'dano0', type: 'dano', parts: [['3d6+3', 'eletricidade', '']] }
      ],
      description: '<p>(Padrão) Todas as criaturas em alcance curto de Kharad Mecanizado sofrem 3d6+3 pontos de dano de eletricidade e ficam ofuscadas por uma rodada (Fort reduz o dano à metade e evita a condição). Criaturas na área que estiverem usando armaduras de metal (ou carregando muito metal, a critério do mestre) sofrem –5 no teste de resistência. Recarga (movimento).</p>'
    }),
    buildSpecialPower({
      name: 'Sensores',
      img: 'systems/tormenta20/icons/poderes/ameacas/visao-ampla.webp',
      execucao: 'passive',
      custo: 0,
      description: '<p>Kharad está permanentemente sob o efeito básico da magia Visão da Verdade.</p>'
    }),
    buildSpecialPower({
      name: 'Tremor',
      img: 'systems/tormenta20/icons/poderes/ameacas/derrubar.webp',
      execucao: 'action',
      custo: 0,
      description: '<p>(Padrão) Kharad Mecanizado faz um único teste da manobra derrubar contra todas as criaturas adjacentes a ele. Cada criatura deve fazer um teste oposto de manobra, ou sofrer os efeitos de derrubar.</p>'
    })
  ];

  const npcs = [
    {
      id: 'gq8233GlopOleoAA',
      name: 'Glop de Óleo',
      img: 'systems/tormenta20/icons/ameacas/convocacoes/chama-controlada.webp',
      nd: '1/2',
      papel: 'padrao',
      tipoMonstro: 'mon',
      raca: 'Monstro',
      tamanho: 'peq',
      deslocamento: '9m (6q)',
      sentidos: 'percepção às cegas',
      tesouro: 'Nenhum.',
      atributos: glopAtr,
      attributes: {
        pv: { value: 15, max: 15 },
        pm: { value: 0, max: 0 },
        defesa: { value: 13, base: 11 },
        cd: 12
      },
      resistencias: glopTracos,
      resistenciasTexto: 'imunidade a fogo',
      pericias: glopSkills,
      items: glopItems,
      ataquescac: 'Pancada +9 (1d6+3, mais 1d6 fogo).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/glop-de-oleo.png',
      source: SOURCE_DB233,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Um chiado rápido, o som de uma gota tocando metal aquecido. Há um cheiro forte no ambiente."<br /><span style="font-weight:bold;color:#800000">— Coração de Aço (DB #233, p. 52)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"As máquinas, aparentemente, se revoltaram! É deveras estranho, devo admitir."<br /><span style="font-weight:bold;color:#006400">— Kharad (DB #233, p. 51)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Os <span style="color:#800000;font-weight:bold">Glops de Óleo</span> surgem na fábrica de Coridrian entre poças de óleo espesso vazando sob calor abrasador.</p>${footerHtml(57)}`
    },
    {
      id: 'gq8233BracoMecan',
      name: 'Braço Mecânico',
      img: 'systems/tormenta20/icons/classes/inventor.webp',
      nd: '1',
      papel: 'padrao',
      tipoMonstro: 'con',
      raca: 'Construto',
      tamanho: 'grd',
      deslocamento: '3m (2q)',
      sentidos: 'percepção às cegas',
      tesouro: 'Metade.',
      atributos: bracoAtr,
      attributes: {
        pv: { value: 35, max: 35 },
        pm: { value: 0, max: 0 },
        defesa: { value: 16, base: 18 },
        cd: 14
      },
      resistencias: bracoTracos,
      resistenciasTexto: 'redução de dano 5',
      pericias: bracoSkills,
      items: bracoItems,
      ataquescac: 'Pancada +9 (1d6+4).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/braco-mecanico.png',
      source: SOURCE_DB233,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Aqui estão peças de algum construto colossal; os braços e pernas são mais altos que muitos de vocês!"<br /><span style="font-weight:bold;color:#800000">— Coração de Aço (DB #233, p. 54)</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Meus equipamentos são muito seguros."<br /><span style="font-weight:bold;color:#006400">— Kharad (DB #233, p. 51)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6">Membro articulado de um enorme golem em montagem na fábrica de Kharad, programado para imobilizar invasores.</p>${footerHtml(57)}`
    },
    {
      id: 'gq8233AxelConstr',
      name: 'Axel',
      img: 'systems/tormenta20/icons/racas/golem.webp',
      nd: '4',
      papel: 'solo',
      tipoMonstro: 'con',
      raca: 'Construto',
      tamanho: 'med',
      deslocamento: '6m (4q)',
      sentidos: 'visão no escuro',
      tesouro: 'Padrão.',
      atributos: axelAtr,
      attributes: {
        pv: { value: 140, max: 140 },
        pm: { value: 0, max: 0 },
        defesa: { value: 23, base: 23 },
        cd: 18
      },
      resistencias: axelTracos,
      resistenciasTexto: 'imunidade a fogo',
      pericias: axelSkills,
      items: axelItems,
      ataquescac: 'Duas pancadas +14 (2d6+5).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/axel.png',
      source: SOURCE_DB233,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Este elemental está sofrendo e você sabe disso! Não posso deixar que isso continue acontecendo. Por favor, reconsidere!"<br /><span style="font-weight:bold;color:#800000">— Axel</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Axel, o que está fazendo? Minha criação, você foi responsável por isso?"<br /><span style="font-weight:bold;color:#006400">— Kharad</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6"><span style="color:#800000;font-weight:bold">Axel</span> é um golem desperto com chassi semelhante a uma armadura, empenhado em libertar o elemental de fogo que alimenta a fábrica.</p>${footerHtml(57)}`
    },
    {
      id: 'gq8233KharadMeca',
      name: 'Kharad Mecanizado',
      img: 'systems/tormenta20/icons/classes/inventor.webp',
      nd: '4',
      papel: 'solo',
      tipoMonstro: 'con',
      raca: 'Construto',
      tamanho: 'grd',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Dobro.',
      atributos: kharadAtr,
      attributes: {
        pv: { value: 100, max: 100 },
        pm: { value: 0, max: 0 },
        defesa: { value: 20, base: 22 },
        cd: 18
      },
      resistencias: kharadTracos,
      resistenciasTexto: 'redução de dano 5',
      pericias: kharadSkills,
      items: kharadItems,
      ataquescac: 'Pancada +14 (2d8+5, mais 1d6 eletricidade).',
      tokenTexture: 'modules/compendios-para-t20/assets/tokens/kharad-mecanizado.png',
      source: SOURCE_DB233,
      biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"Vão para onde Tenebra os parta, bando de ingratos! Não vão receber um tibar por esse serviço mequetrefe!"<br /><span style="font-weight:bold;color:#800000">— Kharad</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Ele é seu filho, de certa forma, e os dois se abraçam."<br /><span style="font-weight:bold;color:#006400">— Coração de Aço (DB #233, p. 56)</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6"><span style="color:#800000;font-weight:bold">Kharad Mecanizado</span> representa o velho inventor anão insciente de Coridrian pilotando um construto especial movido a vapor e eletricidade.</p>${footerHtml(58)}`
    }
  ];

  for (const npc of npcs) {
    const subCount = await saveNpcToPack(db, npc);
    console.log(`✓ Ator "${npc.name} (ND ${npc.nd})" salvo com ${subCount} subdocumentos.`);
  }

  await saveHazardToPack(db, {
    id: 'gq8233GalpaoHaza',
    name: 'Atravessar o Galpão (Perigo Complexo ND 3)',
    nd: '3',
    img: 'systems/tormenta20/icons/magias/explosao-de-chamas.webp',
    token: 'modules/compendios-para-t20/assets/tokens/atravessar-o-galpao.png',
    source: SOURCE_DB233,
    goal: 'Chegar à próxima área da fábrica, atravessando entulho e outros obstáculos.',
    effects: 'Para chegar ao próximo ambiente, um personagem precisa acumular três sucessos na ação avançar, correr ou carregar outro. No início de cada rodada, os personagens sofrem 1d6 pontos de dano de fogo por calor. Um personagem sem nenhum sucesso pode recuar para o salão de entrada. Em caso de falha num teste, role 1d6 na tabela Atravessar o Galpão — Falhas (1-2 Pancada 1d6 impacto Ref CD 15; 3-4 Tropeço –5 na próxima ação Acrobacia/Atletismo CD 15; 5 Bloqueio perde próxima ação ou 2d6 impacto; 6 Explosão todos 3d6 impacto e –5 Ref CD 20).',
    actions: `
      <li><strong>Ajustar Mecanismos (Ofício CD 15):</strong> Todos recebem +2 nos testes para avançar, correr e carregar outro, e todo dano sofrido é reduzido à metade.</li>
      <li><strong>Avançar (Acrobacia ou Reflexos CD 15):</strong> Avança rumo à saída (sucesso por 10+ ou 20 natural conta como 2 sucessos).</li>
      <li><strong>Correr (Atletismo CD 10):</strong> Sofre 1d6 de dano de impacto; sucesso por 10+ ou 20 natural conta como 2 sucessos.</li>
      <li><strong>Carregar Outro (Atletismo CD 20):</strong> 1 sucesso para si e para o aliado; se falhar, ambos sofrem o efeito da falha.</li>
      <li><strong>Procurar Caminho (Percepção CD 15):</strong> Recebe +5 em todos os testes para avançar, correr e carregar outro durante o perigo.</li>
    `
  });
  console.log('✓ Perigo Complexo "Atravessar o Galpão (ND 3)" salvo em db-0233-ameacas.');

  await db.close();
}

if (require.main === module) {
  injectThreats().catch((err) => {
    console.error('❌ Erro ao injetar ameaças DB #233:', err);
    process.exit(1);
  });
}

module.exports = { injectThreats };
