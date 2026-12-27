#!/usr/bin/env node
/**
 * Diário dedicado: Guia Completo de Condições — Tormenta 20: Livro Básico (JdA)
 *
 * Constrói o JournalEntry "Livro Básico (JdA) — Guia Completo de Condições"
 * com 5 páginas temáticas, regras de acúmulo/escalonamento, interações com
 * imunidades (p. 228 / PDF p. 234), tabela de referência rápida e fichas
 * detalhadas das 35 condições oficiais do Apêndice (pp. 394–395 / PDF pp. 400–401),
 * todas com placeholders {{item:Condição: <Nome>|...}} resolvidos para @UUID
 * pelo scripts/lib/v3-pack-writer.js.
 */

const { getPageText, cleanPdfText, escapeHtml } = require('./helpers');
const { hubNav, pageFooter } = require('./journal-theme');

const JOURNAL_NAME = 'Livro Básico (JdA) — Guia Completo de Condições';

const CONDITION_NAMES_ORDER = [
  'Abalado',
  'Agarrado',
  'Alquebrado',
  'Apavorado',
  'Atordoado',
  'Caído',
  'Cego',
  'Confuso',
  'Debilitado',
  'Desprevenido',
  'Doente',
  'Em Chamas',
  'Enfeitiçado',
  'Enjoado',
  'Enredado',
  'Envenenado',
  'Esmorecido',
  'Exausto',
  'Fascinado',
  'Fatigado',
  'Fraco',
  'Frustrado',
  'Imóvel',
  'Inconsciente',
  'Indefeso',
  'Lento',
  'Ofuscado',
  'Paralisado',
  'Pasmo',
  'Petrificado',
  'Sangrando',
  'Sobrecarregado',
  'Surdo',
  'Surpreendido',
  'Vulnerável'
];

const EFFECT_TYPE_LABELS = new Set([
  'Medo',
  'Mental',
  'Movimento',
  'Metabolismo',
  'Metamorfose',
  'Sentidos',
  'Cansaço',
  'Veneno'
]);

/**
 * Remove artefatos de diagramação do PDF (cabeçalhos, rodapés, legendas
 * flutuantes duplicadas e marca d'água) antes de fatiar cada condição.
 */
function loadCleanAppendixText() {
  const p400 = getPageText(400)
    .replace(/^Apêndice\s*/i, '')
    .replace(/\bLista de Condições\b\s*\n\s*394\b/gi, '');
  const p401 = getPageText(401)
    .replace(/^Apêndice\s*/i, '')
    .replace(/Cegueira,\s*envenenamento,\s*petrificação,\s*medo\.?\s*/gi, '')
    .replace(/Aventureiros enfrentam todo tipo de situação adversa\s*/gi, '')
    .replace(/\n\s*395\s*\n?/g, '\n');

  return {
    intro: cleanPdfText(p400.slice(0, p400.indexOf('Abalado.'))),
    body: cleanPdfText(`${p400.slice(p400.indexOf('Abalado.'))} ${p401}`)
  };
}

/**
 * Extrai o texto verbatim de cada uma das 35 condições diretamente do PDF
 * (pp. 400–401), retornando um Map nome -> { ruleText, effectType }.
 */
function parseConditionsFromPdf() {
  const { intro, body } = loadCleanAppendixText();
  const parsed = new Map();

  const positions = CONDITION_NAMES_ORDER.map((name) => {
    const marker = `${name}. `;
    const idx = body.indexOf(marker);
    if (idx === -1) {
      throw new Error(`Condição não encontrada na extração do Apêndice (PDF pp. 400–401): "${name}"`);
    }
    return { name, start: idx, contentStart: idx + marker.length };
  });

  positions.sort((a, b) => a.start - b.start);

  for (let i = 0; i < positions.length; i++) {
    const cur = positions[i];
    const end = i + 1 < positions.length ? positions[i + 1].start : body.length;
    let rawChunk = body.slice(cur.contentStart, end).trim();

    let effectType = '';
    const trailingTypeMatch = rawChunk.match(/\s+([A-Za-zÀ-ÿç]+)\.\s*$/);
    if (trailingTypeMatch && EFFECT_TYPE_LABELS.has(trailingTypeMatch[1])) {
      effectType = trailingTypeMatch[1];
      rawChunk = rawChunk.slice(0, trailingTypeMatch.index).trim();
    }

    parsed.set(cur.name, { ruleText: rawChunk, effectType });
  }

  return { intro, parsed };
}

/**
 * Metadados estruturados de consulta rápida, remoção e escalonamento.
 * Todos os 35 nomes correspondem 1:1 aos itens "Condição: <Nome>" de items-condicoes.js.
 */
const CONDITION_META = {
  // --- Página 2: Medo, Mentais & Atordoamento (10) ---
  Abalado: {
    pageRef: 394,
    group: 'medo-mental',
    summary: '–2 em testes de perícia.',
    escalation: 'Abalado novamente → Apavorado.',
    removal: 'Termina no fim da cena (ou antes, conforme a fonte que causou o medo).',
    notes: 'Efeito de medo: criaturas com Inteligência nula ou imunidade a medo ignoram.'
  },
  Alquebrado: {
    pageRef: 394,
    group: 'medo-mental',
    summary: 'Custo em PM das habilidades aumenta em +1.',
    escalation: 'Não escala automaticamente; efeitos iguais não se acumulam.',
    removal: 'Termina no fim da cena (ou conforme especificado pela fonte).',
    notes: 'Efeito mental: criaturas com Inteligência nula ou imunidade mental ignoram.'
  },
  Apavorado: {
    pageRef: 394,
    group: 'medo-mental',
    summary: '–5 em testes de perícia; não pode se aproximar voluntariamente da fonte.',
    escalation: 'Estágio máximo da cadeia de medo (substitui Abalado).',
    removal: 'Termina no fim da cena (ou quando a fonte do medo encerrar/permitir teste).',
    notes: 'Efeito de medo. A penalidade em perícias não se acumula com Abalado (aplica-se –5).'
  },
  Atordoado: {
    pageRef: 394,
    group: 'medo-mental',
    summary: 'Desprevenido (–5 Def e Reflexos) e não pode fazer ações.',
    escalation: 'Aplica os efeitos de Desprevenido (não se acumula com outros –5 na Def).',
    removal: 'Termina no fim da cena ou ao final da duração da habilidade/magia.',
    notes: 'No Apêndice JdA traz o tipo Mental; note que p. 228 também define o tipo geral Atordoamento.'
  },
  Confuso: {
    pageRef: 394,
    group: 'medo-mental',
    summary: 'Age aleatoriamente (role 1d6 no início de cada turno).',
    escalation: 'Não escala; efeitos iguais não se acumulam.',
    removal: 'Ao rolar 6 no 1d6 de confusão, ou no fim da cena/duração da fonte.',
    notes: '1: move 1d8; 2–3: sem ações (balbucia); 4–5: ataca criatura mais próxima (ou a si mesmo); 6: encerra.'
  },
  Enfeitiçado: {
    pageRef: 394,
    group: 'medo-mental',
    summary: 'Prestativo com a fonte; fonte ganha +10 em Diplomacia contra o alvo.',
    escalation: 'Não concede controle direto sobre o personagem; não escala.',
    removal: 'Termina no fim da cena (ou conforme a duração da magia/efeito).',
    notes: 'Efeito mental. O personagem interpreta palavras e ações da fonte da forma mais favorável.'
  },
  Esmorecido: {
    pageRef: 394,
    group: 'medo-mental',
    summary: '–5 em testes de Int, Sab e Car e perícias baseadas nesses atributos.',
    escalation: 'Substitui Frustrado. Não escala para Inconsciente segundo o JdA (p. 394).',
    removal: 'Termina no fim da cena (ou conforme especificado pela fonte).',
    notes: 'Diferente de Debilitado e Exausto, acumular Esmorecido novamente não deixa Inconsciente.'
  },
  Fascinado: {
    pageRef: 394,
    group: 'medo-mental',
    summary: '–5 em Percepção; só pode observar o foco da fascinação.',
    escalation: 'Não escala automaticamente.',
    removal: 'Anulada por ações hostis contra o alvo, perda de visão do foco, ação padrão de aliado (balançar) ou fim da cena.',
    notes: 'Efeito mental. Muito vulnerável a emboscadas por conta do –5 em Percepção e perda de ações.'
  },
  Frustrado: {
    pageRef: 395,
    group: 'medo-mental',
    summary: '–2 em testes de Int, Sab e Car e perícias baseadas nesses atributos.',
    escalation: 'Frustrado novamente → Esmorecido.',
    removal: 'Termina no fim da cena (ou conforme especificado pela fonte).',
    notes: 'Efeito mental. Espelho mental da condição Fraco (que afeta atributos físicos).'
  },
  Pasmo: {
    pageRef: 395,
    group: 'medo-mental',
    summary: 'Não pode fazer ações.',
    escalation: 'Não aplica Desprevenido (diferente de Atordoado).',
    removal: 'Termina no fim da cena ou ao final da duração da fonte.',
    notes: 'Efeito mental. Permite manter Defesa e Reflexos normais, mas bloqueia ações.'
  },

  // --- Página 3: Cansaço, Enfraquecimento & Metabolismo (9) ---
  Debilitado: {
    pageRef: 394,
    group: 'fisico-metabolismo',
    summary: '–5 em testes de For, Des e Con e perícias desses atributos.',
    escalation: 'Debilitado novamente → Inconsciente.',
    removal: 'Termina no fim da cena (ou conforme especificado pela fonte).',
    notes: 'Sem tipo de efeito no Apêndice (depende da fonte que aplicou). Substitui Fraco.'
  },
  Doente: {
    pageRef: 394,
    group: 'fisico-metabolismo',
    summary: 'Sob efeito de uma doença específica (ver Livro Básico, p. 318).',
    escalation: 'Progride conforme os estágios da doença (falhas em Fortitude).',
    removal: 'Conforme as regras de cura e duração da doença específica (testes de Fortitude, magia etc.).',
    notes: 'Efeito de metabolismo: construtos e mortos-vivos são imunes.'
  },
  Enjoado: {
    pageRef: 394,
    group: 'fisico-metabolismo',
    summary: 'Apenas 1 ação padrão OU de movimento por rodada; investida limitada ao deslocamento normal.',
    escalation: 'Não escala automaticamente; efeitos iguais não se acumulam.',
    removal: 'Termina no fim da cena (ou conforme especificado pela fonte).',
    notes: 'Efeito de metabolismo: construtos e mortos-vivos são imunes.'
  },
  Envenenado: {
    pageRef: 394,
    group: 'fisico-metabolismo',
    summary: 'Efeito variável do veneno (perda de PV recorrente ou outra condição).',
    escalation: 'Perda de vida recorrente por venenos É cumulativa (exceção explícita).',
    removal: 'Conforme a duração/tratamento do veneno ou fim da cena, se não especificado.',
    notes: 'Efeito de veneno: construtos e mortos-vivos são imunes. Condições geradas seguem regra normal.'
  },
  Exausto: {
    pageRef: 394,
    group: 'fisico-metabolismo',
    summary: 'Debilitado (–5 For/Des/Con), Lento (deslocamento ½) e Vulnerável (–2 Def).',
    escalation: 'Exausto novamente → Inconsciente.',
    removal: 'Termina no fim da cena (ou após descanso/cura, quando a fonte especificar).',
    notes: 'Efeito de cansaço: construtos e mortos-vivos são imunes. Substitui Fatigado.'
  },
  Fatigado: {
    pageRef: 395,
    group: 'fisico-metabolismo',
    summary: 'Fraco (–2 For/Des/Con) e Vulnerável (–2 Def).',
    escalation: 'Fatigado novamente → Exausto.',
    removal: 'Termina no fim da cena (ou após descanso/cura, quando a fonte especificar).',
    notes: 'Efeito de cansaço: construtos e mortos-vivos são imunes.'
  },
  Fraco: {
    pageRef: 395,
    group: 'fisico-metabolismo',
    summary: '–2 em testes de For, Des e Con e perícias desses atributos.',
    escalation: 'Fraco novamente → Debilitado.',
    removal: 'Termina no fim da cena (ou conforme especificado pela fonte).',
    notes: 'Sem tipo de efeito no Apêndice (depende da fonte que aplicou).'
  },
  Inconsciente: {
    pageRef: 395,
    group: 'fisico-metabolismo',
    summary: 'Indefeso (–10 Def, falha em Reflexos, golpe de misericórdia) e sem ações ou reações.',
    escalation: 'Estágio final de Cansaço e Enfraquecimento físico (e efeito de Petrificado).',
    removal: 'Balançar a criatura gasta 1 ação padrão (se dormindo/desmaiado por causa comum) ou fim da fonte/estabilização.',
    notes: 'Ainda pode fazer testes naturalmente realizados inconsciente (ex.: Con para estabilizar sangramento).'
  },
  Sangrando: {
    pageRef: 395,
    group: 'fisico-metabolismo',
    summary: 'Início do turno: teste de Con (CD 15); falha perde 1d6 PV.',
    escalation: 'Não escala diretamente, mas pode levar o alvo a PV negativos e morte.',
    removal: 'Sucesso no teste de Constituição (CD 15) no início do turno (ou efeito de cura/estabilização).',
    notes: 'Efeito de metabolismo: construtos e mortos-vivos são imunes.'
  },

  // --- Página 4: Movimento, Posição & Paralisia (10) ---
  Agarrado: {
    pageRef: 394,
    group: 'movimento-posicao',
    summary: 'Desprevenido (–5 Def/Refl), Imóvel (0m), –2 em ataques; só armas leves.',
    escalation: 'Ataques à distância contra envolvidos têm 50% de chance de acertar o alvo errado.',
    removal: 'Vencer manobra para se soltar, encerramento do agarrão ou fim da cena.',
    notes: 'Efeito de movimento.'
  },
  Caído: {
    pageRef: 394,
    group: 'movimento-posicao',
    summary: '–5 Def corpo a corpo, +5 Def à distância, –5 ataque corpo a corpo, desloc. 1,5m.',
    escalation: 'Exceção JdA: os bônus/penalidades na Defesa de Caído SÃO cumulativos com outras condições.',
    removal: 'Levantar-se (normalmente uma ação de movimento).',
    notes: 'Sem tipo de efeito específico.'
  },
  Desprevenido: {
    pageRef: 394,
    group: 'movimento-posicao',
    summary: '–5 na Defesa e em Reflexos.',
    escalation: 'Substitui Vulnerável (–5 em vez de –2). Superado por Indefeso (–10).',
    removal: 'Ao poder perceber o inimigo, encerrar a condição que o deixou desprevenido ou fim da cena.',
    notes: 'Você fica automaticamente desprevenido contra inimigos que não possa perceber.'
  },
  Enredado: {
    pageRef: 394,
    group: 'movimento-posicao',
    summary: 'Lento (deslocamento ½), Vulnerável (–2 Def) e –2 em testes de ataque.',
    escalation: 'Não escala automaticamente; sobrepõe-se conforme a regra do efeito mais severo.',
    removal: 'Escapar da fonte (ex.: teia, plantas) ou fim da cena.',
    notes: 'Efeito de movimento.'
  },
  Imóvel: {
    pageRef: 395,
    group: 'movimento-posicao',
    summary: 'Todas as formas de deslocamento reduzidas a 0m.',
    escalation: 'Mais severo que Lento e Sobrecarregado; superado por Paralisado.',
    removal: 'Encerrar o efeito restritivo ou fim da cena.',
    notes: 'Efeito de movimento. Criatura voando que perca deslocamento de voo cai (p. 229).'
  },
  Indefeso: {
    pageRef: 395,
    group: 'movimento-posicao',
    summary: '–10 na Defesa, falha automática em Reflexos e sujeito a golpes de misericórdia.',
    escalation: 'Estágio mais severo de perda defensiva (inclui e substitui Desprevenido).',
    removal: 'Encerrar a condição causadora (ex.: Inconsciente, Paralisado) ou fim da cena.',
    notes: 'Não some –5 de Desprevenido com –10 de Indefeso: aplique apenas –10 na Defesa.'
  },
  Lento: {
    pageRef: 395,
    group: 'movimento-posicao',
    summary: 'Deslocamento reduzido à metade (mín. incremento de 1,5m); sem correr ou investidas.',
    escalation: 'Mais severo que redução fixa leve; superado por Imóvel (0m).',
    removal: 'Encerrar a condição causadora ou fim da cena.',
    notes: 'Efeito de movimento. Afeta todas as formas de deslocamento.'
  },
  Paralisado: {
    pageRef: 395,
    group: 'movimento-posicao',
    summary: 'Imóvel (0m), Indefeso (–10 Def, falha em Reflexos) e só ações puramente mentais.',
    escalation: 'Combina e supera Imóvel + Indefeso.',
    removal: 'Encerrar a magia/efeito paralisante ou fim da cena.',
    notes: 'Efeito de movimento. Criatura escalando ou voando que fique paralisada cai (pp. 228–229).'
  },
  Petrificado: {
    pageRef: 395,
    group: 'movimento-posicao',
    summary: 'Inconsciente (Indefeso, sem ações/reações) e RD 8.',
    escalation: 'Não escala; estado extremo de transformação corporal.',
    removal: 'Geralmente exige magia/efeito específico de reversão (ou fim da duração da fonte).',
    notes: 'Efeito de metamorfose: altera a composição corporal.'
  },
  Sobrecarregado: {
    pageRef: 395,
    group: 'movimento-posicao',
    summary: 'Penalidade de armadura –5 e deslocamento reduzido em –3m.',
    escalation: 'Não escala automaticamente; sobreposto por Imóvel (0m) se ambos ativos.',
    removal: 'Reduzir a carga carregada abaixo do limite ou encerrar a fonte.',
    notes: 'Efeito de movimento. Penalidade de armadura aplica-se a Acrobacia, Furtividade e Ladinagem.'
  },

  // --- Página 5: Sentidos, Combate & Especiais (6) ---
  Cego: {
    pageRef: 394,
    group: 'sentidos-combate',
    summary: 'Desprevenido, Lento, –5 em perícias de For/Des, sem Percepção p/ observar, alvos têm camuflagem total.',
    escalation: 'Versão severa de prejuízo visual (acima de Ofuscado).',
    removal: 'Deixar a escuridão total, recuperar a visão ou fim da cena.',
    notes: 'Efeito de sentidos. Em escuridão total, aplica-se a quem não puder perceber no escuro.'
  },
  'Em Chamas': {
    pageRef: 394,
    group: 'sentidos-combate',
    summary: 'Início do turno: sofre 1d6 pontos de dano de fogo.',
    escalation: 'Não escala automaticamente; efeitos iguais não se acumulam.',
    removal: 'Gastar 1 ação padrão para apagar com as mãos ou imersão em água.',
    notes: 'Sem tipo de efeito no Apêndice (o dano sofrido é de fogo, sujeito a RD/imunidade a fogo).'
  },
  Ofuscado: {
    pageRef: 395,
    group: 'sentidos-combate',
    summary: '–2 em testes de ataque e de Percepção.',
    escalation: 'Prejuízo visual brando (abaixo de Cego).',
    removal: 'Sair da fonte ofuscante ou fim da cena.',
    notes: 'Efeito de sentidos.'
  },
  Surdo: {
    pageRef: 395,
    group: 'sentidos-combate',
    summary: 'Sem Percepção para ouvir, –5 em Iniciativa e condição ruim para lançar magias.',
    escalation: 'Não escala automaticamente.',
    removal: 'Encerrar a condição/efeito ou fim da cena.',
    notes: 'Efeito de sentidos. Condição ruim para lançar magias exige teste de Vontade (ver Cap. 4).'
  },
  Surpreendido: {
    pageRef: 395,
    group: 'sentidos-combate',
    summary: 'Desprevenido (–5 Def e Reflexos) e não pode fazer ações.',
    escalation: 'Aplica Desprevenido (não se acumula com outro –5 na Def).',
    removal: 'Normalmente dura apenas a primeira rodada de combate (ou fim da cena se não especificado).',
    notes: 'Sem tipo de efeito específico.'
  },
  Vulnerável: {
    pageRef: 395,
    group: 'sentidos-combate',
    summary: '–2 na Defesa.',
    escalation: 'Superado por Desprevenido (–5 Def) e Indefeso (–10 Def).',
    removal: 'Termina no fim da cena ou quando a condição causadora (ex.: Fatigado, Enredado) encerrar.',
    notes: 'Exemplo oficial JdA: desprevenido + vulnerável resulta em –5 na Defesa, nunca –7.'
  }
};

function itemLink(nome, label = nome) {
  return `{{item:Condição: ${nome}|${label}}}`;
}

function wrapPage(title, bodyHtml) {
  return `<section class="t20-journal-page"><h1>${escapeHtml(title)}</h1>${bodyHtml}</section>`;
}

function renderConditionCard(nome, parsedMap) {
  const pdf = parsedMap.get(nome);
  const meta = CONDITION_META[nome];
  if (!pdf || !meta) {
    throw new Error(`Dados incompletos para a condição "${nome}"`);
  }
  const tipoLabel = pdf.effectType ? `<em>${escapeHtml(pdf.effectType)}</em>` : 'Nenhum (sem tipo específico no Apêndice)';
  return `<article class="t20-condicao-card">
  <h3>${escapeHtml(nome)} <small>(p. ${meta.pageRef})</small></h3>
  <p><strong>Regra (JdA):</strong> ${escapeHtml(pdf.ruleText)}</p>
  <ul>
    <li><strong>Tipo de efeito:</strong> ${tipoLabel}</li>
    <li><strong>Como termina / remoção:</strong> ${escapeHtml(meta.removal)}</li>
    <li><strong>Acúmulo / escalonamento:</strong> ${escapeHtml(meta.escalation)}</li>
    <li><strong>Nota de jogo:</strong> ${escapeHtml(meta.notes)}</li>
    <li><strong>Item aplicável:</strong> ${itemLink(nome, 'Abrir item de Condição')}</li>
  </ul>
</article>`;
}

function buildOverviewPage(introText, parsedMap) {
  const quickRows = CONDITION_NAMES_ORDER.map((nome) => {
    const pdf = parsedMap.get(nome);
    const meta = CONDITION_META[nome];
    const tipo = pdf.effectType ? `<em>${escapeHtml(pdf.effectType)}</em>` : '—';
    return `<tr>
      <td>${itemLink(nome, nome)}</td>
      <td>${tipo}</td>
      <td>${escapeHtml(meta.summary)}</td>
      <td>${escapeHtml(meta.escalation)}</td>
    </tr>`;
  }).join('\n');

  const body = `
<p>Guia completo e estruturado das <strong>35 condições oficiais</strong> de <em>Tormenta 20 — Jogo do Ano (Livro Básico)</em>, extraído do Apêndice (pp. 394–395; PDF pp. 400–401) com referências cruzadas de Tipos de Efeitos e Imunidades (Cap. 5, pp. 228–229; PDF pp. 234–235).</p>

<h2>Regras Gerais (JdA, p. 394)</h2>
<p>${escapeHtml(introText)}</p>
<ul>
  <li><strong>Não acúmulo de efeitos iguais:</strong> condições com os mesmos efeitos não se somam; aplique sempre apenas o mais severo. Exemplo oficial: <em>Desprevenido</em> (–5 na Defesa) + <em>Vulnerável</em> (–2 na Defesa) = <strong>–5 na Defesa</strong>, e não –7.</li>
  <li><strong>Exceções explícitas:</strong>
    <ul>
      <li><strong>Caído:</strong> sua penalidade de –5 na Defesa contra ataques corpo a corpo e seu bônus de +5 na Defesa contra ataques à distância <strong>são cumulativos</strong> com outras condições (p. 394).</li>
      <li><strong>Envenenado:</strong> perda de vida recorrente causada por venenos <strong>é cumulativa</strong> (p. 394).</li>
    </ul>
  </li>
  <li><strong>Duração e remoção padrão:</strong> salvo indicação em contrário na fonte ou na própria condição (como <em>Sangrando</em>, <em>Em Chamas</em> ou <em>Confuso</em>), todas as condições <strong>terminam ao fim da cena</strong>.</li>
  <li><strong>Interação com Tipos de Efeito e Imunidades (pp. 228–229):</strong> uma criatura imune a um tipo de efeito não sofre nenhuma consequência direta de condições daquele tipo (mas ainda pode sofrer efeitos indiretos, como terreno difícil criado por magia).
    <ul>
      <li><strong>Medo / Mental:</strong> criaturas com <em>Inteligência nula</em> são imunes.</li>
      <li><strong>Cansaço / Metabolismo / Veneno:</strong> <em>construtos</em> e <em>mortos-vivos</em> são imunes.</li>
      <li><strong>Sentidos:</strong> visão às cegas/percepção às cegas anula penalidades ligadas à visão (como escuridão/cegueira visual).</li>
      <li><strong>Movimento:</strong> criaturas voando ou escalando que percam o deslocamento ou capacidade de agir caem (pp. 228–229).</li>
    </ul>
  </li>
</ul>

<h2>Cadeias de Acúmulo &amp; Progressão de Severidade</h2>
<p>Diferencie <strong>escalonamento automático</strong> (ficar sob a mesma condição novamente promove para a próxima) de <strong>progressão de severidade</strong> (condições relacionadas onde apenas o efeito mais grave se aplica).</p>
<table>
  <thead>
    <tr>
      <th>Categoria / Eixo</th>
      <th>Cadeia</th>
      <th>Tipo de Progressão</th>
      <th>Observação JdA (pp. 394–395)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Medo</strong></td>
      <td>Abalado → Apavorado</td>
      <td>Escalonamento automático</td>
      <td>Ficar <em>Abalado</em> novamente vira <em>Apavorado</em>. <em>Apavorado</em> não escala além disso.</td>
    </tr>
    <tr>
      <td><strong>Cansaço</strong></td>
      <td>Fatigado → Exausto → Inconsciente</td>
      <td>Escalonamento automático</td>
      <td><em>Fatigado</em> + <em>Fatigado</em> = <em>Exausto</em>; <em>Exausto</em> + <em>Exausto</em> = <em>Inconsciente</em>.</td>
    </tr>
    <tr>
      <td><strong>Enfraquecimento Físico</strong></td>
      <td>Fraco → Debilitado → Inconsciente</td>
      <td>Escalonamento automático</td>
      <td><em>Fraco</em> + <em>Fraco</em> = <em>Debilitado</em>; <em>Debilitado</em> + <em>Debilitado</em> = <em>Inconsciente</em>. Sem tipo de efeito próprio.</td>
    </tr>
    <tr>
      <td><strong>Mental (Atributos)</strong></td>
      <td>Frustrado → Esmorecido</td>
      <td>Escalonamento automático</td>
      <td><strong>Atenção JdA:</strong> ficar <em>Frustrado</em> novamente vira <em>Esmorecido</em>, mas <em>Esmorecido</em> <strong>não</strong> escala para <em>Inconsciente</em> no Livro Básico (p. 394).</td>
    </tr>
    <tr>
      <td><strong>Metabolismo / Veneno</strong></td>
      <td>Doente / Enjoado / Sangrando / Envenenado</td>
      <td>Independentes (sem cadeia fixa)</td>
      <td><em>Envenenado</em> pode causar <em>Fraco</em>/<em>Enjoado</em> ou PV recorrente (cumulativo); <em>Doente</em> evolui por estágios da doença (p. 318).</td>
    </tr>
    <tr>
      <td><strong>Movimento</strong></td>
      <td>Sobrecarregado | Lento → Imóvel → Paralisado</td>
      <td>Severidade / sobreposição</td>
      <td>Não escalam por acúmulo da mesma condição; aplique a restrição mais grave de deslocamento (e <em>Indefeso</em> se <em>Paralisado</em>).</td>
    </tr>
    <tr>
      <td><strong>Sentidos (Visão)</strong></td>
      <td>Ofuscado → Cego</td>
      <td>Severidade / sobreposição</td>
      <td>Não escalam automaticamente por repetição; <em>Cego</em> inclui <em>Desprevenido</em>, <em>Lento</em> e camuflagem total aos alvos.</td>
    </tr>
    <tr>
      <td><strong>Defesa / Posição</strong></td>
      <td>Vulnerável (–2) → Desprevenido (–5) → Indefeso (–10) | Caído</td>
      <td>Severidade (<em>Caído</em> acumula)</td>
      <td><em>Vulnerável</em>, <em>Desprevenido</em> e <em>Indefeso</em> não se somam entre si (use o maior). Apenas <em>Caído</em> acumula na Defesa.</td>
    </tr>
  </tbody>
</table>

<h2>Referência Rápida — Todas as 35 Condições</h2>
<table>
  <thead>
    <tr>
      <th>Condição</th>
      <th>Tipo</th>
      <th>Penalidade Mecânica Principal</th>
      <th>Escalonamento / Nota</th>
    </tr>
  </thead>
  <tbody>
    ${quickRows}
  </tbody>
</table>`;

  return wrapPage('Como Funcionam as Condições & Cadeias de Acúmulo', body);
}

function buildThematicPage(title, introHtml, names, parsedMap) {
  const cards = names.map((nome) => renderConditionCard(nome, parsedMap)).join('\n');
  return wrapPage(title, `${introHtml}\n${cards}`);
}

function buildCondicoesJournal() {
  const { intro, parsed } = parseConditionsFromPdf();

  // Conferência interna de completude contra as 35 condições canônicas
  const groups = {
    'medo-mental': [
      'Abalado', 'Alquebrado', 'Apavorado', 'Atordoado', 'Confuso',
      'Enfeitiçado', 'Esmorecido', 'Fascinado', 'Frustrado', 'Pasmo'
    ],
    'fisico-metabolismo': [
      'Debilitado', 'Doente', 'Enjoado', 'Envenenado', 'Exausto',
      'Fatigado', 'Fraco', 'Inconsciente', 'Sangrando'
    ],
    'movimento-posicao': [
      'Agarrado', 'Caído', 'Desprevenido', 'Enredado', 'Imóvel',
      'Indefeso', 'Lento', 'Paralisado', 'Petrificado', 'Sobrecarregado'
    ],
    'sentidos-combate': [
      'Cego', 'Em Chamas', 'Ofuscado', 'Surdo', 'Surpreendido', 'Vulnerável'
    ]
  };

  const allGrouped = Object.values(groups).flat();
  if (allGrouped.length !== CONDITION_NAMES_ORDER.length) {
    throw new Error(`Contagem divergente nas páginas temáticas: ${allGrouped.length} vs ${CONDITION_NAMES_ORDER.length}`);
  }

  const pages = [
      {
        name: '1. Como Funcionam as Condições & Cadeias de Acúmulo',
        text: buildOverviewPage(intro, parsed)
      },
      {
        name: '2. Medo, Mentais & Atordoamento',
        text: buildThematicPage(
          'Medo, Mentais & Atordoamento (10 condições)',
          '<p>Condições que abalam o psicológico, a mente ou a capacidade de agir. Criaturas com <strong>Inteligência nula</strong> são imunes a efeitos de <em>medo</em> e <em>mentais</em> (p. 228). Lembre-se: <em>Abalado → Apavorado</em> e <em>Frustrado → Esmorecido</em> (este último não escala para <em>Inconsciente</em>).</p>',
          groups['medo-mental'],
          parsed
        )
      },
      {
        name: '3. Cansaço, Enfraquecimento & Metabolismo',
        text: buildThematicPage(
          'Cansaço, Enfraquecimento & Metabolismo (9 condições)',
          '<p>Condições ligadas à fadiga, redução de atributos físicos, fisiologia, doenças e venenos. <strong>Construtos e mortos-vivos</strong> são imunes a efeitos de <em>cansaço</em>, <em>metabolismo</em> e <em>veneno</em> (p. 228). As cadeias <em>Fatigado → Exausto → Inconsciente</em> e <em>Fraco → Debilitado → Inconsciente</em> escalam automaticamente ao se repetirem. Para doenças específicas, consulte o Livro Básico (p. 318).</p>',
          groups['fisico-metabolismo'],
          parsed
        )
      },
      {
        name: '4. Movimento, Posição & Paralisia',
        text: buildThematicPage(
          'Movimento, Posição & Paralisia (10 condições)',
          '<p>Condições que reduzem ou anulam o deslocamento, alteram a postura de combate ou deixam o personagem indefeso/transformado. Lembre-se de que <strong>Caído</strong> é exceção à regra geral e acumula seus modificadores de Defesa com outras condições (p. 394). Já <em>Desprevenido</em> e <em>Indefeso</em> não se acumulam (aplica-se apenas o pior: –10 na Defesa para <em>Indefeso</em>).</p>',
          groups['movimento-posicao'],
          parsed
        )
      },
      {
        name: '5. Sentidos, Combate & Especiais',
        text: buildThematicPage(
          'Sentidos, Combate & Especiais (6 condições)',
          '<p>Condições sensoriais (<em>visão</em> e <em>audição</em>), dano contínuo de fogo, emboscada inicial e vulnerabilidade defensiva. Para efeitos de visão, habilidades como <em>Percepção às Cegas</em> e <em>Visão no Escuro</em> (p. 229) podem anular ou mitigar parte das penalidades.</p>',
          groups['sentidos-combate'],
          parsed
        )
      }
  ];

  const decorated = pages.map((pg, idx) => {
    const prev = idx > 0 ? pages[idx - 1].name : '';
    const next = idx < pages.length - 1 ? pages[idx + 1].name : '';
    const nav = idx === 0 ? hubNav('condicoes') : '';
    const foot = pageFooter(prev, next);
    const updated = pg.text.replace(/(<section[^>]*>)/, `$1${nav}`).replace(/<\/section>$/, `${foot}</section>`);
    return { ...pg, text: updated };
  });

  return {
    name: JOURNAL_NAME,
    pages: decorated
  };
}

module.exports = buildCondicoesJournal;
module.exports.buildCondicoesJournal = buildCondicoesJournal;
