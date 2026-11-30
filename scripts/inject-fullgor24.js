#!/usr/bin/env node
/**
 * Injeção Canônica Integral de Fúlgor dos Deuses — Edição 24: O Jardim e o Tumor (RT20-024)
 *
 * Fonte única da verdade: `catalogo/materiais/RT20-024/digest.md` (conferido contra
 * `extracao.json`, 32 páginas). Todo texto de regra abaixo é VERBATIM do digesto.
 *
 * Packs (hierárquicos) em `packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-24/`:
 *  - rt20-024-ameacas  (Actor)        9 documentos: 3 npc + 6 hazard
 *  - rt20-024-diarios  (JournalEntry) fld24DiarioJardi (7 páginas)
 *  - rt20-024-tabelas  (RollTable)    4 tabelas dN do PDF (p. 7, p. 18, p. 28, p. 23)
 *  - rt20-024-macros   (Macro)        fld24MacroJardim (script v12–v14)
 *  - rt20-024-poderes  (Item)         2 parceiros + 4 benefícios da flor-luz (p. 14, 25–26)
 *
 * Regras de fidelidade aplicadas (openspec/changes/integrate-rt20-021-024-fulgor-legado/design.md §4):
 *  - Defesa: `base = valor_ficha − des`.
 *  - 34 perícias: `valor_ficha − meionivel − atributo − treino` (residual em `outros`).
 *  - `system.attributes.cd`: a ficha de RT20-024 NÃO traz linha de Magias nem CD declarada
 *    (digest §9.4) → `cd = 0` e ausência registrada no relatório.
 *  - PM: os três statblocks não trazem linha `Pontos de Mana` (digest §9.1) → `pm = 0`.
 *  - Tokens: exclusivamente arquivos existentes em `assets/tokens/` (2-Minute Tabletop).
 */

const { ClassicLevel } = require('classic-level');
const fs = require('fs');
const path = require('path');
const {
  buildItem,
  buildSkills,
  buildTracos,
  buildWeaponAttack,
  buildSpecialPower,
  buildNpcActor,
  buildHazardActor,
  buildCanonicalBiography
} = require('./create-entry');

const ED24_PACKS_DIR = path.join(
  __dirname,
  '..',
  'packs',
  'revistas',
  'revista-tormenta-20',
  'fulgor-dos-deuses',
  'edicao-24'
);

const TOKENS_DIR = 'modules/compendios-para-t20/assets/tokens/';
const SYSTEM_ICONS = 'systems/tormenta20/icons/';
const FONTE = 'Fúlgor dos Deuses — Edição 24 (RT20-024)';

const statsHeader = {
  coreVersion: '13.351',
  systemId: 'tormenta20',
  systemVersion: '1.5.015',
  createdTime: Date.now(),
  modifiedTime: Date.now(),
  lastModifiedBy: 'kL8nfmJOQTqjeU2x'
};

async function openHierarchicalPack(packName) {
  const packDir = path.join(ED24_PACKS_DIR, packName);
  fs.mkdirSync(packDir, { recursive: true });
  const db = new ClassicLevel(packDir, { valueEncoding: 'json' });
  await db.open();
  return db;
}

async function clearActorSubdocs(db, actorId) {
  for await (const [oldKey] of db.iterator({
    gte: `!actors.items!${actorId}.`,
    lte: `!actors.items!${actorId}.\uffff`
  })) {
    await db.del(oldKey);
  }
  for await (const [oldEffKey] of db.iterator({
    gte: `!actors.items.effects!${actorId}.`,
    lte: `!actors.items.effects!${actorId}.\uffff`
  })) {
    await db.del(oldEffKey);
  }
}

// ============================================================================
// 1. AMEAÇAS & PERIGOS (rt20-024-ameacas)
// ============================================================================

/** Emissária Deturpada — ficha na p. 27 (ND 4, digest §2.1). */
function buildEmissariaDeturpada() {
  const atributos = { for: 0, des: 2, con: 5, int: 3, sab: 5, car: 6 };
  // Perícias declaradas na ficha: Iniciativa +4, Percepção +9, Fort +10, Ref +4, Von +16.
  const pericias = buildSkills(4, atributos, {
    inic: 4,
    perc: 9,
    fort: 10,
    refl: 4,
    vont: 16
  });
  const tracos = buildTracos({ tamanho: 'med', rdGeral: 5 });

  const items = [
    buildWeaponAttack({
      name: 'Asas Cortantes',
      img: SYSTEM_ICONS + 'poderes/ameacas/asas.webp',
      dano: '2d6+6',
      tipoDano: 'corte',
      criticoMargem: 18,
      periciaAtaque: 'luta',
      ataques: 1,
      description:
        '<p><strong>Corpo a Corpo:</strong> Asas Cortantes +14 (2d6+6 corte, 18).</p>',
      flavorPhrase: 'A vida é impura. O Fullgor é parto sem fim.',
      flavorAction: 'As asas cortantes descem como quem abençoa'
    }),
    buildSpecialPower({
      name: 'Absorver Energia Positiva',
      img: SYSTEM_ICONS + 'poderes/ameacas/resistencia-magia.webp',
      execucao: 'reaction',
      custo: 0,
      cd: 20,
      resistencia: 'Vontade evita',
      description:
        '<p>(Reação) Se um inimigo em alcance curto da Emissária for afetado por uma habilidade mágica que recupera PV, a Emissária recupera PV em vez desse inimigo. A criatura que usou a habilidade pode fazer um teste de Vontade (CD 20) para evitar esse efeito.</p>'
    }),
    buildSpecialPower({
      name: 'Asas Cortantes',
      img: SYSTEM_ICONS + 'poderes/ameacas/asas.webp',
      execucao: 'passive',
      custo: 0,
      description:
        '<p>O alcance natural da Emissária Deturpada é de 3m, e a cada ação agredir, ela pode fazer um ataque de asas cortantes contra cada criatura em seu alcance, ou dois ataques contra uma única criatura.</p>'
    }),
    buildSpecialPower({
      name: 'Chuva de Lágrimas',
      img: SYSTEM_ICONS + 'magias/lagrimas-da-deusa-da-magia.webp',
      execucao: 'full',
      custo: 0,
      cd: 20,
      alcance: 'short',
      resistencia: 'Reflexos reduz à metade e evita a condição',
      description:
        '<p>(Completa) Todas as criaturas em alcance curto da Emissária sofrem 3d6 pontos de dano de essência e ficam alquebradas (Ref CD 20 reduz à metade e evita a condição). Recarga (padrão).</p>'
    }),
    buildSpecialPower({
      name: 'Fullgor pelas Mãos',
      img: SYSTEM_ICONS + 'magias/toque-vampirico.webp',
      execucao: 'move',
      custo: 0,
      cd: 20,
      resistencia: 'Vontade evita',
      description:
        '<p>(Movimento) Uma criatura adjacente à Emissária perde de 1d8+1 PV e não pode recuperar PV por 1 rodada (Von CD 20 evita). A emissária recupera PV igual a metade do valor perdido pela criatura. [Mágica]</p>'
    }),
    buildSpecialPower({
      name: 'Implorar por Misericórdia',
      img: SYSTEM_ICONS + 'poderes/ameacas/comandar.webp',
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Uma vez por rodada, se uma criatura for atingida por um ataque de Asas Cortantes da Emissária e não tiver causado dano à ela, a criatura pode fazer um teste de Diplomacia oposto à Vontade da Emissária. Se vencer, esse ataque não causa dano.</p>'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Emissária Deturpada',
    citacao: 'A vida é impura. O Fullgor é parto sem fim.',
    citacaoAutor: 'Emissária Deturpada, Frases em Combate (p. 11)',
    observador:
      'A Emissária não luta, nem faz ataques — ainda assim, apenas sua destruição encerra o pesadelo.',
    observadorAutor: FONTE,
    observadorCargo: 'p. 24',
    descricao:
      'é uma criatura fullgori que ataca os personagens na Cena 3 da Parte 1 (p. 11) e novamente na Câmara Central (p. 23–24). Espírito (fullgori) Médio, ND 4 (p. 27): Defesa 21, 100 PV, deslocamento 9m (6q) e voo 18m (12q), cura acelerada 10 e redução de dano 5. A ficha não traz linha de Pontos de Mana, Perícias, Equipamento nem CD de magias (digest §9).',
    fonte: 'Fúlgor dos Deuses — Edição 24 (RT20-024), p. 27'
  });

  return buildNpcActor({
    id: 'fld24EmissariaDe',
    name: 'Emissária Deturpada',
    img: SYSTEM_ICONS + 'ameacas/aparicao.png',
    nd: '4',
    // A ficha de RT20-024 não traz linha de Magias nem CD declarada (digest §9.4) → 0.
    cd: 0,
    papel: 'padrao',
    tipoMonstro: 'esp',
    raca: 'Espírito (fullgori)',
    tamanho: 'med',
    deslocamento: '9m (6q), voo 18m (12q)',
    sentidos: 'percepção às cegas',
    tesouro: 'Padrão.',
    equipamento: '',
    atributos,
    attributes: {
      pv: { value: 100, max: 100 },
      // Sem linha "Pontos de Mana" no PDF (digest §9.1).
      pm: { value: 0, max: 0 },
      defesa: { value: 21, base: 19 },
      cd: 0
    },
    resistencias: tracos,
    resistenciasTexto: 'cura acelerada 10, redução de dano 5',
    pericias,
    items,
    ataquescac: 'Asas Cortantes +14 (2d6+6 corte, 18)',
    tokenTexture: TOKENS_DIR + 'cassiella-fullgori.png',
    biography
  });
}

/** Zumbis Fullgori — ficha na p. 28 (ND 1/2, digest §2.2). */
function buildZumbisFullgori() {
  // "Int —" no PDF: a convenção do repositório mapeia o traço para -5 (ver inject-pub-voz-mares).
  const atributos = { for: 3, des: 1, con: 2, int: -5, sab: -1, car: -1 };
  // Perícias declaradas: Iniciativa +3, Percepção +1, Fort +5, Ref +3, Von +0.
  const pericias = buildSkills(1, atributos, {
    inic: 3,
    perc: 1,
    fort: 5,
    refl: 3,
    vont: 0
  });
  const tracos = buildTracos({
    tamanho: 'med',
    imunidadesDano: ['luz'],
    vulnerabilidadesDano: ['trevas']
  });

  const items = [
    buildWeaponAttack({
      name: 'Toque fullgori',
      img: SYSTEM_ICONS + 'poderes/ameacas/garras.webp',
      // O PDF não fornece fórmula de dano: "Corpo a corpo Toque fullgori +9 (veja abaixo)."
      // Dano 0 para não inventar dado; a regra real está em "Toque Fullgori".
      dano: '0',
      tipoDano: 'corte',
      periciaAtaque: 'luta',
      ataques: 1,
      description:
        '<p><strong>Corpo a corpo:</strong> Toque fullgori +9 (veja abaixo).</p>',
      flavorPhrase:
        'Se sofrer duas vezes a mesma condição, a criatura explode em energia positiva e morre automaticamente.',
      flavorAction: 'O toque do zumbi fullgori transborda vida'
    }),
    buildSpecialPower({
      name: 'Cura Agressiva',
      img: SYSTEM_ICONS + 'poderes/classes/combatentes/cura-pelas-maos.webp',
      execucao: 'passive',
      custo: 0,
      cd: 13,
      resistencia: 'Fortitude evita',
      description:
        '<p>Qualquer PV excedente fornecido pelas habilidades do zumbi fullgori se tornam PV temporários, até um valor máximo igual ao dobro do nível da criatura afetada, que duram até o fim da cena. Se a criatura receber mais PV temporários após esse limite, role 1d4. A criatura recebe a condição indicada (Fort CD 13 evita): 1 - apavorado; 2 - cego; 3 - debilitado; 4 - lento. Se sofrer duas vezes a mesma condição, a criatura explode em energia positiva e morre automaticamente.</p>'
    }),
    buildSpecialPower({
      name: 'Detonação Regenerativa',
      img: SYSTEM_ICONS + 'ameacas/convocacoes/globo-de-luz.webp',
      execucao: 'reaction',
      custo: 0,
      description:
        '<p>(Reação) Quando é reduzido a 0 PV (exceto por dano de trevas), o zumbi explode. Criaturas a até 9m dessa explosão recuperam 2d6 pontos de vida por luz. e</p>'
    }),
    buildSpecialPower({
      name: 'Mortos do Fullgor',
      img: SYSTEM_ICONS + 'poderes/ameacas/vulnerabilidade.webp',
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Apesar de ser um morto-vivo, o zumbi não é imune a trevas nem recupera PV com dano de trevas, e não sofre dano por efeitos mágicos de cura de luz.</p>'
    }),
    buildSpecialPower({
      name: 'Toque Fullgori',
      img: SYSTEM_ICONS + 'magias/curar-ferimentos.webp',
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Quando o zumbi acerta um ataque de toque fullgori, a criatura atingida recupera 1d6+3 pontos de vida por luz. e</p>'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Zumbis Fullgori',
    citacao: 'Zumbis Fullgori, antigos cadáveres vítimas da praga',
    citacaoAutor: FONTE + ', p. 24',
    observador:
      'Se sofrer duas vezes a mesma condição, a criatura explode em energia positiva e morre automaticamente.',
    observadorAutor: FONTE,
    observadorCargo: 'p. 28',
    descricao:
      'são mortos-vivos fullgori que os heróis enfrentam na Câmara Central (p. 24: <em>zumbi fullgori x8</em>) e em ondas: existem dois zumbis por personagem, e quando um zumbi é destruído, outro se ergue na rodada seguinte enquanto a emissária não for destruída. Morto-vivo (fullgori) Médio, ND 1/2 (p. 28): Defesa 13, 6 PV, imunidade a dano de luz e vulnerabilidade a trevas. A ficha não traz Pontos de Mana, Perícias, Equipamento nem CD de magias (digest §9).',
    fonte: 'Fúlgor dos Deuses — Edição 24 (RT20-024), p. 28'
  });

  return buildNpcActor({
    id: 'fld24ZumbisFullg',
    name: 'Zumbis Fullgori',
    img: SYSTEM_ICONS + 'ameacas/turba-de-zumbis.png',
    nd: '1/2',
    // Sem linha de Magias nem CD declarada (digest §9.4) → 0.
    cd: 0,
    papel: 'lacaio',
    tipoMonstro: 'mon',
    raca: 'Morto-vivo (fullgori)',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'visão no escuro',
    tesouro: 'Nenhum.',
    equipamento: '',
    atributos,
    attributes: {
      pv: { value: 6, max: 6 },
      pm: { value: 0, max: 0 },
      defesa: { value: 13, base: 12 },
      cd: 0
    },
    resistencias: tracos,
    resistenciasTexto: 'imunidade à dano de luz, vulnerabilidade a trevas',
    pericias,
    items,
    ataquescac: 'Toque fullgori +9 (veja abaixo)',
    tokenTexture: TOKENS_DIR + 'tropa-de-mortos.png',
    biography
  });
}

/** Criança do Solo Mudo — ficha na p. 28 (ND 1/2, digest §2.3). */
function buildCriancaDoSoloMudo() {
  // "Int —" no PDF (convenção do repositório: -5).
  const atributos = { for: -2, des: 0, con: 1, int: -5, sab: -1, car: 1 };
  // A ficha NÃO traz linha de Iniciativa nem de Percepção (digest §9.7). As duas entram
  // pela fórmula canônica do helper (meionivel + atributo + treino) e ficam registradas
  // como DERIVADAS, nunca como valor impresso no PDF.
  const pericias = buildSkills(1, atributos, {
    fort: 0,
    refl: 5,
    vont: 3
  });
  const tracos = buildTracos({ tamanho: 'peq', vulnerabilidadesDano: ['fogo'] });

  const items = [
    buildSpecialPower({
      name: 'Prantos Desesperantes',
      img: SYSTEM_ICONS + 'poderes/ameacas/gritador.webp',
      execucao: 'free',
      custo: 0,
      cd: 13,
      alcance: 'short',
      resistencia: 'Vontade reduz para abalado',
      description:
        '<p>(Livre) Todas as criaturas em alcance curto da criança do solo mudo ficam apavoradas por uma rodada e depois abaladas (Von CD 13 reduz para abalado por uma rodada e a criatura fica imune a esta habilidade até o fim da cena).</p>'
    }),
    buildSpecialPower({
      name: 'Semente do Fullgor',
      img: SYSTEM_ICONS + 'poderes/ameacas/voz-da-natureza.webp',
      execucao: 'passive',
      custo: 0,
      description:
        '<p>Habilidades mágicas de cura usadas em alcance curto da criança do solo mudo causam dano de luz em vez de recuperar PV.</p>'
    }),
    buildSpecialPower({
      name: 'Toque do Solo Mudo',
      img: SYSTEM_ICONS + 'magias/toque-da-morte.webp',
      execucao: 'action',
      custo: 0,
      cd: 13,
      resistencia: 'Fortitude evita',
      description:
        '<p>(Padrão) Uma criatura adjacente à criança do solo mudo perde 3d6 pontos de vida e fica fraca (Fort CD 13 evita).</p>'
    })
  ];

  const biography = buildCanonicalBiography({
    nome: 'Criança do Solo Mudo',
    citacao: 'Crianças do solo mudo: amaldiçoadas, porém fofinhas.',
    citacaoAutor: FONTE + ', p. 16',
    observador:
      'Quando desaparecem, as crianças fullgori deixam 2d6 estilhas de cristal dourado.',
    observadorAutor: FONTE,
    observadorCargo: 'p. 16',
    descricao:
      'aparece em enxame na Cena 3 da Parte 2 (p. 14–16) e como encontro de 1d6 criaturas na Parte 3 (p. 17). Espírito (fullgori) Pequeno, ND 1/2 (p. 28): Defesa 13, 6 PV, vulnerabilidade a fogo, deslocamento 6m (4q) e voo 9m (6q). A ficha não traz Iniciativa, Percepção, Pontos de Mana, Perícias, Equipamento nem CD de magias (digest §9).',
    fonte: 'Fúlgor dos Deuses — Edição 24 (RT20-024), p. 28'
  });

  const built = buildNpcActor({
    id: 'fld24CriancaSolo',
    name: 'Criança do Solo Mudo',
    img: SYSTEM_ICONS + 'ameacas/esqueleto.png',
    nd: '1/2',
    // Sem linha de Magias nem CD declarada (digest §9.4) → 0.
    cd: 0,
    papel: 'lacaio',
    tipoMonstro: 'esp',
    raca: 'Espírito (fullgori)',
    tamanho: 'peq',
    deslocamento: '6m (4q), voo 9m (6q)',
    // A ficha não traz Percepção/sentidos (digest §9.7): não inventar visão no escuro.
    sentidos: '',
    tesouro: 'Nenhum.',
    equipamento: '',
    atributos,
    attributes: {
      pv: { value: 6, max: 6 },
      pm: { value: 0, max: 0 },
      defesa: { value: 13, base: 13 },
      cd: 0
    },
    resistencias: tracos,
    resistenciasTexto: 'vulnerabilidade a fogo',
    pericias,
    items,
    // A ficha não traz linha de ataque.
    ataquescac: '',
    tokenTexture: TOKENS_DIR + 'estirge.png',
    biography
  });

  // buildNpcActor cai em "visão no escuro" quando `sentidos` vem vazio; aqui a ausência
  // no PDF é preservada como texto vazio (fidelidade, digest §9.7).
  built.actorDoc.system.attributes.sentidos.custom = '';

  return built;
}

/**
 * Perigos complexos / desafios de RT20-024 (digest §3).
 * Nenhum deles traz ND próprio no PDF (digest §3, §9.8): `nd` fica vazio.
 */
const HAZARDS = [
  {
    id: 'fld24PerfumePeri',
    name: 'Perfume e Perigo (Teste Estendido da Jornada)',
    img: SYSTEM_ICONS + 'poderes/ameacas/voz-da-natureza.webp',
    token: TOKENS_DIR + 'jardineiro-dourado.png',
    nd: '',
    goal:
      'A viagem consome alguns dias, sendo resolvida como um teste estendido em grupo (CD 20, três sucessos) das perícias úteis adiante. Este teste representa uma jornada fisicamente comum, mas psicologicamente extenuante, exigindo percepção espiritual e controle emocional.',
    effects:
      '<p>Em caso de falha total, os personagens tomam caminhos errados ou são detidos por obstáculos. Todos perdem 2d6 PV e 1d6 PM e o teste estendido recomeça.</p>' +
      '<ul>' +
      '<li>Para cada teste do grupo na jornada, bem-sucedido ou não, role um encontro aleatório a seguir.</li>' +
      '<li>Nos encontros, vários testes são sugeridos para superar. Cada personagem faz apenas um, com a perícia que preferir.</li>' +
      '<li>Se rolar um mesmo encontro duas vezes seguidas, role ou escolha outro.</li>' +
      '</ul>',
    actions: `
        <li><strong>Fortitude, Vontade CD 20:</strong> Resistir ao perfume e às visões. Quem respira fundo demais começa a ver fantasmas de entes queridos, ouvir canções de ninar e sentir uma tristeza imensa. Resistir exige vontade e corpo forte.</li>
        <li><strong>Misticismo CD 20:</strong> Sentir a presença do Fullgor. A magia natural do lugar está contaminada. O personagem percebe isso — e tenta empurrar a influência de volta, ao menos por um tempo.</li>
        <li><strong>Percepção CD 20:</strong> Ler os sinais na paisagem. O personagem nota detalhes errados nos campos — flores crescendo em pedra, pegadas que não se repetem, sombras que não acompanham seus donos.</li>
        <li><strong>Religião CD 20:</strong> Interpretar os sinais e orações distorcidas. As palavras de Lena estão presentes nas canções que ecoam na brisa — mas foram alteradas. Entender o que mudou pode proteger os demais da influência.</li>
        <li><strong>Sobrevivência CD 20:</strong> Guiar o grupo por rotas seguras. Evitar os trechos mais densos em perfume e vegetação, identificar locais sagrados infectos e atalhos que mantenham o grupo em movimento.</li>
    `
  },
  {
    id: 'fld24AntesQuedaA',
    name: 'Antes da Queda (Teste Estendido)',
    img: SYSTEM_ICONS + 'ameacas/sacerdote-da-tormenta.png',
    token: TOKENS_DIR + 'sacerdote-caido.png',
    nd: '',
    goal: 'Preparo contra a tragédia iminente.',
    effects:
      '<p>Os heróis devem acumular 10 sucessos em ações apropriadas no máximo em 4 rodadas (cada personagem pode fazer um teste por rodada). Em caso de sucesso, detectam que a emissária celestial, embora ainda serena, está sob influência externa. Tentam interromper a cerimônia, preparar defesas, evacuar parte da multidão ou marcar zonas de proteção. Se conseguirem acumular os sucessos, a Emissária Deturpada estará surpreendida na primeira rodada do combate. Caso falhem, a transformação da Emissária acontece e a luta inicia sem qualquer preparo.</p>' +
      '<p><strong>Contador:</strong> 10 sucessos × limite de 4 rodadas (sem contador de falhas).</p>',
    actions: `
        <li><strong>Misticismo ou Religião CD 20:</strong> para perceber sutilezas mágicas corrompidas na presença da emissária.</li>
        <li><strong>Percepção CD 18:</strong> para notar pequenas reações incomuns dos devotos: olhos marejados sem motivo, tremores contidos, emoções descompassadas.</li>
        <li><strong>Diplomacia, Enganação ou Intimidação CD 20:</strong> para conversar com os sacerdotes locais e alertar sobre o perigo.</li>
        <li><strong>Intuição CD 20:</strong> para perceber uma inquietação incomum nas mães e crianças da vila.</li>
        <li><strong>Atuação CD 22:</strong> para harmonizar com os rituais e notar dissonâncias escondidas nas músicas do festival.</li>
    `
  },
  {
    id: 'fld24ConcilioMae',
    name: 'Concílio das Mães (Desafio Social)',
    img: SYSTEM_ICONS + 'itens/gerais/traje-de-sacerdote.webp',
    token: TOKENS_DIR + 'daliria-de-marah.png',
    nd: '',
    goal:
      'Convencer as clérigas de que a ameaça que enfrentam é real, urgente e além das doutrinas tradicionais.',
    effects:
      '<p>Os personagens devem acumular 4 sucessos nas ações a seguir antes de 4 falhas. Cada sucesso ou falha tem um efeito (veja adiante).</p>' +
      '<p><strong>Bônus e Penalidades (p. 12):</strong></p><ul>' +
      '<li>+2 por cada devoto óbvio de Lena presente no grupo.</li>' +
      '<li>+2 se os jogadores evitaram mortes de devotos incautos (veja Elementos de Cenário: Praça do Templo, p. 10).</li>' +
      '<li>Se o resultado do teste de Atuação for 25 ou mais, todos recebem +2 nos próximos testes de perícia baseadas em Carisma.</li>' +
      '<li>–2 se houver qualquer devoto óbvio de Arsenal no grupo.</li>' +
      '</ul><p><strong>Efeitos de Falhas (p. 13):</strong></p><ul>' +
      '<li>Primeira falha. Uma jovem acólita, tomada pelo medo, acusa os heróis de trazer infecção a este solo sagrado.</li>' +
      '<li>Segunda falha. Uma clériga rompe em prantos e abandona o templo, chamando os heróis de “assassinos disfarçados”. A CD dos testes seguintes aumenta em +5.</li>' +
      '<li>Terceira falha. Uma flor-luz consagrada começa a murchar diante dos olhos de todos, demonstrando tristeza da deusa. Todos os personagens perdem 1d6 PM.</li>' +
      '<li>Quarta falha. Uma anciã ergue uma oração de condenação e incita um motim. O templo vira caos, interrompendo o ritual de debate. O teste estendido falha completamente, exigindo tributo apropriado (no valor mínimo de T$ 400) para ser repetido.</li>' +
      '</ul><p><strong>Efeitos de Sucessos (p. 13):</strong></p><ul>' +
      '<li>Primeiro sucesso. Uma das devotas, antes hostil, se aproxima para oferecer água e frutas aos heróis. Pequenos gestos de acolhimento começam a surgir.</li>' +
      '<li>Segundo sucesso. Uma luz tênue brilha ao redor da flor-luz consagrada. As chagas de um aldeão próximo fecham espontaneamente. O clima espiritual suaviza.</li>' +
      '<li>Terceiro sucesso. Uma sacerdotisa das mais respeitadas, até então silenciosa, declara em voz firme que viu a verdade nos olhos dos heróis. A CD dos testes seguintes reduz em –5.</li>' +
      '<li>Quarto sucesso. Uma flor-luz desabrocha completamente, sua luz dançando com vida própria. Madre Soravelle sorri, disposta a revelar o Jardim de Outrora.</li>' +
      '</ul>',
    actions: `
        <li><strong>Atuação CD 20:</strong> conduzir um discurso ou lamento que ressoe com a dor coletiva, transformando pesar em inspiração.</li>
        <li><strong>Conhecimento CD 18:</strong> relacionar o ocorrido com manifestações anteriores do Fullgor, reforçando que o problema transcende o contexto local.</li>
        <li><strong>Cura CD 22:</strong> auxiliar no cuidado aos feridos, deixando que os próprios atos sirvam de argumento.</li>
        <li><strong>Diplomacia CD 20:</strong> apaziguar os ânimos, mostrar empatia pela fé das sacerdotisas, explicando que os heróis também perderam, sofreram e lutaram por Arton.</li>
        <li><strong>Intuição CD 22:</strong> perceber que a desconfiança das clérigas parece sugestionada pelo Fullgor.</li>
        <li><strong>Investigação ou Percepção CD 20:</strong> apontar contradições no argumento das clérigas que culpam os heróis, evidenciando sinais anteriores de corrupção.</li>
        <li><strong>Misticismo CD 18:</strong> apontar que a transformação da Emissária em algo violento configura uma deturpação dos milagres de Lena, causada pelo Fullgor.</li>
        <li><strong>Religião CD 20:</strong> demonstrar conhecimento sincero sobre Lena e seus dogmas, destacando que proteger a vida às vezes exige confrontar o mal.</li>
    `
  },
  {
    id: 'fld24TresVirtude',
    name: 'As Três Virtudes de Lena (Provação do Portão)',
    img: SYSTEM_ICONS + 'magias/selo-de-mana.webp',
    token: TOKENS_DIR + 'guardiao-reinado.png',
    nd: '',
    goal:
      'O portão do Jardim é protegido por um selo mágico e vivo, sensível a manifestações sinceras das virtudes de Lena.',
    effects:
      '<p>Não há chave física — apenas ações capazes de evocar a essência da deusa da vida, bem como a posse da flor-luz. Os personagens devem realizar três ações distintas, cada uma representando: compaixão, coragem, renúncia.</p><ul>' +
      '<li>A provação é dividida em três etapas. Cada etapa exige dois testes (CD 20).</li>' +
      '<li>Certas ações contam como sucessos automáticos.</li>' +
      '<li>Cada personagem pode contribuir com um teste ou ação por etapa. Todos os personagens no grupo devem realizar pelo menos uma contribuição bem-sucedida.</li>' +
      '<li>Com 2 falhas antes de 2 sucessos, os personagens perdem 2d6 PV e 1d6 PM (ou têm um encontro rolado ou escolhido na tabela Encontros Aleatórios (1d6), p. 7). A etapa deve ser reiniciada.</li>' +
      '<li>Falhar em manter votos e juramentos realizados aqui resulta na perda permanente de 5 PM (ou os efeitos negativos de uma Missão Divina, a critério do mestre).</li>' +
      '<li>Além dos exemplos vistos a seguir, o mestre pode autorizar outras perícias ou ações criativas.</li>' +
      '</ul>' +
      '<p><strong>Etapa 1: Compaixão</strong> — O portão exige um gesto de empatia profunda, piedade ou cuidado.</p><ul>' +
      '<li>Conduzir uma prece sincera a Lena por todos os mortos no Jardim. Religião (para devotos de Lena a CD é 10).</li>' +
      '<li>Compartilhar uma memória dolorosa de perda pessoal. Diplomacia ou Vontade.</li>' +
      '<li>Tratar uma planta ou animal ferido nas redondezas. Adestramento, Cura ou Sobrevivência.</li>' +
      '</ul><p><strong>Etapa 2: Coragem</strong> — Aqui, o portão exige a disposição para enfrentar dor ou sacrifício.</p><ul>' +
      '<li>Ferir-se voluntariamente, perdendo pelo menos 10 pontos de dano e depositando sangue no portão.</li>' +
      '<li>Relembrar e narrar um momento de medo vencido, declarando-o ao Jardim. Diplomacia ou Vontade.</li>' +
      '<li>Abandonar temporariamente sua arma principal, deixando-a ao lado do portão. (Estará aqui na volta, mas não conte ao jogador.)</li>' +
      '</ul><p><strong>Etapa 3: Renúncia</strong> — A chave final exige abrir mão de algo valioso — não apenas material, mas emocional.</p><ul>' +
      '<li>Renunciar ao uso de uma habilidade benéfica pelo resto da aventura.</li>' +
      '<li>Jurar seguir as obrigações e restrições de Lena pelo resto da aventura (Tormenta20, p. 100).</li>' +
      '<li>Proferir um voto solene de renúncia a algo negativo (vingança, ambição, egoísmo). Diplomacia ou Religião.</li>' +
      '</ul>',
    actions: `
        <li><strong>Religião (prece a Lena) CD 20 / CD 10 para devotos de Lena:</strong> Conduzir uma prece sincera a Lena por todos os mortos no Jardim.</li>
        <li><strong>Diplomacia ou Vontade CD 20:</strong> Compartilhar uma memória dolorosa de perda pessoal.</li>
        <li><strong>Adestramento, Cura ou Sobrevivência CD 20:</strong> Tratar uma planta ou animal ferido nas redondezas.</li>
        <li><strong>Diplomacia ou Vontade CD 20:</strong> Relembrar e narrar um momento de medo vencido, declarando-o ao Jardim.</li>
        <li><strong>Diplomacia ou Religião CD 20:</strong> Proferir um voto solene de renúncia a algo negativo (vingança, ambição, egoísmo).</li>
    `
  },
  {
    id: 'fld24TuneisVidaA',
    name: 'Túneis da Vida Ardente (Perigo Complexo)',
    img: SYSTEM_ICONS + 'magias/tentaculos-de-trevas.webp',
    token: TOKENS_DIR + 'desabamento-dos-tuneis.png',
    nd: '',
    goal: 'Sobreviver à travessia dos túneis inundados de cura agressiva.',
    effects:
      '<p>Os heróis devem acumular 10 sucessos em ações apropriadas, lutando para encontrar o caminho entre tentáculos que procuram prendê-los. Assim que conseguem, atravessam a rede de túneis e alcançam a câmara central, onde o último inimigo aguarda. Siga para a cena seguinte.</p>' +
      '<p>Não há limite de tempo ou falhas. Cada teste representa uma rodada e, quanto mais se demoram aqui, mais PVs temporários os personagens adquirem (veja adiante) e mais se aproximam de explodir. Todos os personagens recebem Cura Acelerada 5. Se estiverem com PV máximos, começam a acumular PV temporários, até um máximo igual ao dobro do seu nível. Esses PV temporários duram até o fim da cena.</p>' +
      '<p><strong>Efeitos de Falhas (p. 23):</strong> Cada falha afeta apenas o personagem que fez o teste. Caso seja imune (golem, osteon) ou esteja protegido (magia Profanar), outro personagem aleatório sofre o efeito.</p><ul>' +
      '<li>Primeira falha. A cura acelerada aumenta em +5. Caso já tenha PV temporários máximos, sofre um dos efeitos de falhas seguintes.</li>' +
      '<li>Falhas seguintes. Role 1d6 (tabela Falhas nos Túneis da Vida Ardente).</li>' +
      '<li>Quando um personagem já afetado por uma condição (cego, lento, apavorado, debilitado) sofre a mesma condição uma segunda vez, faz um teste de Fortitude (CD 15 + 5 por teste anterior). Se falhar, o personagem explode em chamas de luz e morre automaticamente.</li>' +
      '</ul>' +
      '<p><strong>Estudos prévios da entrada (p. 22):</strong> as informações conquistadas são cumulativas (um resultado maior no teste concede a informação da CD e as inferiores da mesma perícia).</p><ul>' +
      '<li>Conhecimento, Cura, Misticismo CD 10 — Seres vivos recebem cura acelerada (veja adiante).</li>' +
      '<li>Misticismo, Religião CD 15 — Seres vivos com PV máximos nos túneis começam a receber PV temporários, sobrecarregando o organismo com energia curativa. Chegando a certo limite, a vítima explode em chamas luminosas.</li>' +
      '<li>Misticismo, Religião CD 20 — Personagens osteon e outros mortos-vivos ficam debilitados, mas não sofrem outros efeitos. Personagens golens e outros construtos não sofrem qualquer efeito.</li>' +
      '<li>Misticismo, Religião CD 25 — Uma magia Profanar, conjurada com +1 PM de aprimoramento, muda o alvo para 1 criatura e cancela a cura acelerada durante sua duração. Para cada personagem protegido assim, considere 1 sucesso automático no perigo complexo a seguir.</li>' +
      '</ul>',
    actions: `
        <li><strong>Acrobacia ou Reflexos CD 18:</strong> para escapar de ser agarrado por tentáculos. Personagens com Evasão recebem +5 nesse teste.</li>
        <li><strong>Atletismo CD 20:</strong> para libertar-se dos tentáculos, ou libertar um companheiro.</li>
        <li><strong>Fortitude CD 20:</strong> para resistir à sobrecarga de energia positiva viva.</li>
        <li><strong>Furtividade CD 20:</strong> para esgueirar-se entre os tentáculos sem ser percebido.</li>
        <li><strong>Luta ou Pontaria CD 10:</strong> para atacar um personagem (incluindo a si mesmo) e causar dano, adiando a detonação final.</li>
        <li><strong>Luta ou Pontaria CD 20:</strong> para decepar um bom número de tentáculos e liberar caminho.</li>
        <li><strong>Misticismo ou Religião CD 20:</strong> para redirecionar o fluxo de energia no próprio corpo, evitando a hiperativação.</li>
        <li><strong>Sobrevivência CD 20:</strong> para encontrar o caminho através dos túneis.</li>
    `
  },
  {
    id: 'fld24InfanciaPro',
    name: 'Infância Profanada (Combate em Massa)',
    img: SYSTEM_ICONS + 'ameacas/convocacoes/enxame-de-pestes.webp',
    token: TOKENS_DIR + 'enxame-fullgori.png',
    nd: '',
    goal:
      'Quando os personagens conseguem causar um total de 70 pontos de dano, as crianças dispersam e desaparecem.',
    effects:
      '<ul>' +
      '<li>Em termos de jogo, são consideradas um enxame ocupando toda a cidade. Como tal, são imunes a manobras de combate e efeitos que afetam apenas uma criatura e não causam dano, mas têm vulnerabilidade a dano em área. Além disso, sofrem apenas metade do dano de ataques com armas. Estar dentro do enxame conta como condição ruim para lançar magias.</li>' +
      '<li>No início da rodada, cada personagem faz um teste de Vontade (CD 20). Se falhar, fica apavorado e, se passar, fica imune a este efeito.</li>' +
      '<li>No turno das crianças do solo mudo, cada um dos personagens é afetado pelo toque do solo mudo das criaturas, perdendo 3d6 pontos de vida e ficando fraco (Fortitude CD 20 evita).</li>' +
      '<li>Ataques dos personagens contra as crianças acertam automaticamente nesta cena; mesmo assim os jogadores fazem testes de ataque, para possíveis acertos críticos.</li>' +
      '<li>Habilidades mágicas de cura usadas durante esta cena causam dano, em vez de curar. Tais habilidades podem ser usadas para atacar as crianças, mas convém lembrar que isso viola as obrigações e restrições dos devotos de Lena (por isso as clérigas locais não usam suas curas mágicas com esse fim).</li>' +
      '<li>Quando os personagens conseguem causar um total de 70 pontos de dano, as crianças dispersam e desaparecem.</li>' +
      '</ul>' +
      '<p><strong>Conclusão do combate (p. 16):</strong></p><ul>' +
      '<li>Quando desaparecem, as crianças fullgori deixam 2d6 estilhas de cristal dourado.</li>' +
      '<li>Após a batalha, todos os devotos presentes na cena (de qualquer deus) ficam imediatamente fatigados. Isso inclui todas as clérigas de Lena, impossibilitadas de usar suas curas.</li>' +
      '<li>Se os personagens conseguiram proteger todas as devotas e evitar mortes, são abençoados por Lena com o efeito da magia Proteção Divina (+2 em testes de resistência) que persiste até o fim desta aventura.</li>' +
      '</ul>',
    actions: `
        <li><strong>Percepção ou Religião CD 18:</strong> Identifica um dos elementos de cenário (veja adiante).</li>
        <li><strong>Misticismo CD 20:</strong> Percebe a deturpação fullgori das energias místicas, em tempo de avisar aos outros sobre os efeitos das habilidades de cura nesta batalha.</li>
        <li><strong>Misticismo ou Religião CD 25:</strong> Identifica as criaturas e suas habilidades especiais.</li>
        <li><strong>Acrobacia ou Reflexos CD 20:</strong> Com uma ação de movimento e um teste bem-sucedido, reduz o dano automático causado pelas crianças nessa rodada à metade.</li>
    `
  }
];

async function injectThreats() {
  console.log('\n--- Injetando Ameaças e Perigos da Edição 24 em rt20-024-ameacas ---');
  const db = await openHierarchicalPack('rt20-024-ameacas');

  for (const build of [buildEmissariaDeturpada, buildZumbisFullgori, buildCriancaDoSoloMudo]) {
    const { actorDoc, embeddedDocs } = build();
    actorDoc.folder = null;
    await clearActorSubdocs(db, actorDoc._id);
    await db.put(`!actors!${actorDoc._id}`, actorDoc);
    for (const ed of embeddedDocs) {
      await db.put(ed.key, ed.doc);
    }
    console.log(
      `✓ Ator "${actorDoc.name} (ND ${actorDoc.system.attributes.nd})" salvo em rt20-024-ameacas com ${embeddedDocs.length} subdocumentos.`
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
    console.log(`✓ Perigo "${hz.name}" salvo em rt20-024-ameacas.`);
  }

  await db.close();
}

// ============================================================================
// 2. DIÁRIO (rt20-024-diarios)
// ============================================================================

const JOURNAL_ID = 'fld24DiarioJardi';
const ACTOR_UUID = id => `@UUID[Compendium.compendios-para-t20.rt20-024-ameacas.Actor.${id}]`;
const TABLE_UUID = id => `@UUID[Compendium.compendios-para-t20.rt20-024-tabelas.RollTable.${id}]`;
const MACRO_UUID = '@UUID[Compendium.compendios-para-t20.rt20-024-macros.Macro.fld24MacroJardim]';
const ITEM_UUID = id => `@UUID[Compendium.compendios-para-t20.rt20-024-poderes.Item.${id}]`;

const JOURNAL_PAGES = [
  {
    _id: 'fld24Pg1Capa0001',
    name: '1. Capa e epígrafe',
    sort: 100000,
    content: `<h2>O Jardim e o Tumor</h2>
<p><strong>Fúlgor dos Deuses — Edição 24 | Fevereiro de 2026</strong></p>
<p>Criação: Marcelo Cassaro. Desenvolvimento: Daniel Duran. Cartografia: Diego Martinez, Gabriel “Gaparaujjo” Araujo e Samuel Walber.</p>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;font-style:italic">“A vida é impura.<br />O Fullgor é parto<br />sem fim.”<br /><span style="font-weight:bold;color:#800000">— citação impressa na caixa Elementos de Cenário: Praça do Templo (p. 10)</span></blockquote>
<h3>Na Última Aventura…</h3>
<p>Izmorra foi dominada pelo Templo da Pureza Divina, seita da Supremacia Purista, e um ídolo grotesco unindo Arsenal e Valkaria foi erguido. Dias após a queda do ídolo profano, os personagens estão agora totalmente recuperados, em 4º nível.</p>
<p>O que sabe sobre o ídolo que tentaram erguer? A resposta está na missiva de Thalgrimm (p. 6).</p>
<h3>Resumo da Aventura</h3>
<p>O Jardim e o Tumor segue o formato tradicional da série Fulgor dos Deuses, dividida em quatro sessões. Os heróis enfrentam zumbis fullgori e sua cura agressiva, novamente confrontando a Emissária deturpada. Todos os personagens chegam ao 5º nível.</p>
<p><em>Fulgor dos Deuses continua na próxima aventura, Campeões e Condenados.</em></p>
<h3>Elenco mecânico desta edição</h3>
<ul>
  <li>${ACTOR_UUID('fld24EmissariaDe')}{Emissária Deturpada (ND 4, p. 27)}</li>
  <li>${ACTOR_UUID('fld24ZumbisFullg')}{Zumbis Fullgori (ND 1/2, p. 28)}</li>
  <li>${ACTOR_UUID('fld24CriancaSolo')}{Criança do Solo Mudo (ND 1/2, p. 28)}</li>
  <li>${ACTOR_UUID('fld24PerfumePeri')}{Perfume e Perigo (p. 7)}</li>
  <li>${ACTOR_UUID('fld24AntesQuedaA')}{Antes da Queda (p. 9)}</li>
  <li>${ACTOR_UUID('fld24ConcilioMae')}{Concílio das Mães (p. 12)}</li>
  <li>${ACTOR_UUID('fld24TresVirtude')}{As Três Virtudes de Lena (p. 18)}</li>
  <li>${ACTOR_UUID('fld24TuneisVidaA')}{Túneis da Vida Ardente (p. 22)}</li>
  <li>${ACTOR_UUID('fld24InfanciaPro')}{Infância Profanada (p. 15)}</li>
  <li>Tabelas: ${TABLE_UUID('fld24TabEnc1d6AB')}{Encontros Aleatórios (1d6)}, ${TABLE_UUID('fld24TabEnc1d8AB')}{Encontros Aleatórios (1d8)}, ${TABLE_UUID('fld24TabCuraAgrA')}{Cura Agressiva (1d4)} e ${TABLE_UUID('fld24TabFalhaTun')}{Falhas nos Túneis da Vida Ardente (1d6)}.</li>
  <li>Ferramenta de mesa: ${MACRO_UUID}{O Jardim e o Tumor — Contadores &amp; Tabelas (Edição 24)}.</li>
</ul>`
  },
  {
    _id: 'fld24Pg2Part1001',
    name: '2. PARTE 1: Flores e Sussurros',
    sort: 200000,
    content: `<h2>PARTE 1: Flores e Sussurros (p. 5–11)</h2>
<h3>Cena 1 — Após o Horror (p. 5)</h3>
<p>Dias após a queda do ídolo profano, os personagens estão agora totalmente recuperados, em 4º nível. A missiva de Thalgrimm (p. 6) aponta o próximo destino: a vila de Flor-de-Luna. Velmira entrega um baú contendo tesouro de ND 4 (role na Tabela 8-1: Tesouro por Nível de Desafio, Tormenta20, p. 328).</p>
<h3>Cena 2 — Perfume e Perigo (p. 6–8)</h3>
<p>${ACTOR_UUID('fld24PerfumePeri')}{Perfume e Perigo (Teste Estendido da Jornada)}: a viagem é um teste estendido em grupo (CD 20, três sucessos) das perícias úteis adiante. Em caso de falha total, os personagens tomam caminhos errados ou são detidos por obstáculos; todos perdem 2d6 PV e 1d6 PM e o teste estendido recomeça.</p>
<ul>
  <li>Para cada teste do grupo na jornada, bem-sucedido ou não, role um encontro aleatório a seguir.</li>
  <li>Nos encontros, vários testes são sugeridos para superar. Cada personagem faz apenas um, com a perícia que preferir.</li>
  <li>Se rolar um mesmo encontro duas vezes seguidas, role ou escolha outro.</li>
</ul>
<p>Tabela de encontros: ${TABLE_UUID('fld24TabEnc1d6AB')}{Encontros Aleatórios (1d6)} (p. 7). As penalidades situacionais por encontro aparecem nas p. 7–8 (–5 nos encontros 1 e 4; –2 nos encontros 2 e 3).</p>
<h3>Cena 3 — A Queda do Anjo (p. 9)</h3>
<p>${ACTOR_UUID('fld24AntesQuedaA')}{Antes da Queda}: os heróis devem acumular 10 sucessos em ações apropriadas no máximo em 4 rodadas (cada personagem pode fazer um teste por rodada). Se conseguirem acumular os sucessos, a Emissária Deturpada estará surpreendida na primeira rodada do combate; caso falhem, a transformação da Emissária acontece e a luta inicia sem qualquer preparo.</p>
<p>A caixa <strong>Flor-de-Luna, Berço de Lena</strong> (p. 9) apresenta a vila onde a cerimônia acontece. O marcador impresso na margem é <strong>ND 4</strong>.</p>
<h3>Elementos de Cenário: Praça do Templo (p. 10)</h3>
<ul>
  <li><strong>Luz Mentirosa.</strong> A cada 1d4 rodadas, um teste de Vontade (CD 15).</li>
  <li><strong>Devotos incautos.</strong> Há civis em oração ou transe nas proximidades. A cada turno, um morador tenta se aproximar da criatura.</li>
  <li><strong>Pilares de Videira Dourada.</strong> Um teste de Força (CD 15) ou ataque (que cause pelo menos 20 pontos de dano) derruba um pilar sobre a Emissária, causando 4d6 pontos de dano de impacto.</li>
</ul>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;font-style:italic">“A vida é impura. O Fullgor é parto sem fim.”<br /><span style="font-weight:bold;color:#800000">— citação decorativa da Praça do Templo (p. 10)</span></blockquote>
<h3>Táticas e Frases em Combate: Emissária Deturpada (p. 11)</h3>
<p>A Emissária Deturpada, uma nova criatura fullgori, ataca os personagens. Criaturas. Emissária Deturpada (p 27) — ${ACTOR_UUID('fld24EmissariaDe')}{ficha}.</p>
<p>Após tombar, diferente de outras criaturas fullgori vencidas antes, a Emissária não deixa estilhas douradas.</p>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;font-style:italic">“A vida é impura. O Fullgor é parto sem fim.”<br /><span style="font-weight:bold;color:#800000">— Emissária Deturpada, Frases em Combate (p. 11)</span></blockquote>`
  },
  {
    _id: 'fld24Pg3Part2001',
    name: '3. PARTE 2: Lamentos em Flor-de-Luna',
    sort: 300000,
    content: `<h2>PARTE 2: Lamentos em Flor-de-Luna (p. 12–16)</h2>
<h3>Cena 1 — Concílio das Mães (p. 12–13)</h3>
<p>${ACTOR_UUID('fld24ConcilioMae')}{Concílio das Mães}: acumular 4 sucessos antes de 4 falhas, com efeito próprio para cada sucesso e cada falha. Modificadores: +2 por devoto óbvio de Lena; +2 se ninguém morreu entre os devotos incautos; –2 por devoto óbvio de Arsenal; Atuação 25+ concede +2 nos próximos testes baseados em Carisma. A segunda falha aumenta a CD dos testes seguintes em +5; a terceira falha custa 1d6 PM a todos; o terceiro sucesso reduz a CD dos testes seguintes em –5; a quarta falha encerra o teste e exige tributo (no valor mínimo de T$ 400) para ser repetido.</p>
<p>Logo após o confronto com a Emissária Deturpada, ela própria conjura curas mágicas sobre todos os personagens feridos durante a luta, restaurando todos seus PVs — a intervenção de Madre Soravelle (p. 12).</p>
<h3>Cena 2 — A Flor-Luz (p. 13–14)</h3>
<p>A flor-luz atua como um parceiro médico iniciante — ${ITEM_UUID('fld24ParcFlorLuz')}{Parceiro: Flor-Luz (Médico Iniciante)}.</p>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;font-style:italic">“A flor-luz é o relicário da nossa fé — explica Soravelle, segurando o pequeno broto que desabrochou após o julgamento.”<br /><span style="font-weight:bold;color:#800000">— Madre Soravelle (p. 14)</span></blockquote>
<p>“Por certo que sim — responde Soravelle, após um breve silêncio. — Mesmo as irmãs mais desconfiadas vão concordar, esse é o desejo de Lena. A resposta para o mal que nos cerceia, a raiz da ameaça, está no Jardim de Outrora. Cuidem bem da flor-luz, e ela cuidará de vocês. Ela é frágil como a esperança, mas também generosa e teimosa como a vida. Que ela os leve ao jardim. E que o jardim não os devore.”</p>
<p>Comércio local (p. 14): Itens mágicos de cura são relativamente abundantes — parte do comércio local se destina a fornecer poções para outras localidades, e podem ser comprados com 10% de desconto. A cidade não comercializa armas, armaduras e outros equipamentos de combate, mas outros tipos de itens estão disponíveis por seu preço padrão.</p>
<h3>Cena 3 — Infância Profanada (p. 14–16)</h3>
<p>${ACTOR_UUID('fld24InfanciaPro')}{Infância Profanada} — ${ACTOR_UUID('fld24CriancaSolo')}{Criança do Solo Mudo x1d6}: o enxame dispersa quando os personagens causam 70 pontos de dano acumulados (50 na versão de encontro da Parte 3, p. 17). No início da rodada, cada personagem faz um teste de Vontade (CD 20); no turno das crianças, cada personagem perde 3d6 pontos de vida e fica fraco (Fortitude CD 20 evita). Habilidades mágicas de cura causam dano em vez de curar.</p>
<p><strong>Perícias Úteis (p. 16):</strong> Percepção ou Religião CD 18 (identifica um elemento de cenário); Misticismo CD 20 (percebe a deturpação fullgori); Misticismo ou Religião CD 25 (identifica as criaturas); Acrobacia ou Reflexos CD 20 (reduz à metade o dano automático da rodada).</p>
<h3>Elementos de Cenário: Vila (p. 16)</h3>
<ul>
  <li><strong>Altares de Semeadura.</strong> Existem 1d6+2 altares, cada um pode ser utilizado uma única vez.</li>
  <li><strong>Cordões de Bonecas.</strong> Existem 1d6+2 bonecas.</li>
  <li><strong>Poço Consagrado.</strong> Com uma ação completa, um personagem pode extrair um balde de água benta e espalhar seu conteúdo sobre as crianças, causando 4d6 pontos de dano de luz.</li>
</ul>
<p><strong>Conclusão (p. 16):</strong> quando desaparecem, as crianças fullgori deixam 2d6 estilhas de cristal dourado. Após a batalha, todos os devotos presentes na cena ficam imediatamente fatigados — inclusive todas as clérigas de Lena, impossibilitadas de usar suas curas. Quem protegeu todas as devotas recebe o efeito da magia Proteção Divina (+2 em testes de resistência) até o fim da aventura.</p>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;font-style:italic">Crianças do solo mudo: amaldiçoadas, porém fofinhas.<br /><span style="font-weight:bold;color:#006400">— Fúlgor dos Deuses — Edição 24 (RT20-024), p. 16</span></blockquote>`
  }
];

JOURNAL_PAGES.push(
  {
    _id: 'fld24Pg4Part3001',
    name: '4. PARTE 3: Jardim de Outrora',
    sort: 400000,
    content: `<h2>PARTE 3: Jardim de Outrora (p. 17–21)</h2>
<h3>Cena 1 — Rumo ao Jardim (p. 17)</h3>
<p>A trilha até o Jardim é percorrida agora com um bônus de +5 oferecido pela flor-luz. A tabela ${TABLE_UUID('fld24TabEnc1d8AB')}{Encontros Aleatórios (1d8)} acrescenta os encontros 7 e 8 (p. 17–18): <em>Crianças do Solo Mudo</em> — Criaturas. Criança do solo mudo x1d6 (p. 28) — e <em>Infância Profanada</em>, dispersadas quando sofrem 50 pontos de dano (p. 17).</p>
<h3>Cena 2 — Virtudes de Lena (p. 17–19)</h3>
<p>${ACTOR_UUID('fld24TresVirtude')}{As Três Virtudes de Lena}: o portão exige três ações distintas, cada uma representando compaixão, coragem e renúncia. Cada etapa exige dois testes (CD 20); certas ações contam como sucessos automáticos; cada personagem contribui com um teste ou ação por etapa e todos precisam de pelo menos uma contribuição bem-sucedida. Com 2 falhas antes de 2 sucessos, todos perdem 2d6 PV e 1d6 PM (ou têm um encontro da tabela 1d6, p. 7) e a etapa deve ser reiniciada. Falhar em manter votos aqui custa 5 PM permanentes.</p>
<p>A flor-luz atua como chave, mas a abertura também exige algum outro procedimento (p. 18, teste de Misticismo CD 22).</p>
<h3>Cena 3 — Palavras de Sofrimento (p. 19–20)</h3>
<p>Criaturas. Emissária Deturpada (p. 27) — role 1d4+2 perguntas: são quantas a Emissária responde antes de desfalecer (p. 19). Ficha: ${ACTOR_UUID('fld24EmissariaDe')}{Emissária Deturpada}.</p>
<h3>Elementos de Cenário: Jardim de Outrora (p. 20)</h3>
<ul>
  <li><strong>Coração Tumoral.</strong> No centro do jardim, uma árvore sagrada consumida pelo Fullgor foi transformada em uma massa pulsante. A Emissária pode usar uma ação padrão para absorver energia do tumor e recuperar 50 PV. Destruir a árvore (redução de dano 5, 30 PV) evita esse uso.</li>
  <li><strong>Lápides de Mártires.</strong> 1d6 velhas lápides encantadas guardam fragmentos da fé de Lena. Um personagem que toca uma delas com respeito (ação completa) cura 12 pontos de vida, ou recebe +2 em testes de resistência até o fim da cena. Cada lápide pode ser usada uma única vez.</li>
  <li><strong>Chuva de Pólen Cortante.</strong> A cada 1d4 rodadas, dano por armadura: 1d6 / 2d6 / 3d6.</li>
  <li><strong>Flores Sussurrantes.</strong> Pétalas manchadas de púrpura sussurram mentiras profanas aos heróis. A cada rodada, um personagem aleatório faz um teste de Vontade (CD 15).</li>
  <li><strong>Reflexos Deturpados.</strong> Quando a Emissária chega à metade de seus pontos de vida, surgem três cópias ilusórias.</li>
</ul>`
  },
  {
    _id: 'fld24Pg5Part4001',
    name: '5. PARTE 4: O Tumor do Jardim',
    sort: 500000,
    content: `<h2>PARTE 4: O Tumor do Jardim (p. 22–26)</h2>
<h3>Cena 1 — Túneis da Vida Ardente (p. 22–23)</h3>
<p>${ACTOR_UUID('fld24TuneisVidaA')}{Túneis da Vida Ardente}: acumular 10 sucessos, sem limite de falhas; cada teste representa uma rodada e todos os personagens recebem Cura Acelerada 5, acumulando PV temporários até um máximo igual ao dobro do seu nível. A primeira falha aumenta a cura acelerada em +5; as seguintes rolam na tabela ${TABLE_UUID('fld24TabFalhaTun')}{Falhas nos Túneis da Vida Ardente (1d6)}. Condição repetida exige Fortitude (CD 15 + 5 por teste anterior); falhar significa explodir em chamas de luz. O marcador impresso na margem é <strong>ND 9</strong>.</p>
<h3>Cena 2 — Ventre da Luz Profana (p. 23–24)</h3>
<p>Na câmara central, todos os seres vivos — e também os zumbis fullgori — recebem cura acelerada 5. Criaturas. Zumbi fullgori x8 (p. 27) — ${ACTOR_UUID('fld24ZumbisFullg')}{Zumbis Fullgori}. Existem dois zumbis para cada personagem; quando um zumbi é destruído, outro se ergue na rodada seguinte enquanto a emissária não for destruída. Sempre que os PV da Emissária caem abaixo de 20, um ou mais zumbis próximos recorrem à sua habilidade de detonação regenerativa para restaurá-la.</p>
<p>A Emissária não luta, nem faz ataques — ainda assim, apenas sua destruição encerra o pesadelo. Tarefa difícil, pois ela é plena de vida, regenera e cura-se a cada turno. Sua forma imóvel tem 100 pontos de vida, Redução de Dano 5 e Cura Acelerada 10.</p>
<h3>Elementos de Cenário: Câmara Central (p. 23)</h3>
<ul>
  <li><strong>Correntes de Fé.</strong> Cinco correntes douradas, presas às gavinhas que enlaçam a Emissária, brilham com poder divino. Destruí-las exige um ataque bem-sucedido contra Defesa 15, causando pelo menos 10 pontos de dano. Cada corrente destruída reduz a cura acelerada da Emissária em 2 pontos.</li>
  <li><strong>Altares Derretidos.</strong> Quatro antigos altares de Lena, derretidos e distorcidos, estão posicionados nos cantos da câmara. Cada um ainda emana traços da divindade original. Um devoto de Lena pode gastar uma ação completa e fazer um teste de Religião (CD 20) para invocar um milagre menor — todos os personagens recebem +2 cumulativo em seus testes de resistência até o fim do combate. Cada altar pode ser utilizado uma vez.</li>
  <li><strong>Fendas do Ardor.</strong> Uma vez por rodada, Reflexos (CD 20).</li>
</ul>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;font-style:italic">O Fullgor deturpa até mesmo a vontade dos mortos.<br /><span style="font-weight:bold;color:#006400">— Fúlgor dos Deuses — Edição 24 (RT20-024), p. 24</span></blockquote>
<h3>Cena 3 — Escolha das Flores (p. 25–26)</h3>
<p>A flor-luz celestial emana energia positiva benéfica. Mesmo para o olho destreinado, parece óbvio que tornou-se um poderoso item mágico de cura. Cada personagem adquire um benefício entre os seguintes:</p>
<ul>
  <li>${ITEM_UUID('fld24GracaFlorLu')}{Graça da Flor-Luz}. Se for um ser vivo, uma vez por rodada, o personagem pode gastar 1 PM para recuperar 5 PV.</li>
  <li>${ITEM_UUID('fld24VitalFlorLu')}{Vitalidade da Flor-Luz}. O personagem recebe +10 PV e +2 em Fortitude.</li>
  <li>${ITEM_UUID('fld24PurificaFlo')}{Purificação}. Aprende e pode lançar Purificação. Caso já conheça essa magia, seu custo diminui em –1 PM.</li>
  <li>${ITEM_UUID('fld24ProtecaoFlu')}{Proteção da Flur-Luz}. Se for um osteon, pela graça de Lena, torna-se imune a dano de luz.</li>
</ul>
<p><strong>Potencialização:</strong> Personagens devotos de Lena, ou que escolham seguir suas obrigações e restrições daqui em diante, potencializam a bênção recebida: Graça da Flor-Luz recupera 10 PV (em vez de apenas 5), Vitalidade da Flor-Luz fornece o dobro dos benefícios e Purificação reduz o custo de Purificação em –1 PM (cumulativo com outras reduções). Se não é devoto e descumpre as obrigações e restrições, perde o benefício permanentemente.</p>
<p><strong>Recompensas da Aventura (p. 26):</strong> a ${ITEM_UUID('fld24ParcFlorCel')}{Flor-Luz Celestial}, contendo a essência divina da Emissária, passa a ser considerada um parceiro ajudante e médico veterano. Não importando a escolha dos personagens quanto à flor-luz, o grupo é também recompensado pelas clérigas com muitos tesouros (role duas vezes na linha de ND 4 da Tabela 8-1: Tesouro por Nível de Desafio). Destruída, a Emissária e os zumbis deixam 1d6+4 estilhas cristalinas. Todos os personagens chegam ao 5º nível.</p>`
  },
  {
    _id: 'fld24Pg6Npcs0001',
    name: '6. NPCs & Criaturas',
    sort: 600000,
    content: `<h2>NPCs &amp; Criaturas (p. 27–28)</h2>
<h3>Madre Soravelle — sem ficha numérica (p. 27)</h3>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;font-style:italic">“A vida é dom sagrado — mesmo quando nasce entre espinhos e trevas.”<br /><span style="font-weight:bold;color:#800000">— Madre Soravelle (p. 27)</span></blockquote>
<p>Madre Soravelle, sacerdotisa de Lena, é reverenciada em Flor-de-Luna por sua serenidade firme, compaixão inabalável e presença maternal que inspira alívio e respeito. De olhar cansado e doce, cabelos grisalhos em coque limpo e vestes alvas com detalhes em verde e amarelo, é o retrato da ternura em forma de autoridade. Seu toque traz o perfume do primeiro sopro da primavera.</p>
<p>Antes do clero, foi mãe. A perda do filho — tragédia que nunca nomeia, mas associada à antiga Praga sem Nome — levou-a a consagrar-se à Deusa da Vida. Desde então, dedica-se a curar corpos e almas: cultiva jardins de convalescença, assiste partos, acolhe órfãos e jamais nega auxílio.</p>
<p>Fiel à doutrina, não empunha armas nem tira vidas, mesmo diante do horror. Contra o Fullgor, decide apoiar os heróis forasteiros com fé e cuidado — escolha que divide o próprio clero. Ela própria conjura curas mágicas sobre todos os personagens feridos durante a luta, restaurando todos seus PVs (p. 12).</p>
<h3>${ACTOR_UUID('fld24EmissariaDe')}{Emissária Deturpada} — Espírito (fullgori) Médio, ND 4 (p. 27)</h3>
<ul>
  <li><strong>Iniciativa</strong> +4, <strong>Percepção</strong> +9, percepção às cegas • <strong>Deslocamento</strong> 9m (6q), voo 18m (12q).</li>
  <li><strong>Defesa</strong> 21, Fort +10, Ref +4, Von +16, cura acelerada 10, redução de dano 5 • <strong>PV</strong> 100.</li>
  <li><strong>Corpo a Corpo</strong> Asas Cortantes +14 (2d6+6 corte, 18).</li>
  <li><strong>Habilidades:</strong> Absorver Energia Positiva (Reação), Asas Cortantes, Chuva de Lágrimas (Completa, recarga padrão), Fullgor pelas Mãos (Movimento), Implorar por Misericórdia.</li>
  <li><strong>For</strong> 0, <strong>Des</strong> 2, <strong>Con</strong> 5, <strong>Int</strong> 3, <strong>Sab</strong> 5, <strong>Car</strong> 6 • <strong>Tesouro</strong> Padrão.</li>
  <li>Campos ausentes no PDF extraído: Pontos de Mana, Perícias, Equipamento, CD de magias, linha de ND dentro do bloco, Imunidades (ver caixa Habilidades Fullgori).</li>
</ul>
<h3>${ACTOR_UUID('fld24ZumbisFullg')}{Zumbis Fullgori} — Morto-vivo (fullgori) Médio, ND 1/2 (p. 28)</h3>
<ul>
  <li><strong>Iniciativa</strong> +3, <strong>Percepção</strong> +1, visão no escuro • <strong>Deslocamento</strong> 9m (6q).</li>
  <li><strong>Defesa</strong> 13, Fort +5, Ref +3, Von +0, imunidade à dano de luz, vulnerabilidade a trevas • <strong>PV</strong> 6.</li>
  <li><strong>Corpo a corpo</strong> Toque fullgori +9 (veja abaixo).</li>
  <li><strong>Habilidades:</strong> Cura Agressiva (1d4 de condições, Fort CD 13 evita), Detonação Regenerativa (Reação), Mortos do Fullgor, Toque Fullgori.</li>
  <li><strong>For</strong> 3, <strong>Des</strong> 1, <strong>Con</strong> 2, <strong>Int</strong> —, <strong>Sab</strong> –1, <strong>Car</strong> –1 • <strong>Tesouro</strong> Nenhum.</li>
</ul>
<h3>${ACTOR_UUID('fld24CriancaSolo')}{Criança do Solo Mudo} — Espírito (fullgori) Pequeno, ND 1/2 (p. 28)</h3>
<ul>
  <li><strong>Defesa</strong> 13, Fort +0, Ref +5, Von +3, vulnerabilidade a fogo • <strong>PV</strong> 6 • <strong>Deslocamento</strong> 6m (4q), voo 9m (6q).</li>
  <li><strong>Habilidades:</strong> Prantos Desesperantes (Livre, Von CD 13), Semente do Fullgor, Toque do Solo Mudo (Padrão, 3d6 e fraco, Fort CD 13 evita).</li>
  <li><strong>For</strong> –2, <strong>Des</strong> 0, <strong>Con</strong> 1, <strong>Int</strong> —, <strong>Sab</strong> –1, <strong>Car</strong> 1 • <strong>Tesouro</strong> Nenhum.</li>
  <li>A ficha não traz linha de Iniciativa, de Percepção, de Pontos de Mana, de Perícias, de Equipamento nem CD de magias.</li>
</ul>
<h3>Habilidades Fullgori (caixa compartilhada, p. 28)</h3>
<p>Todos os fullgori partilham as seguintes habilidades.</p>
<ul>
  <li><strong>Teofagia.</strong> Quando um fullgori causa dano a um devoto, o devoto perde 1 PM por patamar do fullgori. Se o devoto for reduzido a 0 PM dessa forma, perde acesso a todos os seus poderes concedidos e às magias fornecidas por sua divindade por 24 horas.</li>
  <li><strong>Imunidades.</strong> Fullgori são imunes a acertos críticos, cansaço, metabolismo, metamorfose e paralisia.</li>
</ul>`
  },
  {
    _id: 'fld24Pg7Desaf001',
    name: '7. Desafios, tabelas e cenas de apoio',
    sort: 700000,
    content: `<h2>Desafios, tabelas e cenas de apoio</h2>
<h3>Contadores dos desafios</h3>
<ul>
  <li>${ACTOR_UUID('fld24PerfumePeri')}{Perfume e Perigo} (p. 7): CD 20, três sucessos; falha total custa 2d6 PV e 1d6 PM e reinicia o teste.</li>
  <li>${ACTOR_UUID('fld24AntesQuedaA')}{Antes da Queda} (p. 9): 10 sucessos no máximo em 4 rodadas.</li>
  <li>${ACTOR_UUID('fld24ConcilioMae')}{Concílio das Mães} (p. 12–13): 4 sucessos antes de 4 falhas, com efeitos escalonados.</li>
  <li>${ACTOR_UUID('fld24TresVirtude')}{As Três Virtudes de Lena} (p. 18–19): 3 etapas × 2 testes (CD 20); 2 falhas antes de 2 sucessos reiniciam a etapa.</li>
  <li>${ACTOR_UUID('fld24TuneisVidaA')}{Túneis da Vida Ardente} (p. 22–23): 10 sucessos, sem limite de falhas, Cura Acelerada 5.</li>
  <li>${ACTOR_UUID('fld24InfanciaPro')}{Infância Profanada} (p. 15–16): 70 pontos de dano acumulados (50 na versão de encontro, p. 17).</li>
</ul>
<h3>Tabelas de rolagem</h3>
<ul>
  <li>${TABLE_UUID('fld24TabEnc1d6AB')}{Encontros Aleatórios (1d6)} — p. 7, 6 resultados.</li>
  <li>${TABLE_UUID('fld24TabEnc1d8AB')}{Encontros Aleatórios (1d8)} — p. 18, 8 resultados.</li>
  <li>${TABLE_UUID('fld24TabCuraAgrA')}{Cura Agressiva (1d4)} — p. 28, 4 resultados (condições dos Zumbis Fullgori).</li>
  <li>${TABLE_UUID('fld24TabFalhaTun')}{Falhas nos Túneis da Vida Ardente (1d6)} — p. 23, 6 resultados.</li>
</ul>
<h3>Rolagens embutidas sem tabela</h3>
<ul>
  <li>1d4+2 perguntas (quantas a Emissária responde antes de desfalecer) — p. 19.</li>
  <li>1d6 lápides de mártires — p. 20; 1d6+2 altares de semeadura e 1d6+2 cordões de bonecas — p. 16.</li>
  <li>1d6 criança do solo mudo por grupo — p. 17; 2d6 estilhas douradas — p. 16; 1d6+4 estilhas cristalinas — p. 25.</li>
  <li>1d4 rodadas (Luz Mentirosa, p. 10; Chuva de Pólen Cortante, p. 20); 2d6 PV e 1d6 PM (p. 7 e p. 18).</li>
</ul>
<h3>Alvos destrutíveis e recursos de cenário com estado</h3>
<ul>
  <li><strong>Coração Tumoral (p. 20):</strong> redução de dano 5, 30 PV; destruí-lo evita que a Emissária recupere 50 PV com uma ação padrão.</li>
  <li><strong>Correntes de Fé (p. 23):</strong> cinco correntes, Defesa 15 e 10 pontos de dano cada; cada corrente reduz a cura acelerada da Emissária em 2 pontos.</li>
  <li><strong>Lápides de Mártires (p. 20):</strong> 1d6 lápides, cura 12 PV ou +2 em resistências, uso único.</li>
  <li><strong>Altares Derretidos (p. 23):</strong> quatro altares, Religião CD 20, +2 cumulativo em resistências, uso único.</li>
  <li><strong>Pilares de Videira Dourada (p. 10):</strong> Força CD 15 ou ataque com 20 pontos de dano causa 4d6 de impacto na Emissária.</li>
  <li><strong>Poço Consagrado (p. 16):</strong> ação completa, 4d6 pontos de dano de luz nas crianças.</li>
</ul>
<p>Ferramenta de mesa: ${MACRO_UUID}{O Jardim e o Tumor — Contadores &amp; Tabelas (Edição 24)}.</p>`
  }
);

async function injectJournals() {
  console.log('\n--- Injetando Diário da Edição 24 em rt20-024-diarios ---');
  const db = await openHierarchicalPack('rt20-024-diarios');

  const journalDoc = {
    _id: JOURNAL_ID,
    name: 'Fúlgor dos Deuses — Edição 24: O Jardim e o Tumor',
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
// 3. TABELAS DE ROLAGEM (rt20-024-tabelas)
// ============================================================================

const TABLES = [
  {
    id: 'fld24TabEnc1d6AB',
    name: 'Encontros Aleatórios (1d6) — Edição 24',
    formula: '1d6',
    img: SYSTEM_ICONS + 'poderes/ameacas/voz-da-natureza.webp',
    description:
      '<p>Tabela impressa em Fúlgor dos Deuses — Edição 24 (RT20-024), p. 7: <em>Encontros Aleatórios (1d6)</em>, 6 resultados. Role um encontro após cada teste do grupo na jornada de Perfume e Perigo (p. 7).</p>' +
      '<p>Fidelidade de extração: no PDF extraído o segundo resultado está impresso como <strong>1</strong>, repetindo o valor do primeiro; a lista numerada dos encontros no mesmo trecho confirma a ordem (p. 7) — o <strong>1</strong> da segunda linha é artefato de extração e nenhum texto de resultado foi alterado.</p>',
    results: [
      { id: 'fld24ResEnc60001', range: [1, 1], name: 'Canções de Ninar Sem Voz' },
      { id: 'fld24ResEnc60002', range: [2, 2], name: 'Campos de Pétalas Cortantes' },
      { id: 'fld24ResEnc60003', range: [3, 3], name: 'Perfume Demasiado Doce' },
      { id: 'fld24ResEnc60004', range: [4, 4], name: 'A Trilha que se Repete' },
      { id: 'fld24ResEnc60005', range: [5, 5], name: 'Vozes no Espelho D’Água' },
      { id: 'fld24ResEnc60006', range: [6, 6], name: 'O Cervo Dourado' }
    ]
  },
  {
    id: 'fld24TabEnc1d8AB',
    name: 'Encontros Aleatórios (1d8) — Edição 24',
    formula: '1d8',
    img: SYSTEM_ICONS + 'poderes/ameacas/voz-da-natureza.webp',
    description:
      '<p>Tabela impressa em Fúlgor dos Deuses — Edição 24 (RT20-024), p. 18: <em>Encontros Aleatórios (1d8)</em>, 8 resultados, usada na Cena 1 da Parte 3 (Rumo ao Jardim).</p>' +
      '<p>Fidelidade de extração: o título diz <strong>(1d8)</strong> e há 8 linhas, mas o cabeçalho da coluna está impresso <strong>1d6</strong> no PDF extraído (provável erro da edição), e duas linhas aparecem como <strong>1</strong>. Reproduzido como está.</p>',
    results: [
      { id: 'fld24ResEnc80001', range: [1, 1], name: 'Canções de Ninar Sem Voz' },
      { id: 'fld24ResEnc80002', range: [2, 2], name: 'Campos de Pétalas Cortantes' },
      { id: 'fld24ResEnc80003', range: [3, 3], name: 'Perfume Demasiado Doce' },
      { id: 'fld24ResEnc80004', range: [4, 4], name: 'A Trilha que se Repete' },
      { id: 'fld24ResEnc80005', range: [5, 5], name: 'Vozes no Espelho D’Água' },
      { id: 'fld24ResEnc80006', range: [6, 6], name: 'O Cervo Dourado' },
      { id: 'fld24ResEnc80007', range: [7, 7], name: 'Crianças do Solo Mudo' },
      { id: 'fld24ResEnc80008', range: [8, 8], name: 'Infância Profanada' }
    ]
  },
  {
    id: 'fld24TabCuraAgrA',
    name: 'Cura Agressiva (1d4) — Edição 24',
    formula: '1d4',
    img: SYSTEM_ICONS + 'poderes/classes/combatentes/cura-pelas-maos.webp',
    description:
      '<p>Habilidade dos Zumbis Fullgori (Fúlgor dos Deuses — Edição 24, p. 28): <em>Se a criatura receber mais PV temporários após esse limite, role 1d4. A criatura recebe a condição indicada (Fort CD 13 evita).</em> Complemento: <em>Se sofrer duas vezes a mesma condição, a criatura explode em energia positiva e morre automaticamente.</em></p>',
    results: [
      { id: 'fld24ResCura0001', range: [1, 1], name: '1 — apavorado', text: 'apavorado' },
      { id: 'fld24ResCura0002', range: [2, 2], name: '2 — cego', text: 'cego' },
      { id: 'fld24ResCura0003', range: [3, 3], name: '3 — debilitado', text: 'debilitado' },
      { id: 'fld24ResCura0004', range: [4, 4], name: '4 — lento', text: 'lento' }
    ]
  },
  {
    id: 'fld24TabFalhaTun',
    name: 'Falhas nos Túneis da Vida Ardente (1d6) — Edição 24',
    formula: '1d6',
    img: SYSTEM_ICONS + 'magias/tentaculos-de-trevas.webp',
    description:
      '<p>Efeitos de Falhas de Túneis da Vida Ardente (Fúlgor dos Deuses — Edição 24, p. 23): <em>Falhas seguintes. Role 1d6.</em> Cada falha afeta apenas o personagem que fez o teste.</p>' +
      '<p>Fidelidade: o PDF traz a linha <strong>1-2</strong> como um único resultado; ela é materializada nas faces 1 e 2 para cobrir os seis resultados do 1d6, com o texto verbatim repetido.</p>',
    results: [
      {
        id: 'fld24ResFalha001',
        range: [1, 1],
        name: '1-2',
        text:
          'O personagem é imobilizado pelos tentáculos, os demais precisam libertá-lo. Os testes seguintes de todos sofrem penalidade de –2.'
      },
      {
        id: 'fld24ResFalha002',
        range: [2, 2],
        name: '1-2',
        text:
          'O personagem é imobilizado pelos tentáculos, os demais precisam libertá-lo. Os testes seguintes de todos sofrem penalidade de –2.'
      },
      {
        id: 'fld24ResFalha003',
        range: [3, 3],
        name: '3',
        text: 'A luz é intensa demais. O personagem fica cego até deixar os túneis.'
      },
      {
        id: 'fld24ResFalha004',
        range: [4, 4],
        name: '4',
        text: 'Os músculos incham, tornam difícil mover-se. O personagem fica lento até deixar os túneis.'
      },
      {
        id: 'fld24ResFalha005',
        range: [5, 5],
        name: '5',
        text: 'O coração acelera, bate como um tambor de guerra. O personagem fica apavorado até deixar os túneis.'
      },
      {
        id: 'fld24ResFalha006',
        range: [6, 6],
        name: '6',
        text: 'O calor da energia positiva se torna insuportável. O personagem fica debilitado até deixar os túneis.'
      }
    ]
  }
];

async function injectTables() {
  console.log('\n--- Injetando Tabelas de Rolagem da Edição 24 em rt20-024-tabelas ---');
  const db = await openHierarchicalPack('rt20-024-tabelas');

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
        description: `<p>${r.text || r.name}</p>`,
        text: r.text || r.name,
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
// 4. PARCEIROS & BENEFÍCIOS (rt20-024-poderes)
// ============================================================================

const ITENS_FLOR_LUZ = [
  {
    _id: 'fld24ParcFlorLuz',
    name: 'Parceiro: Flor-Luz (Médico Iniciante)',
    img: SYSTEM_ICONS + 'itens/itens-magicos/simbolo-abencoado.webp',
    subtipo: 'parceiro',
    ativacao: { execucao: 'passive', custo: 0 },
    description: `<p><strong>Parceiro médico iniciante (Fúlgor dos Deuses — Edição 24, p. 14):</strong> A flor-luz atua como um parceiro médico iniciante.</p>
<ul>
  <li>Bônus de jornada: a trilha até o Jardim é percorrida agora com um bônus de +5 oferecido pela flor-luz (p. 17).</li>
  <li>Chave do portão: A flor-luz atua como chave, mas a abertura também exige algum outro procedimento (p. 18, Misticismo CD 22).</li>
</ul>
<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;font-style:italic">“Cuidem bem da flor-luz, e ela cuidará de vocês. Ela é frágil como a esperança, mas também generosa e teimosa como a vida.”<br /><span style="font-weight:bold;color:#800000">— Madre Soravelle (p. 14)</span></blockquote>
<p><em>Pendência registrada:</em> a categoria de parceiro “médico iniciante” é definida nas regras básicas de Tormenta20; o PDF de RT20-024 não repete a tabela de benefícios da categoria.</p>`
  },
  {
    _id: 'fld24ParcFlorCel',
    name: 'Parceiro: Flor-Luz Celestial (Ajudante e Médico Veterano)',
    img: SYSTEM_ICONS + 'itens/itens-magicos/gema-da-luminosidade.webp',
    subtipo: 'parceiro',
    ativacao: { execucao: 'passive', custo: 0 },
    description: `<p><strong>Recompensa da Aventura (Fúlgor dos Deuses — Edição 24, p. 26):</strong> A Flor-Luz Celestial, contendo a essência divina da Emissária, passa a ser considerada um parceiro ajudante e médico veterano.</p>
<ul>
  <li>Com palavras de sabedoria, orientação e conforto, oferece +2 em Conhecimento, Cura e Vontade.</li>
  <li>Seu custo em PM para curar 3d8+3 PV ou remover condição é 1 PM, em vez de 3.</li>
  <li>A flor levita e acompanha o portador, não precisando ser empunhada, nem ocupando nenhum espaço de item vestido.</li>
  <li>Seus benefícios afetam não apenas o portador, mas também qualquer aliado em alcance curto.</li>
</ul>`
  },
  {
    _id: 'fld24GracaFlorLu',
    name: 'Graça da Flor-Luz',
    img: SYSTEM_ICONS + 'poderes/concedidos-vida.webp',
    subtipo: 'bencao',
    ativacao: { execucao: 'free', custo: 1 },
    description: `<p><strong>Benefício da flor-luz celestial (Fúlgor dos Deuses — Edição 24, p. 25):</strong> Se for um ser vivo, uma vez por rodada, o personagem pode gastar 1 PM para recuperar 5 PV.</p>
<p><strong>Potencialização (p. 26):</strong> Personagens devotos de Lena, ou que escolham seguir suas obrigações e restrições daqui em diante, potencializam a bênção recebida: Graça da Flor-Luz recupera 10 PV (em vez de apenas 5). Se não é devoto e descumpre as obrigações e restrições, perde o benefício permanentemente.</p>`
  },
  {
    _id: 'fld24VitalFlorLu',
    name: 'Vitalidade da Flor-Luz',
    img: SYSTEM_ICONS + 'magias/vitalidade-fantasma.webp',
    subtipo: 'bencao',
    ativacao: { execucao: 'passive', custo: 0 },
    description: `<p><strong>Benefício da flor-luz celestial (Fúlgor dos Deuses — Edição 24, p. 26):</strong> O personagem recebe +10 PV e +2 em Fortitude.</p>
<p><strong>Potencialização (p. 26):</strong> Personagens devotos de Lena, ou que escolham seguir suas obrigações e restrições daqui em diante, potencializam a bênção recebida: Vitalidade da Flor-Luz fornece o dobro dos benefícios. Se não é devoto e descumpre as obrigações e restrições, perde o benefício permanentemente.</p>`
  },
  {
    _id: 'fld24PurificaFlo',
    name: 'Purificação (Benefício da Flor-Luz)',
    img: SYSTEM_ICONS + 'magias/purificacao.webp',
    subtipo: 'bencao',
    ativacao: { execucao: 'passive', custo: 0 },
    description: `<p><strong>Benefício da flor-luz celestial (Fúlgor dos Deuses — Edição 24, p. 26):</strong> Aprende e pode lançar Purificação. Caso já conheça essa magia, seu custo diminui em –1 PM.</p>
<p><strong>Potencialização (p. 26):</strong> Personagens devotos de Lena, ou que escolham seguir suas obrigações e restrições daqui em diante, potencializam a bênção recebida: Purificação reduz o custo de Purificação em –1 PM (cumulativo com outras reduções). Se não é devoto e descumpre as obrigações e restrições, perde o benefício permanentemente.</p>`
  },
  {
    _id: 'fld24ProtecaoFlu',
    name: 'Proteção da Flur-Luz',
    img: SYSTEM_ICONS + 'magias/protecao-divina.webp',
    subtipo: 'bencao',
    ativacao: { execucao: 'passive', custo: 0 },
    description: `<p><strong>Benefício da flor-luz celestial (Fúlgor dos Deuses — Edição 24, p. 26):</strong> Se for um osteon, pela graça de Lena, torna-se imune a dano de luz.</p>
<p>Grafia preservada como impressa no PDF: <em>Flur-Luz</em>.</p>`
  }
];

async function injectPowers() {
  console.log('\n--- Injetando Parceiros e Benefícios da Edição 24 em rt20-024-poderes ---');
  const db = await openHierarchicalPack('rt20-024-poderes');

  for (const def of ITENS_FLOR_LUZ) {
    for await (const [oldEffKey] of db.iterator({
      gte: `!items.effects!${def._id}.`,
      lte: `!items.effects!${def._id}.\uffff`
    })) {
      await db.del(oldEffKey);
    }

    const built = buildItem({
      name: def.name,
      type: 'poder',
      img: def.img,
      description: def.description,
      folder: null,
      system: {
        tipo: 'geral',
        subtipo: def.subtipo,
        ativacao: def.ativacao,
        source: FONTE
      }
    });
    built._id = def._id;
    built.img = def.img;
    built.folder = null;
    built._stats = statsHeader;

    await db.put(`!items!${def._id}`, built);
    console.log(`✓ Item "${def.name}" salvo em rt20-024-poderes.`);
  }

  await db.close();
}

// ============================================================================
// 5. MACROS (rt20-024-macros)
// ============================================================================

const MACRO_ID = 'fld24MacroJardim';

const macroScript = `/**
 * O Jardim e o Tumor — RT20-024 (Fúlgor dos Deuses, Edição 24)
 * Rastreador dos contadores de RT20-024 (sucessos, falhas, etapas, dano acumulado,
 * PV da Emissária e Correntes de Fé) e rolagem das tabelas 1d6/1d4 do PDF.
 * Todos os textos são verbatim do digesto da edição. Compatível com Foundry VTT v12, v13 e v14.
 */
const FLAG_KEY = "fullgor24Jardim";

const MECANICAS = {
  jornada: { nome: "Perfume e Perigo", tipo: "sucessos", meta: 3, falhas: 0, tabela: "encontros6", nota: "CD 20, três sucessos" },
  queda: { nome: "Antes da Queda", tipo: "sucessos", meta: 10, falhas: 0, rodadas: 4, nota: "10 sucessos no máximo em 4 rodadas" },
  concilio: { nome: "Concílio das Mães", tipo: "sucessos", meta: 4, falhas: 4, nota: "4 sucessos antes de 4 falhas" },
  virtudes: { nome: "As Três Virtudes de Lena", tipo: "etapas", meta: 2, falhas: 2, etapas: 3, nota: "3 etapas x 2 testes (CD 20)" },
  tuneis: { nome: "Túneis da Vida Ardente", tipo: "sucessos", meta: 10, falhas: 0, tabela: "falhas6", nota: "10 sucessos, sem limite de falhas; Cura Acelerada 5" },
  infancia: { nome: "Infância Profanada", tipo: "dano", meta: 70, falhas: 0, nota: "70 pontos de dano acumulados (50 na versão de encontro)" },
  camara: { nome: "Ventre da Luz Profana", tipo: "pv", meta: 0, falhas: 0, pv: 100, rd: 5, ca: 10, correntes: 5, nota: "100 PV, RD 5, Cura Acelerada 10; 5 Correntes de Fé" }
};

const ENCONTROS_1D6 = [
  "Canções de Ninar Sem Voz",
  "Campos de Pétalas Cortantes",
  "Perfume Demasiado Doce",
  "A Trilha que se Repete",
  "Vozes no Espelho D'Água",
  "O Cervo Dourado"
];

const CURA_1D4 = ["apavorado", "cego", "debilitado", "lento"];

const FALHAS_TUNEIS_1D6 = [
  "O personagem é imobilizado pelos tentáculos, os demais precisam libertá-lo. Os testes seguintes de todos sofrem penalidade de –2.",
  "O personagem é imobilizado pelos tentáculos, os demais precisam libertá-lo. Os testes seguintes de todos sofrem penalidade de –2.",
  "A luz é intensa demais. O personagem fica cego até deixar os túneis.",
  "Os músculos incham, tornam difícil mover-se. O personagem fica lento até deixar os túneis.",
  "O coração acelera, bate como um tambor de guerra. O personagem fica apavorado até deixar os túneis.",
  "O calor da energia positiva se torna insuportável. O personagem fica debilitado até deixar os túneis."
];

const FALHAS = {
  jornada: [
    "Falha total: os personagens tomam caminhos errados ou são detidos por obstáculos. Todos perdem 2d6 PV e 1d6 PM e o teste estendido recomeça."
  ],
  queda: [
    "Sem os 10 sucessos em 4 rodadas, a transformação da Emissária acontece e a luta inicia sem qualquer preparo."
  ],
  concilio: [
    "Primeira falha. Uma jovem acólita, tomada pelo medo, acusa os heróis de trazer infecção a este solo sagrado.",
    "Segunda falha. Uma clériga rompe em prantos e abandona o templo, chamando os heróis de “assassinos disfarçados”. A CD dos testes seguintes aumenta em +5.",
    "Terceira falha. Uma flor-luz consagrada começa a murchar diante dos olhos de todos, demonstrando tristeza da deusa. Todos os personagens perdem 1d6 PM.",
    "Quarta falha. Uma anciã ergue uma oração de condenação e incita um motim. O templo vira caos, interrompendo o ritual de debate. O teste estendido falha completamente, exigindo tributo apropriado (no valor mínimo de T$ 400) para ser repetido."
  ],
  virtudes: [
    "Com 2 falhas antes de 2 sucessos, os personagens perdem 2d6 PV e 1d6 PM (ou têm um encontro rolado ou escolhido na tabela Encontros Aleatórios (1d6), p. 7). A etapa deve ser reiniciada."
  ],
  tuneis: [
    "Primeira falha. A cura acelerada aumenta em +5. Caso já tenha PV temporários máximos, sofre um dos efeitos de falhas seguintes.",
    "Falhas seguintes: role 1d6 na tabela de Falhas nos Túneis da Vida Ardente."
  ],
  infancia: [],
  camara: []
};

const SUCESSOS = {
  jornada: ["Teste estendido concluído (CD 20, três sucessos): o grupo chega a Flor-de-Luna."],
  queda: ["A Emissária Deturpada estará surpreendida na primeira rodada do combate."],
  concilio: [
    "Primeiro sucesso. Uma das devotas, antes hostil, se aproxima para oferecer água e frutas aos heróis. Pequenos gestos de acolhimento começam a surgir.",
    "Segundo sucesso. Uma luz tênue brilha ao redor da flor-luz consagrada. As chagas de um aldeão próximo fecham espontaneamente. O clima espiritual suaviza.",
    "Terceiro sucesso. Uma sacerdotisa das mais respeitadas, até então silenciosa, declara em voz firme que viu a verdade nos olhos dos heróis. A CD dos testes seguintes reduz em –5.",
    "Quarto sucesso. Uma flor-luz desabrocha completamente, sua luz dançando com vida própria. Madre Soravelle sorri, disposta a revelar o Jardim de Outrora."
  ],
  virtudes: ["Etapa vencida: dois testes bem-sucedidos (CD 20) liberam a próxima virtude."],
  tuneis: ["10 sucessos: o grupo atravessa a rede de túneis e alcança a câmara central."],
  infancia: ["70 pontos de dano: as crianças dispersam e desaparecem (2d6 estilhas de cristal dourado)."],
  camara: ["Apenas sua destruição encerra o pesadelo."]
};

function metaDe(cfg) {
  return cfg.meta || 1;
}

function estadoAtual() {
  const bruto = game.user.getFlag("world", FLAG_KEY) || {};
  const mech = MECANICAS[bruto.mech] ? bruto.mech : "jornada";
  const base = MECANICAS[mech];
  return {
    mech: mech,
    suc: Number(bruto.suc || 0),
    fal: Number(bruto.fal || 0),
    etapa: Number(bruto.etapa || 1),
    dano: Number(bruto.dano || 0),
    pv: Number(bruto.pv === undefined ? base.pv || 0 : bruto.pv),
    correntes: Number(bruto.correntes === undefined ? base.correntes || 0 : bruto.correntes)
  };
}

function marcadores(atual, max) {
  let saida = "";
  for (let i = 0; i < max; i++) saida += i < atual ? "[x] " : "[ ] ";
  return saida;
}

function resumoTexto(p) {
  const cfg = MECANICAS[p.mech];
  let linha = "<strong>" + cfg.nome + "</strong>";
  if (cfg.tipo === "sucessos") {
    linha += " — Sucessos: " + p.suc + "/" + cfg.meta + " " + marcadores(p.suc, cfg.meta);
    if (cfg.falhas) linha += " · Falhas: " + p.fal + "/" + cfg.falhas + " " + marcadores(p.fal, cfg.falhas);
    if (cfg.rodadas) linha += " · Limite: " + cfg.rodadas + " rodadas";
  } else if (cfg.tipo === "etapas") {
    linha += " — Etapa " + p.etapa + "/" + cfg.etapas + " · Sucessos: " + p.suc + "/" + cfg.meta +
      " " + marcadores(p.suc, cfg.meta) + " · Falhas: " + p.fal + "/" + cfg.falhas + " " + marcadores(p.fal, cfg.falhas);
  } else if (cfg.tipo === "dano") {
    linha += " — Dano acumulado: " + p.dano + "/" + cfg.meta;
  } else {
    linha += " — PV da Emissária: " + p.pv + "/" + cfg.pv + " · Correntes de Fé: " + p.correntes + "/" + cfg.correntes +
      " · Cura Acelerada: " + (cfg.ca - (cfg.correntes - p.correntes) * 2);
  }
  return linha + "<br /><small>" + cfg.nota + "</small>";
}

function opcoesHtml(p) {
  let html = "";
  for (const chave of Object.keys(MECANICAS)) {
    html += "<option value='" + chave + "'" + (chave === p.mech ? " selected" : "") + ">" +
      MECANICAS[chave].nome + "</option>";
  }
  return html;
}

function conteudoDialogo(p) {
  return "<form>" +
    "<p>" + resumoTexto(p) + "</p>" +
    "<p><label>Desafio: <select name='fullgor24Mech'>" + opcoesHtml(p) + "</select></label></p>" +
    "<p><label>Pontos (dano acumulado / PV perdidos): <input type='number' name='fullgor24Valor' value='1' min='0' step='1' style='width:5em' /></label></p>" +
    "<p><small>Perfume e Perigo, Antes da Queda, Concílio das Mães, As Três Virtudes de Lena, Túneis da Vida Ardente, " +
    "Infância Profanada e Ventre da Luz Profana (RT20-024, p. 7–25).</small></p>" +
    "</form>";
}

async function publicar(texto) {
  await ChatMessage.create({
    content: "<div style='border:2px solid #1b5e20;padding:8px;border-radius:6px;'>" + texto + "</div>"
  });
}

function raizDoFormulario(form) {
  if (!form) return null;
  if (form.querySelector) return form;
  if (form[0] && form[0].querySelector) return form[0];
  return null;
}

function lerCampo(form, nome, atual) {
  const raiz = raizDoFormulario(form);
  if (!raiz) return atual;
  const campo = raiz.querySelector("[name='" + nome + "']");
  return campo ? campo.value : atual;
}

async function acao(tipo, form) {
  const p = estadoAtual();
  const escolhido = lerCampo(form, "fullgor24Mech", p.mech);
  if (escolhido !== p.mech && MECANICAS[escolhido]) {
    p.mech = escolhido;
    p.suc = 0;
    p.fal = 0;
    p.etapa = 1;
    p.dano = 0;
    p.pv = MECANICAS[escolhido].pv || 0;
    p.correntes = MECANICAS[escolhido].correntes || 0;
    await publicar("<p>Desafio alterado para <strong>" + MECANICAS[escolhido].nome + "</strong> — contadores zerados.</p>");
  }
  const cfg = MECANICAS[p.mech];

  if (tipo === "zero") {
    await game.user.setFlag("world", FLAG_KEY, {
      mech: p.mech, suc: 0, fal: 0, etapa: 1, dano: 0,
      pv: cfg.pv || 0, correntes: cfg.correntes || 0
    });
    await publicar("<p><strong>" + cfg.nome + "</strong>: contadores zerados.</p>");
    return;
  }

  if (tipo === "tabela") {
    const dado = cfg.tabela === "cura4" ? "1d4" : "1d6";
    const rolagem = await new Roll(dado).evaluate();
    if (rolagem.toMessage) await rolagem.toMessage({ flavor: cfg.nome + " — " + dado });
    const total = rolagem.total;
    let texto = "<p><strong>" + cfg.nome + " — " + dado + ": " + total + "</strong></p>";
    if (cfg.tabela === "encontros6") texto += "<p>Encontro: <strong>" + ENCONTROS_1D6[total - 1] + "</strong></p>";
    else if (cfg.tabela === "falhas6") texto += "<p>" + FALHAS_TUNEIS_1D6[total - 1] + "</p>";
    else texto += "<p>Cura Agressiva (Fort CD 13 evita): <strong>" + CURA_1D4[total - 1] + "</strong></p>";
    await publicar(texto);
    return;
  }

  if (tipo === "corrente") {
    if (cfg.tipo !== "pv") {
      await publicar("<p>Correntes de Fé existem apenas em <em>Ventre da Luz Profana</em> (p. 23).</p>");
      return;
    }
    p.correntes = Math.max(0, p.correntes - 1);
    await game.user.setFlag("world", FLAG_KEY, p);
    await publicar("<p>" + resumoTexto(p) + "</p><p>Cada corrente destruída reduz a cura acelerada da Emissária em 2 pontos.</p>");
    return;
  }

  if (tipo === "dano") {
    const valor = Number(lerCampo(form, "fullgor24Valor", 0)) || 0;
    if (cfg.tipo === "pv") {
      p.pv = Math.max(0, p.pv - valor);
      await game.user.setFlag("world", FLAG_KEY, p);
      let textoPv = "<p>" + resumoTexto(p) + "</p><p>Dano aplicado à Emissária: " + valor + ".</p>";
      if (p.pv <= 0) textoPv += "<p style='color:#1b5e20'><strong>Apenas sua destruição encerra o pesadelo.</strong></p>";
      else if (p.pv < 20) textoPv += "<p style='color:#b71c1c'>Abaixo de 20 PV: um ou mais zumbis próximos recorrem à detonação regenerativa para restaurá-la.</p>";
      await publicar(textoPv);
      return;
    }
    if (cfg.tipo !== "dano") {
      await publicar("<p>Registro de dano acumulado vale apenas em <em>Infância Profanada</em> (p. 15–16).</p>");
      return;
    }
    p.dano = Math.min(cfg.meta, p.dano + valor);
    await game.user.setFlag("world", FLAG_KEY, p);
    let textoDano = "<p>" + resumoTexto(p) + "</p>";
    if (p.dano >= cfg.meta) textoDano += "<p style='color:#1b5e20'><strong>As crianças dispersam e desaparecem.</strong></p>";
    await publicar(textoDano);
    return;
  }

  if (tipo === "fal") {
    if (!cfg.falhas) {
      await publicar("<p><strong>" + cfg.nome + "</strong> não usa contador de falhas (" + cfg.nota + ").</p>");
      return;
    }
    p.fal = Math.min(cfg.falhas, p.fal + 1);
    await game.user.setFlag("world", FLAG_KEY, p);
    let textoFal = "<p>" + resumoTexto(p) + "</p>";
    const lista = FALHAS[p.mech] || [];
    const linha = lista[Math.min(p.fal, lista.length) - 1];
    if (linha) textoFal += "<p><strong>Falha " + p.fal + ":</strong> " + linha + "</p>";
    if (cfg.tipo === "etapas" && p.fal >= cfg.falhas) {
      p.suc = 0;
      p.fal = 0;
      await game.user.setFlag("world", FLAG_KEY, p);
      textoFal += "<p style='color:#b71c1c'><strong>A etapa deve ser reiniciada.</strong></p>";
    } else if (p.fal >= cfg.falhas) {
      textoFal += "<p style='color:#b71c1c'><strong>Falha total.</strong></p>";
    }
    await publicar(textoFal);
    return;
  }

  p.suc = Math.min(metaDe(cfg), p.suc + 1);
  await game.user.setFlag("world", FLAG_KEY, p);
  let texto = "<p>" + resumoTexto(p) + "</p>";
  const listaSuc = SUCESSOS[p.mech] || [];
  const linhaSuc = listaSuc[Math.min(p.suc, listaSuc.length) - 1];
  if (linhaSuc) texto += "<p>" + linhaSuc + "</p>";
  if (p.suc >= metaDe(cfg)) {
    if (cfg.tipo === "etapas" && p.etapa < cfg.etapas) {
      p.etapa += 1;
      p.suc = 0;
      p.fal = 0;
      await game.user.setFlag("world", FLAG_KEY, p);
      texto += "<p style='color:#1b5e20'><strong>Etapa " + p.etapa + "/" + cfg.etapas + " liberada.</strong></p>";
    } else {
      texto += "<p style='color:#1b5e20'><strong>Desafio superado!</strong></p>";
    }
  }
  await publicar(texto);
}

const dialogoHtml = conteudoDialogo(estadoAtual());

if (foundry && foundry.applications && foundry.applications.api && foundry.applications.api.DialogV2) {
  foundry.applications.api.DialogV2.wait({
    window: { title: "O Jardim e o Tumor — Contadores & Tabelas (Edição 24)" },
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
        action: "dano",
        icon: "fas fa-heart-crack",
        label: "Aplicar Pontos",
        callback: function (event, button) {
          return acao("dano", button ? button.form : null);
        }
      },
      {
        action: "corrente",
        icon: "fas fa-link-slash",
        label: "Corrente destruída",
        callback: function (event, button) {
          return acao("corrente", button ? button.form : null);
        }
      },
      {
        action: "tabela",
        icon: "fas fa-dice-d6",
        label: "Rolar tabela",
        callback: function (event, button) {
          return acao("tabela", button ? button.form : null);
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
    title: "O Jardim e o Tumor — Contadores & Tabelas (Edição 24)",
    content: dialogoHtml,
    buttons: {
      suc: { icon: "<i class='fas fa-plus'></i>", label: "+ Sucesso", callback: function (html) { return acao("suc", html); } },
      fal: { icon: "<i class='fas fa-minus'></i>", label: "+ Falha", callback: function (html) { return acao("fal", html); } },
      dano: { icon: "<i class='fas fa-heart-crack'></i>", label: "Aplicar Pontos", callback: function (html) { return acao("dano", html); } },
      corrente: { icon: "<i class='fas fa-link-slash'></i>", label: "Corrente destruída", callback: function (html) { return acao("corrente", html); } },
      tabela: { icon: "<i class='fas fa-dice-d6'></i>", label: "Rolar tabela", callback: function (html) { return acao("tabela", html); } },
      zero: { icon: "<i class='fas fa-rotate-left'></i>", label: "Zerar", callback: function (html) { return acao("zero", html); } }
    },
    default: "suc"
  }).render(true);
}
`;

async function injectMacros() {
  console.log('\n--- Injetando Macro da Edição 24 em rt20-024-macros ---');
  const db = await openHierarchicalPack('rt20-024-macros');

  const macroDoc = {
    _id: MACRO_ID,
    name: 'O Jardim e o Tumor — Contadores & Tabelas (Edição 24)',
    type: 'script',
    folder: null,
    sort: 500000,
    img: SYSTEM_ICONS + 'magias/selo-de-mana.webp',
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
  console.log('='.repeat(80));
  console.log('🚀 INICIANDO INJEÇÃO CANÔNICA DE FÚLGOR DOS DEUSES — EDIÇÃO 24 (O JARDIM E O TUMOR)');
  console.log('='.repeat(80));

  await injectThreats();
  await injectJournals();
  await injectTables();
  await injectPowers();
  await injectMacros();

  console.log('='.repeat(80));
  console.log('🎉 INJEÇÃO DA EDIÇÃO 24 CONCLUÍDA COM SUCESSO NOS COMPÊNDIOS HIERÁRQUICOS!');
  console.log('='.repeat(80) + '\n');
}

if (require.main === module) {
  runAll().catch(err => {
    console.error('❌ Falha na injeção da Edição 24:', err);
    process.exit(1);
  });
}

module.exports = { runAll, injectThreats, injectJournals, injectTables, injectPowers, injectMacros };
