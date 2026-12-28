#!/usr/bin/env node
/**
 * Diários estruturados v3.2.1 para PUB-HEROIS-DE-ARTON (Foundry VTT v13).
 * 5 Diários interligados via hubNav, tema claro/escuro RGBA, rodapés ← →,
 * grades multi-colunas e 100% de links @UUID cobrindo todos os documentos.
 * Zero dumps brutos do PDF (Regra 20 / Gate D11).
 */

const { escapeHtml } = require('./helpers');
const {
  JOURNAL_NAMES,
  jLink,
  styledTable,
  gridLinks,
  callout,
  sectionH2,
  pageWrap
} = require('./journal-theme');

const ESCOLA_LABELS = {
  abj: 'Abjuração',
  adv: 'Adivinhação',
  con: 'Convocação',
  enc: 'Encantamento',
  evo: 'Evocação',
  ilu: 'Ilusão',
  nec: 'Necromancia',
  tra: 'Transmutação'
};

function groupBy(arr, keyFn) {
  const map = new Map();
  for (const x of arr) {
    const k = keyFn(x);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(x);
  }
  return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'));
}

function formatAtrSummary(atr, dyn) {
  const parts = [];
  const labels = { for: 'For', des: 'Des', con: 'Con', int: 'Int', sab: 'Sab', car: 'Car' };
  for (const [k, label] of Object.entries(labels)) {
    const v = Number(atr?.[k] || 0);
    if (v !== 0) parts.push(`${label} ${v > 0 ? `+${v}` : v}`);
  }
  if (dyn?.description) parts.push(escapeHtml(dyn.description));
  return parts.length ? parts.join(', ') : '—';
}

function buildJournals({ actors = [], items = [], tables = [], macros = [] }) {
  const actorDocs = actors.map((a) => a.actorDoc || a.actor || a);
  const npcDocs = actorDocs.filter((a) => a.type === 'npc');
  const baseDocs = actorDocs.filter((a) => a.type === 'bases');
  const itemDocs = items.map((e) => e.item);
  const itemEntries = items;

  const races = itemDocs.filter((i) => i.type === 'race');
  const classes = itemDocs.filter((i) => i.type === 'classe');
  const spells = itemDocs.filter((i) => i.type === 'magia');
  const comodoEntries = itemEntries.filter((e) => e.item.type === 'comodo');
  const tiposBase = comodoEntries.filter((e) => e.folderPath?.[1] === 'Tipos de Base').map((e) => e.item);
  const comodos = comodoEntries.filter((e) => e.folderPath?.[0] === 'Bases' && e.folderPath?.[1] === 'Cômodos').map((e) => e.item);
  const mobilias = itemDocs.filter((i) => i.type === 'mobilia');
  const construcoes = comodoEntries.filter((e) => e.folderPath?.[0] === 'Domínios' && e.folderPath?.[1] === 'Construções').map((e) => e.item);
  const unidades = comodoEntries.filter((e) => e.folderPath?.[0] === 'Domínios' && e.folderPath?.[1] === 'Unidades Militares').map((e) => e.item);
  const terrenos = comodoEntries.filter((e) => e.folderPath?.[0] === 'Domínios' && e.folderPath?.[1] === 'Terrenos').map((e) => e.item);
  const cortes = comodoEntries.filter((e) => e.folderPath?.[0] === 'Domínios' && e.folderPath?.[1] === 'Corte').map((e) => e.item);
  const popularidades = comodoEntries.filter((e) => e.folderPath?.[0] === 'Domínios' && e.folderPath?.[1] === 'Popularidade').map((e) => e.item);
  const baseModelDocs = baseDocs.filter((b) => b.name.startsWith('Base '));
  const dominioModelDocs = baseDocs.filter((b) => b.name.startsWith('Domínio'));
  const powers = itemEntries.filter((e) => e.item.type === 'poder');

  const origensDesc = powers.filter((e) => e.item.name.startsWith('Origem: ')).map((e) => e.item);
  const origensPoderes = powers.filter((e) => e.item.system?.subtipo === 'origem').map((e) => e.item);
  const racialPowers = powers.filter((e) => e.item.system?.tipo === 'racial');
  const classPowers = powers.filter((e) => e.item.system?.tipo === 'classe');
  const coreClassSlugs = new Set(['arcanista', 'barbaro', 'bardo', 'bucaneiro', 'cacador', 'cavaleiro', 'clerigo', 'druida', 'guerreiro', 'inventor', 'ladino', 'lutador', 'nobre', 'paladino']);
  const coreClassPowers = classPowers.filter((e) => coreClassSlugs.has(e.item.system?.subtipo));
  const variantClassPowers = classPowers.filter((e) => !coreClassSlugs.has(e.item.system?.subtipo));

  const distSummaries = powers.filter((e) => e.item.name.startsWith('Distinção: ')).map((e) => e.item);
  const distMarcas = powers.filter((e) => e.item.name.startsWith('Marca da Distinção: ')).map((e) => e.item);
  const distPowers = powers.filter((e) => e.item.system?.subtipo === 'distincao');

  const generalCombate = powers.filter((e) => e.item.system?.subtipo === 'combate').map((e) => e.item);
  const generalDestino = powers.filter((e) => e.item.system?.subtipo === 'destino').map((e) => e.item);
  const generalMagia = powers.filter((e) => e.item.system?.subtipo === 'magia').map((e) => e.item);
  const generalTormenta = powers.filter((e) => e.item.system?.subtipo === 'tormenta').map((e) => e.item);
  const generalGrupo = powers.filter((e) => (e.item.system?.tags || []).includes('Poder de Grupo')).map((e) => e.item);

  const faixasEtarias = powers.filter((e) => e.item.name.startsWith('Faixa Etária: ')).map((e) => e.item);
  const idadeTracos = powers.filter((e) => e.item.name.startsWith('Idade: ')).map((e) => e.item);
  const complicacoes = powers.filter((e) => e.item.name.startsWith('Complicação: ')).map((e) => e.item);
  const complicacoesIdade = powers.filter((e) => e.item.name.startsWith('Complicação de Idade: ')).map((e) => e.item);
  const culinariaPoderes = powers
    .filter((e) => e.item.name === 'Ás da Cozinha' || e.item.name === 'Bom de Garfo' || e.folderPath?.[2] === 'Culinária Avançada')
    .map((e) => e.item);
  const papeis = powers.filter((e) => e.item.name.startsWith('Papel no Grupo: ')).map((e) => e.item);
  const objetivos = powers.filter((e) => e.item.name.startsWith('Objetivo Heroico: ')).map((e) => e.item);

  const magicEntries = itemEntries.filter((e) => {
    const f0 = e.folderPath?.[0];
    return f0 === 'Itens Mágicos' || f0 === 'Artefatos';
  });
  const encantosEntries = magicEntries.filter((e) => e.folderPath?.[0] === 'Itens Mágicos' && e.folderPath?.[1] === 'Encantos');
  const otherMagicEntries = magicEntries.filter((e) => !(e.folderPath?.[0] === 'Itens Mágicos' && e.folderPath?.[1] === 'Encantos'));
  const culinariaEntries = itemEntries.filter((e) => e.folderPath?.[0] === 'Culinária Avançada');
  const equipEntries = itemEntries.filter((e) => {
    if (['race', 'classe', 'magia', 'poder', 'comodo', 'mobilia'].includes(e.item.type)) return false;
    const f0 = e.folderPath?.[0];
    return f0 !== 'Itens Mágicos' && f0 !== 'Artefatos' && f0 !== 'Culinária Avançada';
  });

  const combateTables = tables.filter((t) => /^Tabela 4-[3-6]\b/.test(t.name));
  const dominioTables = tables.filter((t) => t.name.startsWith('Tabela 4-13') || t.name.startsWith('Eventos de Domínio'));
  const masmorraTables = tables.filter((t) => t.name.includes('Templo do Conflito Eterno'));

  // ------------------------------------------------------------------
  // 1. Guia de Raças, Classes & Origens
  // ------------------------------------------------------------------
  const guiaPages = [
    {
      name: '1. Visão Geral',
      text: pageWrap(
        'Tormenta 20 — Heróis de Arton (JdA)',
        'Suplemento oficial de opções para personagens, distinções, arsenal, bases, domínios e regras opcionais.',
        [
          callout(
            'Conteúdo Completo Convertido',
            `<p>Este módulo adapta integralmente os <strong>4 capítulos</strong> de <em>Heróis de Arton</em>: <strong>${races.length} raças novas</strong>, <strong>${classes.length} classes</strong> (Treinador + 14 variantes), <strong>${origensDesc.length} origens</strong> (separadas de seus poderes exclusivos), <strong>${racialPowers.length} poderes/habilidades raciais</strong>, <strong>${classPowers.length} poderes de classe/variantes</strong>, <strong>${distSummaries.length} distinções</strong> (${distPowers.length} poderes), <strong>${spells.length} magias</strong> (com aprimoramentos <code>onuse</code>), <strong>${comodos.length} cômodos</strong> e <strong>${mobilias.length} mobílias</strong>, <strong>${baseDocs.length} modelos de base</strong>, <strong>${npcDocs.length} fichas de Melhor Amigo</strong>, <strong>${tables.length} tabelas roláveis</strong> e <strong>${macros.length} macros</strong>.</p>`,
            'tip'
          ),
          sectionH2('Estrutura do Suplemento'),
          styledTable(
            ['Capítulo', 'Conteúdo Principal', 'Páginas (Livro)', 'Atalho'],
            [
              ['Cap. 1 — Campeões de Arton', '5 raças, Treinador, 14 classes variantes, 30 origens, poderes de classe/gerais/raça/grupo e tabelas de personagens', '6–101', jLink('journal', JOURNAL_NAMES.indice, 'Ver Índice')],
              ['Cap. 2 — Distinções', '36 distinções completas com admissão, marca e poderes', '102–213', jLink('journal', JOURNAL_NAMES.distincoes, 'Guia de Distinções')],
              ['Cap. 3 — Arsenal dos Heróis', 'Equipamentos, melhorias, capangas, veículos, bases, 22 magias, itens mágicos e 8 artefatos', '214–277', jLink('journal', JOURNAL_NAMES.bases, 'Guia de Bases')],
              ['Cap. 4 — Regras Opcionais', 'Atributos variados, complicações, idades, objetivos, papéis, combate/culinária avançada, masmorras e domínios', '278–329', jLink('journal', JOURNAL_NAMES.opcionais, 'Regras Opcionais')]
            ]
          ),
          sectionH2('Macros Utilitárias', macros.length),
          gridLinks('macro', macros)
        ].join(''),
        { hubKey: 'guia', prev: '', next: '2. Novas Raças' }
      )
    },
    {
      name: '2. Novas Raças',
      text: pageWrap(
        'Novas Raças (5)',
        'Todas as raças vinculam automaticamente suas habilidades e poderes raciais via grants @UUID.',
        [
          styledTable(
            ['Raça', 'Modificadores de Atributo', 'Fonte'],
            races
              .slice()
              .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
              .map((r) => [
                jLink('item', r.name),
                formatAtrSummary(r.system?.atributos, r.system?.atributosDinamicos),
                escapeHtml(String(r.system?.source || '').split(',').pop()?.trim() || '')
              ])
          ),
          callout(
            'Poderes Raciais Adicionais',
            `<p>Além das habilidades das 5 raças novas, o capítulo traz <strong>77 novos poderes raciais</strong> (incluindo todos os 76 da Tabela 1-22 e <em>Ginete de Javali</em>), acessíveis em ${jLink('journal', JOURNAL_NAMES.indice, 'Índice Completo')}.</p>`,
            'info'
          )
        ].join(''),
        { hubKey: 'guia', prev: '1. Visão Geral', next: '3. Nova Classe & Variantes' }
      )
    },
    {
      name: '3. Nova Classe & Variantes',
      text: pageWrap(
        'Treinador & Classes Variantes (15)',
        'A nova classe Treinador (com o companheiro Melhor Amigo) e 14 variantes para as classes básicas.',
        [
          styledTable(
            ['Classe', 'PV / Nível', 'PM / Nível', 'Classificação', 'Fonte'],
            classes
              .slice()
              .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
              .map((c) => {
                const tags = (c.system?.tags || []).filter((t) => !['Heróis de Arton', 'JdA'].includes(t)).join(' · ');
                return [
                  jLink('item', c.name),
                  String(c.system?.pvPorNivel ?? '—'),
                  String(c.system?.pmPorNivel ?? '—'),
                  escapeHtml(tags || 'Classe'),
                  escapeHtml(String(c.system?.source || '').split(',').pop()?.trim() || '')
                ];
              }),
            [1, 2]
          ),
          sectionH2('Fichas Prontas — O Melhor Amigo (ND 1/2)', npcDocs.length),
          `<p>Poder independente de parceiro especial: ${jLink('item', 'Parceiro: Melhor Amigo')}</p>`,
          gridLinks('actor', npcDocs),
          sectionH2('Quadros & Regras de Classe (Cap. 1)'),
          callout(
            'Magias Simuladas (p. 44)',
            '<p>Habilidades não mágicas que reproduzem efeitos de uma magia (como <em>Flagelo dos Mares</em> e <em>Truque de Mágica</em>). Seguem as regras normais de magia, mas <strong>não são habilidades mágicas</strong> nem contam como magias — não recebem benefícios de esotéricos/catalisadores e não exigem testes de concentração. Contudo, <strong>não se acumulam</strong> com outras magias (simuladas ou não).</p>',
            'info'
          ),
          callout(
            'Poderes de Brado (p. 57)',
            '<ul><li>Emitir um brado gasta uma <strong>ação de movimento e 1 PM</strong> (salvo descrição contrária) e tem <strong>alcance curto</strong>.</li><li>A critério do mestre, habilidades raciais de grito (ex.: <em>Rugido Imponente</em> do moreau do leão) podem contar como poderes de brado para um bárbaro.</li></ul>',
            'info'
          ),
          callout(
            'Poderes de Paixão & Resultados Significativos (p. 63)',
            '<ul><li>Evocar uma Paixão é <strong>ação livre</strong> e exige teste de <strong>Carisma (CD 10 +5 por teste dessa Paixão na mesma aventura)</strong>; falhar impede usá-la até o fim da aventura. Efeitos não instantâneos duram até o fim da cena.</li><li><strong>20 natural ou vitória significativa:</strong> +1 permanente e cumulativo no teste de ativação. <strong>1 natural ou falha significativa:</strong> –1 permanente e cumulativo.</li><li><em>Resultados significativos</em> dizem respeito <strong>diretamente ao alvo da Paixão</strong> (nunca a interesse pessoal ou egoísta). Negligenciar o alvo ou colocá-lo em segundo plano pode gerar –1 como um 1 natural; a palavra final é do mestre.</li></ul>',
            'info'
          ),
          callout(
            'Nota: Mestre Celebrante (p. 65)',
            '<p>O poder <em>Mestre Celebrante</em> dobra os benefícios de Missas: <strong>bônus numéricos contínuos</strong> são dobrados (ex.: <em>Mente Abençoada</em>); <strong>quantidades de PV/PM</strong> são dobradas (ex.: <em>Elevação do Espírito</em>); e <strong>benefícios de uso único</strong> (ex.: <em>Compartilhar Milagre</em>) podem ser usados uma vez adicional pela duração da Missa.</p>',
            'tip'
          ),
          callout(
            'Combinações Desarmadas (p. 74)',
            '<ul><li>Só podem ser usadas com <strong>ataques desarmados</strong>. Cada Combinação só pode ser usada <strong>uma vez por rodada</strong>, e apenas <strong>uma Combinação por ataque</strong>.</li><li>Acertar um ataque de Combinação inicia uma <strong>contagem individual por oponente</strong> que fornece bônus ao próximo ataque de Combinação. A contagem zera se passar uma rodada sem acertar uma Combinação contra aquele alvo.</li></ul>',
            'info'
          )
        ].join(''),
        { hubKey: 'guia', prev: '2. Novas Raças', next: '4. Novas Origens' }
      )
    },
    {
      name: '4. Novas Origens',
      text: pageWrap(
        'Novas Origens (30)',
        'Seguindo o padrão v3.2.1, cada origem é dividida entre a descrição (Geral / Geral / Origens) e seu poder exclusivo (Geral / Origem).',
        [
          sectionH2('Origens (Descrição, Perícias e Itens)', origensDesc.length),
          gridLinks('item', origensDesc),
          sectionH2('Poderes Exclusivos de Origem', origensPoderes.length),
          gridLinks('item', origensPoderes)
        ].join(''),
        { hubKey: 'guia', prev: '3. Nova Classe & Variantes', next: '5. Poderes Gerais & Tabelas' }
      )
    },
    {
      name: '5. Poderes Gerais & Tabelas',
      text: pageWrap(
        'Poderes Gerais & Tabelas de Personagens',
        'Resumo rápido dos novos poderes gerais (Combate, Destino, Magia, Tormenta e Grupo) e geradores de personagem.',
        [
          sectionH2('Poderes de Combate', generalCombate.length),
          gridLinks('item', generalCombate),
          sectionH2('Poderes de Destino', generalDestino.length),
          gridLinks('item', generalDestino),
          sectionH2('Poderes de Magia', generalMagia.length),
          gridLinks('item', generalMagia),
          sectionH2('Poderes da Tormenta', generalTormenta.length),
          gridLinks('item', generalTormenta),
          sectionH2('Poderes de Grupo', generalGrupo.length),
          gridLinks('item', generalGrupo),
          callout(
            'O Dilema do Jogador Ausente (p. 94)',
            '<p>Poderes de grupo incentivam integração e tática entre jogadores. Se um jogador faltar à sessão e seu personagem for tratado como NPC, a recomendação oficial é: se o personagem estiver <strong>em risco</strong> na sessão (podendo morrer ou sofrer consequências negativas mesmo ausente), ele conta para os pré-requisitos; caso contrário, não.</p>',
            'info'
          ),
          sectionH2('Geradores de Personagem'),
          `<p>Use a macro ${jLink('macro', 'Gerar Conceito de Personagem (Heróis de Arton)')} ou ${jLink('macro', 'Gerar Nome de Montaria ou Guilda')} para sortear rapidamente nomes, aparência, trejeitos e objetivos.</p>`
        ].join(''),
        { hubKey: 'guia', prev: '4. Novas Origens', next: '' }
      )
    }
  ];

  // ------------------------------------------------------------------
  // 2. Guia Completo de Distinções
  // ------------------------------------------------------------------
  const distByName = groupBy(distPowers, (e) => e.folderPath?.[2] || 'Outras');
  const distHalf1 = distByName.slice(0, 18);
  const distHalf2 = distByName.slice(18);
  const renderDistSection = (entries) => entries.map(([dName, pEntries]) => [
    sectionH2(dName, pEntries.length),
    distSummaries.find((s) => s.name === `Distinção: ${dName}`)
      ? `<p><strong>Admissão & Marca:</strong> ${jLink('item', `Distinção: ${dName}`)}</p>`
      : '',
    gridLinks('item', pEntries.map((e) => e.item))
  ].join('')).join('');

  const distincoesPages = [
    {
      name: '1. Usando Distinções em Jogo',
      text: pageWrap(
        'Distinções em Jogo',
        '36 caminhos de prestígio com requisitos narrativos (Admissão), Marca da Distinção e poderes exclusivos.',
        [
          callout(
            'Como Funciona uma Distinção',
            '<p>Ao cumprir os critérios narrativos de <strong>Admissão</strong> definidos em cada verbete e aprovados pelo mestre, o personagem recebe a <strong>Marca da Distinção</strong> e passa a poder escolher os poderes exclusivos daquela distinção sempre que ganhar um poder de classe ou geral (respeitando pré-requisitos).</p>',
            'info'
          ),
          sectionH2('Ferramenta de Apoio'),
          `<p>Para testes de treino ou admissão, utilize a macro ${jLink('macro', 'Rolar Treino / Admissão de Distinção')}.</p>`,
          sectionH2('Todas as 36 Distinções', distSummaries.length),
          gridLinks('item', distSummaries)
        ].join(''),
        { hubKey: 'distincoes', prev: '', next: '2. Distinções (A–E)' }
      )
    },
    {
      name: '2. Distinções (A–E)',
      text: pageWrap(
        'Distinções (Aeronauta Goblin → Engenhoqueiro Goblin)',
        'Primeiras 18 distinções completas com links diretos para Marca e poderes.',
        renderDistSection(distHalf1),
        { hubKey: 'distincoes', prev: '1. Usando Distinções em Jogo', next: '3. Distinções (E–V)' }
      )
    },
    {
      name: '3. Distinções (E–V)',
      text: pageWrap(
        'Distinções (Escapista Magnífico → Vigarista)',
        'Últimas 18 distinções completas com links diretos para Marca e poderes.',
        renderDistSection(distHalf2),
        { hubKey: 'distincoes', prev: '2. Distinções (A–E)', next: '' }
      )
    }
  ];

  // ------------------------------------------------------------------
  // 3. Guia de Bases & Domínios
  // ------------------------------------------------------------------
  const basesPages = [
    {
      name: '1. Bases (Portes, Tipos & Modelos)',
      text: pageWrap(
        'Bases — Lar e Fortaleza do Grupo',
        'Construa e gerencie bases usando fichas Actor:bases, Cômodos (Item:comodo) e Mobílias (Item:mobilia).',
        [
          sectionH2('Tabela 3-6: Características de Bases'),
          styledTable(
            ['Porte', 'Custo', 'Manutenção', 'Cômodos', 'Exemplos', 'Modelo'],
            [
              ['Mínima', 'T$ 1.000', 'T$ 100', '0', 'Quarto em uma estalagem, tenda reforçada, carroça coberta', jLink('actor', 'Base Mínima')],
              ['Modesta', 'T$ 3.000', 'T$ 300', '3', 'Casebre, gruta, barcaça', jLink('actor', 'Base Modesta')],
              ['Básica', 'T$ 6.000', 'T$ 600', '6', 'Casa, torre pequena, caverna, veleiro', jLink('actor', 'Base Básica')],
              ['Formidável', 'T$ 10.000', 'T$ 1.000', '9', 'Casarão, torre média, complexo de cavernas, nau', jLink('actor', 'Base Formidável')],
              ['Grandiosa', 'T$ 15.000', 'T$ 1.500', '12', 'Forte, torre grande, galeão', jLink('actor', 'Base Grandiosa')],
              ['Suprema', 'T$ 21.000', 'T$ 2.100', '15', 'Castelo, cidadela', jLink('actor', 'Base Suprema')]
            ],
            [1, 2, 3]
          ),
          callout(
            'Adquirindo uma Base (p. 244)',
            '<p>Construir uma base mínima exige uma <strong>ação entre aventuras</strong>, <strong>T$ 1.000</strong> e um teste de <strong>Nobreza CD 20</strong> (ou perícia justificada). Comprar uma base pronta custa <strong>3× o valor da tabela</strong>.</p>',
            'info'
          ),
          sectionH2('Tipos de Bases (não ocupam limite)', tiposBase.length),
          gridLinks('item', tiposBase),
          sectionH2('Modelos de Domínio (Actor:bases)', dominioModelDocs.length),
          gridLinks('actor', dominioModelDocs),
          callout(
            'Macro de Gestão',
            `<p>Selecione o token de uma base no mapa ou escolha no seletor usando ${jLink('macro', 'Resumo da Base Selecionada')}.</p>`,
            'tip'
          )
        ].join(''),
        { hubKey: 'bases', prev: '', next: '2. Cômodos & Mobílias' }
      )
    },
    {
      name: '2. Cômodos & Mobílias',
      text: pageWrap(
        'Cômodos (41) & Mobílias (25)',
        'Arraste diretamente para uma ficha Actor:bases para equipar a base do grupo.',
        [
          sectionH2('Cômodos (Tabela 3-7)', comodos.length),
          gridLinks('item', comodos),
          sectionH2('Mobílias (Tabela 3-8)', mobilias.length),
          gridLinks('item', mobilias)
        ].join(''),
        { hubKey: 'bases', prev: '1. Bases (Portes, Tipos & Modelos)', next: '3. Domínios: Terrenos, Impostos & Regras' }
      )
    },
    {
      name: '3. Domínios: Terrenos, Impostos & Regras',
      text: pageWrap(
        'Domínios — Terrenos, Impostos & Turnos',
        'Regras opcionais de regência, administração territorial e domínios místicos (Cap. 4, pp. 315–327).',
        [
          sectionH2('Tabela 4-9: Terrenos'),
          styledTable(
            ['Terreno', 'Nível Máximo', 'Potencial Mágico'],
            [
              ['Colinas', '5', '5'],
              ['Deserto', '4', '6'],
              ['Floresta¹', '4', '6'],
              ['Montanha', '3', '7'],
              ['Pântano', '3', '7'],
              ['Planície', '6', '4'],
              ['Subterrâneo²', '2', '8'],
              ['Rio ou mar', '+1', '—'],
              ['Elemento místico³', '—', '+1']
            ],
            [1, 2]
          ),
          '<p style="font-size: 0.86em; opacity: 0.82; margin-top: -0.5em;"><em>¹ Raças muito ligadas à natureza (elfos, sílfides, dahllan...): nível máximo 6. ² Raças muito ligadas ao subterrâneo (anões, trogs, medusas...): nível máximo 6. ³ Ex.: cemitério de dragões, bosque feérico.</em></p>',
          sectionH2('Tabela 4-12: Impostos'),
          styledTable(
            ['Nível', 'Descrição', 'Baixos (LO)', 'Médios (LO)', 'Altos (LO)'],
            [
              ['0', 'Ermos', '—', '—', '—'],
              ['1', 'Aldeia', '1', '1d3', '1d3+1'],
              ['2', 'Vilarejo', '1d3', '1d3+1', '2d4'],
              ['3', 'Vila pequena ou feudo', '1d4', '2d4', '2d6'],
              ['4', 'Vila grande ou baronato', '1d6', '2d4+1', '2d6+2'],
              ['5', 'Cidade pequena ou condado', '1d8', '2d6', '2d8+2'],
              ['6', 'Cidade grande ou ducado', '1d10', '2d6+1', '2d10+2'],
              ['7', 'Metrópole ou reino pequeno', '1d12', '2d8+1', '2d12+2']
            ],
            [0, 2, 3, 4]
          ),
          sectionH2('Corte & Conselheiros'),
          styledTable(
            ['Corte', 'Manutenção', 'Efeito em Ações de Domínio'],
            [
              ['Inexistente', '0 LO', '–2 em ações de domínio'],
              ['Pobre', '1 LO', 'Sem modificadores'],
              ['Comum', '3 LO', 'Fornece 1 conselheiro'],
              ['Rica', '5 LO', 'Fornece 3 conselheiros e +1 ação de domínio por turno']
            ],
            [1]
          ),
          '<p><strong>Conselheiros (perícia para ações de domínio como se treinado):</strong> Bispo (Religião), Capitão da Guarda (Guerra), Embaixador (Diplomacia), Espião (Enganação), Falcoeiro (Sobrevivência), Magistrado (Investigação), Mago da Corte (Misticismo), Menestrel (Atuação) e Senescal (Nobreza).</p>',
          sectionH2('Popularidade & Revoltas'),
          styledTable(
            ['Categoria', 'Modificador', 'Observação'],
            [
              ['Adorado', '+2', 'Amado pelos súditos'],
              ['Popular', '+1', 'Grande apreço popular'],
              ['Tolerado', '0', 'Respeito padrão'],
              ['Impopular', '–2', 'Reclamações e cumprimento de má vontade'],
              ['Odiado', '–5', 'Baixar abaixo de Odiado inicia uma <strong>revolta</strong>']
            ],
            [1]
          ),
          callout(
            'Revoltas (p. 327)',
            '<p>Se a popularidade cair abaixo de <strong>Odiado</strong>, permanece nessa categoria e uma revolta começa: os impostos são reduzidos a <strong>0 LO</strong> e uma <strong>construção aleatória é destruída</strong> ao fim de cada turno de domínio. A revolta termina quando a popularidade sobe para <em>Impopular</em> ou maior.</p>',
            'warn'
          ),
          sectionH2('Fortificações & Batalhas Simplificadas'),
          '<p><strong>Fortificação</strong> é a soma do valor defensivo das construções (ex.: paliçada, muralha, forte, castelo), somada ao teste oposto de <strong>Guerra</strong> do regente contra o invasor. Cada exército soma o <strong>Poder</strong> de suas unidades (personagens aliados somam +1 Iniciante, +2 Veterano, +5 Campeão ou +10 Lenda); o lado com maior Poder recebe a diferença como bônus em Guerra.</p>',
          styledTable(
            ['Resultado do Teste Oposto de Guerra', 'Consequência'],
            [
              ['Regente vence por 10+', 'Vitória total! Invasores repelidos e espólios de 1d6 LO'],
              ['Regente vence por 5+', 'Vitória! Invasores repelidos'],
              ['Regente vence', 'Invasores repelidos; perde 1d3 unidades'],
              ['Regente perde', 'Saque: perde 1d3+1 unidades e 2d6 LO'],
              ['Regente perde por 5+', 'Incêndio: perde 1d4+1 unidades, 3d6 LO e 1 construção aleatória'],
              ['Regente perde por 10+', 'Massacre: perde 2d4+1 unidades, 4d6 LO, 1 construção aleatória e 1 nível']
            ]
          ),
          sectionH2('Turnos de Domínio (Fim de Aventura ou ~3 Meses)'),
          '<ol><li><strong>Etapa 1 — Eventos:</strong> domínios de nível 3+ rolam 1d% na Tabela 4-13 (eventos resolvíveis exigem teste CD 25 + 2×nível ou cenas/aventuras).</li><li><strong>Etapa 2 — Impostos:</strong> escolha impostos baixos, médios ou altos, role Tabela 4-12 + rendimentos de construções. Pague manutenção da corte (falta baixa 1 categoria e impõe –5 nas ações) e das unidades (falta perde a unidade). Impostos baixos aumentam popularidade em +1 categoria; altos diminuem em –1.</li><li><strong>Etapa 3 — Ações (2 por turno, conta como entre aventuras):</strong> <em>Aumentar Corte</em> (Nobr. CD 20, 1 LO ou 0 para reduzir/trocar conselheiro), <em>Construir</em> (máx. 3×nível construções; CD 20 + nível), <em>Convocar Camponeses</em> (1d6 camponeses por 1 turno, 1 LO, –1 popularidade), <em>Extorquir</em> (+1d6+nível LO, Intim. CD 20+nível, –1 popularidade), <em>Festival</em> (Atua. CD 20+nível, 1 LO, +1 popularidade), <em>Finanças</em> (T$ 1.000 ↔ 1 LO, Nobr. CD 20), <em>Governar</em> (1×/turno, sobe 1 nível; Nobr. CD 20 + 2×próx. nível, 5×próx. nível LO), <em>Recrutar Tropas</em> (até o nível do domínio por ação).</li></ol>',
          callout(
            'Domínios Místicos (p. 325)',
            '<p>Exclusivos de conjuradores (habilidade <em>Magias</em>). Não possuem população nem popularidade, rendem <strong>1 LO/nível por turno</strong> e aceitam apenas construções de <strong>Misticismo</strong> ou <strong>Religião</strong>. O regente recebe <strong>+nível² PM extras</strong> (1, 4, 9, 16…), mesmo fora do domínio. O nível máximo é o <strong>Potencial Mágico</strong> do terreno (Tabela 4-9). Ao coexistir com domínio normal, o limite cai em –nível normal (exceto raças ligadas à magia); um mesmo regente mantém apenas 2 ações por turno divididas entre ambos.</p>',
            'tip'
          )
        ].join(''),
        { hubKey: 'bases', prev: '2. Cômodos & Mobílias', next: '4. Construções, Unidades & Eventos' }
      )
    },
    {
      name: '4. Construções, Unidades & Eventos',
      text: pageWrap(
        'Domínios — Construções, Unidades & Eventos',
        '80 construções (Tabela 4-10), 7 unidades militares (Tabela 4-11) e tabelas de eventos aleatórios.',
        [
          callout(
            'Gerador de Eventos',
            `<p>Execute ${jLink('macro', 'Evento Aleatório de Domínio')} para rolar o teste contra CD 25 + 2×nível e sortear automaticamente sub-tabelas de Fenômeno Mágico, Natural ou Regalia.</p>`,
            'info'
          ),
          sectionH2('Tabelas de Eventos de Domínio', dominioTables.length),
          gridLinks('table', dominioTables),
          sectionH2('Terrenos (Tabela 4-9, Item:comodo)', terrenos.length),
          gridLinks('item', terrenos),
          sectionH2('Cortes (Item:comodo)', cortes.length),
          gridLinks('item', cortes),
          sectionH2('Popularidade (Item:comodo)', popularidades.length),
          gridLinks('item', popularidades),
          sectionH2('Unidades Militares (Tabela 4-11, Item:comodo)', unidades.length),
          gridLinks('item', unidades),
          sectionH2('Construções de Domínio (Tabela 4-10, Item:comodo)', construcoes.length),
          gridLinks('item', construcoes)
        ].join(''),
        { hubKey: 'bases', prev: '3. Domínios: Terrenos, Impostos & Regras', next: '' }
      )
    }
  ];

  // ------------------------------------------------------------------
  // 4. Guia de Regras Opcionais
  // ------------------------------------------------------------------
  const ingredientes = culinariaEntries.filter((e) => e.folderPath?.[1] === 'Ingredientes').map((e) => e.item);
  const pratos = culinariaEntries.filter((e) => e.folderPath?.[1] === 'Pratos Especiais').map((e) => e.item);

  const opcionaisPages = [
    {
      name: '1. Regras Mais Soltas, Complicações & Papéis',
      text: pageWrap(
        'Regras Mais Soltas, Complicações, Objetivos & Papéis',
        'Opções de criação e personalização mecânica do Capítulo 4 (pp. 280–287).',
        [
          sectionH2('Atributos Variados (pp. 280–281)'),
          styledTable(
            ['Método', 'Regra', 'Perfil'],
            [
              ['Clássica', '3d6 (opcional: rolar em ordem)', 'Mais realista e brutal (atributos entre –1 e 2)'],
              ['Épica', '3d6+6 menos o menor', 'Heroico, quase sem pontos fracos'],
              ['Valkaria', 'Todos começam em 8; role 7d6 inteiros e distribua (máx. convertido 4)', 'Caótico, mas favorável ao conceito desejado'],
              ['Khalmyr', 'Distribua os valores fixos: 3, 3, 2, 1, 0 e –1', 'Totalmente equilibrado entre o grupo'],
              ['Nimb', '7d20 descarta o menor (1–3 = –3; 18–19 = 4; 20 = 5)', 'Extremo e altamente desequilibrado'],
              ['Pontos Variados', '5 pontos ("pé no chão") ou 15 pontos (épico)', 'Ajuste fino da compra por pontos']
            ]
          ),
          callout(
            'Raças Abertas & Devoções Abertas (p. 281)',
            '<ul><li><strong>Raças Abertas:</strong> aplique cada modificador de atributo da sua raça em qualquer atributo (sem acumular mais de um modificador no mesmo atributo).</li><li><strong>Devoções Abertas:</strong> um personagem pode ser devoto de qualquer divindade, independentemente de raça ou classe.</li></ul>',
            'info'
          ),
          sectionH2('Complicações (Tabela 4-1)', complicacoes.length),
          gridLinks('item', complicacoes),
          sectionH2('Objetivos Heroicos', objetivos.length),
          gridLinks('item', objetivos),
          sectionH2('Papéis no Grupo', papeis.length),
          gridLinks('item', papeis)
        ].join(''),
        { hubKey: 'opcionais', prev: '', next: '2. Idades Variadas' }
      )
    },
    {
      name: '2. Idades Variadas',
      text: pageWrap(
        'Personagens de Idades Variadas',
        'Sete faixas etárias, ritmo de envelhecimento racial e 19 complicações de idade (pp. 288–291).',
        [
          sectionH2('Tabela 4-2: Faixas Etárias'),
          styledTable(
            ['Faixa Etária', 'Idade (Humano)', 'Modificadores'],
            [
              ['Criança', '9–12', 'For –2, Con –1, Sab –1, Tamanho Menor, Protegido dos Deuses (+2 Defesa, +5 resistências), Sem Origem'],
              ['Adolescente', '13–17', 'Sab –1, Ímpeto Juvenil (+3 PM), Origem em Construção (apenas 1 benefício)'],
              ['Jovem', '18–24', 'Nenhum (faixa padrão)'],
              ['Adulto', '25–39', 'Já Vi Coisas: 1 poder geral extra e 1 complicação de idade (opcional)'],
              ['Maduro', '40–59', 'Veterano Calejado: +1 nível extra e 2 complicações de idade'],
              ['Velho', '60–79', 'Ai Minhas Costas: For –1, Des –1, Con –1, +2 níveis extras, 3 complicações de idade, sem Aumento de Atributo físico'],
              ['Ancião', '80+', 'O Inverno da Vida: For –2, Des –2, Con –2, +3 níveis extras, 4 complicações de idade, sem Aumento de Atributo físico']
            ],
            [1]
          ),
          callout(
            'Idades das Raças (p. 289)',
            '<ul><li><strong>Longevidade moderada (×2 a partir de adulto):</strong> anões, meios-elfos e qareen (adulto aos 50 anos).</li><li><strong>Muito longevas (×5 a partir de adulto):</strong> dahllan, duendes, eiradaan, elfos, golens, osteon, sátiros e sílfides (adulto aos 125 anos).</li><li><strong>Vida curta (×0,7 em todas as faixas, arredondado):</strong> goblins e trogs (criança 6, adolescente 9, jovem 13, adulto 18, maduro 28, velho 42, ancião 56).</li></ul>',
            'info'
          ),
          callout(
            'Envelhecendo, Histórias de Maioridade & Fonte da Juventude (p. 291)',
            '<ul><li><strong>Envelhecendo:</strong> ao subir de faixa etária, ajuste tamanho, atributos, benefícios de origem e habilidades (ex.: criança → adolescente perde <em>Protegido dos Deuses</em> e ganha <em>Ímpeto Juvenil</em>; adolescente → jovem perde <em>Ímpeto Juvenil</em> e completa a origem).</li><li><strong>Histórias de Maioridade:</strong> comece a campanha com personagens crianças e, após algumas aventuras, faça um salto temporal retomando-os crescidos.</li><li><strong>Fonte da Juventude:</strong> opcionalmente, velhos (1 no d20) e anciões (1–3 no d20) rolam no início de cada aventura; se falharem, sofrem +1 complicação aleatória nessa última aventura antes de partir por causas naturais — motivando buscas por rejuvenescimento ou imortalidade.</li></ul>',
            'tip'
          ),
          sectionH2('Poderes de Faixa Etária', faixasEtarias.length),
          gridLinks('item', faixasEtarias),
          sectionH2('Características Individuais de Idade', idadeTracos.length),
          gridLinks('item', idadeTracos),
          sectionH2('Complicações de Idade (O Peso da Idade)', complicacoesIdade.length),
          gridLinks('item', complicacoesIdade)
        ].join(''),
        { hubKey: 'opcionais', prev: '1. Regras Mais Soltas, Complicações & Papéis', next: '3. Combate Avançado' }
      )
    },
    {
      name: '3. Combate Avançado',
      text: pageWrap(
        'Combate Avançado',
        'Ações rápidas, armas ágeis, ataques de oportunidade, ataques mirados, críticos, defesa épica e desafiar a morte (pp. 296–301).',
        [
          sectionH2('Opções Táticas & Cinematográficas'),
          styledTable(
            ['Regra Opcional', 'Resumo Mecânico'],
            [
              ['Ações Rápidas (p. 296)', '1 ação de movimento equivale a 2 ações rápidas em sequência (levantar-se, manipular item, mirar, sacar/guardar, erguer escudo com Posicionamento ou percorrer metade do deslocamento).'],
              ['Armas Leves e Ágeis (p. 296)', 'Usa Destreza em vez de Força no ataque corpo a corpo e dano com armas leves, ágeis e de arremesso. Ignora o pré-requisito <em>Acuidade com Arma</em>.'],
              ['Ataques Mirados (p. 297)', 'Penalidade de <strong>–5</strong> (pernas, braços, tronco, asas) ou <strong>–10</strong> (cabeça). Ao acertar e causar dano, aplica o efeito crítico de menor severidade (ou a severidade seguinte se for crítico).'],
              ['Cobertura Leve e Efeitos (p. 297)', 'Fornece +5 em testes de Reflexos contra efeitos com origem ou área centrada no lado oposto da cobertura.'],
              ['Defesa Épica (p. 297)', 'Sua Defesa aumenta em <strong>+1 para cada nível par</strong> (mesma progressão de perícias).'],
              ['Desafiando a Morte (p. 297)', 'Personagens não morrem normalmente (saem da cena ao atingir PV negativos máximos; opcional: –1 atributo aleatório em 1d6). Em risco real, podem declarar <em>Desafiando a Morte</em>: +2 limite de gasto de PM e <strong>+2d6 PM temporários/patamar</strong> até o fim da cena, mas arriscam morrer de verdade.']
            ]
          ),
          sectionH2('Ataques de Oportunidade — Ameaças por Patamar'),
          styledTable(
            ['Patamar da Ameaça', 'Ataques de Oportunidade / Rodada'],
            [
              ['Iniciante (ND 1 a 4)', '1'],
              ['Veterano (ND 5 a 10)', '2'],
              ['Campeão (ND 11 a 16)', '3'],
              ['Lenda (ND 17 a 20)', '4'],
              ['S / S+', 'Ilimitados']
            ],
            [1]
          ),
          '<p><strong>Gatilhos:</strong> ataque à distância, levantar-se (não livre), lançar magia (exceto reação/livre/toque no alvo), sair de quadrado ameaçado ou usar item complexo. <strong>Novas ações:</strong> <em>Reposicionar</em> (movimento, 1,5m seguro), <em>Recuar</em> (completa, ½ desl. seguro) e <em>Conjuração Defensiva</em> (Vontade CD 20 + PM).</p>',
          callout(
            'Macro Integrada',
            `<p>Use ${jLink('macro', 'Combate Avançado: Acerto / Falha Crítica')} para sortear Localização, severidade de Acerto Crítico (Corte/Impacto/Perfuração/Energia), Falha Crítica e Teste de Morte diretamente no chat.</p>`,
            'tip'
          ),
          sectionH2('Tabelas de Combate Avançado', combateTables.length),
          gridLinks('table', combateTables)
        ].join(''),
        { hubKey: 'opcionais', prev: '2. Idades Variadas', next: '4. Culinária Avançada & Itens Inteligentes' }
      )
    },
    {
      name: '4. Culinária Avançada & Itens Inteligentes',
      text: pageWrap(
        'Culinária Avançada',
        '20 ingredientes (Tabela 4-7), 27 pratos especiais (Tabela 4-8), Tempero Especial e novos poderes (pp. 306–309).',
        [
          callout(
            'Tempero Especial (p. 308)',
            '<p>Treinado em <strong>Ofício (cozinheiro)</strong>, você pode gastar <strong>1 porção de especiarias</strong> extra e aumentar a <strong>CD do teste em +5</strong>. Em caso de sucesso, bônus numéricos (incluindo dados) aumentam em <strong>+1</strong> e PV ou PM temporários aumentam em <strong>+50%</strong> (outros efeitos não mudam).</p>',
            'tip'
          ),
          sectionH2('Poderes Gerais de Culinária Avançada', culinariaPoderes.length),
          gridLinks('item', culinariaPoderes),
          sectionH2('Ingredientes (Tabela 4-7)', ingredientes.length),
          gridLinks('item', ingredientes),
          sectionH2('Pratos Especiais (Tabela 4-8)', pratos.length),
          gridLinks('item', pratos),
          callout(
            'Itens Mágicos Inteligentes',
            `<p>Para sortear atributos, sentidos, comunicação, poderes e Ego de um item inteligente, use ${jLink('macro', 'Gerar Item Mágico Inteligente')}.</p>`,
            'info'
          )
        ].join(''),
        { hubKey: 'opcionais', prev: '3. Combate Avançado', next: '5. Exploração de Masmorras' }
      )
    },
    {
      name: '5. Exploração de Masmorras',
      text: pageWrap(
        'Exploração de Masmorras',
        'Encontros aleatórios, luz, ruídos, controle de recursos, duração de cenas e sobrevivência subterrânea (pp. 310–313).',
        [
          sectionH2('Encontros Aleatórios & Luz'),
          '<ul><li><strong>Encontros Aleatórios:</strong> ao entrar em cada sala ou corredor, um jogador rola <strong>1d6</strong> (resultado <strong>1</strong> = encontro). Alterne quem rola; a tabela do mestre deve ter 4 a 10 encontros (hostis com ND 1 a 3 abaixo do nível do grupo).</li><li><strong>Luz & Escuridão:</strong> as trevas em masmorras são sobrenaturais — afetam até visão na penumbra e visão no escuro (mas não nativos). Sem fonte de luz (duração por cena), personagens ficam <em>cegos</em>.</li></ul>',
          sectionH2('Ruídos & Barulho'),
          styledTable(
            ['Categoria', 'Como Ocorre / Efeito'],
            [
              ['Silencioso', '½ deslocamento + Furtividade CD 20 para todos — sobe o dado de encontro para <strong>1d8</strong>'],
              ['Padrão', 'Conversa baixa e caminhar normal — dado padrão <strong>1d6</strong>'],
              ['Barulhento', 'Discussão, música de bardo, arrombar porta na força — reduz dado para <strong>1d4</strong>'],
              ['Estrondoso', 'Ruído extremo (ex.: <em>Bola de Fogo</em> em porta) — reduz dado para <strong>1d3</strong>']
            ]
          ),
          sectionH2('Gerenciamento de Recursos & Duração de Cenas'),
          '<p>Anote e contabilize espaços de <strong>tochas/óleo</strong>, <strong>rações</strong> (1/noite por personagem e parceiro; sem comida aplica inanição), <strong>cordas</strong> (amarrada e deixada = perdida) e <strong>gazuas</strong> (falhar por 5+ em Ladinagem quebra a gazua ou a fechadura). Cada jogador pode cuidar de um recurso.</p>',
          styledTable(
            ['Tipo de Ação', 'Segmentos', 'Exemplos'],
            [
              ['Ação curta', '1 segmento', 'Passar por ou explorar um corredor (armadilhas, portas, rastros)'],
              ['Ação longa', '2 segmentos', 'Passar por ou explorar uma sala, cuidados prolongados, identificar item, acampar'],
              ['Ação muito longa', '6 segmentos (1 cena)', 'Horas ou parte do dia (manhã, tarde ou noite)']
            ],
            [1]
          ),
          '<p style="font-size: 0.9em; opacity: 0.85; margin-top: -0.5em;"><em>Cada cena dura exatamente <strong>6 segmentos</strong> ("risquinhos"). Ao completar 6, efeitos de duração de cena (como fontes de luz) se encerram.</em></p>',
          sectionH2('Sobrevivência em Masmorras'),
          '<ul><li>Não é possível obter alimento via Sobrevivência. Montar acampamento (ação longa) exige <strong>CD 25 a 35</strong> conforme a hostilidade do local.</li><li>Dormir exige <strong>2 rolagens de encontro</strong> (1d6, –1 passo por abertura extra além da primeira).</li><li><strong>Barricadas:</strong> Guerra ou Sobrevivência (mesma CD, ação longa) sobe o dado em +1 passo (não cumulativo).</li><li><strong>Turnos de guarda:</strong> cada personagem em guarda sobe o dado em +1 passo (cumulativo), mas faz Fortitude (CD 20 +1/dia anterior) ou piora seu descanso em 1 categoria e fica <em>fatigado</em> (<em>alquebrado</em> se imune a metabolismo) no dia seguinte.</li></ul>',
          callout(
            'Objetivos de Masmorras & Espaço de Masmorra (pp. 312–313)',
            '<p><strong>Objetivos:</strong> vão além de matar monstros — desvendar segredos, resgatar alguém, buscar tesouros ou cumprir arcos pessoais. <strong>Espaço de Masmorra:</strong> locais sobrenaturais "abençoados" por Hyninn que não precisam seguir estritamente a lógica do mundo exterior (como monstros aguardando indefinidamente em suas salas).</p>',
            'info'
          ),
          sectionH2('Exemplo de Tabela de Encontros Aleatórios', masmorraTables.length),
          gridLinks('table', masmorraTables)
        ].join(''),
        { hubKey: 'opcionais', prev: '4. Culinária Avançada & Itens Inteligentes', next: '' }
      )
    }
  ];

  // ------------------------------------------------------------------
  // 5. Índice Completo de Compêndios (10 páginas multi-colunas)
  // ------------------------------------------------------------------
  const spellGroups = groupBy(spells, (s) => `${s.system?.circulo || 1}º Círculo — ${ESCOLA_LABELS[s.system?.escola] || s.system?.escola}`);
  const equipGroups = groupBy(equipEntries, (e) => (e.folderPath && e.folderPath.length ? e.folderPath.join(' / ') : e.item.type));
  const encantosGroups = groupBy(encantosEntries, (e) => (e.folderPath && e.folderPath.length ? e.folderPath.join(' / ') : 'Itens Mágicos / Encantos'));
  const magicGroups = groupBy(otherMagicEntries, (e) => (e.folderPath && e.folderPath.length ? e.folderPath.join(' / ') : e.item.type));
  const racialGroups = groupBy(racialPowers, (e) => e.item.system?.subtipo || 'outros');
  const coreClassGroups = groupBy(coreClassPowers, (e) => e.item.system?.subtipo || 'outras');
  const variantClassGroups = groupBy(variantClassPowers, (e) => e.item.system?.subtipo || 'outras');

  const indicePages = [
    {
      name: '1. Atores & Bases',
      text: pageWrap(
        'Índice — Atores & Bases',
        `${actorDocs.length} documentos no pack pub-herois-art-ameacas.`,
        [
          sectionH2('O Melhor Amigo (NPCs)', npcDocs.length),
          gridLinks('actor', npcDocs),
          sectionH2('Modelos de Base (Actor:bases)', baseDocs.length),
          gridLinks('actor', baseDocs)
        ].join(''),
        { hubKey: 'indice', prev: '', next: '2. Raças, Classes & Origens' }
      )
    },
    {
      name: '2. Raças, Classes & Origens',
      text: pageWrap(
        'Índice — Raças, Classes & Origens',
        `${races.length} raças, ${classes.length} classes, ${origensDesc.length} origens e ${origensPoderes.length} poderes exclusivos de origem.`,
        [
          sectionH2('Raças', races.length),
          gridLinks('item', races),
          sectionH2('Classes', classes.length),
          gridLinks('item', classes),
          sectionH2('Origens (Descrição)', origensDesc.length),
          gridLinks('item', origensDesc),
          sectionH2('Poderes Exclusivos de Origem', origensPoderes.length),
          gridLinks('item', origensPoderes)
        ].join(''),
        { hubKey: 'indice', prev: '1. Atores & Bases', next: '3. Poderes Raciais' }
      )
    },
    {
      name: '3. Poderes Raciais',
      text: pageWrap(
        'Índice — Poderes & Habilidades Raciais',
        `${racialPowers.length} itens organizados por raça.`,
        racialGroups.map(([slug, list]) => sectionH2(slug, list.length) + gridLinks('item', list.map((e) => e.item))).join(''),
        { hubKey: 'indice', prev: '2. Raças, Classes & Origens', next: '4. Poderes de Classe' }
      )
    },
    {
      name: '4. Poderes de Classe',
      text: pageWrap(
        'Índice — Novos Poderes das 14 Classes Básicas',
        `${coreClassPowers.length} poderes (incluindo 7 novos efeitos de Golpe Pessoal).`,
        coreClassGroups.map(([slug, list]) => sectionH2(slug, list.length) + gridLinks('item', list.map((e) => e.item))).join(''),
        { hubKey: 'indice', prev: '3. Poderes Raciais', next: '5. Treinador & Variantes' }
      )
    },
    {
      name: '5. Treinador & Variantes',
      text: pageWrap(
        'Índice — Treinador & 14 Classes Variantes',
        `${variantClassPowers.length} habilidades, poderes e truques.`,
        variantClassGroups.map(([slug, list]) => sectionH2(slug, list.length) + gridLinks('item', list.map((e) => e.item))).join(''),
        { hubKey: 'indice', prev: '4. Poderes de Classe', next: '6. Poderes Gerais & Distinções' }
      )
    },
    {
      name: '6. Poderes Gerais & Distinções',
      text: pageWrap(
        'Índice — Poderes Gerais, Grupo & Distinções',
        `${generalCombate.length + generalDestino.length + generalMagia.length + generalTormenta.length + generalGrupo.length + culinariaPoderes.length} poderes gerais + ${distSummaries.length} distinções + ${distPowers.length} poderes de distinção.`,
        [
          sectionH2('Combate', generalCombate.length), gridLinks('item', generalCombate),
          sectionH2('Destino', generalDestino.length), gridLinks('item', generalDestino),
          sectionH2('Magia', generalMagia.length), gridLinks('item', generalMagia),
          sectionH2('Tormenta', generalTormenta.length), gridLinks('item', generalTormenta),
          sectionH2('Poderes de Grupo', generalGrupo.length), gridLinks('item', generalGrupo),
          sectionH2('Culinária Avançada (Poderes Gerais)', culinariaPoderes.length), gridLinks('item', culinariaPoderes),
          sectionH2('Distinções (Admissão & Lore)', distSummaries.length), gridLinks('item', distSummaries),
          sectionH2('Marcas da Distinção (Poderes Independentes)', distMarcas.length), gridLinks('item', distMarcas),
          sectionH2('Poderes de Distinção', distPowers.length), gridLinks('item', distPowers.map((e) => e.item))
        ].join(''),
        { hubKey: 'indice', prev: '5. Treinador & Variantes', next: '7. Equipamentos & Arsenal' }
      )
    },
    {
      name: '7. Equipamentos & Arsenal',
      text: pageWrap(
        'Índice — Armas, Armaduras, Gerais, Melhorias, Capangas & Veículos',
        `${equipEntries.length} itens.`,
        equipGroups.map(([g, list]) => sectionH2(g, list.length) + gridLinks('item', list.map((e) => e.item))).join(''),
        { hubKey: 'indice', prev: '6. Poderes Gerais & Distinções', next: '8. Magias & Itens Mágicos' }
      )
    },
    {
      name: '8. Magias & Itens Mágicos',
      text: pageWrap(
        'Índice — Magias (por Círculo e Escola), Encantos, Itens Mágicos & Artefatos',
        `${spells.length} magias (com aprimoramentos onuse)${encantosEntries.length ? `, ${encantosEntries.length} encantos` : ''} e ${otherMagicEntries.length} itens mágicos/artefatos.`,
        [
          ...spellGroups.map(([g, list]) => sectionH2(`Magia — ${g}`, list.length) + gridLinks('item', list)),
          ...encantosGroups.map(([g, list]) => sectionH2(g, list.length) + gridLinks('item', list.map((e) => e.item))),
          ...magicGroups.map(([g, list]) => sectionH2(g, list.length) + gridLinks('item', list.map((e) => e.item)))
        ].join(''),
        { hubKey: 'indice', prev: '7. Equipamentos & Arsenal', next: '9. Bases & Opcionais' }
      )
    },
    {
      name: '9. Bases & Opcionais',
      text: pageWrap(
        'Índice — Cômodos, Mobílias, Complicações, Culinária & Domínios',
        `${comodos.length + mobilias.length} itens de base + ${complicacoes.length + complicacoesIdade.length + objetivos.length + papeis.length + culinariaEntries.length + culinariaPoderes.length + construcoes.length + unidades.length} itens de regras opcionais.`,
        [
          sectionH2('Tipos de Base (não ocupam limite)', tiposBase.length), gridLinks('item', tiposBase),
          sectionH2('Cômodos (Base)', comodos.length), gridLinks('item', comodos),
          sectionH2('Mobílias (Base)', mobilias.length), gridLinks('item', mobilias),
          sectionH2('Terrenos (Domínio)', terrenos.length), gridLinks('item', terrenos),
          sectionH2('Cortes (Domínio)', cortes.length), gridLinks('item', cortes),
          sectionH2('Popularidade (Domínio)', popularidades.length), gridLinks('item', popularidades),
          sectionH2('Faixas Etárias (Idades Variadas)', faixasEtarias.length), gridLinks('item', faixasEtarias),
          sectionH2('Características de Idade', idadeTracos.length), gridLinks('item', idadeTracos),
          sectionH2('Complicações', complicacoes.length), gridLinks('item', complicacoes),
          sectionH2('Complicações de Idade', complicacoesIdade.length), gridLinks('item', complicacoesIdade),
          sectionH2('Objetivos Heroicos', objetivos.length), gridLinks('item', objetivos),
          sectionH2('Papéis no Grupo', papeis.length), gridLinks('item', papeis),
          sectionH2('Poderes de Culinária Avançada', culinariaPoderes.length), gridLinks('item', culinariaPoderes),
          sectionH2('Ingredientes (Culinária Avançada)', ingredientes.length), gridLinks('item', ingredientes),
          sectionH2('Pratos Especiais (Culinária Avançada)', pratos.length), gridLinks('item', pratos),
          sectionH2('Construções de Domínio', construcoes.length), gridLinks('item', construcoes),
          sectionH2('Unidades Militares', unidades.length), gridLinks('item', unidades)
        ].join(''),
        { hubKey: 'indice', prev: '8. Magias & Itens Mágicos', next: '10. Tabelas & Macros' }
      )
    },
    {
      name: '10. Tabelas & Macros',
      text: pageWrap(
        'Índice — Tabelas de Rolagem & Macros',
        `${tables.length} tabelas roláveis e ${macros.length} macros utilitárias.`,
        [
          sectionH2('Tabelas de Rolagem', tables.length),
          gridLinks('table', tables),
          sectionH2('Macros Utilitárias', macros.length),
          gridLinks('macro', macros)
        ].join(''),
        { hubKey: 'indice', prev: '9. Bases & Opcionais', next: '' }
      )
    }
  ];

  return [
    { name: JOURNAL_NAMES.guia, pages: guiaPages },
    { name: JOURNAL_NAMES.distincoes, pages: distincoesPages },
    { name: JOURNAL_NAMES.bases, pages: basesPages },
    { name: JOURNAL_NAMES.opcionais, pages: opcionaisPages },
    { name: JOURNAL_NAMES.indice, pages: indicePages }
  ];
}

module.exports = buildJournals;
