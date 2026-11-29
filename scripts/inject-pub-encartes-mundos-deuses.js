#!/usr/bin/env node
/**
 * Injetor Canônico: Encartes Mundos dos Deuses (PUB-ENCARTES-MUNDOS-DOS-DEUSES)
 *
 * Gera:
 * - pub-enc-deuses-diarios: Diário completo com 21 páginas (Símbolos Sagrados + 20 Mundos Divinos)
 * - pub-enc-deuses-tabelas: Tabela 1d20 "Destino Planar — Os 20 Mundos Divinos do Panteão"
 */

const path = require('path');
const { commitHierarchicalAndPurgeLegacy, VALID_STATS_AUTHOR } = require('./legacy-revalidator');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUB_PACKS_DIR = path.join(ROOT_DIR, 'packs', 'publicacoes', 'encartes-mundos-deuses');

const statsHeader = {
  coreVersion: '13.351',
  systemId: 'tormenta20',
  systemVersion: '1.5.015',
  createdTime: Date.now(),
  modifiedTime: Date.now(),
  lastModifiedBy: VALID_STATS_AUTHOR
};

const ICON = {
  diario: 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp',
  tabela: 'systems/tormenta20/icons/poderes/concedidos.webp'
};

const REALMS = [
  { deus: 'Nimb', mundo: 'Al-Gazara', p: 4, tema: 'Caos, Sorte e Azar', resumo: 'Plano onde leis da física e do senso comum se invertem a cada instante: grama azul nos céus, gravata arquimaga, vila de tulipas teatrais e servos impossíveis que executam os desígnios insondáveis do Deus do Caos.' },
  { deus: 'Allihanna', mundo: 'Arbória', p: 6, tema: 'Natureza e Vida Selvagem', resumo: 'Manifestação viva da Deusa da Natureza, com florestas colossais, cachoeiras ensurdecedoras e a Árvore do Mundo cujas raízes atravessam os Planos e tocam cada planta existente em Arton.' },
  { deus: 'Megalokk', mundo: 'Chacina', p: 8, tema: 'Monstros e Caçada Primordial', resumo: 'Retrato eterno da Era dos Monstros, dominado por montanhas de ossos fossilizados, kaiju colossais e o ciclo implacável entre caçadores e feras divinas.' },
  { deus: 'Kallyadranoch', mundo: 'Drashantyr', p: 10, tema: 'Dragões e Poder', resumo: 'O outrora selado Cemitério dos Dragões, lar do Deus dos Dragões, repleto de tesouros incontáveis e governado internamente pela enigmática kobold-imperatriz.' },
  { deus: 'Wynna', mundo: 'Magika', p: 12, tema: 'Magia Arcana e Imaginação', resumo: 'Um encantamento inacabado transformado em mundo: rios de luz que desafiam a gravidade, areia cintilante e maravilhas onde beleza e perigo mágico caminham lado a lado.' },
  { deus: 'Valkaria', mundo: 'Odisseia', p: 14, tema: 'Aventura e Ambição', resumo: 'O mundo dos sonhos de todo aventureiro, repleto de estalagens, masmorras, castelos e desafios épicos perpétuos sem espaço para estagnação ou ociosidade.' },
  { deus: 'Khalmyr', mundo: 'Ordine', p: 16, tema: 'Justiça e Ordem Absoluta', resumo: 'Reino de simetria rigorosa, lavouras em ângulos perfeitos e aves voando em formação fechada, onde nenhuma casualidade perturba a balança da Justiça.' },
  { deus: 'Oceano', mundo: 'Pelágia', p: 18, tema: 'Mares e Profundezas', resumo: 'Imensidão azul plácida pontilhada por ilhotas rochosas, cidades formadas por naufrágios e disputas políticas entre Ayllana, Tessalus e o pacifista almirante Tazzanit.' },
  { deus: 'Thyatis', mundo: 'Pyra', p: 20, tema: 'Ressurreição e Profecia', resumo: 'Oceanos de lava, ilhas vulcânicas e um deserto de cinzas mnemônicas cujo centro abriga uma cidade-fortaleza de gênios do fogo — a prova ardente de quem busca uma segunda chance.' },
  { deus: 'Hyninn', mundo: 'Ramknal', p: 22, tema: 'Trapaça e Esperteza', resumo: 'Plano outrora abandonado e moldado por apostas, barganhas e enigmas cósmicos cuja solução suprema certas facções da Igreja de Hyninn tentam impedir.' },
  { deus: 'Marah', mundo: 'Serena', p: 24, tema: 'Paz e Amor', resumo: 'Campos eternamente floridos onde feridas se curam e armas falham, mas que esconde calabouços no palácio onde sentimentos violentos são pacificados em cânticos eternos.' },
  { deus: 'Aharadak', mundo: 'Shand’krar', p: 26, tema: 'Tormenta e Corrupção Rubra', resumo: 'Antiga Kundali de Tauron usurpada pela Tormenta após a queda do Deus da Força; montanhas transformadas em vidro rubro cortante que se conectam a focos em Arton.' },
  { deus: 'Azgher', mundo: 'Solaris', p: 28, tema: 'Sol Eterno e Vigilância', resumo: 'Deserto inclemente sem noite e sem sombras fixas, percorrido por tribos nômades e pelos Oráculos da Areia no mítico Mar de Tendas.' },
  { deus: 'Tenebra', mundo: 'Sombria', p: 30, tema: 'Trevas e Mortos-Vivos', resumo: 'Mundo de noite eterna iluminado apenas por uma lua prateada, lar de mortos-vivos, frestas infinitas e da burocrática torre dos demônios da pólvora.' },
  { deus: 'Lin-Wu', mundo: 'Sora', p: 32, tema: 'Honra e Etiqueta', resumo: 'Campos das Almas sob cerejeiras em flor e doze feudos em equilíbrio diplomático estrito, onde espíritos honrados aguardam julgamento e reencarnação.' },
  { deus: 'Tanna-Toh', mundo: 'Terápolis', p: 34, tema: 'Conhecimento e Civilização', resumo: 'Megalópole infinita sem ermos selvagens, coberta por bibliotecas e monumentos onde detetives de Tanna-Toh caçam os apagadores da Sociedade da Chama Argêntea.' },
  { deus: 'Thwor', mundo: 'Thworakkar', p: 36, tema: 'Mundo Como Deve Ser', resumo: 'Forjada sobre as cinzas da antiga Deathok de Ragnar: uma paisagem frenética de cidades-fábricas a vapor, trilhos e fortalezas móveis em transformação contínua.' },
  { deus: 'Sszzaas', mundo: 'Venomia', p: 38, tema: 'Traição e Veneno', resumo: 'Plano letal envolto em gases corrosivos e névoas traiçoeiras, marcado pela lenda de Diltrinn e intrigas eternas gravadas em pedra.' },
  { deus: 'Lena', mundo: 'Vitalia', p: 40, tema: 'Vida e Cura', resumo: 'Paraíso onde a Vida pulsa como um tambor incessante e toda cicatriz desaparece instantaneamente, servindo de contraponto vital a toda a Criação.' },
  { deus: 'Arsenal', mundo: 'Werra', p: 42, tema: 'Guerra Estratégica e Força', resumo: 'Transformado da antiga carnificina de Keenn em uma máquina de guerra disciplinada e implacável, onde o próprio Arsenal surge em campo para testar campeões.' }
];

async function run() {
  console.log('================================================================================');
  console.log('📖 PROCESSANDO PUBLICAÇÃO #5 (T20_valido): ENCARTES MUNDOS DOS DEUSES');
  console.log('================================================================================');

  const journalId = 'pubEncDeusesJrn1';
  const pages = [
    {
      _id: 'pubEncDeusesPg01',
      name: '1. Os Símbolos Sagrados do Panteão (p. 1–2)',
      type: 'text',
      sort: 100000,
      ownership: { default: -1 },
      text: {
        format: 1,
        content: `<h2>Os Símbolos Sagrados do Panteão</h2>
<p>As páginas iniciais do encarte apresentam os símbolos sagrados dos 20 deuses do Panteão atual e de divindades caídas ou antigas de Arton:</p>
<ul>
  <li><strong>Panteão Atual (20):</strong> Aharadak, Allihanna, Arsenal, Azgher, Hyninn, Kallyadranoch, Khalmyr, Lena, Lin-Wu, Marah, Megalokk, Nimb, Oceano, Sszzaas, Tanna-Toh, Tenebra, Thyatis, Thwor, Valkaria, Wynna.</li>
  <li><strong>Divindades Antigas / Caídas destacadas nos encartes:</strong> Glórienn, Keenn, Ragnar, Tauron, Tilliann.</li>
</ul>`
      },
      _stats: statsHeader
    },
    ...REALMS.map((r, idx) => ({
      _id: `pubEncDeusesPg${String(idx + 2).padStart(2, '0')}`,
      name: `${idx + 2}. ${r.mundo} — Mundo Divino de ${r.deus} (p. ${r.p})`,
      type: 'text',
      sort: (idx + 2) * 100000,
      ownership: { default: -1 },
      text: {
        format: 1,
        content: `<h2>${r.mundo} — Mundo Divino de ${r.deus}</h2>
<p><strong>Domínio:</strong> ${r.tema} <em>(Encarte p. ${r.p})</em></p>
<p>${r.resumo}</p>`
      },
      _stats: statsHeader
    }))
  ];

  const journalEntry = {
    root: {
      _id: journalId,
      name: 'Mundos dos Deuses — O Panteão e os 20 Reinos Divinos',
      img: ICON.diario,
      folder: null,
      ownership: { default: -1 },
      pages: pages.map(p => p._id),
      _stats: statsHeader
    },
    subEntries: pages.map(p => ({ key: `!journal.pages!${journalId}.${p._id}`, val: p }))
  };

  const tableId = 'pubEncDeusesTab1';
  const results = REALMS.map((r, idx) => ({
    _id: `pubEncDeusesR${String(idx + 1).padStart(3, '0')}`,
    type: 'text',
    weight: 1,
    range: [idx + 1, idx + 1],
    drawn: false,
    name: `${r.mundo} (${r.deus})`,
    description: `<p><strong>${r.mundo} — Mundo Divino de ${r.deus}:</strong> ${r.resumo}</p>`,
    documentCollection: '',
    documentId: '',
    img: ICON.tabela,
    flags: {},
    _stats: statsHeader
  }));

  const tableEntry = {
    root: {
      _id: tableId,
      name: 'Destino Planar — Os 20 Mundos Divinos do Panteão',
      img: ICON.tabela,
      folder: null,
      description: '<p>Determina aleatoriamente um dos 20 Mundos Divinos descritos em Encartes Mundos dos Deuses (1d20).</p>',
      formula: '1d20',
      replacement: true,
      displayRoll: true,
      results: results.map(r => r._id),
      _stats: statsHeader
    },
    subEntries: results.map(r => ({ key: `!tables.results!${tableId}.${r._id}`, val: r }))
  };

  await commitHierarchicalAndPurgeLegacy({
    packsToWrite: [
      { absPath: path.join(PUB_PACKS_DIR, 'pub-enc-deuses-diarios'), type: 'JournalEntry', entries: [journalEntry] },
      { absPath: path.join(PUB_PACKS_DIR, 'pub-enc-deuses-tabelas'), type: 'RollTable', entries: [tableEntry] }
    ],
    legacyPurges: [],
    uuidMap: new Map()
  });

  console.log(`✓ Diário salvo com ${pages.length} páginas e 1 Tabela de Rolagem com ${results.length} Mundos Divinos.`);
}

run().catch(err => {
  console.error('❌ Erro fatal em PUB-ENCARTES-MUNDOS-DOS-DEUSES:', err);
  process.exit(1);
});
