#!/usr/bin/env node
/**
 * Diários estruturados v3.3.3 para PUB-DEUSES-DE-ARTON (Foundry VTT v13).
 * 7 Diários interligados via hubNav, paleta dourado-sacro/carmesim RGBA,
 * rodapés ← →, grades multi-colunas e 100% de links {{kind:Nome}} resolvidos para @UUID.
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

const DEUSES_MAIORES = [
  { nome: 'Aharadak', titulo: 'Deus da Tormenta', energia: 'Negativa', arma: 'Corrente de espinhos', page: 148, resumo: 'A corrupção lefeu elevada ao Panteão; exige entrega à dor e à loucura da anticriação.' },
  { nome: 'Allihanna', titulo: 'Deusa da Natureza', energia: 'Positiva', arma: 'Bordão', page: 152, resumo: 'Mãe de feras, florestas e povos bárbaros; reverencia o ciclo selvagem e a preservação.' },
  { nome: 'Arsenal', titulo: 'Deus da Guerra', energia: 'Qualquer', arma: 'Martelo de guerra', page: 156, resumo: 'Mortal que ascendeu pela vitória absoluta; cultua tática, superação e conquista sem trégua.' },
  { nome: 'Azgher', titulo: 'Deus-Sol', energia: 'Positiva', arma: 'Cimitarra', page: 160, resumo: 'Vigilância celeste, luz implacável sobre o deserto e combate eterno contra as trevas.' },
  { nome: 'Hyninn', titulo: 'Deus da Trapaça', energia: 'Qualquer', arma: 'Adaga', page: 164, resumo: 'Ladino cósmico que favorece astúcia, disfarce, improviso e planos audaciosos.' },
  { nome: 'Kallyadranoch', titulo: 'Deus dos Dragões', energia: 'Negativa', arma: 'Lança', page: 168, resumo: 'Soberano dracônico do poder arcano, tirania, soberba e supremacia elemental.' },
  { nome: 'Khalmyr', titulo: 'Deus da Justiça', energia: 'Positiva', arma: 'Espada longa', page: 172, resumo: 'Patrono da lei, ordem, cavaleiros e anões; balança entre misericórdia e punição.' },
  { nome: 'Lena', titulo: 'Deusa da Vida', energia: 'Positiva', arma: '— (nenhuma)', page: 176, resumo: 'Fonte primordial da cura, fertilidade e nascimento; abomina causar dano letal.' },
  { nome: 'Lin-Wu', titulo: 'Deus da Honra', energia: 'Positiva', arma: 'Katana', page: 180, resumo: 'Dragão celestial de Tamu-ra; valoriza honra, tradição, dever e disciplina marcial.' },
  { nome: 'Marah', titulo: 'Deusa da Paz', energia: 'Positiva', arma: '— (nenhuma)', page: 184, resumo: 'Alegria, arte, amor e conciliação; proíbe seus devotos de recorrer à violência.' },
  { nome: 'Megalokk', titulo: 'Deus dos Monstros', energia: 'Negativa', arma: 'Maça', page: 188, resumo: 'Senhor das criaturas colossais, predadores primordiais e selvageria indomada.' },
  { nome: 'Nimb', titulo: 'Deus do Caos', energia: 'Qualquer', arma: '— (aleatória)', page: 192, resumo: 'Acaso, sorte, loucura criativa e reviravoltas imprevisíveis no destino mortal.' },
  { nome: 'Oceano', titulo: 'Deus dos Mares', energia: 'Qualquer', arma: 'Tridente', page: 196, resumo: 'Vastidão abissal, tempestades marítimas e o equilíbrio entre calma e fúria das águas.' },
  { nome: 'Sszzaas', titulo: 'Deus da Traição', energia: 'Negativa', arma: 'Adaga', page: 200, resumo: 'Conhecimento proibido, venenos, manipulação sutil e segredos ocultos em camadas.' },
  { nome: 'Tanna-Toh', titulo: 'Deusa do Conhecimento', energia: 'Positiva', arma: 'Bordão', page: 204, resumo: 'Civilização, ciência, escrita, verdade e busca incansável pela iluminação racional.' },
  { nome: 'Tenebra', titulo: 'Deusa das Trevas', energia: 'Negativa', arma: 'Adaga', page: 208, resumo: 'Noite acolhedora, mortos-vivos, anões rebeldes e refúgio dos seres noturnos.' },
  { nome: 'Thwor', titulo: 'Deus dos Goblinoides', energia: 'Qualquer', arma: 'Machado de guerra', page: 212, resumo: 'General duyshidakk que uniu povos renegados sob a filosofia do Akzath.' },
  { nome: 'Thyatis', titulo: 'Deus da Ressurreição', energia: 'Positiva', arma: 'Espada longa', page: 216, resumo: 'Fênix eterna da segunda chance, profecia e redenção para quem erra.' },
  { nome: 'Valkaria', titulo: 'Deusa da Ambição', energia: 'Positiva', arma: 'Mangual', page: 220, resumo: 'Líder do Panteão e patrona dos aventureiros, coragem, descoberta e liberdade humana.' },
  { nome: 'Wynna', titulo: 'Deusa da Magia', energia: 'Qualquer', arma: 'Adaga', page: 224, resumo: 'Dádiva generosa das artes arcanas e elementais; celebra todo conjurador.' }
];

const ANTIGOS_DEUSES = [
  { nome: 'Glórienn', titulo: 'Antiga Deusa dos Elfos', destino: 'Destituída após a queda de Lenórienn; perdeu seu trono e vagou como divindade caída.' },
  { nome: 'Keenn', titulo: 'Antigo Deus da Guerra', destino: 'Derrotado por Arsenal em combate mortal; muitos sacerdotes passaram a seguir o novo Deus da Guerra.' },
  { nome: 'Ragnar', titulo: 'Antigo Deus da Morte', destino: 'Abatido com a ascensão de Thwor e a transformação da Aliança Negra sob o Akzath.' },
  { nome: 'Tauron', titulo: 'Antigo Deus da Força', destino: 'Morto em confronto direto com Aharadak; seu crânio colossal ainda arde em Tiberus.' },
  { nome: 'Tilliann', titulo: 'Antigo Deus dos Gnomos', destino: 'Expulso do Panteão após a Revolta dos Três; seus filhos vagam por Arton sem sua bênção direta.' }
];

function groupBy(arr, keyFn) {
  const map = new Map();
  for (const x of arr) {
    const k = keyFn(x);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(x);
  }
  return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'));
}

function buildJournals({ actors = [], items = [], tables = [], macros = [] }) {
  const actorDocs = actors.map((a) => a.actorDoc || a.actor || a);
  const npcDocs = actorDocs.filter((a) => a.type === 'npc');
  const hazardDocs = actorDocs.filter((a) => a.type === 'hazard');
  const itemDocs = items.map((e) => e.item);
  const itemEntries = items;

  const classes = itemDocs.filter((i) => i.type === 'classe');
  const spells = itemDocs.filter((i) => i.type === 'magia');
  const weapons = itemDocs.filter((i) => i.type === 'arma');
  const armors = itemDocs.filter((i) => i.type === 'armadura');
  const gear = itemDocs.filter((i) => i.type === 'equipamento');
  const consumables = itemDocs.filter((i) => i.type === 'consumivel');
  const treasures = itemDocs.filter((i) => i.type === 'tesouro');
  const powers = itemEntries.filter((e) => e.item.type === 'poder');

  const fradePowers = powers.filter((e) => e.item.system?.tipo === 'classe' && e.item.system?.subtipo === 'frade').map((e) => e.item);
  const linhagemAbencoada = powers.filter((e) => e.item.system?.tipo === 'classe' && e.item.system?.subtipo === 'arcanista').map((e) => e.item);
  const suraggelPowers = powers.filter((e) => e.item.system?.tipo === 'racial' && e.item.system?.subtipo === 'suraggel').map((e) => e.item);
  const autoridades = powers.filter((e) => e.folderPath?.[2] === 'Autoridades Divinas').map((e) => e.item);
  const fundamentalistas = powers.filter((e) => e.folderPath?.[2] === 'Fundamentalistas').map((e) => e.item);
  const devocoes = powers.filter((e) => e.folderPath?.[2] === 'Devoções').map((e) => e.item);
  const ordensClero = powers.filter((e) => e.folderPath?.[2] === 'Ordens & Clero').map((e) => e.item);
  const menoresSistema = powers.filter((e) => e.folderPath?.[2] === 'Deuses Menores').map((e) => e.item);
  const dadivas = powers.filter((e) => e.folderPath?.[2] === 'Dádivas de Deuses Menores').map((e) => e.item);
  const concedidos = powers.filter((e) => e.item.system?.subtipo === 'concedido').map((e) => e.item);
  const distResumos = powers.filter((e) => e.item.name.startsWith('Distinção: ')).map((e) => e.item);
  const distMarcas = powers.filter((e) => e.item.name.startsWith('Marca da Distinção: ')).map((e) => e.item);
  const distPoderes = powers.filter((e) => e.item.system?.subtipo === 'distincao' && !e.item.name.startsWith('Marca da Distinção: ')).map((e) => e.item);

  const indumentarias = itemEntries.filter((e) => e.folderPath?.[1] === 'Indumentárias Religiosas').map((e) => e.item);
  const liturgicos = itemEntries.filter((e) => e.folderPath?.[0] === 'Itens Litúrgicos').map((e) => e.item);
  const artefatos = itemEntries.filter((e) => e.folderPath?.[0] === 'Artefatos Divinos').map((e) => e.item);
  const arsenalAvatares = itemEntries.filter((e) => e.folderPath?.[0] === 'Arsenal dos Avatares').map((e) => e.item);

  // =========================================================================
  // 1. Panteão & Guia do Devoto
  // =========================================================================
  const jIntro = {
    name: JOURNAL_NAMES.intro,
    pages: [
      {
        name: 'Visão Geral & O Panteão',
        content: pageWrap(
          'Deuses de Arton — Panteão & Guia do Devoto',
          'Tormenta 20 (Jogo do Ano) • Guia definitivo de devoção, classes divinas, distinções e ameaças planares',
          [
            callout(
              'Conteúdo desta Publicação',
              `<strong>${npcDocs.length}</strong> criaturas &amp; avatares, <strong>${hazardDocs.length}</strong> perigos complexos, <strong>${classes.length}</strong> nova classe (Frade), <strong>${concedidos.length}</strong> poderes concedidos, <strong>${distResumos.length}</strong> distinções completas (com Marcas separadas), <strong>${spells.length}</strong> magias divinas/universais, <strong>${liturgicos.length}</strong> itens litúrgicos, <strong>${artefatos.length}</strong> artefatos divinos, <strong>${tables.length}</strong> tabelas e <strong>${macros.length}</strong> macros.`
            ),
            sectionH2('O Equilíbrio dos Vinte'),
            '<p>O Panteão reúne os vinte deuses maiores que sustentam a Criação em Arton. Divindades não existem sem fiéis: a fé mortal molda aspectos, templos e milagres, enquanto os dogmas e Obrigações &amp; Restrições dão direção e drama aos aventureiros devotos.</p>',
            sectionH2('Tabela Rápida de Devoção'),
            '<p>Humanos, meios-elfos, meios-orcs, minauros, moreau e finntroll podem devotar-se a qualquer divindade. Clérigos e frades também escolhem livremente seu patrono. Suraggel podem sempre seguir a divindade ligada à sua herança planar, e feiticeiros de Linhagem Abençoada podem seguir a divindade de seu sangue.</p>',
            sectionH2('Ferramentas Rápidas'),
            styledTable(
              ['Recurso', 'Atalho'],
              [
                ['Sortear Deus do Panteão (d20)', jLink('table', 'Os 20 Deuses Maiores do Panteão')],
                ['Verificar Raça & Classe Permitidas', jLink('macro', 'Verificador de Devoção (Raça & Classe)')],
                ['Sortear Herança Planar (Suraggel)', jLink('table', 'Heranças Planares de Suraggel')],
                ['Navegador Rápido de Compêndios', jLink('macro', 'Navegador Rápido — Deuses de Arton')]
              ]
            )
          ].join(''),
          { hubKey: 'intro', next: 'Novos Poderes Concedidos' }
        )
      },
      {
        name: 'Novos Poderes Concedidos',
        content: pageWrap(
          'Novos Poderes Concedidos',
          'Tabela 1-2 (pp. 42–47) &amp; Deuses Menores em Destaque (pp. 231–233)',
          [
            `<p>Todos os <strong>${concedidos.length}</strong> poderes concedidos inéditos de Deuses de Arton, organizados por divindade na pasta <em>Geral / Concedido</em>.</p>`,
            sectionH2('Lista Completa', concedidos.length),
            gridLinks('item', concedidos)
          ].join(''),
          { hubKey: 'intro', prev: 'Visão Geral & O Panteão', next: 'Ordens, Sacerdotes & Frade' }
        )
      }
    ]
  };

  // =========================================================================
  // 2. Ordens, Sacerdotes & Frade
  // =========================================================================
  const jClasses = {
    name: JOURNAL_NAMES.classes,
    pages: [
      {
        name: 'Nova Classe: Frade',
        content: pageWrap(
          'Nova Classe: Frade',
          'Capítulo 1 (pp. 38–41) • O "mago sagrado" focado em suporte, cura, conhecimento e sacrários',
          [
            callout('Ficha de Classe', classes.map((c) => `• ${jLink('item', c.name)}`).join('<br/>') || '<em>Frade</em>'),
            sectionH2('Habilidades & Poderes de Frade', fradePowers.length),
            gridLinks('item', fradePowers)
          ].join(''),
          { hubKey: 'classes', next: 'Linhagem Abençoada & Suraggel' }
        )
      },
      {
        name: 'Linhagem Abençoada & Suraggel',
        content: pageWrap(
          'Linhagem Abençoada & Heranças de Suraggel',
          'Capítulo 1 (pp. 33, 36–37) • Feiticeiros tocados pelo Panteão e 22 heranças planares',
          [
            sectionH2('Feiticeiro — Linhagem Abençoada', linhagemAbencoada.length),
            gridLinks('item', linhagemAbencoada),
            sectionH2('Suraggel — 22 Heranças Planares Variantes', suraggelPowers.length),
            '<p>Qualquer aggelus ou sulfure pode substituir sua habilidade racial <em>Luz Sagrada</em> ou <em>Sombra Profana</em> por uma das 22 heranças abaixo, refletindo o plano de origem de seu ancestral celestial ou abissal.</p>',
            gridLinks('item', suraggelPowers)
          ].join(''),
          { hubKey: 'classes', prev: 'Nova Classe: Frade', next: 'Autoridades Divinas' }
        )
      },
      {
        name: 'Autoridades Divinas & Magias',
        content: pageWrap(
          'Autoridades Divinas & Novas Magias',
          'Capítulo 1 (pp. 22–23, 60–65) • Prerrogativas eclesiásticas e conjuração divina inédita',
          [
            sectionH2('Autoridades Eclesiásticas dos 20 Deuses', autoridades.length),
            gridLinks('item', autoridades),
            sectionH2('Dogmas Fundamentalistas (Sacerdotes, Druidas & Paladinos)', fundamentalistas.length),
            '<p>Seguidores fanáticos recebem <strong>um poder concedido adicional</strong>, mas devem cumprir dogmas rígidos e empunhar apenas a arma favorita de sua divindade (pp. 11–32).</p>',
            gridLinks('item', fundamentalistas),
            sectionH2('Devoções, Crenças & Obrigações (Maiores, Menores & Antigos)', devocoes.length),
            gridLinks('item', devocoes),
            sectionH2('Ordens & Clero (Sacerdotes, Druidas & Paladinos)', ordensClero.length),
            gridLinks('item', ordensClero),
            sectionH2('Indumentárias Religiosas', indumentarias.length),
            gridLinks('item', indumentarias),
            sectionH2('Magias Divinas & Universais', spells.length),
            ...groupBy(spells, (s) => `${s.system?.circulo || 1}º Círculo — ${ESCOLA_LABELS[s.system?.escola] || 'Outras'}`).map(([grp, list]) => (
              `<h3>${escapeHtml(grp)}</h3>${gridLinks('item', list)}`
            ))
          ].join(''),
          { hubKey: 'classes', prev: 'Linhagem Abençoada & Suraggel', next: 'Guia de Distinções Divinas' }
        )
      }
    ]
  };

  // =========================================================================
  // 3. Guia de Distinções Divinas
  // =========================================================================
  const distRows = distResumos
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    .map((d) => {
      const cleanName = d.name.replace(/^Distinção:\s*/i, '');
      const related = powers.filter((e) => e.folderPath?.[2] === cleanName).map((e) => e.item);
      const marcaLink = d.system?.description?.value?.match(/data-linked-marca="true"[\s\S]*?\{([^}]+)\}/)?.[1];
      return [
        jLink('item', d.name, cleanName),
        marcaLink ? jLink('item', marcaLink) : '—',
        String(related.length)
      ];
    });

  const jDistincoes = {
    name: JOURNAL_NAMES.distincoes,
    pages: [
      {
        name: 'As 23 Distinções de Deuses de Arton',
        content: pageWrap(
          'Guia de Distinções Divinas',
          'Capítulo 2 (pp. 66–141) • Resumos de admissão, Marcas independentes e poderes exclusivos',
          [
            callout(
              'Separação Canônica (Distinção × Marca)',
              'Cada ficha <em>Distinção: &lt;Nome&gt;</em> traz história e critérios de admissão (sem ActiveEffects). Os efeitos mecânicos da Marca vivem em seu próprio poder independente <em>Marca da Distinção: &lt;Nome&gt;</em>, pronto para arrastar para a ficha.',
              'tip'
            ),
            styledTable(['Distinção (Admissão)', 'Marca Independente', 'Poderes'], distRows, [2]),
            sectionH2('Todas as Marcas da Distinção', distMarcas.length),
            gridLinks('item', distMarcas),
            sectionH2('Todos os Poderes de Distinção', distPoderes.length),
            gridLinks('item', distPoderes)
          ].join(''),
          { hubKey: 'distincoes', prev: 'Ordens, Sacerdotes & Frade', next: 'Dossiês dos 20 Deuses Maiores' }
        )
      }
    ]
  };

  // =========================================================================
  // 4. Dossiês dos 20 Deuses Maiores
  // =========================================================================
  const deusesRows = DEUSES_MAIORES.map((d) => {
    const avatarName = d.nome === 'Oceano' ? 'Avatar do Oceano' : `Avatar de ${d.nome}`;
    const hasAvatar = npcDocs.some((a) => a.name === avatarName);
    const autoridade = autoridades.find((a) => a.name.endsWith(`: ${d.nome}`));
    return [
      `<strong>${escapeHtml(d.nome)}</strong><br/><small>${escapeHtml(d.titulo)} (p. ${d.page})</small>`,
      escapeHtml(d.energia),
      escapeHtml(d.arma),
      hasAvatar ? jLink('actor', avatarName) : '—',
      autoridade ? jLink('item', autoridade.name, 'Autoridade') : '—'
    ];
  });

  const jDeuses = {
    name: JOURNAL_NAMES.deuses,
    pages: [
      {
        name: 'Panteão Completo & Avatares',
        content: pageWrap(
          'Os 20 Deuses Maiores do Panteão',
          'Capítulo 3 (pp. 144–227) • Portfólios, armas preferidas, autoridades e fichas de Avatares',
          [
            styledTable(['Divindade', 'Energia', 'Arma Preferida', 'Avatar', 'Autoridade'], deusesRows, [1]),
            sectionH2('Resumo de Dogmas'),
            styledTable(
              ['Deus', 'Essência'],
              DEUSES_MAIORES.map((d) => [`<strong>${escapeHtml(d.nome)}</strong>`, escapeHtml(d.resumo)])
            )
          ].join(''),
          { hubKey: 'deuses', prev: 'Guia de Distinções Divinas', next: 'Deuses Menores, Antigos & Artefatos' }
        )
      }
    ]
  };

  // =========================================================================
  // 5. Deuses Menores, Antigos & Artefatos
  // =========================================================================
  const jMenores = {
    name: JOURNAL_NAMES.menores,
    pages: [
      {
        name: 'Deuses Menores & Os Antigos Deuses',
        content: pageWrap(
          'Deuses Menores & Os 5 Antigos Deuses',
          'Capítulo 3 (pp. 228–245) • Ascensão divina, Dádivas e o legado dos deuses caídos',
          [
            sectionH2('Dádivas de Deuses Menores', dadivas.length),
            '<p>Deuses menores em ascensão acumulam dádivas divinas conforme seu status divino (até 2 × status).</p>',
            gridLinks('item', dadivas),
            sectionH2('Naturezas, Status Divino, Papéis & Parceiros de Deuses Menores', menoresSistema.length),
            gridLinks('item', menoresSistema),
            sectionH2('Os 5 Antigos Deuses'),
            styledTable(
              ['Divindade', 'Antigo Título', 'Destino'],
              ANTIGOS_DEUSES.map((d) => [`<strong>${escapeHtml(d.nome)}</strong>`, escapeHtml(d.titulo), escapeHtml(d.destino)])
            ),
            callout('Tabela Rápida', `Sortear um dos antigos deuses: ${jLink('table', 'Os 5 Antigos Deuses')}`)
          ].join(''),
          { hubKey: 'menores', prev: 'Dossiês dos 20 Deuses Maiores', next: 'Artefatos Divinos & Itens Litúrgicos' }
        )
      },
      {
        name: 'Artefatos Divinos & Itens Litúrgicos',
        content: pageWrap(
          'Artefatos Divinos & Itens Litúrgicos',
          'Capítulos 1 & 3 (pp. 55–59, 246–249) • Relíquias sagradas e armas lendárias dos deuses',
          [
            sectionH2('Artefatos Divinos', artefatos.length),
            gridLinks('item', artefatos),
            sectionH2('Arsenal dos Avatares & Entidades', arsenalAvatares.length),
            gridLinks('item', arsenalAvatares),
            sectionH2('Itens Litúrgicos', liturgicos.length),
            '<p>Itens litúrgicos são identificados exclusivamente com <strong>Religião</strong> (devotos do deus associado recebem +5).</p>',
            gridLinks('item', liturgicos)
          ].join(''),
          { hubKey: 'menores', prev: 'Deuses Menores & Os Antigos Deuses', next: 'Bestiário Divino & Perigos' }
        )
      }
    ]
  };

  // =========================================================================
  // 6. Bestiário Divino & Perigos
  // =========================================================================
  const parceirosList = powers.filter((e) => /^(Parceiro|Montaria|Familiar): /i.test(e.item.name)).map((e) => e.item);
  const actorGroups = groupBy(actors, (e) => e.folderPath?.[0] || 'Outros');
  const jBestiario = {
    name: JOURNAL_NAMES.bestiario,
    pages: [
      {
        name: 'Ameaças Divinas por Grupo',
        content: pageWrap(
          'Bestiário Divino & Perigos Complexos',
          'Capítulo 4 (pp. 250–319) • Tabela 4-1 completa: 76 criaturas/avatares e 3 perigos complexos',
          [
            callout(
              'Perigos Complexos & Encontros',
              `Rolar eventos ou encontros diretamente: ${jLink('table', 'Eventos do Pântano Amaldiçoado')} • ${jLink('table', 'Eventos do Cataclismo')} • ${jLink('macro', 'Gerar Encontro Divino por Patamar')}`
            ),
            ...(parceirosList.length > 0
              ? [
                  sectionH2('Parceiros, Montarias & Familiares (Itens Standalone)', parceirosList.length),
                  '<p>Todas as criaturas que atuam como parceiro, montaria ou familiar possuem tanto a característica na própria ficha quanto um poder independente arrastável para fichas de personagem.</p>',
                  gridLinks('item', parceirosList)
                ]
              : []),
            ...actorGroups.map(([grp, list]) => {
              const docs = list.map((e) => e.actorDoc || e);
              return `${sectionH2(grp, docs.length)}${gridLinks('actor', docs)}`;
            })
          ].join(''),
          { hubKey: 'bestiario', prev: 'Deuses Menores, Antigos & Artefatos', next: 'Índice Completo de Compêndios' }
        )
      }
    ]
  };

  // =========================================================================
  // 7. Índice Completo de Compêndios
  // =========================================================================
  const allEquip = [...weapons, ...armors, ...gear, ...consumables, ...treasures];
  const jIndice = {
    name: JOURNAL_NAMES.indice,
    pages: [
      {
        name: 'Índice Geral — Todos os Documentos',
        content: pageWrap(
          'Índice Completo — Deuses de Arton',
          `Acesso direto a todos os ${actorDocs.length} atores/perigos, ${itemDocs.length} itens, ${tables.length} tabelas e ${macros.length} macros`,
          [
            sectionH2('Resumo Numérico'),
            styledTable(
              ['Categoria', 'Quantidade'],
              [
                ['Atores & Avatares (NPC)', String(npcDocs.length)],
                ['Perigos Complexos (Hazard)', String(hazardDocs.length)],
                ['Classes (Frade)', String(classes.length)],
                ['Poderes (Concedidos, Frade, Suraggel, Distinções, Dádivas)', String(powers.length)],
                ['Magias Divinas & Universais', String(spells.length)],
                ['Equipamentos, Consumíveis, Litúrgicos & Artefatos', String(allEquip.length)],
                ['Tabelas de Rolagem', String(tables.length)],
                ['Macros Utilitárias', String(macros.length)]
              ],
              [1]
            ),
            sectionH2('Tabelas de Rolagem', tables.length),
            gridLinks('table', tables),
            sectionH2('Macros Utilitárias', macros.length),
            gridLinks('macro', macros),
            sectionH2('Equipamentos, Litúrgicos & Artefatos', allEquip.length),
            gridLinks('item', allEquip)
          ].join(''),
          { hubKey: 'indice', prev: 'Bestiário Divino & Perigos' }
        )
      }
    ]
  };

  return [jIntro, jClasses, jDistincoes, jDeuses, jMenores, jBestiario, jIndice];
}

module.exports = buildJournals;
