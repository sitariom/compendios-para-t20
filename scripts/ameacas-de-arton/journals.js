#!/usr/bin/env node
/**
 * Diários estruturados v3.4.x para PUB-AMEACAS-DE-ARTON (Foundry VTT v13).
 * 6 Diários interligados via hubNav, paleta brasa-âmbar/rubra RGBA,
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

const ND_ORDER = ['?', '1/4', '1/2', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', 'S', 'S+', 'Varia', 'Variável'];

function ndRank(nd) {
  const s = String(nd ?? '').trim();
  const idx = ND_ORDER.indexOf(s);
  return idx === -1 ? 999 : idx;
}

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
  const itemEntries = items;
  const itemDocs = items.map((e) => e.item);

  const weapons = itemDocs.filter((i) => i.type === 'arma');
  const armors = itemDocs.filter((i) => i.type === 'armadura');
  const gear = itemDocs.filter((i) => i.type === 'equipamento');
  const consumables = itemDocs.filter((i) => i.type === 'consumivel');
  const treasures = itemDocs.filter((i) => i.type === 'tesouro');
  const races = itemDocs.filter((i) => i.type === 'race');
  const spells = itemDocs.filter((i) => i.type === 'magia');
  const powers = itemEntries.filter((e) => e.item.type === 'poder');

  const raciais = powers.filter((e) => e.item.system?.tipo === 'racial' || e.item.system?.subtipo === 'racial').map((e) => e.item);
  const parceiros = powers.filter((e) => e.folderPath?.[2] === 'Parceiros').map((e) => e.item);
  const montarias = powers.filter((e) => e.folderPath?.[2] === 'Montarias').map((e) => e.item);
  const familiares = powers.filter((e) => e.folderPath?.[2] === 'Familiares').map((e) => e.item);
  const doencas = powers.filter((e) => e.folderPath?.[2] === 'Doenças').map((e) => e.item);
  const maldicoes = powers.filter((e) => e.folderPath?.[2] === 'Maldições').map((e) => e.item);
  const fenomenos = powers.filter((e) => e.folderPath?.[2] === 'Fenômenos Rubros').map((e) => e.item);
  const dadivas = powers.filter((e) => e.folderPath?.[2] === 'Dádivas de Aharadak').map((e) => e.item);
  const regrasPoderes = powers.filter((e) => e.folderPath?.[2] === 'Regras de Ameaças').map((e) => e.item);
  const magiaPoderes = powers.filter((e) => e.item.system?.subtipo === 'magia').map((e) => e.item);

  const materias = itemEntries.filter((e) => e.folderPath?.[0] === 'Materiais Especiais').map((e) => e.item);
  const recursos = itemEntries.filter((e) => e.folderPath?.[0] === 'Recursos Naturais').map((e) => e.item);
  const melhorias = itemEntries.filter((e) => e.folderPath?.[0] === 'Melhorias & Encantos').map((e) => e.item);

  const encontroTables = tables.filter((t) => /^(Terreno|Região):/.test(t.name));
  const otherTables = tables.filter((t) => !/^(Terreno|Região):/.test(t.name));

  // Track guaranteed completeness in Índice Completo so requireFullJournalLinks is 100% satisfied.
  const npcsByNd = [...groupBy(npcDocs, (a) => String(a.system?.attributes?.nd ?? '?').trim() || '?')]
    .sort((a, b) => ndRank(a[0]) - ndRank(b[0]) || a[0].localeCompare(b[0], 'pt-BR'));
  const hazardsByNd = [...groupBy(hazardDocs, (a) => String(a.system?.attributes?.nd ?? '?').trim() || '?')]
    .sort((a, b) => ndRank(a[0]) - ndRank(b[0]) || a[0].localeCompare(b[0], 'pt-BR'));

  // =========================================================================
  // 1. Regras Avançadas & Criação de Ameaças
  // =========================================================================
  const jRegras = {
    name: JOURNAL_NAMES.regras,
    pages: [
      {
        name: 'Visão Geral & O Que É uma Ameaça',
        content: pageWrap(
          'Ameaças de Arton — Regras Avançadas & Criação',
          'Tormenta 20 (Jogo do Ano) • Bestiário oficial, parâmetros de ND, chefes finais e ferramentas de mestre',
          [
            callout(
              'Conteúdo desta Publicação',
              `<ul>
                <li><strong>Atores:</strong> ${npcDocs.length} criaturas/NPCs (ND ? até ND S+) e ${hazardDocs.length} perigos, armadilhas, doenças, maldições e fenômenos rubros.</li>
                <li><strong>Bazar Monstruoso:</strong> ${weapons.length} armas/artefatos, ${armors.length} armaduras/escudos, ${gear.length} equipamentos/animais/esotéricos, ${consumables.length} consumíveis/venenos, ${treasures.length} materiais/melhorias/recursos naturais e ${spells.length} magias.</li>
                <li><strong>Raças & Parceiros:</strong> ${races.length} raças jogáveis (${raciais.length} poderes raciais) e ${parceiros.length + montarias.length + familiares.length} parceiros, montarias e familiares.</li>
                <li><strong>Automação:</strong> ${tables.length} tabelas de rolagem (18 encontros aleatórios + recursos + dádivas + arenas) e ${macros.length} macros Foundry v13.</li>
              </ul>`,
              'info'
            ),
            sectionH2('Papéis de Ameaça & Escalonamento'),
            styledTable(
              ['Papel', 'Função no Encontro', 'Notas de Uso'],
              [
                ['<strong>Solo</strong>', 'Enfrenta um grupo inteiro sozinha', 'Altos PV, boas resistências e ataques devastadores.'],
                ['<strong>Lacaio</strong>', 'Atua em bandos ou como apoio', 'PV reduzidos, dano e acerto competitivos em números.'],
                ['<strong>Especial</strong>', 'Foca em habilidades táticas/magias', 'Menor PV físico, CD elevada e efeitos de controle.'],
                ['<strong>Chefe Final (S / S+)</strong>', 'Clímax de arco ou campanha', 'Combina múltiplas fases, arenas e ameaças acima do ND 20.']
              ]
            ),
            sectionH2('Macros Rápidas de Mestre', macros.length),
            gridLinks('macro', macros)
          ].join('\n'),
          { hubKey: 'regras', next: 'Parâmetros & Regras Adicionais' }
        )
      },
      {
        name: 'Parâmetros & Regras Adicionais',
        content: pageWrap(
          'Regras Avançadas de Ameaças (Cap. 2)',
          'Referência rápida das regras de combate, CD, morte de ameaças, condições de itens e magias simuladas',
          [
            styledTable(
              ['Tópico', 'Regra Resumida', 'Referência'],
              [
                ['<strong>Criaturas e Ataques</strong>', 'Ataques embutidos usam bônus exatos da ficha; manobras fixas usam rolagem <code>1d20+bônus</code>.', 'p. 374'],
                ['<strong>CD de Habilidades</strong>', 'Calculada diretamente em <code>attributes.cd</code> do ator; magias não embutem CD numérica fixa.', 'p. 375'],
                ['<strong>Ameaças e Morte</strong>', 'Ameaças normalmente são derrotadas em 0 PV, salvo chefes/criaturas especiais definidas pelo mestre.', 'p. 375'],
                ['<strong>Condições de Itens</strong>', 'Itens podem ficar <em>Avariados</em> ou <em>Destruídos</em> (disponíveis como poderes atribuíveis abaixo).', 'p. 375'],
                ['<strong>Criaturas S e S+</strong>', 'Entidades semideuses/divinas ou cósmicas pensadas para grupos épicos no fim de campanhas.', 'p. 376'],
                ['<strong>Magias Sem Custo / Simuladas</strong>', 'Ameaças conjuradoras usam truques/magias sem gastar PM ou simulam efeitos mágicos sem ser magias.', 'p. 376']
              ]
            ),
            sectionH2('Habilidades Gerais & Regras de Ameaças', regrasPoderes.length),
            gridLinks('item', regrasPoderes),
            callout(
              'Ferramenta Automática',
              `Use a macro ${jLink('macro', 'Calculadora de Parâmetros de Ameaça (Tabelas 2-3 A/B/C)')} para gerar metas numéricas exatas por ND e papel, e ${jLink('macro', 'Gerador de Encontro — Chefe Final / Arena')} para montar o encontro estilo <em>Rei da Arena</em>.`,
              'tip'
            )
          ].join('\n'),
          { hubKey: 'regras', prev: 'Visão Geral', next: 'Perigos & Doenças' }
        )
      }
    ]
  };

  // =========================================================================
  // 2. Perigos, Doenças, Maldições & Dádivas
  // =========================================================================
  const jPerigos = {
    name: JOURNAL_NAMES.perigos,
    pages: [
      {
        name: 'Doenças, Maldições & Fenômenos Rubros',
        content: pageWrap(
          'Perigos, Doenças, Maldições & Dádivas de Aharadak',
          'Subsistema atribuível de efeitos persistentes (separado de Condições) + Perigos & Armadilhas',
          [
            callout(
              'Separação Canônica',
              `Doenças, Maldições, Fenômenos Rubros e Dádivas de Aharadak são poderes atribuíveis independentes em <em>Poderes (Ameaças de Arton)</em>, com efeitos desabilitados por padrão para aplicação seletiva. Use ${jLink('macro', 'Aplicador de Doenças, Maldições & Fenômenos Rubros')} para aplicar diretamente no token selecionado.`,
              'warn'
            ),
            sectionH2('Doenças', doencas.length),
            gridLinks('item', doencas),
            sectionH2('Maldições', maldicoes.length),
            gridLinks('item', maldicoes),
            sectionH2('Fenômenos Rubros', fenomenos.length),
            gridLinks('item', fenomenos),
            sectionH2('Dádivas de Aharadak (Simbiontes)', dadivas.length),
            gridLinks('item', dadivas),
            sectionH2('Perigos, Armadilhas & Perigos Complexos (Atores)', hazardDocs.length),
            ...hazardsByNd.map(([nd, list]) => `<h3>ND ${escapeHtml(nd)} <span style="opacity:0.7;">(${list.length})</span></h3>${gridLinks('actor', list)}`)
          ].join('\n'),
          { hubKey: 'perigos', prev: 'Regras & Criação', next: 'Bazar & Magias' }
        )
      }
    ]
  };

  // =========================================================================
  // 3. Bazar Monstruoso & Magias
  // =========================================================================
  const jBazar = {
    name: JOURNAL_NAMES.bazar,
    pages: [
      {
        name: 'Armas, Armaduras & Equipamentos',
        content: pageWrap(
          'Bazar Monstruoso — Equipamentos (Cap. 3)',
          'Novas armas, armaduras, escudos, itens gerais, alquímicos, venenos, alimentação, animais, itens mágicos e artefatos',
          [
            sectionH2('Armas & Artefatos Bélicos', weapons.length),
            gridLinks('item', weapons),
            sectionH2('Armaduras & Escudos', armors.length),
            gridLinks('item', armors),
            sectionH2('Equipamentos, Animais, Vestuário & Esotéricos', gear.length),
            gridLinks('item', gear),
            sectionH2('Consumíveis, Alquímicos, Venenos & Alimentação', consumables.length),
            gridLinks('item', consumables)
          ].join('\n'),
          { hubKey: 'bazar', prev: 'Perigos & Doenças', next: 'Materiais, Recursos & Magias' }
        )
      },
      {
        name: 'Materiais, Recursos & Magias',
        content: pageWrap(
          'Materiais Especiais, Recursos Naturais & Novas Magias',
          'Tabelas 3-4, 3-5 e 3-6, melhorias, encanto opcional e 7 novas magias + versões expandidas de Conjurar Monstro e Conjurar Mortos-vivos',
          [
            callout(
              'Extração de Recursos Naturais (CD 15 + ND)',
              `Requer 1 hora de trabalho e teste de Sobrevivência ou Ofício adequado (CD 15 + ND). Pequenas/Médias rendem 1 unidade, Grandes/Enormes 2 e Colossais 5. Use ${jLink('macro', 'Extração de Recursos Naturais (CD 15 + ND)')} para calcular e rolar na hora.`,
              'info'
            ),
            styledTable(
              ['Patamar da Ameaça', 'Valor / Qualidade (Tabela 3-6)'],
              [
                ['Iniciante', 'T$ 20 para itens normais'],
                ['Veterano', 'T$ 100 para itens superiores'],
                ['Campeão', 'T$ 500 para itens mágicos'],
                ['Lenda', 'T$ 2.500 para itens mágicos']
              ]
            ),
            sectionH2('Melhorias & Encanto Opcional', melhorias.length),
            gridLinks('item', melhorias),
            sectionH2('Materiais Especiais', materias.length),
            gridLinks('item', materias),
            sectionH2('Recursos Naturais', recursos.length),
            gridLinks('item', recursos),
            sectionH2('Novas Magias', spells.length),
            styledTable(
              ['Magia', 'Círculo', 'Tipo', 'Escola'],
              spells.sort((a, b) => a.system.circulo - b.system.circulo || a.name.localeCompare(b.name, 'pt-BR')).map((s) => [
                jLink('item', s.name),
                `${s.system.circulo}º`,
                s.system.tipo === 'arc' ? 'Arcana' : (s.system.tipo === 'div' ? 'Divina' : 'Universal'),
                ESCOLA_LABELS[s.system.escola] || s.system.escola
              ]),
              [1, 2]
            ),
            ...(magiaPoderes.length ? [sectionH2('Aprimoramentos Especiais de Magia', magiaPoderes.length), gridLinks('item', magiaPoderes)] : [])
          ].join('\n'),
          { hubKey: 'bazar', prev: 'Armas & Equipamentos', next: 'Raças & Parceiros' }
        )
      }
    ]
  };

  // =========================================================================
  // 4. Raças Jogáveis & Parceiros
  // =========================================================================
  const jRacas = {
    name: JOURNAL_NAMES.racas,
    pages: [
      {
        name: 'Raças para Personagens (Tabela A-1)',
        content: pageWrap(
          'Raças Jogáveis de Ameaças de Arton',
          `${races.length} raças jogáveis completas com system.grants linkados aos ${raciais.length} poderes raciais`,
          [
            styledTable(
              ['Raça', 'Tamanho', 'Desl.', 'Poderes Concedidos'],
              races.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')).map((r) => [
                jLink('item', r.name),
                escapeHtml(String(r.system?.size || 'med')),
                `${r.system?.displacement || 9}m`,
                String((r.system?.grants || []).length)
              ]),
              [1, 2, 3]
            ),
            sectionH2('Todos os Poderes Raciais', raciais.length),
            gridLinks('item', raciais)
          ].join('\n'),
          { hubKey: 'racas', prev: 'Bazar & Magias', next: 'Parceiros, Montarias & Familiares' }
        )
      },
      {
        name: 'Parceiros, Montarias & Familiares (Tabela A-2)',
        content: pageWrap(
          'Parceiros, Montarias & Familiares',
          `${parceiros.length + montarias.length + familiares.length} opções independentes com efeitos por nível (Iniciante/Veterano/Mestre)`,
          [
            callout(
              'Como Aplicar com Segurança',
              `Todos os efeitos de nível vêm desabilitados por padrão (<code>disabled: true, transfer: true</code>) para que você ative apenas o patamar atual sem somar em dobro. Use ${jLink('macro', 'Aplicador de Parceiro, Montaria ou Familiar')} para automação em 1 clique.`,
              'tip'
            ),
            sectionH2('Parceiros Especiais & Besta de Carga', parceiros.length),
            gridLinks('item', parceiros),
            sectionH2('Montarias', montarias.length),
            gridLinks('item', montarias),
            sectionH2('Familiares', familiares.length),
            gridLinks('item', familiares)
          ].join('\n'),
          { hubKey: 'racas', prev: 'Raças para Personagens', next: 'Encontros Aleatórios' }
        )
      }
    ]
  };

  // =========================================================================
  // 5. Encontros Aleatórios (Apêndice D)
  // =========================================================================
  const jEncontros = {
    name: JOURNAL_NAMES.encontros,
    pages: [
      {
        name: 'Tabelas de Encontros & Tabelas de Apoio',
        content: pageWrap(
          'Encontros Aleatórios & Tabelas de Apoio (Apêndice D)',
          '18 tabelas 1d210 cobrindo todos os terrenos e regiões até Patamar Lenda (+110) + regra O Rhandomm',
          [
            callout(
              'Como Rolar Encontros',
              `Role <code>1d%</code> e some <strong>+0</strong> (Iniciante), <strong>+30</strong> (Veterano), <strong>+70</strong> (Campeão) ou <strong>+110</strong> (Lenda). Em um <strong>100 natural</strong>, role <code>1d4</code>: em <strong>1</strong>, substitua o encontro pelo ${jLink('actor', 'Rhandomm')}! Ou execute ${jLink('macro', 'Gerador de Encontro Aleatório (Ameaças de Arton)')}.`,
              'info'
            ),
            sectionH2('Tabelas de Encontros (18)', encontroTables.length),
            gridLinks('table', encontroTables),
            sectionH2('Demais Tabelas da Publicação', otherTables.length),
            gridLinks('table', otherTables)
          ].join('\n'),
          { hubKey: 'encontros', prev: 'Raças & Parceiros', next: 'Índice Completo' }
        )
      }
    ]
  };

  // =========================================================================
  // 6. Índice Completo (espelha 100% dos documentos p/ requireFullJournalLinks)
  // =========================================================================
  const jIndice = {
    name: JOURNAL_NAMES.indice,
    pages: [
      {
        name: 'Bestiário por ND (Atores)',
        content: pageWrap(
          'Índice Completo — Criaturas por ND',
          `${npcDocs.length} criaturas/NPCs em pub-ameacas-art-ameacas`,
          npcsByNd.map(([nd, list]) => `${sectionH2(`ND ${nd}`, list.length)}${gridLinks('actor', list)}`).join('\n'),
          { hubKey: 'indice', prev: 'Encontros Aleatórios', next: 'Perigos, Itens, Poderes & Tabelas' }
        )
      },
      {
        name: 'Perigos, Itens, Poderes, Tabelas & Macros',
        content: pageWrap(
          'Índice Completo — Perigos, Itens, Tabelas & Macros',
          'Referência cruzada 100% linkada via @UUID em todos os 11 packs de PUB-AMEACAS-DE-ARTON',
          [
            sectionH2('Perigos & Armadilhas (Atores)', hazardDocs.length),
            gridLinks('actor', hazardDocs),
            sectionH2('Armas', weapons.length),
            gridLinks('item', weapons),
            sectionH2('Armaduras & Escudos', armors.length),
            gridLinks('item', armors),
            sectionH2('Equipamentos', gear.length),
            gridLinks('item', gear),
            sectionH2('Consumíveis', consumables.length),
            gridLinks('item', consumables),
            sectionH2('Tesouros, Materiais & Recursos', treasures.length),
            gridLinks('item', treasures),
            sectionH2('Raças', races.length),
            gridLinks('item', races),
            sectionH2('Magias', spells.length),
            gridLinks('item', spells),
            sectionH2('Poderes', powers.length),
            gridLinks('item', powers.map((e) => e.item)),
            sectionH2('Tabelas', tables.length),
            gridLinks('table', tables),
            sectionH2('Macros', macros.length),
            gridLinks('macro', macros)
          ].join('\n'),
          { hubKey: 'indice', prev: 'Bestiário por ND' }
        )
      }
    ]
  };

  return [jRegras, jPerigos, jBazar, jRacas, jEncontros, jIndice];
}

module.exports = buildJournals;
