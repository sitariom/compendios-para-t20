#!/usr/bin/env node
/**
 * Construtor de Diários v3.2.1 — PUB-LIVRO-BASICO
 * (Tormenta 20 — Jogo do Ano — Livro Básico)
 *
 * 4 Diários integrados e navegáveis entre si (29 páginas no total):
 *  1. Guia de Referência do Mestre & Jogador (6 páginas estruturadas — zero dump bruto)
 *  2. Índice Completo de Compêndios (11 páginas em grade multi-colunas espelhando !folders!)
 *  3. Guia Completo de Perícias e Usos (7 páginas — 29/29 perícias + usos + Ofícios)
 *  4. Guia Completo de Condições (5 páginas — 35/35 condições + cadeias de acúmulo)
 */

const { cleanPdfText, getPageText, escapeHtml } = require('./helpers');
const {
  JOURNAL_NAMES,
  jLink,
  styledTable,
  gridLinks,
  callout,
  sectionH2,
  pageWrap
} = require('./journal-theme');
const buildPericiasJournal = require('./journal-pericias');
const buildCondicoesJournal = require('./journal-condicoes');

const COMPLEX_HAZARDS = new Set([
  'Avalanche',
  'Jornada pelos Ermos',
  'Sala Esmagadora',
  'Tempestade em Alto Mar'
]);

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

const RACA_LABELS = {
  anao: 'Anão',
  dahllan: 'Dahllan',
  elfo: 'Elfo',
  goblin: 'Goblin',
  golem: 'Golem',
  humano: 'Humano',
  hynne: 'Hynne',
  kliren: 'Kliren',
  lefou: 'Lefou',
  medusa: 'Medusa',
  minotauro: 'Minotauro',
  osteon: 'Osteon',
  qareen: 'Qareen',
  sereia: 'Sereia e Tritão',
  silfide: 'Sílfide',
  suraggel: 'Suraggel',
  trog: 'Trog'
};

const CLASSE_LABELS = {
  arcanista: 'Arcanista',
  barbaro: 'Bárbaro',
  bardo: 'Bardo',
  bucaneiro: 'Bucaneiro',
  cacador: 'Caçador',
  cavaleiro: 'Cavaleiro',
  clerigo: 'Clérigo',
  druida: 'Druida',
  guerreiro: 'Guerreiro',
  inventor: 'Inventor',
  ladino: 'Ladino',
  lutador: 'Lutador',
  nobre: 'Nobre',
  paladino: 'Paladino'
};

const PANTEAO_SPEC = [
  ['Aharadak', 102, 'Negativa', 'Corrente de espinhos', 'Quaisquer (a Tormenta aceita todos)'],
  ['Allihanna', 103, 'Positiva', 'Bordão', 'Dahllan, elfos, sílfides, bárbaros, caçadores, druidas'],
  ['Arsenal', 104, 'Qualquer', 'Martelo de guerra', 'Anões, minotauros, bárbaros, cavaleiros, guerreiros, lutadores'],
  ['Azgher', 104, 'Positiva', 'Cimitarra', 'Aggelus, qareen, arcanistas, bárbaros, caçadores, cavaleiros, guerreiros, nobres, paladinos'],
  ['Hyninn', 104, 'Qualquer', 'Adaga', 'Hynne, goblins, sílfides, bardos, bucaneiros, ladinos, nobres'],
  ['Kallyadranoch', 105, 'Negativa', 'Lança', 'Elfos, medusas, sulfure, arcanistas, cavaleiros, guerreiros, lutadores, nobres'],
  ['Khalmyr', 105, 'Positiva', 'Espada longa', 'Aggelus, anões, cavaleiros, guerreiros, nobres, paladinos'],
  ['Lena', 106, 'Positiva', 'Não há', 'Dahllan, qareen, nobres, paladinos (apenas devotas ou clérigos especiais)'],
  ['Lin-Wu', 106, 'Qualquer', 'Katana', 'Anões, cavaleiros, guerreiros, nobres, paladinos'],
  ['Marah', 107, 'Positiva', 'Não há', 'Aggelus, elfos, hynne, qareen, bardos, nobres, paladinos'],
  ['Megalokk', 108, 'Negativa', 'Maça', 'Goblins, medusas, minotauros, sulfure, trogs, bárbaros, caçadores, druidas, lutadores'],
  ['Nimb', 108, 'Qualquer', 'Todas e nenhuma', 'Goblins, qareen, sílfides, arcanistas, bárbaros, bardos, bucaneiros, ladinos'],
  ['Oceano', 108, 'Qualquer', 'Tridente', 'Dahllan, hynne, minotauros, sereias/tritões, bárbaros, bucaneiros, caçadores, druidas'],
  ['Sszzaas', 109, 'Negativa', 'Adaga', 'Medusas, sulfure, arcanistas, bardos, bucaneiros, inventores, ladinos, nobres'],
  ['Tanna-Toh', 109, 'Qualquer', 'Bordão', 'Goblins, kliren, golens, arcanistas, bardos, inventores, nobres, paladinos'],
  ['Tenebra', 110, 'Negativa', 'Adaga', 'Anões, osteon, qareen, sulfure, trogs, arcanistas, bardos, ladinos, guerreiros'],
  ['Thwor', 110, 'Qualquer', 'Machado de guerra', 'Goblins, bugbears, hobgoblins, ogros, bárbaros, clérigos, guerreiros, lutadores'],
  ['Thyatis', 110, 'Positiva', 'Espada longa', 'Aggelus, cavaleiros, guerreiros, inventores, paladinos'],
  ['Valkaria', 111, 'Positiva', 'Mangual', 'Humanos, aggelus, lefou, aventureiros em geral'],
  ['Wynna', 111, 'Qualquer', 'Adaga', 'Elfos, golens, qareen, sílfides, arcanistas, bardos, clérigos, paladinos']
];

function groupBy(list, keyFn) {
  const map = new Map();
  for (const el of list) {
    const k = keyFn(el);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(el);
  }
  return map;
}

function ndSortKey(nd) {
  const s = String(nd || '').trim();
  if (!s) return 9999;
  if (s.includes('/')) {
    const [a, b] = s.split('/').map(Number);
    return b ? a / b : 999;
  }
  if (/^s\+$/i.test(s)) return 1001;
  if (/^s$/i.test(s)) return 1000;
  const n = Number(s);
  return Number.isFinite(n) ? n : 9998;
}

function extractCrencasMap() {
  const out = new Map();
  for (let p = 102; p <= 111; p++) {
    const txt = cleanPdfText(getPageText(p));
    for (const [deus] of PANTEAO_SPEC) {
      if (out.has(deus)) continue;
      const idx = txt.indexOf(deus);
      if (idx < 0) continue;
      const slice = txt.slice(idx, idx + 2500);
      const m = slice.match(/Crenças e Objetivos\.\s*([^]*?)(?=Símbolo Sagrado\.|Canalizar Energia\.|Energia\.|$)/i);
      if (m) {
        const clean = m[1].replace(/\s+/g, ' ').trim();
        if (clean.length > 10 && clean.length < 400) out.set(deus, clean);
      }
    }
  }
  return out;
}

function renderAmeacasByNd(docs) {
  const byNd = groupBy(docs, (a) => String(a.system?.attributes?.nd ?? '').trim());
  const keys = [...byNd.keys()].sort((a, b) => ndSortKey(a) - ndSortKey(b));
  return keys
    .map((nd) => {
      const label = nd ? `ND ${nd}` : 'Sem ND';
      return `<h3>${escapeHtml(label)} <small>(${byNd.get(nd).length})</small></h3>${gridLinks('actor', byNd.get(nd))}`;
    })
    .join('\n');
}

function renderSpellsCircles(spellsByCircle, circles) {
  return circles
    .filter((c) => (spellsByCircle.get(c) || []).length > 0)
    .map((c) => {
      const list = spellsByCircle.get(c);
      const byEsc = groupBy(list, (s) => ESCOLA_LABELS[s.system?.escola] || String(s.system?.escola || 'Outras'));
      const schoolsHtml = [...byEsc.keys()]
        .sort((a, b) => a.localeCompare(b, 'pt-BR'))
        .map((esc) => `<h3>${escapeHtml(esc)} <small>(${byEsc.get(esc).length})</small></h3>${gridLinks('item', byEsc.get(esc))}`)
        .join('\n');
      return `${sectionH2(`${c}º Círculo`, list.length)}${schoolsHtml}`;
    })
    .join('\n');
}

function buildJournals({ actors = [], items = [], tables = [], macros = [] } = {}) {
  const actorDocs = actors.map((a) => a.actorDoc || a.actor || a);
  const npcDocs = actorDocs.filter((a) => a.type === 'npc');
  const complexHazards = actorDocs.filter((a) => a.type === 'hazard' && COMPLEX_HAZARDS.has(a.name));
  const simpleHazards = actorDocs.filter((a) => a.type === 'hazard' && !COMPLEX_HAZARDS.has(a.name));

  const itemDocs = items.map((e) => e.item || e);
  const byType = groupBy(itemDocs, (it) => it.type || 'outro');

  const weapons = byType.get('arma') || [];
  const equips = byType.get('equipamento') || [];
  const consumables = byType.get('consumivel') || [];
  const treasures = byType.get('tesouro') || [];
  const powers = byType.get('poder') || [];
  const spells = byType.get('magia') || [];
  const races = byType.get('race') || [];
  const classes = byType.get('classe') || [];

  // Poderes categorizados exatamente como nas pastas !folders! de pub-livro-base-poderes
  const condicoes = powers.filter((p) => p.name.startsWith('Condição: '));
  const doencas = powers.filter((p) => p.name.startsWith('Doença: '));
  const devocoes = powers.filter((p) => p.name.startsWith('Devoção: ') || p.name.startsWith('Crenças & Objetivos: ') || p.name.startsWith('Obrigações & Restrições: '));
  const parceiros = powers.filter((p) => p.name.startsWith('Parceiro: '));
  const montarias = powers.filter((p) => p.name.startsWith('Montaria: '));
  const familiares = powers.filter((p) => p.name.startsWith('Familiar: '));
  const origensDesc = powers.filter((p) => (p.system?.tags || []).includes('Origem'));
  const origensPowers = powers.filter((p) => p.system?.subtipo === 'origem');
  const raciais = powers.filter((p) => p.system?.tipo === 'racial');
  const classePowers = powers.filter((p) => p.system?.tipo === 'classe');
  const geraisPuros = powers.filter(
    (p) =>
      p.system?.tipo === 'geral' &&
      ['combate', 'destino', 'magia', 'concedido', 'tormenta'].includes(p.system?.subtipo)
  );
  const geraisBySub = groupBy(geraisPuros, (p) => p.system.subtipo);
  const raciaisBySlug = groupBy(raciais, (p) => p.system?.subtipo || 'outros');
  const classeBySlug = groupBy(classePowers, (p) => p.system?.subtipo || 'outros');
  const spellsByCircle = groupBy(spells, (s) => Number(s.system?.circulo || 1));

  // Subgrupos de equipamentos/melhorias/mágicos
  const melhorias = itemDocs.filter((i) => i.name.startsWith('Melhoria:'));
  const materiais = itemDocs.filter((i) => i.name.startsWith('Material Especial:'));
  const encantosArma = itemDocs.filter((i) => i.name.startsWith('Encanto de Arma:'));
  const encantosArmad = itemDocs.filter((i) => i.name.startsWith('Encanto de Armadura:'));
  const isSpecial = (i) =>
    i.name.startsWith('Melhoria:') ||
    i.name.startsWith('Material Especial:') ||
    i.name.startsWith('Encanto de Arma:') ||
    i.name.startsWith('Encanto de Armadura:');
  const equipsArmad = equips.filter((i) => !isSpecial(i) && ['leve', 'pesada', 'escudo'].includes(i.system?.tipo));
  const equipsGerais = equips.filter((i) => !isSpecial(i) && !['leve', 'pesada', 'escudo'].includes(i.system?.tipo));
  const venenos = consumables.filter((i) => (i.system?.tags || []).includes('Veneno'));
  const consResto = consumables.filter((i) => !(i.system?.tags || []).includes('Veneno'));
  const armasNormal = weapons.filter((i) => !isSpecial(i));
  const tesourosResto = treasures.filter((i) => !isSpecial(i));

  const periciasJournal = buildPericiasJournal();
  const condicoesJournal = buildCondicoesJournal();
  const crencasMap = extractCrencasMap();

  // Tabelas categorizadas
  const tabAventuras = tables.filter((t) => /^Tabela 6-/.test(t.name));
  const tabRiquezas = tables.filter((t) => /^Tabela 8-[2-5]/.test(t.name));
  const tabMagicos = tables.filter((t) => /^Tabela 8-(8|9|10|11|12|13|14|15)/.test(t.name));
  const tabOutros = tables.filter(
    (t) => !tabAventuras.includes(t) && !tabRiquezas.includes(t) && !tabMagicos.includes(t)
  );

  // =========================================================================
  // DIÁRIO 1: Guia de Referência do Mestre & Jogador (6 páginas estruturadas)
  // =========================================================================
  const guiaPages = [
    {
      name: '1. Visão Geral & Mecânica Básica',
      text: pageWrap(
        'Tormenta 20 — Livro Básico (JdA): Guia de Referência',
        'Hub central de consulta rápida para Mestres e Jogadores — integrado a todos os 12 compêndios de <strong>PUB-LIVRO-BASICO</strong>.',
        `${callout(
          'Os 4 Diários do Livro Básico',
          `<ul>
            <li><strong>Guia de Referência</strong> (este diário) — regras rápidas, melhorias, NPCs, panteão e tabelas.</li>
            <li>${jLink('journal', JOURNAL_NAMES.indice, 'Índice Completo de Compêndios')} — todos os documentos organizados em grade por pasta/ND/círculo.</li>
            <li>${jLink('journal', JOURNAL_NAMES.pericias, 'Guia Completo de Perícias e Usos')} — todas as 29 perícias, usos, CDs e fabricação de Ofício.</li>
            <li>${jLink('journal', JOURNAL_NAMES.condicoes, 'Guia Completo de Condições')} — todas as 35 condições, cadeias de acúmulo e links diretos.</li>
          </ul>`,
          'info'
        )}
        ${sectionH2('Resumo do Acervo')}
        ${styledTable(
          ['Categoria', 'Qtd', 'Observação'],
          [
            ['Atores (NPCs & Criaturas)', String(npcDocs.length), 'Organizados por pasta <code>Atores / ND</code>'],
            ['Perigos Simples & Armadilhas', String(simpleHazards.length), 'Organizados por pasta <code>Perigos / ND</code>'],
            ['Perigos Complexos', String(complexHazards.length), 'Organizados por pasta <code>Perigos Complexos / ND</code>'],
            ['Raças / Classes', `${races.length} / ${classes.length}`, 'Raças com atributos e 55 poderes raciais vinculados (<code>grants</code>)'],
            ['Origens / Poderes de Origem', `${origensDesc.length} / ${origensPowers.length}`, 'Separados entre descrição e poder exclusivo'],
            ['Poderes (total em compêndio)', String(powers.length), '47 pastas: Racial, Classe, Geral, Condições, Doenças, Parceiros, Montarias, Familiares'],
            ['Magias', String(spells.length), '45 pastas por Círculo → Escola; 516 aprimoramentos / 544 efeitos <code>onuse</code>'],
            ['Armas / Equipamentos / Consumíveis / Tesouros', `${weapons.length} / ${equips.length} / ${consumables.length} / ${treasures.length}`, 'Inclui venenos, melhorias, materiais especiais, encantos e artefatos'],
            ['Tabelas de Rolagem / Macros', `${tables.length} / ${macros.length}`, 'Tabelas 6-2..6-7, 8-2..8-15 e O Baralho do Caos']
          ],
          [1]
        )}
        ${sectionH2('Ferramentas Rápidas (Macros)', macros.length)}
        ${gridLinks('macro', macros)}
        ${sectionH2('Mecânica Básica & Dificuldades (p. 15 / 220)')}
        <p>Testes em Tormenta20 usam <code>1d20 + modificador &gt;= CD</code>. Um <strong>20 natural</strong> é sucesso automático e um <strong>1 natural</strong> é falha automática em testes de perícia e ataque.</p>
        ${styledTable(
          ['Tarefa', 'CD', 'Exemplo'],
          [
            ['Fácil', '5', 'Escalar muro com corda'],
            ['Média', '10', 'Ouvir conversa atrás de porta'],
            ['Desafiadora', '15', 'Rastrear animal na floresta'],
            ['Difícil', '20', 'Saltar fosso de 3m'],
            ['Heroica', '25', 'Abrir fechadura complexa'],
            ['Lendária', '30', 'Convencer rei inimigo']
          ],
          [1]
        )}`,
        { hubKey: 'guia', next: '2. Melhorias, Materiais & Itens Mágicos' }
      )
    },
    {
      name: '2. Melhorias, Materiais & Itens Mágicos',
      text: pageWrap(
        'Itens Superiores, Materiais Especiais & Encantos',
        'Referência estruturada para fabricação, aprimoramento e itens mágicos (Cap. 3, pp. 164–168 e Cap. 8, pp. 333–335).',
        `${sectionH2('Custos Cumulativos de Melhorias (Itens Superiores)')}
        ${styledTable(
          ['Quantidade de Melhorias', 'Aumento no Preço', 'Aumento na CD (Ofício)'],
          [
            ['1 melhoria', '+T$ 300', '+5'],
            ['2 melhorias', '+T$ 3.000', '+10'],
            ['3 melhorias', '+T$ 9.000', '+15'],
            ['4 melhorias', '+T$ 18.000', '+20']
          ],
          [0, 1, 2]
        )}
        ${callout('Regra de Materiais Especiais', 'Um item só pode ser feito de <strong>um</strong> material especial. Aplicar o material conta como uma melhoria (e exige o custo adicional indicado no item).', 'tip')}
        ${sectionH2('Materiais Especiais', materiais.length)}
        ${gridLinks('item', materiais)}
        ${sectionH2('Custos de Encantos (Itens Mágicos)')}
        ${styledTable(
          ['Grau do Item Mágico', 'Encantos', 'Custo / Bônus'],
          [
            ['Menor', '1 encanto', 'Requer 3º círculo (T$ 18.000 para armas/armaduras)'],
            ['Médio', '2 encantos', 'Requer 4º círculo (T$ 54.000)'],
            ['Maior', '3 encantos', 'Requer 5º círculo (T$ 108.000)']
          ],
          [0, 1]
        )}
        ${sectionH2('Melhorias Disponíveis', melhorias.length)}
        ${gridLinks('item', melhorias)}
        ${sectionH2('Encantos de Arma', encantosArma.length)}
        ${gridLinks('item', encantosArma)}
        ${sectionH2('Encantos de Armadura & Escudo', encantosArmad.length)}
        ${gridLinks('item', encantosArmad)}`,
        { hubKey: 'guia', prev: '1. Visão Geral & Mecânica Básica', next: '3. Regras de NPCs, Parceiros & Perigos' }
      )
    },
    {
      name: '3. Regras de NPCs, Parceiros & Perigos',
      text: pageWrap(
        'NPCs, Parceiros, Armadilhas, Perigos & Doenças',
        'Consulta rápida para condução social, aliados e encontros ambientais (Cap. 6, pp. 259–262 e Cap. 7, pp. 317–319).',
        `${sectionH2('Categorias de Atitude de NPCs')}
        ${styledTable(
          ['Atitude', 'Comportamento', 'Teste de Diplomacia'],
          [
            ['Hostil', 'Ataca ou sabota sempre que possível', 'Melhorar em 1 passo exige sucesso contra CD 25+'],
            ['Inamistoso', 'Desconfiado, recusa ajuda sem vantagem', 'CD base 20 para tornar indiferente'],
            ['Indiferente', 'Neutro, age apenas por interesse próprio', 'CD base 15 para tornar amistoso'],
            ['Amistoso', 'Presta ajuda simples ou informações', 'CD base 10 para tornar prestativo'],
            ['Prestativo', 'Ajuda ativamente mesmo com risco moderado', 'Já no nível máximo de atitude']
          ]
        )}
        ${sectionH2('Limite de Parceiros por Patamar')}
        ${styledTable(
          ['Patamar (Nível)', 'Limite de Parceiros', 'Nível de Poder'],
          [
            ['Iniciante (1º–4º)', '2 parceiros', 'Iniciante'],
            ['Veterano (5º–10º)', '2 parceiros', 'Até Veterano'],
            ['Campeão (11º–16º)', '3 parceiros', 'Até Mestre'],
            ['Lenda (17º–20º)', '4 parceiros', 'Até Mestre']
          ],
          [1]
        )}
        <h3>Parceiros (${parceiros.length}), Montarias (${montarias.length}) &amp; Familiares (${familiares.length})</h3>
        ${gridLinks('item', [...parceiros, ...montarias, ...familiares])}
        ${sectionH2('Perigos Complexos', complexHazards.length)}
        ${gridLinks('actor', complexHazards)}
        ${sectionH2('Doenças (Cap. 7, p. 318)', doencas.length)}
        <p>Personagens contaminados fazem um teste de <strong>Fortitude</strong> por dia: falha avança um estágio; sucesso regride um estágio. Os efeitos de estágio começam desativados no item para controle do mestre.</p>
        ${gridLinks('item', doencas)}`,
        { hubKey: 'guia', prev: '2. Melhorias, Materiais & Itens Mágicos', next: '4. Deuses do Panteão (20 Deuses)' }
      )
    },
    {
      name: '4. Deuses do Panteão (20 Deuses)',
      text: pageWrap(
        'Os 20 Deuses Maiores de Arton',
        'Tabela completa de consulta rápida (Cap. 1, pp. 96–105 / PDF pp. 102–111). Poderes concedidos estão disponíveis no Índice Completo.',
        styledTable(
          ['Deus', 'Energia', 'Arma Preferida', 'Devotos', 'Crenças (resumo)'],
          PANTEAO_SPEC.map(([deus, pg, energia, arma, devotos]) => [
            `<strong>${escapeHtml(deus)}</strong><br><small>p. ${pg - 6} (PDF ${pg})</small>`,
            escapeHtml(energia),
            escapeHtml(arma),
            escapeHtml(devotos),
            escapeHtml(crencasMap.get(deus) || 'Consulte o Livro Básico.')
          ]),
          [1]
        ) + (devocoes.length ? `${sectionH2('Poderes de Devoção, Crenças & Obrigações', devocoes.length)}${gridLinks('item', devocoes)}` : ''),
        { hubKey: 'guia', prev: '3. Regras de NPCs, Parceiros & Perigos', next: '5. Tabelas de Rolagem & Geradores' }
      )
    },
    {
      name: '5. Tabelas de Rolagem & Geradores',
      text: pageWrap(
        'Tabelas de Rolagem & Geradores do Livro Básico',
        'Todas as 29 tabelas organizadas por função para acesso em 1 clique durante a sessão.',
        `${sectionH2('Aventuras, Masmorras & Perigos (Tabelas 6-2 a 6-7)', tabAventuras.length)}
        ${gridLinks('table', tabAventuras)}
        ${sectionH2('Riquezas & Equipamentos (Tabelas 8-2 a 8-5)', tabRiquezas.length)}
        ${gridLinks('table', tabRiquezas)}
        ${sectionH2('Itens Mágicos & Acessórios (Tabelas 8-8 a 8-15)', tabMagicos.length)}
        ${gridLinks('table', tabMagicos)}
        ${sectionH2('Artefatos & Especiais', tabOutros.length)}
        ${gridLinks('table', tabOutros)}
        ${sectionH2('Macros Geradoras Integradas', macros.length)}
        ${gridLinks('macro', macros)}`,
        { hubKey: 'guia', prev: '4. Deuses do Panteão (20 Deuses)', next: '6. Guias Dedicados & Atalhos' }
      )
    },
    {
      name: '6. Guias Dedicados & Atalhos',
      text: pageWrap(
        'Guias Dedicados de Perícias, Condições & Índice',
        'Para evitar duplicação e facilitar a busca em mesa, os guias extensos vivem em diários próprios e sempre atualizados.',
        `${styledTable(
          ['Diário', 'Páginas', 'Conteúdo'],
          [
            [jLink('journal', JOURNAL_NAMES.pericias), '7', 'Regras de testes, CDs, testes estendidos/opostos, todas as 29 perícias, usos detalhados e Ofícios'],
            [jLink('journal', JOURNAL_NAMES.condicoes), '5', 'Regras de acúmulo, exceções, cadeias de agravamento e todas as 35 condições com links @UUID'],
            [jLink('journal', JOURNAL_NAMES.indice), '11', 'Índice multi-colunas de 100% dos atores (por ND), raças, classes, origens, poderes, magias (Círculo → Escola) e itens']
          ],
          [1]
        )}
        ${callout('Dica de Uso no Foundry VTT', 'Use <strong>Ctrl+F</strong> dentro de qualquer página ou arraste o link de um poder, condição, magia ou ameaça diretamente deste diário para a ficha do personagem ou para o canvas.', 'tip')}`,
        { hubKey: 'guia', prev: '5. Tabelas de Rolagem & Geradores' }
      )
    }
  ];

  // =========================================================================
  // DIÁRIO 2: Índice Completo de Compêndios (11 páginas enxutas em grid)
  // =========================================================================
  const classesKeys = Object.keys(CLASSE_LABELS).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const classesPart1 = classesKeys.slice(0, 7);
  const classesPart2 = classesKeys.slice(7);

  const indicePages = [
    {
      name: '1. Mapa Geral do Índice',
      text: pageWrap(
        'Índice Completo de Compêndios — PUB-LIVRO-BASICO',
        'Navegue por todos os documentos do Livro Básico (JdA) organizados espelhando exatamente as pastas dos compêndios.',
        styledTable(
          ['Seção / Página', 'Conteúdo', 'Qtd'],
          [
            ['2. Ameaças & Perigos por ND', 'Atores, Perigos e Perigos Complexos sub-agrupados por ND', String(actorDocs.length)],
            ['3. Raças, Classes & Origens', 'Raças (grants), Classes, Origens e Poderes Exclusivos de Origem', String(races.length + classes.length + origensDesc.length + origensPowers.length)],
            ['4. Poderes de Raça', '17 raças com todos os poderes raciais', String(raciais.length)],
            ['5. Poderes de Classe (A–D)', 'Arcanista, Bárbaro, Bardo, Bucaneiro, Caçador, Cavaleiro, Clérigo', String(classesPart1.reduce((a, k) => a + (classeBySlug.get(k)?.length || 0), 0))],
            ['6. Poderes de Classe (D–P)', 'Druida, Guerreiro, Inventor, Ladino, Lutador, Nobre, Paladino', String(classesPart2.reduce((a, k) => a + (classeBySlug.get(k)?.length || 0), 0))],
            ['7. Poderes Gerais', 'Combate, Destino, Magia e Tormenta', String(geraisPuros.filter((p) => p.system?.subtipo !== 'concedido').length)],
            ['8. Concedidos & Traços Atribuíveis', 'Concedidos, Condições, Doenças, Parceiros, Montarias e Familiares', String((geraisBySub.get('concedido')?.length || 0) + condicoes.length + doencas.length + parceiros.length + montarias.length + familiares.length)],
            ['9. Magias (1º ao 3º Círculo)', 'Organizadas por Círculo → Escola', String([1, 2, 3].reduce((a, c) => a + (spellsByCircle.get(c)?.length || 0), 0))],
            ['10. Magias (4º e 5º Círculo)', 'Organizadas por Círculo → Escola', String([4, 5].reduce((a, c) => a + (spellsByCircle.get(c)?.length || 0), 0))],
            ['11. Armas, Equipamentos & Tesouros', 'Armas, Armaduras, Geral, Venenos, Consumíveis, Melhorias, Encantos, Artefatos', String(armasNormal.length + equipsArmad.length + equipsGerais.length + venenos.length + consResto.length + melhorias.length + materiais.length + encantosArma.length + encantosArmad.length + tesourosResto.length)]
          ],
          [2]
        ),
        { hubKey: 'indice', next: '2. Ameaças & Perigos por ND' }
      )
    },
    {
      name: '2. Ameaças & Perigos por ND',
      text: pageWrap(
        'Ameaças, Perigos & Perigos Complexos por ND',
        'Espelha exatamente as 36 pastas de <code>pub-livro-base-ameacas</code>.',
        `${sectionH2('Atores (NPCs & Criaturas)', npcDocs.length)}${renderAmeacasByNd(npcDocs)}
        ${sectionH2('Perigos Simples & Armadilhas', simpleHazards.length)}${renderAmeacasByNd(simpleHazards)}
        ${sectionH2('Perigos Complexos', complexHazards.length)}${renderAmeacasByNd(complexHazards)}`,
        { hubKey: 'indice', prev: '1. Mapa Geral do Índice', next: '3. Raças, Classes & Origens' }
      )
    },
    {
      name: '3. Raças, Classes & Origens',
      text: pageWrap(
        'Raças, Classes, Origens & Poderes de Origem',
        'Todas as 17 raças possuem atributos oficiais e vínculos <code>grants</code> para os seus 55 poderes raciais; todas as 35 origens estão separadas dos seus 35 poderes exclusivos.',
        `${sectionH2('Raças', races.length)}${gridLinks('item', races)}
        ${sectionH2('Classes', classes.length)}${gridLinks('item', classes)}
        ${sectionH2('Origens — Descrição & Benefícios', origensDesc.length)}${gridLinks('item', origensDesc)}
        ${sectionH2('Poderes Exclusivos de Origem', origensPowers.length)}${gridLinks('item', origensPowers)}`,
        { hubKey: 'indice', prev: '2. Ameaças & Perigos por ND', next: '4. Poderes de Raça' }
      )
    },
    {
      name: '4. Poderes de Raça',
      text: pageWrap(
        'Poderes de Raça (17 Raças / 55 Poderes)',
        'Espelha as pastas <code>Racial / &lt;Raça&gt;</code> de <code>pub-livro-base-poderes</code>.',
        Object.keys(RACA_LABELS)
          .sort((a, b) => RACA_LABELS[a].localeCompare(RACA_LABELS[b], 'pt-BR'))
          .filter((slug) => (raciaisBySlug.get(slug) || []).length > 0)
          .map((slug) => `${sectionH2(RACA_LABELS[slug], raciaisBySlug.get(slug).length)}${gridLinks('item', raciaisBySlug.get(slug))}`)
          .join('\n'),
        { hubKey: 'indice', prev: '3. Raças, Classes & Origens', next: '5. Poderes de Classe (A–C)' }
      )
    },
    {
      name: '5. Poderes de Classe (A–C)',
      text: pageWrap(
        'Poderes de Classe (Arcanista a Clérigo)',
        'Espelha as pastas <code>Classe / &lt;Classe&gt;</code> de <code>pub-livro-base-poderes</code>.',
        classesPart1
          .filter((slug) => (classeBySlug.get(slug) || []).length > 0)
          .map((slug) => `${sectionH2(CLASSE_LABELS[slug], classeBySlug.get(slug).length)}${gridLinks('item', classeBySlug.get(slug))}`)
          .join('\n'),
        { hubKey: 'indice', prev: '4. Poderes de Raça', next: '6. Poderes de Classe (D–P)' }
      )
    },
    {
      name: '6. Poderes de Classe (D–P)',
      text: pageWrap(
        'Poderes de Classe (Druida a Paladino)',
        'Espelha as pastas <code>Classe / &lt;Classe&gt;</code> de <code>pub-livro-base-poderes</code>.',
        classesPart2
          .filter((slug) => (classeBySlug.get(slug) || []).length > 0)
          .map((slug) => `${sectionH2(CLASSE_LABELS[slug], classeBySlug.get(slug).length)}${gridLinks('item', classeBySlug.get(slug))}`)
          .join('\n'),
        { hubKey: 'indice', prev: '5. Poderes de Classe (A–C)', next: '7. Poderes Gerais' }
      )
    },
    {
      name: '7. Poderes Gerais',
      text: pageWrap(
        'Poderes Gerais (Combate, Destino, Magia & Tormenta)',
        'Subtipos clássicos do Capítulo 2 (<code>Geral / Combate | Destino | Magia | Tormenta</code>).',
        [
          ['combate', 'Combate'],
          ['destino', 'Destino'],
          ['magia', 'Magia'],
          ['tormenta', 'Tormenta']
        ]
          .map(([k, lbl]) => `${sectionH2(lbl, (geraisBySub.get(k) || []).length)}${gridLinks('item', geraisBySub.get(k) || [])}`)
          .join('\n'),
        { hubKey: 'indice', prev: '6. Poderes de Classe (D–P)', next: '8. Concedidos & Traços Atribuíveis' }
      )
    },
    {
      name: '8. Concedidos & Traços Atribuíveis',
      text: pageWrap(
        'Poderes Concedidos & Traços Atribuíveis',
        'Poderes concedidos pelos 20 Deuses + Condições, Doenças, Parceiros, Montarias e Familiares (separados em pastas próprias).',
        `${sectionH2('Poderes Concedidos', (geraisBySub.get('concedido') || []).length)}${gridLinks('item', geraisBySub.get('concedido') || [])}
        ${sectionH2('Condições', condicoes.length)}${gridLinks('item', condicoes)}
        ${sectionH2('Doenças', doencas.length)}${gridLinks('item', doencas)}
        ${sectionH2('Parceiros', parceiros.length)}${gridLinks('item', parceiros)}
        ${sectionH2('Montarias', montarias.length)}${gridLinks('item', montarias)}
        ${sectionH2('Familiares', familiares.length)}${gridLinks('item', familiares)}`,
        { hubKey: 'indice', prev: '7. Poderes Gerais', next: '9. Magias (1º ao 3º Círculo)' }
      )
    },
    {
      name: '9. Magias (1º ao 3º Círculo)',
      text: pageWrap(
        'Magias — 1º ao 3º Círculo (por Escola)',
        'Espelha exatamente as pastas <code>Círculo → Escola</code> de <code>pub-livro-base-magias</code>.',
        renderSpellsCircles(spellsByCircle, [1, 2, 3]),
        { hubKey: 'indice', prev: '8. Concedidos & Traços Atribuíveis', next: '10. Magias (4º e 5º Círculo)' }
      )
    },
    {
      name: '10. Magias (4º e 5º Círculo)',
      text: pageWrap(
        'Magias — 4º e 5º Círculo (por Escola)',
        'Espelha exatamente as pastas <code>Círculo → Escola</code> de <code>pub-livro-base-magias</code>.',
        renderSpellsCircles(spellsByCircle, [4, 5]),
        { hubKey: 'indice', prev: '9. Magias (1º ao 3º Círculo)', next: '11. Armas, Equipamentos & Tesouros' }
      )
    },
    {
      name: '11. Armas, Equipamentos & Tesouros',
      text: pageWrap(
        'Armas, Equipamentos, Consumíveis, Melhorias & Artefatos',
        'Itens segregados por função para busca instantânea.',
        `${sectionH2('Armas', armasNormal.length)}${gridLinks('item', armasNormal)}
        ${sectionH2('Armaduras & Escudos', equipsArmad.length)}${gridLinks('item', equipsArmad)}
        ${sectionH2('Equipamento Geral & Acessórios', equipsGerais.length)}${gridLinks('item', equipsGerais)}
        ${sectionH2('Venenos', venenos.length)}${gridLinks('item', venenos)}
        ${sectionH2('Consumíveis, Munições, Alquímicos & Poções', consResto.length)}${gridLinks('item', consResto)}
        ${sectionH2('Melhorias', melhorias.length)}${gridLinks('item', melhorias)}
        ${sectionH2('Materiais Especiais', materiais.length)}${gridLinks('item', materiais)}
        ${sectionH2('Encantos de Arma', encantosArma.length)}${gridLinks('item', encantosArma)}
        ${sectionH2('Encantos de Armadura & Escudo', encantosArmad.length)}${gridLinks('item', encantosArmad)}
        ${sectionH2('Tesouros & Artefatos', tesourosResto.length)}${gridLinks('item', tesourosResto)}`,
        { hubKey: 'indice', prev: '10. Magias (4º e 5º Círculo)' }
      )
    }
  ];

  return [
    { name: JOURNAL_NAMES.guia, pages: guiaPages },
    { name: JOURNAL_NAMES.indice, pages: indicePages },
    periciasJournal,
    condicoesJournal
  ];
}

module.exports = buildJournals;
