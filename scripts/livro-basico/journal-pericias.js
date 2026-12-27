#!/usr/bin/env node
/**
 * Construtor de Diário — Guia Completo de Perícias e Usos (PUB-LIVRO-BASICO)
 * Tormenta 20 — Jogo do Ano (Cap. 2: Perícias, PDF pp. 120–129 / livro pp. 114–123;
 * regras de testes de Cap. 5, PDF pp. 226–229 / livro pp. 220–223).
 *
 * Uso:
 *   const buildPericiasJournal = require('./scripts/livro-basico/journal-pericias.js');
 *   const journalSpec = buildPericiasJournal();
 */

const { getPageText, cleanPdfText, escapeHtml } = require('./helpers');
const { hubNav, pageFooter } = require('./journal-theme');

const JOURNAL_NAME = 'Livro Básico (JdA) — Guia Completo de Perícias e Usos';
const WATERMARK_RE = /Felipe Simões de Almeida/i;

const ATTR_COLORS = {
  For: 'rgba(180, 50, 40, 0.14)',
  Des: 'rgba(40, 130, 80, 0.14)',
  Con: 'rgba(160, 95, 30, 0.14)',
  Int: 'rgba(40, 95, 175, 0.14)',
  Sab: 'rgba(110, 65, 160, 0.14)',
  Car: 'rgba(175, 55, 120, 0.14)'
};

const STYLES = {
  section: 'font-family: inherit; line-height: 1.48;',
  table: 'width: 100%; border-collapse: collapse; margin: 0.6em 0 1em; font-size: 0.94em;',
  th: 'border: 1px solid rgba(120, 90, 50, 0.35); background: rgba(120, 90, 50, 0.14); padding: 5px 7px; text-align: left; font-weight: 700;',
  thCenter: 'border: 1px solid rgba(120, 90, 50, 0.35); background: rgba(120, 90, 50, 0.14); padding: 5px 7px; text-align: center; font-weight: 700;',
  td: 'border: 1px solid rgba(120, 90, 50, 0.25); padding: 5px 7px; vertical-align: top;',
  tdCenter: 'border: 1px solid rgba(120, 90, 50, 0.25); padding: 5px 7px; text-align: center; vertical-align: top;',
  callout: 'border-left: 3px solid #8b2e2e; background: rgba(139, 46, 46, 0.07); padding: 8px 12px; margin: 0.7em 0; border-radius: 0 4px 4px 0;',
  note: 'border-left: 3px solid #5c6b7a; background: rgba(92, 107, 122, 0.08); padding: 7px 12px; margin: 0.5em 0 0.9em; border-radius: 0 4px 4px 0; font-size: 0.94em;',
  skillCard: 'border-top: 2px solid rgba(120, 90, 50, 0.35); padding-top: 0.5em; margin-top: 1.15em;',
  metaRow: 'margin: -0.25em 0 0.55em; display: flex; flex-wrap: wrap; gap: 5px; align-items: center;',
  badgeBase: 'display: inline-block; padding: 1px 7px; border-radius: 10px; font-size: 0.82em; font-weight: 600; border: 1px solid rgba(0, 0, 0, 0.18); white-space: nowrap;',
  badgeTrained: 'background: rgba(165, 42, 42, 0.15); color: #6e1414;',
  badgeArmor: 'background: rgba(180, 110, 20, 0.16); color: #6d4000;',
  badgeResist: 'background: rgba(50, 95, 165, 0.15); color: #1c3f73;',
  badgeTag: 'background: rgba(100, 70, 140, 0.14); color: #432863;',
  badgePage: 'background: rgba(90, 90, 90, 0.1); font-weight: 500;'
};

function badge(label, extraStyle = '') {
  return `<span style="${STYLES.badgeBase} ${extraStyle}">${escapeHtml(label)}</span>`;
}

function attrBadge(attr) {
  const bg = ATTR_COLORS[attr] || 'rgba(90, 90, 90, 0.12)';
  return badge(`Atributo: ${attr}`, `background: ${bg};`);
}

function pageWrap(title, bodyHtml) {
  return `<section class="t20-journal-page t20-pericias-page" style="${STYLES.section}"><h1>${escapeHtml(title)}</h1>${bodyHtml}</section>`;
}

function renderTable(headers, rows, centerCols = []) {
  const centerSet = new Set(centerCols);
  const thead = headers
    .map((h, i) => `<th style="${centerSet.has(i) ? STYLES.thCenter : STYLES.th}">${escapeHtml(h)}</th>`)
    .join('');
  const tbody = rows
    .map((r) => `<tr>${r.map((cell, i) => `<td style="${centerSet.has(i) ? STYLES.tdCenter : STYLES.td}">${cell}</td>`).join('')}</tr>`)
    .join('\n');
  return `<table style="${STYLES.table}"><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table>`;
}

function verifySourcePage(pdfPage) {
  const cleaned = cleanPdfText(getPageText(pdfPage));
  if (!cleaned) {
    throw new Error(`Página PDF ${pdfPage} ausente ou vazia em extracao.json`);
  }
  if (WATERMARK_RE.test(cleaned)) {
    throw new Error(`Marca d'água residual detectada após cleanPdfText na página PDF ${pdfPage}`);
  }
  return cleaned;
}

function renderSkillMeta(skill) {
  const parts = [attrBadge(skill.attr)];
  if (skill.trained) parts.push(badge('Somente Treinada', STYLES.badgeTrained));
  if (skill.armor) parts.push(badge('Penalidade de Armadura', STYLES.badgeArmor));
  if (skill.resist) parts.push(badge('Perícia de Resistência', STYLES.badgeResist));
  for (const tag of skill.tags || []) {
    parts.push(badge(tag, STYLES.badgeTag));
  }
  parts.push(badge(`p. ${skill.bookPage} (PDF ${skill.pdfPage})`, STYLES.badgePage));
  return `<div style="${STYLES.metaRow}">${parts.join(' ')}</div>`;
}

function renderSkillUses(uses) {
  if (!uses || !uses.length) return '';
  const items = uses.map((u) => {
    const badges = [];
    if (u.cd) badges.push(badge(u.cd, 'background: rgba(120, 90, 50, 0.14);'));
    if (u.action) badges.push(badge(u.action, 'background: rgba(45, 110, 110, 0.13);'));
    if (u.trainedOnly) badges.push(badge('Apenas Treinado', STYLES.badgeTrained));
    const header = `<strong>${escapeHtml(u.name)}</strong>${badges.length ? ` ${badges.join(' ')}` : ''}`;
    return `<li>${header}: ${escapeHtml(u.text)}${u.extraHtml || ''}</li>`;
  });
  return `<ul>${items.join('\n')}</ul>`;
}

function renderSkillBlock(skill) {
  const desc = `<p>${escapeHtml(skill.desc)}</p>`;
  const usesHtml = renderSkillUses(skill.uses);
  const extraHtml = skill.extraHtml || '';
  const noteHtml = skill.note ? `<div style="${STYLES.note}"><strong>Nota:</strong> ${escapeHtml(skill.note)}</div>` : '';
  return `<article style="${STYLES.skillCard}"><h2>${escapeHtml(skill.name)}</h2>${renderSkillMeta(skill)}${desc}${usesHtml}${extraHtml}${noteHtml}</article>`;
}

/**
 * Índice mestre da Tabela 2-1 (Tormenta 20 — JdA, p. 115 / PDF 121).
 */
const SUMMARY_SKILLS = [
  { name: 'Acrobacia', attr: 'Des', trained: false, armor: true, page: 'p. 115 (PDF 121)', uses: 'Amortecer Queda, Equilíbrio, Escapar, Levantar-se Rapidamente, Passar por Espaço Apertado, Passar por Inimigo' },
  { name: 'Adestramento', attr: 'Car', trained: true, armor: false, page: 'p. 115 (PDF 121)', uses: 'Acalmar Animal, Manejar Animal' },
  { name: 'Atletismo', attr: 'For', trained: false, armor: false, page: 'p. 116 (PDF 122)', uses: 'Corrida, Escalar, Natação*, Saltar' },
  { name: 'Atuação', attr: 'Car', trained: true, armor: false, page: 'p. 116 (PDF 122)', uses: 'Apresentação, Impressionar' },
  { name: 'Cavalgar', attr: 'Des', trained: false, armor: false, page: 'pp. 116–117 (PDF 122–123)', uses: 'Conduzir, Galopar, Montar Rapidamente' },
  { name: 'Conhecimento', attr: 'Int', trained: true, armor: false, page: 'p. 117 (PDF 123)', uses: 'Idiomas, Informação' },
  { name: 'Cura', attr: 'Sab', trained: false, armor: false, page: 'p. 117 (PDF 123)', uses: 'Cuidados Prolongados, Necropsia, Primeiros Socorros, Tratamento' },
  { name: 'Diplomacia', attr: 'Car', trained: false, armor: false, page: 'p. 118 (PDF 124)', uses: 'Barganha, Mudar Atitude, Persuasão (efeito mental)' },
  { name: 'Enganação', attr: 'Car', trained: false, armor: false, page: 'pp. 118–119 (PDF 124–125)', uses: 'Disfarce, Falsificação, Fintar, Insinuação, Intriga, Mentir' },
  { name: 'Fortitude', attr: 'Con', trained: false, armor: false, page: 'p. 119 (PDF 125)', uses: 'Resistência (doenças, venenos, fôlego)' },
  { name: 'Furtividade', attr: 'Des', trained: false, armor: true, page: 'p. 119 (PDF 125)', uses: 'Esconder-se, Seguir' },
  { name: 'Guerra', attr: 'Int', trained: true, armor: false, page: 'p. 119 (PDF 125)', uses: 'Analisar Terreno, Plano de Ação' },
  { name: 'Iniciativa', attr: 'Des', trained: false, armor: false, page: 'p. 119 (PDF 125)', uses: 'Ordem de ação em combate/cenas de perigo' },
  { name: 'Intimidação', attr: 'Car', trained: false, armor: false, page: 'p. 120 (PDF 126)', uses: 'Assustar, Coagir (efeito de medo)' },
  { name: 'Intuição', attr: 'Sab', trained: false, armor: false, page: 'p. 120 (PDF 126)', uses: 'Perceber Mentira, Pressentimento' },
  { name: 'Investigação', attr: 'Int', trained: false, armor: false, page: 'p. 120 (PDF 126)', uses: 'Interrogar, Procurar' },
  { name: 'Jogatina', attr: 'Car', trained: true, armor: false, page: 'p. 120 (PDF 126)', uses: 'Apostar (tabela de ganhos)' },
  { name: 'Ladinagem', attr: 'Des', trained: true, armor: true, page: 'pp. 120–121 (PDF 126–127)', uses: 'Abrir Fechadura, Ocultar, Punga, Sabotar' },
  { name: 'Luta', attr: 'For', trained: false, armor: false, page: 'p. 121 (PDF 127)', uses: 'Ataques corpo a corpo' },
  { name: 'Misticismo', attr: 'Int', trained: true, armor: false, page: 'p. 121 (PDF 127)', uses: 'Detectar Magia, Identificar Criatura/Item/Magia, Informação, Lançar Magia de Armadura*' },
  { name: 'Nobreza', attr: 'Int', trained: true, armor: false, page: 'p. 121 (PDF 127)', uses: 'Etiqueta, Informação' },
  { name: 'Ofício', attr: 'Int', trained: true, armor: false, page: 'pp. 121–122 (PDF 127–128)', uses: 'Consertar, Fabricar, Identificar, Sustento (múltiplas especializações)' },
  { name: 'Percepção', attr: 'Sab', trained: false, armor: false, page: 'p. 122 (PDF 128)', uses: 'Observar (incl. ler lábios), Ouvir' },
  { name: 'Pilotagem', attr: 'Des', trained: true, armor: false, page: 'p. 122 (PDF 128)', uses: 'Conduzir veículos (terrestres, aquáticos, aéreos)' },
  { name: 'Pontaria', attr: 'Des', trained: false, armor: false, page: 'p. 122 (PDF 128)', uses: 'Ataques à distância' },
  { name: 'Reflexos', attr: 'Des', trained: false, armor: false, page: 'p. 122 (PDF 128)', uses: 'Resistência (armadilhas, explosões), evitar fintas' },
  { name: 'Religião', attr: 'Sab', trained: true, armor: false, page: 'p. 122 (PDF 128)', uses: 'Identificar Criatura/Item divino, Informação, Rito (incl. penitência)' },
  { name: 'Sobrevivência', attr: 'Sab', trained: false, armor: false, page: 'p. 123 (PDF 129)', uses: 'Acampamento, Identificar Criatura, Orientar-se, Rastrear' },
  { name: 'Vontade', attr: 'Sab', trained: false, armor: false, page: 'p. 123 (PDF 129)', uses: 'Resistência (intimidação, encantamentos)' }
];

/**
 * Dados completos das 29 perícias de Tormenta 20 — Jogo do Ano.
 */
const SKILLS_PAGE_2 = [
  {
    name: 'Acrobacia',
    attr: 'Des',
    trained: false,
    armor: true,
    bookPage: '115',
    pdfPage: '121',
    desc: 'Você consegue fazer proezas acrobáticas.',
    uses: [
      {
        name: 'Amortecer Queda',
        cd: 'CD 15',
        action: 'Reação',
        trainedOnly: true,
        text: 'Quando cai, você pode gastar uma reação e fazer um teste de Acrobacia para reduzir o dano. Se passar, reduz o dano da queda em 1d6, mais 1d6 para cada 5 pontos pelos quais o resultado do teste exceder a CD. Se reduzir o dano a zero, você cai de pé.'
      },
      {
        name: 'Equilíbrio',
        cd: 'CD 10 / 15 / 20',
        action: 'Ação de movimento',
        text: 'Andar por superfícies precárias exige um teste por ação de movimento: CD 10 para piso escorregadio, CD 15 para superfície estreita (como o topo de um muro) e CD 20 para superfície muito estreita (como uma corda esticada). Se passar, avança metade do seu deslocamento; se falhar, não avança; se falhar por 5 ou mais, cai. Você pode sofrer –5 no teste para avançar seu deslocamento total. Enquanto se equilibra, você fica desprevenido e, se sofrer dano, deve fazer novo teste de Acrobacia (se falhar, cai).'
      },
      {
        name: 'Escapar',
        cd: 'Variável / 20 / 30',
        action: 'Ação completa',
        text: 'Você pode escapar de amarras: cordas (CD igual ao resultado do teste de Destreza de quem o amarrou +10), redes (CD 20) e algemas (CD 30).'
      },
      {
        name: 'Levantar-se Rapidamente',
        cd: 'CD 20',
        action: 'Ação livre (requer ação de movimento)',
        trainedOnly: true,
        text: 'Se estiver caído e tiver uma ação de movimento disponível, pode fazer um teste de Acrobacia. Se passar, levanta-se como uma ação livre. Se falhar, gasta sua ação de movimento e continua caído.'
      },
      {
        name: 'Passar por Espaço Apertado',
        cd: 'CD 25',
        action: 'Ação completa',
        trainedOnly: true,
        text: 'Você pode se espremer por espaços estreitos, suficientes para criaturas uma categoria de tamanho menor. Avança metade do seu deslocamento.'
      },
      {
        name: 'Passar por Inimigo',
        cd: 'Teste oposto',
        action: 'Parte do movimento',
        text: 'Você atravessa um espaço ocupado por um inimigo fazendo um teste de Acrobacia oposto ao teste de Acrobacia, Iniciativa ou Luta do oponente (o que for melhor). Se passar, atravessa; se falhar, não atravessa e sua ação de movimento termina. Um espaço ocupado por um inimigo conta como terreno difícil.'
      }
    ]
  },
  {
    name: 'Adestramento',
    attr: 'Car',
    trained: true,
    armor: false,
    bookPage: '115',
    pdfPage: '121',
    desc: 'Você sabe lidar com animais.',
    uses: [
      {
        name: 'Acalmar Animal',
        cd: 'CD 25',
        action: 'Ação completa',
        text: 'Você acalma um animal nervoso ou agressivo — por exemplo, controlar um cavalo assustado ou convencer um lobo a não devorá-lo.'
      },
      {
        name: 'Manejar Animal',
        cd: 'CD 15',
        action: 'Ação de movimento',
        text: 'Você faz um animal realizar uma tarefa para a qual foi treinado (como “atacar”, “sentar”, “vigiar”...). Permite usar Adestramento como Pilotagem para veículos de tração animal.'
      }
    ]
  },
  {
    name: 'Atletismo',
    attr: 'For',
    trained: false,
    armor: false,
    bookPage: '116',
    pdfPage: '122',
    desc: 'Você pode realizar façanhas atléticas.',
    uses: [
      {
        name: 'Corrida',
        cd: 'Distância = teste',
        action: 'Ação completa',
        text: 'Faça um teste de Atletismo e avance um número de quadrados de 1,5m igual ao resultado do teste (ex.: resultado 20 = 20 quadrados de 1,5m). Você recebe +/–2 para cada 1,5m de deslocamento acima ou abaixo de 9m (elfo com 12m: +4; anão com 6m: –4). Só pode correr em linha reta e não atravessa terreno difícil. Pode correr por 1 + Constituição rodadas; depois disso, deve fazer um teste de Fortitude por rodada (CD 15 +1 por teste anterior). Se falhar, fica fatigado (cumulativo com novas falhas).'
      },
      {
        name: 'Escalar',
        cd: 'CD 10 / 15 / 20 / 25',
        action: 'Ação de movimento',
        text: 'Para superfícies inclinadas ou verticais: CD 10 com apoios para pés e mãos (cordame de navio), CD 15 para árvore, CD 20 para muro com reentrâncias (ruína) e CD 25 para muro liso (castelo). Se passar, avança metade do deslocamento; se falhar, não avança; se falhar por 5 ou mais, cai. Pode sofrer –5 no teste para avançar o deslocamento total. Enquanto escala, fica desprevenido e, se sofrer dano, faz novo teste (se falhar, cai). Se um personagem adjacente estiver escalando e cair, você pode tentar pegá-lo com Atletismo contra a CD da superfície +10: se passar, segura-o; se falhar por 5 ou mais, você também cai!'
      },
      {
        name: 'Natação',
        cd: 'CD 10 / 15 / 20+',
        action: 'Ação de movimento',
        text: 'Se iniciar seu turno na água, gaste uma ação de movimento e teste Atletismo: CD 10 para água calma, CD 15 para agitada e CD 20 ou mais para tempestuosa. Se passar, avança metade do deslocamento; se falhar, boia sem avançar; se falhar por 5 ou mais, afunda. Pode gastar uma segunda ação de movimento na mesma rodada para novo teste. Submerso, prende a respiração por 1 + Constituição rodadas; depois disso, faz Fortitude por rodada (CD 15 +1 por teste anterior). Se falhar, se afoga (reduzido a 0 PV) e, se continuar submerso, perde 3d6 PV por rodada até ser tirado da água ou morrer. Você sofre penalidade de armadura em testes de Atletismo para nadar.'
      },
      {
        name: 'Saltar',
        cd: 'CD 5 ou 15 por 1,5m',
        action: 'Parte do movimento',
        text: 'Salto longo: CD 5 por quadrado de 1,5m (CD 10 para 3m, 15 para 4,5m, 20 para 6m etc.). Salto em altura: CD 15 por quadrado de 1,5m (CD 30 para 3m, 45 para 4,5m etc.). Exige pelo menos 6m para correr e pegar impulso (sem esse espaço, a CD aumenta em +10). Não exige ação.'
      }
    ]
  },
  {
    name: 'Atuação',
    attr: 'Car',
    trained: true,
    armor: false,
    bookPage: '116',
    pdfPage: '122',
    desc: 'Você sabe fazer apresentações artísticas, incluindo música, dança e dramaturgia.',
    uses: [
      {
        name: 'Apresentação',
        cd: 'CD 20',
        action: '1 dia (ou noite)',
        text: 'Você se apresenta para ganhar dinheiro. Se passar, recebe T$ 1d6, mais T$ 1d6 para cada 5 pontos pelos quais o resultado do teste exceder a CD. Pressupõe local propício (como palco de taverna). A critério do mestre, recebe metade em local inadequado (ruas, acampamento militar) ou o dobro em local especialmente propício (festival, salões de palácio).'
      },
      {
        name: 'Impressionar',
        cd: 'Oposto a Vontade',
        action: 'Alguns minutos a algumas horas',
        text: 'Teste de Atuação oposto à Vontade do alvo. Se passar, recebe +2 em testes de perícias baseadas em Carisma contra essa pessoa no mesmo dia. Se falhar, sofre –2 nesses testes e não pode tentar de novo no mesmo dia. Para uma plateia, o mestre faz apenas um teste usando o melhor valor. Leva de alguns minutos (canto ou dança) até algumas horas (apresentação teatral).'
      }
    ]
  }
];

const SKILLS_PAGE_3 = [
  {
    name: 'Cavalgar',
    attr: 'Des',
    trained: false,
    armor: false,
    bookPage: '116–117',
    pdfPage: '122–123',
    desc: 'Você sabe conduzir animais de montaria, como cavalos, trobos e grifos. Ações simples (encilhar, montar, cavalgar em terreno plano e desmontar) não exigem testes.',
    uses: [
      {
        name: 'Conduzir',
        cd: 'CD 15 / 25',
        action: 'Parte do movimento',
        text: 'Cavalgar através de obstáculos: CD 15 para terreno ruim e obstáculos pequenos (planície pedregosa, vala estreita) e CD 25 para terreno perigoso ou obstáculos grandes (encosta nevada, pântano traiçoeiro). Se falhar, cai da montaria e sofre 1d6 pontos de dano. Não exige ação.'
      },
      {
        name: 'Galopar',
        cd: 'Distância = teste',
        action: 'Ação completa',
        text: 'Faça um teste de Cavalgar e avance um número de quadrados de 1,5m igual ao resultado do teste. Seu teste sofre um modificador de +/–2 para cada 1,5m de deslocamento acima ou abaixo de 9m que você possua.'
      },
      {
        name: 'Montar Rapidamente',
        cd: 'CD 20',
        action: 'Ação livre',
        text: 'Você monta ou desmonta como uma ação livre (o normal é uma ação de movimento). Se falhar por 5 ou mais, cai no chão.'
      }
    ],
    note: 'Esta perícia exige uma sela. Sem ela, você sofre –5 no teste.'
  },
  {
    name: 'Conhecimento',
    attr: 'Int',
    trained: true,
    armor: false,
    bookPage: '117',
    pdfPage: '123',
    desc: 'Você estudou diversos campos do saber, como aritmética, astronomia, dialética, geografia, história...',
    uses: [
      {
        name: 'Idiomas',
        cd: 'CD 20 / 30',
        text: 'Você pode entender idiomas desconhecidos (CD 20). Se falhar por 5 ou mais, tira uma conclusão falsa. Idiomas exóticos ou muito antigos têm CD 30.'
      },
      {
        name: 'Informação',
        cd: 'Auto / CD 20 / 30',
        text: 'Você responde dúvidas gerais. Questões simples (como o ano de fundação de um reino) não exigem teste. Questões complexas (como saber o antídoto de um veneno) têm CD 20. Mistérios e enigmas (como a origem de uma antiga maldição) têm CD 30.'
      }
    ]
  },
  {
    name: 'Cura',
    attr: 'Sab',
    trained: false,
    armor: false,
    bookPage: '117',
    pdfPage: '123',
    desc: 'Você sabe tratar ferimentos, doenças e venenos.',
    uses: [
      {
        name: 'Cuidados Prolongados',
        cd: 'CD 15',
        action: '1 hora',
        trainedOnly: true,
        text: 'Você trata uma pessoa para aumentar sua recuperação de PV em +1 por nível nesse dia. O número máximo de pessoas que você pode cuidar é igual ao seu nível.'
      },
      {
        name: 'Necropsia',
        cd: 'CD 20 / 30',
        action: '10 minutos',
        trainedOnly: true,
        text: 'Você examina um cadáver para determinar a causa e o momento aproximado da morte. Causas raras ou extraordinárias (como veneno ou maldição) têm CD 30.'
      },
      {
        name: 'Primeiros Socorros',
        cd: 'CD 15',
        action: 'Ação padrão',
        text: 'Você estabiliza um personagem adjacente que esteja sangrando.'
      },
      {
        name: 'Tratamento',
        cd: 'CD da doença/veneno',
        action: 'Ação completa',
        trainedOnly: true,
        text: 'Ajuda a vítima de uma doença ou veneno com efeito contínuo. Se passar contra a CD do efeito, o paciente recebe +5 em seu próximo teste de Fortitude contra esse efeito.'
      }
    ],
    note: 'Esta perícia exige uma maleta de medicamentos (sem ela, –5 no teste). Você pode usar Cura em si mesmo, mas sofre –5 no teste.'
  },
  {
    name: 'Diplomacia',
    attr: 'Car',
    trained: false,
    armor: false,
    tags: ['Efeito Mental'],
    bookPage: '118',
    pdfPage: '124',
    desc: 'Você convence pessoas com lábia e argumentação. Todos os usos de Diplomacia são efeitos mentais.',
    uses: [
      {
        name: 'Barganha',
        cd: 'Oposto a Vontade',
        text: 'Ao comprar ou vender algo, seu teste de Diplomacia é oposto à Vontade do negociante. Se passar, muda o preço em 10% a seu favor (ou 20% se passar por 10 ou mais). Se falhar por 5 ou mais, ofende o negociante — ele não voltará a tratar com você por pelo menos uma semana. Alguns comerciantes podem não ter permissão de baixar preços.'
      },
      {
        name: 'Mudar Atitude',
        cd: 'Oposto a Vontade',
        action: '1 minuto (ou ação completa com –10)',
        text: 'Muda a categoria de atitude de um NPC em relação a você ou a outra pessoa (veja a p. 259 / PDF 265). Se passar, muda uma categoria para cima ou para baixo à sua escolha (ou duas categorias se passar por 10 ou mais). Se falhar por 5 ou mais, a atitude muda uma categoria na direção oposta. Pode sofrer –10 no teste para fazê-lo como ação completa (ex.: evitar uma briga). Só pode mudar a atitude de um mesmo alvo uma vez por dia.'
      },
      {
        name: 'Persuasão',
        cd: 'CD 20 (ou oposto)',
        action: '1 minuto ou mais',
        text: 'Convence uma pessoa a fazer algo (responder uma pergunta, prestar um favor). Tarefa custosa (carona de navio): –5 no teste. Tarefa perigosa (ajudar numa luta): –10 ou falha automática (consulte a p. 259 / PDF 265 para modificadores por atitude). A critério do mestre, pode ser oposto à Vontade da pessoa.'
      }
    ]
  },
  {
    name: 'Enganação',
    attr: 'Car',
    trained: false,
    armor: false,
    bookPage: '118–119',
    pdfPage: '124–125',
    desc: 'Você manipula pessoas com blefes e trapaças.',
    uses: [
      {
        name: 'Disfarce',
        cd: 'Oposto a Percepção',
        action: '10 minutos',
        text: 'Você muda sua aparência ou a de outra pessoa. Teste oposto à Percepção de quem prestar atenção. Disfarces muito complexos (como uma raça diferente) impõem –5. Para imitar uma pessoa específica, quem a conhece recebe +10 em Percepção. Exige estojo de disfarces (sem ele, –5 no teste).'
      },
      {
        name: 'Falsificação',
        cd: 'Oposto a Percepção',
        text: 'Falsifica um documento contra a Percepção de quem o examinar. Documento muito complexo, ou com assinatura/carimbo específico, impõe –10. Em conjunto com Ofício, permite falsificar outros objetos (como joias e armas): fabrique a peça com Ofício e teste Enganação para que pareça genuína.'
      },
      {
        name: 'Fintar',
        cd: 'Oposto a Reflexos',
        action: 'Ação padrão',
        text: 'Teste de Enganação oposto a Reflexos de um ser em alcance curto. Se passar, ele fica desprevenido contra seu próximo ataque, se realizado até o fim de seu próximo turno.'
      },
      {
        name: 'Insinuação',
        cd: 'CD 20',
        text: 'Você passa uma mensagem sem que terceiros entendam. Se passar, o receptor compreende; se falhar por 5 ou mais, ele entende algo diferente do pretendido. Outras pessoas podem fazer Intuição oposta à sua Enganação para entender a mensagem.'
      },
      {
        name: 'Intriga',
        cd: 'CD 20 / 30',
        action: '1 dia ou mais',
        text: 'Espalha uma fofoca (CD 20; intrigas muito improváveis: CD 30). Se falhar por 5 ou mais, o alvo descobre que você está fofocando a respeito dele. Mesmo se passar, alguém pode rastrear a origem da intriga com Investigação (CD igual ao seu resultado para a intriga).'
      },
      {
        name: 'Mentir',
        cd: 'Oposto a Intuição',
        text: 'Faz uma pessoa acreditar em algo falso, oposto à Intuição da vítima. Mentiras muito implausíveis impõem –10 no teste.'
      }
    ]
  }
];

const SKILLS_PAGE_4 = [
  {
    name: 'Fortitude',
    attr: 'Con',
    trained: false,
    armor: false,
    resist: true,
    bookPage: '119',
    pdfPage: '125',
    desc: 'Você usa esta perícia para resistir a efeitos que exigem vitalidade, como doenças e venenos. A CD é determinada pelo efeito. Também é usada para manter o fôlego ao correr ou ficar sem respirar (CD 15 +1 por teste anterior).'
  },
  {
    name: 'Furtividade',
    attr: 'Des',
    trained: false,
    armor: true,
    bookPage: '119',
    pdfPage: '125',
    desc: 'Você sabe ser discreto e sorrateiro.',
    uses: [
      {
        name: 'Esconder-se',
        cd: 'Oposto a Percepção',
        action: 'Ação livre (fim do turno)',
        text: 'Teste oposto à Percepção de quem possa notá-lo. Todos que falharem não o percebem (você tem camuflagem total contra eles). Só pode ser feito ao final do turno e em local onde seja possível se esconder (atrás de porta, quarto escuro, mata densa, multidão...). Se tiver se movido no turno, sofre –5 (pode mover metade do deslocamento normal para evitar a penalidade). Se tiver atacado ou feito ação muito chamativa, sofre –20.'
      },
      {
        name: 'Seguir',
        cd: 'Oposto a Percepção',
        text: 'Teste oposto à Percepção da pessoa seguida. Você sofre –5 em local sem esconderijos ou movimento (descampado, rua deserta). A vítima recebe +5 em Percepção se tomar precauções (como olhar para trás). Se passar, segue até o destino; se falhar, a pessoa o percebe na metade do caminho.'
      }
    ]
  },
  {
    name: 'Guerra',
    attr: 'Int',
    trained: true,
    armor: false,
    bookPage: '119',
    pdfPage: '125',
    desc: 'Você foi educado em tática, estratégia e logística.',
    uses: [
      {
        name: 'Analisar Terreno',
        cd: 'CD 20',
        action: 'Ação de movimento',
        text: 'Você observa o campo de batalha. Se passar, descobre uma vantagem, como cobertura, camuflagem ou terreno elevado, se houver.'
      },
      {
        name: 'Plano de Ação',
        cd: 'CD 20',
        action: 'Ação padrão',
        text: 'Você orienta um aliado em alcance médio. Se passar, fornece +5 na Iniciativa dele. Se ele ficar com Iniciativa maior que a sua e ainda não tiver agido nesta rodada, age imediatamente após seu turno. Nas próximas rodadas, age conforme a nova ordem.'
      }
    ]
  },
  {
    name: 'Iniciativa',
    attr: 'Des',
    trained: false,
    armor: false,
    bookPage: '119',
    pdfPage: '125',
    desc: 'Esta perícia determina sua velocidade de reação em situações de perigo. Quando uma cena de ação começa, cada personagem envolvido faz um teste de Iniciativa e age em ordem decrescente dos resultados.'
  },
  {
    name: 'Intimidação',
    attr: 'Car',
    trained: false,
    armor: false,
    tags: ['Efeito de Medo'],
    bookPage: '120',
    pdfPage: '126',
    desc: 'Você pode assustar ou coagir outras pessoas. Todos os usos de Intimidação são efeitos de medo.',
    uses: [
      {
        name: 'Assustar',
        cd: 'Oposto a Vontade',
        action: 'Ação padrão',
        text: 'Teste oposto à Vontade de uma criatura em alcance curto. Se passar, ela fica abalada pelo resto da cena. Se passar por 10 ou mais, fica apavorada por uma rodada e então abalada pelo resto da cena.'
      },
      {
        name: 'Coagir',
        cd: 'Oposto a Vontade',
        action: '1 minuto ou mais',
        text: 'Teste oposto à Vontade de uma criatura inteligente (Int –3 ou maior) adjacente. Se passar, ela obedece uma ordem (pequena tarefa, deixar passar por um lugar protegido...). Se a ordem for perigosa ou contra a natureza dela, ela recebe +5 no teste ou passa automaticamente. Deixa o alvo hostil contra você.'
      }
    ]
  },
  {
    name: 'Intuição',
    attr: 'Sab',
    trained: false,
    armor: false,
    bookPage: '120',
    pdfPage: '126',
    desc: 'Esta perícia mede sua empatia e “sexto sentido”.',
    uses: [
      {
        name: 'Perceber Mentira',
        cd: 'Oposto a Enganação',
        text: 'Você descobre se alguém está mentindo (veja a perícia Enganação).'
      },
      {
        name: 'Pressentimento',
        cd: 'CD 20',
        trainedOnly: true,
        text: 'Você analisa uma pessoa (noção de sua índole ou caráter) ou uma situação (saber se há algo anormal, como moradores de uma vila agindo de forma estranha). Indica apenas se há algo anormal, sem revelar a causa.'
      }
    ]
  },
  {
    name: 'Investigação',
    attr: 'Int',
    trained: false,
    armor: false,
    bookPage: '120',
    pdfPage: '126',
    desc: 'Você sabe encontrar pistas e informações.',
    uses: [
      {
        name: 'Interrogar',
        cd: 'Auto / CD 20 / 30',
        action: '1 hora (+ T$ 3d6)',
        text: 'Descobre informações perguntando ou ouvindo em local movimentado. Informações gerais não exigem teste; restritas (poucas pessoas conhecem) têm CD 20; confidenciais ou perigosas têm CD 30. Gasta 1 hora e T$ 3d6 (bebidas, subornos etc.), podendo variar conforme o mestre.'
      },
      {
        name: 'Procurar',
        cd: 'CD 15 / 20 / 30',
        action: 'Ação completa a 1 dia',
        text: 'Examina um local em busca de algo: CD 15 para item no meio de bagunça (não necessariamente escondido); CD 20 para item escondido (cofre atrás de quadro, fundo falso); CD 30 para item muito bem escondido (passagem secreta, tinta invisível). Leva de uma ação completa (escrivaninha) até um dia (biblioteca). Também encontra armadilhas (CD da armadilha) e rastros (para segui-los, use Sobrevivência).'
      }
    ]
  }
];

const SKILLS_PAGE_5 = [
  {
    name: 'Jogatina',
    attr: 'Car',
    trained: true,
    armor: false,
    bookPage: '120',
    pdfPage: '126',
    desc: 'Você sabe jogar jogos de azar.',
    uses: [
      {
        name: 'Apostar',
        cd: 'Tabela de ganhos',
        action: '1 noite',
        text: 'Para resolver uma noite de jogatina, pague T$ 1d10, faça um teste de Jogatina e consulte a tabela abaixo para determinar quanto você ganha. O mestre pode variar a aposta básica: de T$ 1d3 (taverna portuária) até 1d10 × T$ 1.000 (cassino de luxo em Valkaria).'
      }
    ],
    extraHtml: renderTable(
      ['Resultado do Teste', 'Ganho'],
      [
        ['9 ou menos', 'Nenhum.'],
        ['10 a 14', 'Metade da aposta.'],
        ['15 a 19', 'Valor da aposta (você “empata”).'],
        ['20 a 29', 'Dobro da aposta.'],
        ['30 a 39', 'Triplo da aposta.'],
        ['40 ou mais', 'Quíntuplo da aposta.']
      ],
      [0]
    )
  },
  {
    name: 'Ladinagem',
    attr: 'Des',
    trained: true,
    armor: true,
    bookPage: '120–121',
    pdfPage: '126–127',
    desc: 'Você sabe exercer atividades ilícitas.',
    uses: [
      {
        name: 'Abrir Fechadura',
        cd: 'CD 20 / 25 / 30',
        action: 'Ação completa',
        text: 'CD 20 para fechadura simples (porta de loja), CD 25 para média (prisão, baú) e CD 30 para superior (cofre, câmara do tesouro). Exige uma gazua (sem ela, –5 no teste).'
      },
      {
        name: 'Ocultar',
        cd: 'Oposto a Percepção',
        action: 'Ação padrão',
        text: 'Esconde um objeto em si mesmo, oposto à Percepção de quem possa vê-lo. Objetos discretos/pequenos dão +5; objetos desajeitados/grandes impõem –5. Quem revistar você recebe +10 em Percepção.'
      },
      {
        name: 'Punga',
        cd: 'CD 20',
        action: 'Ação padrão',
        text: 'Pega um objeto de outra pessoa (ou planta um objeto nas posses dela). A vítima tem direito a um teste de Percepção contra CD igual ao resultado do seu teste de Ladinagem; se passar, percebe sua tentativa, tenha você conseguido ou não.'
      },
      {
        name: 'Sabotar',
        cd: 'CD 20 / 30',
        action: '1d4 rodadas (ou ação completa com –5)',
        text: 'Desabilita um dispositivo mecânico. Ação simples (emperrar fechadura, armadilha básica, sabotar roda de carroça para quebrar em 1d4 rodadas): CD 20. Ação complexa (armadilha avançada, sabotar canhão para explodir): CD 30. Se falhar por 5 ou mais, algo sai errado (a armadilha se ativa, ou parece desabilitada mas continua funcionando). Pode sofrer –5 para executar como ação completa.'
      }
    ]
  },
  {
    name: 'Luta',
    attr: 'For',
    trained: false,
    armor: false,
    bookPage: '121',
    pdfPage: '127',
    desc: 'Você usa Luta para fazer ataques corpo a corpo. A CD é a Defesa do alvo. Se acertar, causa dano de acordo com a arma utilizada. Consulte o Capítulo 5: Jogando para as regras completas de combate.'
  },
  {
    name: 'Misticismo',
    attr: 'Int',
    trained: true,
    armor: false,
    bookPage: '121',
    pdfPage: '127',
    desc: 'Envolve o conhecimento de magias, itens mágicos e fenômenos sobrenaturais.',
    uses: [
      {
        name: 'Detectar Magia',
        cd: 'CD 15',
        action: 'Ação completa',
        text: 'Detecta a presença e intensidade de auras mágicas em alcance curto (mas não suas localizações exatas): 1º–2º círculo / itens menores = aura tênue; 3º–4º círculo / itens médios = aura moderada; 5º círculo / itens maiores = aura poderosa; magias de deus maior / artefatos = aura avassaladora. Barreiras impõem penalidade: –5 para madeira ou pedra, –10 para ferro ou chumbo.'
      },
      {
        name: 'Identificar Criatura',
        cd: 'CD 15 + ND',
        action: 'Ação padrão',
        text: 'Analisa uma criatura mágica (construto, dragão, fada, morto-vivo etc.) visível. Se passar, lembra uma característica (poder ou vulnerabilidade), mais uma adicional para cada 5 pontos acima da CD. Se falhar por 5 ou mais, tira uma conclusão errada (ex.: acha que é vulnerável a fogo quando é a frio).'
      },
      {
        name: 'Identificar Item Mágico',
        cd: 'CD 20 / 25 / 30',
        action: '1 hora (ou ação completa com –10)',
        text: 'Identifica os poderes de um item mágico: CD 20 para menor, CD 25 para médio e CD 30 para maior. Você pode sofrer –10 no teste para reduzir o tempo para uma ação completa.'
      },
      {
        name: 'Identificar Magia',
        cd: 'CD 15 + PM',
        action: 'Reação',
        text: 'Quando alguém lança uma magia, você pode adivinhar qual é através de seus gestos e palavras.'
      },
      {
        name: 'Informação',
        cd: 'Auto / CD 20 / 30',
        text: 'Dúvidas sobre magias, itens mágicos, fenômenos sobrenaturais, runas, profecias, planos de existência etc. Simples: sem teste; complexas: CD 20; mistérios e enigmas: CD 30.'
      },
      {
        name: 'Lançar Magia de Armadura',
        cd: 'CD 20 + PM',
        text: 'Lançar uma magia arcana usando armadura exige este teste, que sofre penalidade de armadura. Se falhar, a magia não funciona, mas gasta os pontos de mana mesmo assim.'
      }
    ]
  },
  {
    name: 'Nobreza',
    attr: 'Int',
    trained: true,
    armor: false,
    bookPage: '121',
    pdfPage: '127',
    desc: 'Você recebeu a educação de um nobre.',
    uses: [
      {
        name: 'Etiqueta',
        cd: 'CD 15',
        text: 'Você sabe se portar em ambientes aristocráticos, como bailes e audiências.'
      },
      {
        name: 'Informação',
        cd: 'Auto / CD 20 / 30',
        text: 'Dúvidas relativas a leis, tradições, linhagens e heráldica. Simples: sem teste; complexas: CD 20; mistérios e enigmas: CD 30.'
      }
    ]
  }
];

const OFICIO_SKILL = {
  name: 'Ofício',
  attr: 'Int',
  trained: true,
  armor: false,
  bookPage: '121–122',
  pdfPage: '127–128',
  desc: 'Ofício na verdade reúne várias perícias diferentes. Cada especialização é comprada e treinada separadamente e permite fabricar, consertar e identificar itens de categorias específicas.',
  extraHtml: `<h3>Especializações Oficiais</h3>
    ${renderTable(
      ['Ofício', 'Categorias de Itens'],
      [
        ['<strong>Armeiro</strong>', 'Armas, Armaduras e Escudos'],
        ['<strong>Artesão</strong>', 'Equipamento de Aventura, Ferramentas, Esotéricos e Veículos'],
        ['<strong>Alquimista</strong>', 'Itens Alquímicos'],
        ['<strong>Cozinheiro</strong>', 'Alimentação'],
        ['<strong>Alfaiate</strong>', 'Vestuário']
      ]
    )}
    <p><em>Outros exemplos:</em> carpinteiro, pedreiro, ourives, fazendeiro, pescador, estalajadeiro, escriba, escultor, pintor... Combine com o mestre quais usos cada Ofício personalizado terá.</p>
    <h3>Tabela Rápida de Fabricação</h3>
    ${renderTable(
      ['Parâmetro', 'Regra / Valor'],
      [
        ['<strong>Matéria-prima</strong>', '1/3 do preço do item'],
        ['<strong>Tempo — Consumíveis</strong>', '1 dia (alquímicos, pergaminhos, poções, munições...) — pode sofrer <strong>–5</strong> para fabricar 2 unidades no mesmo tempo (pagando ambos os custos)'],
        ['<strong>Tempo — Não consumíveis comuns</strong>', '1 semana (armas, ferramentas...)'],
        ['<strong>Tempo — Superiores e/ou mágicos</strong>', '1 mês (não consumíveis superiores e/ou mágicos)'],
        ['<strong>Tempo — Especiais</strong>', 'Itens muito simples sem efeito mecânico podem levar menos tempo; obras grandes/complexas (casa, ponte) podem levar vários meses'],
        ['<strong>CD 15 — Itens Simples</strong>', 'Equipamentos de aventura, armas simples, munições, armaduras leves, escudos, preparados, catalisadores e outros a critério do mestre'],
        ['<strong>CD 20 — Itens Complexos</strong>', 'Armas marciais, exóticas ou de fogo, armaduras pesadas, ferramentas, vestuários, esotéricos, venenos...']
      ]
    )}`,
  uses: [
    {
      name: 'Consertar',
      cd: 'Mesma CD de fabricação',
      action: '1 hora (+ 1/10 do preço)',
      text: 'Reparar um item destruído tem a mesma CD para fabricá-lo. Cada tentativa consome uma hora de trabalho e um décimo do preço original do item. Em caso de falha, tempo e dinheiro são perdidos (mas você pode tentar novamente).'
    },
    {
      name: 'Fabricar',
      cd: 'CD 15 / 20',
      action: '1 dia / 1 semana / 1 mês',
      text: 'Produz um item gastando 1/3 do preço em matéria-prima e o tempo correspondente à categoria (veja a tabela acima). Para consumíveis, você pode sofrer –5 no teste para fabricar duas unidades no mesmo tempo (pagando o custo de ambas).'
    },
    {
      name: 'Identificar',
      cd: 'CD 20',
      action: 'Ação completa',
      text: 'Identifica itens raros e exóticos ligados ao seu Ofício. Se passar, descobre as propriedades do item e seu preço.'
    },
    {
      name: 'Sustento',
      cd: 'CD 15',
      action: '1 semana de trabalho',
      text: 'Você ganha T$ 1, mais T$ 1 por ponto que seu teste exceder a CD (ex.: resultado 20 rende T$ 6 pela semana). Trabalhadores sem treinamento usam testes de atributo para sustento. A critério do mestre, outras perícias (como Adestramento, Cura ou Sobrevivência) podem ser usadas para sustento.'
    }
  ],
  note: 'Cada Ofício exige instrumentos de ofício específicos. Sem eles, você sofre –5 no teste.'
};

const SKILLS_PAGE_7 = [
  {
    name: 'Percepção',
    attr: 'Sab',
    trained: false,
    armor: false,
    bookPage: '122',
    pdfPage: '128',
    desc: 'Você nota coisas usando seus sentidos.',
    uses: [
      {
        name: 'Observar',
        cd: 'CD 15 a 30 / oposto',
        text: 'Vê coisas discretas ou escondidas: de CD 15 (algo difícil de ver, como um livro específico numa estante) até CD 30 (algo quase invisível, como uma gota de sangue numa folha à noite). Para pessoas ou itens escondidos, a CD é o resultado de Furtividade ou Ladinagem. Também permite ler lábios (CD 20).'
      },
      {
        name: 'Ouvir',
        cd: 'CD 0 / 15 / 20+',
        text: 'Conversa casual próxima: CD 0 (sucesso automático sem penalidades). Sussurros: CD 15. Ouvir através de uma porta: +10 na CD. Dormindo: pode testar para ouvir com –10 (sucesso acorda você). Perceber criaturas que não possam ser vistas: CD 20 ou +10 no teste de Furtividade da criatura, o que for maior (mesmo passando, mantém penalidades normais por lutar sem ver o inimigo).'
      }
    ]
  },
  {
    name: 'Pilotagem',
    attr: 'Des',
    trained: true,
    armor: false,
    bookPage: '122',
    pdfPage: '128',
    desc: 'Você sabe operar veículos como carroças, barcos e balões. Ações simples (conduzir carroça pela estrada ou velejar em águas tranquilas) não exigem testes.',
    uses: [
      {
        name: 'Conduzir em Situações Difíceis',
        cd: 'CD 15 / 25',
        action: 'Ação de movimento (por turno ou cena)',
        text: 'Situações ruins (terreno acidentado, chuva ou ventania): CD 15. Situações extremas (terreno com obstáculos, tempestade...): CD 25. Se falhar, avança metade do deslocamento. Se falhar por 5 ou mais, se acidenta de alguma forma.'
      }
    ]
  },
  {
    name: 'Pontaria',
    attr: 'Des',
    trained: false,
    armor: false,
    bookPage: '122',
    pdfPage: '128',
    desc: 'Você usa Pontaria para fazer ataques à distância. A CD é a Defesa do alvo. Se acertar, causa dano de acordo com a arma utilizada. Consulte o Capítulo 5: Jogando para as regras completas de ataque.'
  },
  {
    name: 'Reflexos',
    attr: 'Des',
    trained: false,
    armor: false,
    resist: true,
    bookPage: '122',
    pdfPage: '128',
    desc: 'Você usa esta perícia para resistir a efeitos que exigem reação rápida, como armadilhas e explosões. A CD é determinada pelo efeito. Também é usada para evitar fintas.'
  },
  {
    name: 'Religião',
    attr: 'Sab',
    trained: true,
    armor: false,
    bookPage: '122',
    pdfPage: '128',
    desc: 'Você possui conhecimento sobre os deuses e as religiões de Arton.',
    uses: [
      {
        name: 'Identificar Criatura',
        cd: 'CD 15 + ND',
        action: 'Ação padrão',
        text: 'Identifica criaturas de origem divina (anjos, demônios, alguns mortos-vivos e construtos etc.), seguindo as mesmas regras de Misticismo (1 característica no sucesso, +1 por 5 acima da CD; erro de 5+ gera conclusão falsa).'
      },
      {
        name: 'Identificar Item Mágico',
        cd: 'CD 20 / 25 / 30',
        action: '1 hora (ou ação completa com –10)',
        text: 'Identifica um item mágico de origem divina, seguindo as mesmas regras de Misticismo (menor CD 20, médio CD 25, maior CD 30).'
      },
      {
        name: 'Informação',
        cd: 'Auto / CD 20 / 30',
        text: 'Dúvidas sobre deuses, profecias, planos de existência etc. Simples: sem teste; complexas: CD 20; mistérios e enigmas: CD 30.'
      },
      {
        name: 'Rito',
        cd: 'CD 20',
        text: 'Realiza uma cerimônia religiosa (batizado, casamento, funeral). Inclui a cerimônia de penitência para redimir um devoto que tenha descumprido Obrigações & Restrições de sua divindade — exige um sacrifício de T$ 100 por nível de personagem do devoto ou a realização de uma missão sagrada, conforme o mestre.'
      }
    ]
  },
  {
    name: 'Sobrevivência',
    attr: 'Sab',
    trained: false,
    armor: false,
    bookPage: '123',
    pdfPage: '129',
    desc: 'Você está em casa nos ermos.',
    uses: [
      {
        name: 'Acampamento',
        cd: 'CD 15 / 20 / 25 / 30',
        text: 'Consegue abrigo e alimento para você e seu grupo por um dia (caçando, pescando, colhendo frutos...). CD 15 para planícies e colinas; CD 20 para florestas e pântanos; CD 25 para desertos ou montanhas; CD 30 para regiões planares perigosas ou áreas de Tormenta. Regiões muito áridas/estéreis e clima ruim (neve, tempestade...) impõem penalidade cumulativa de –5. Dormir ao relento sem acampamento e saco de dormir diminui a recuperação de PV e PM (p. 106 / PDF 112). Exige equipamento de viagem (sem ele, –5).'
      },
      {
        name: 'Identificar Criatura',
        cd: 'CD 15 + ND',
        action: 'Ação padrão',
        text: 'Identifica um animal ou monstro, seguindo as mesmas regras de Misticismo.'
      },
      {
        name: 'Orientar-se',
        cd: 'CD por terreno',
        action: '1 teste por dia',
        text: 'Em viagens pelos ermos, usa a mesma CD de terreno de Acampamento. Se passar, avança o deslocamento normal; se falhar, avança metade; se falhar por 5 ou mais, se perde e não avança no dia. Um personagem atua como guia (outros treinados em Sobrevivência podem ajudar); se vários quiserem testar por si sós, todos rolam em segredo e o grupo escolhe qual guia seguir antes de ver os resultados. Exigido apenas em jornadas perigosas.'
      },
      {
        name: 'Rastrear',
        cd: 'CD 15 / 20 / 25',
        trainedOnly: true,
        text: 'Identifica e segue rastros: CD 15 para solo macio (neve, lama), CD 20 para solo comum (grama, terra) e CD 25 para solo duro (rocha, piso de interiores). Modificadores: –5 para grupo grande (10+ indivíduos) ou criatura Enorme/Colossal; +5 em visibilidade precária (noite, chuva, neblina...); +1 por dia desde a criação dos rastros. Deslocamento reduzido à metade enquanto rastreia. Em caso de falha, pode tentar novamente gastando mais um dia.'
      }
    ]
  },
  {
    name: 'Vontade',
    attr: 'Sab',
    trained: false,
    armor: false,
    resist: true,
    bookPage: '123',
    pdfPage: '129',
    desc: 'Você usa esta perícia para resistir a efeitos que exigem determinação, como intimidação e encantamentos. A CD é determinada pelo efeito. Testes de Vontade são testes de resistência.'
  }
];

function buildOverviewPage() {
  const trainingTable = renderTable(
    ['Patamar / Níveis', 'Bônus de Treinamento', 'Fórmula do Valor de Perícia'],
    [
      ['1º ao 6º nível', '<strong>+2</strong>', '<code>⌊Nível / 2⌋ + Atributo-chave + 2</code>'],
      ['7º ao 14º nível', '<strong>+4</strong>', '<code>⌊Nível / 2⌋ + Atributo-chave + 4</code>'],
      ['15º nível em diante', '<strong>+6</strong>', '<code>⌊Nível / 2⌋ + Atributo-chave + 6</code>'],
      ['<em>Não treinado</em>', '<em>+0</em>', '<code>⌊Nível / 2⌋ + Atributo-chave</code> (exceto perícias/usos que exigem treinamento)']
    ],
    [0, 1]
  );

  const cdTable = renderTable(
    ['Tarefa', 'CD', 'Exemplo Oficial (Cap. 5, p. 220)'],
    [
      ['Fácil*', '5', 'Subir uma encosta íngreme (Atletismo)'],
      ['Média', '10', 'Ouvir um guarda se aproximando (Percepção)'],
      ['Difícil', '15', 'Estancar um sangramento (Cura)'],
      ['Desafiadora', '20', 'Nadar contra uma correnteza (Atletismo)'],
      ['Formidável', '25', 'Sabotar uma armadilha complexa (Ladinagem)'],
      ['Heroica', '30', 'Decifrar um pergaminho antigo em um idioma morto (Conhecimento)'],
      ['Quase Impossível', '40', 'Fabricar uma “obra-prima” com quatro melhorias (Ofício)']
    ],
    [1]
  );

  const extendedTable = renderTable(
    ['Complexidade', 'Sucessos Exigidos', 'Exemplo Oficial (Tabela 5-2, p. 223)'],
    [
      ['Baixa', '3', 'Escalar um paredão (Atletismo)'],
      ['Média', '5', 'Atravessar o Pântano dos Juncos (Sobrevivência)'],
      ['Alta', '7', 'Compreender um ritual antigo (Misticismo)']
    ],
    [1]
  );

  const summaryRows = SUMMARY_SKILLS.map((s) => [
    `<strong>${escapeHtml(s.name)}</strong>`,
    attrBadge(s.attr),
    s.trained ? badge('Sim', STYLES.badgeTrained) : '—',
    s.armor ? badge('Sim', STYLES.badgeArmor) : '—',
    escapeHtml(s.uses),
    escapeHtml(s.page)
  ]);

  const summaryTable = renderTable(
    ['Perícia', 'Atributo', 'Treinada?', 'Armadura?', 'Principais Usos', 'Página'],
    summaryRows,
    [1, 2, 3, 5]
  );

  const body = `<p>Perícias medem as capacidades mundanas do personagem, essenciais para resolver desafios físicos, mentais e sociais (<strong>Tormenta 20 — Jogo do Ano</strong>, Cap. 2, pp. 114–123 / PDF pp. 120–129). Regras gerais de resolução de testes constam no Cap. 5 (pp. 220–223 / PDF pp. 226–229).</p>

  <h2>Escolhendo &amp; Calculando Perícias</h2>
  <ul>
    <li><strong>Perícias Iniciais:</strong> ao escolher sua classe, você recebe um número definido de perícias treinadas, mais um número adicional igual à sua <strong>Inteligência</strong> (estas não precisam pertencer à lista da classe).</li>
    <li><strong>Novas Perícias Treinadas:</strong> podem ser adquiridas com o poder <em>Treinamento em Perícia</em> ou aumentando sua Inteligência permanentemente (aumentos temporários não concedem perícias).</li>
    <li><strong>Valor de Perícia:</strong> <code>Metade do Nível (arredondado para baixo) + Atributo-chave + Bônus de Treinamento (se treinado)</code>. Exemplo oficial: um personagem de 3º nível com Força 4 tem <strong>+5</strong> em Atletismo e Luta (<code>+1</code> nível, <code>+4</code> For); se treinado, tem <strong>+7</strong>.</li>
  </ul>
  ${trainingTable}

  <h2>Treinamento, Armadura &amp; Ferramentas</h2>
  <ul>
    <li><strong>Usar sem Treinamento:</strong> perícias sem a marcação <em>Somente Treinada</em> podem ser testadas normalmente sem bônus de treinamento. Perícias marcadas como <em>Somente Treinada</em> (ou usos marcados como <em>Apenas Treinado</em>) não podem ser usados sem treinamento.</li>
    <li><strong>Penalidade de Armadura:</strong> perícias marcadas com <em>Penalidade de Armadura</em> (Acrobacia, Furtividade e Ladinagem) sofrem a penalidade das armaduras e escudos equipados. Além delas, <em>Atletismo (Natação)</em> e <em>Misticismo (Lançar Magia de Armadura)</em> também aplicam essa penalidade.</li>
    <li><strong>Ferramentas:</strong> quando um uso exige ferramentas específicas (ex.: maleta de medicamentos, sela, estojo de disfarces, gazua, instrumentos de ofício, equipamento de viagem), usá-lo sem o item impõe <strong>–5</strong> no teste.</li>
  </ul>

  <div style="${STYLES.callout}">
    <strong>Perícias de Resistência (p. 119 / PDF 125):</strong> <strong>Fortitude</strong>, <strong>Reflexos</strong> e <strong>Vontade</strong> são usadas para resistir a efeitos negativos. Qualquer efeito que modifique “testes de resistência” se aplica simultaneamente às três.
  </div>

  <h2>Regras Gerais de Testes (Cap. 5, pp. 220–223)</h2>
  <ul>
    <li><strong>Mecânica Básica:</strong> <code>1d20 + Valor de Perícia &gt;= CD</code> (ou <code>1d20 + Atributo</code> quando nenhuma perícia se aplica).</li>
    <li><strong>Sucessos e Falhas Automáticos:</strong> um <strong>20 natural</strong> é sempre sucesso e um <strong>1 natural</strong> é sempre falha, independentemente do modificador.</li>
    <li><strong>Circunstâncias:</strong> condições favoráveis concedem <strong>+2 ou mais</strong>; desfavoráveis impõem <strong>–2 ou mais</strong>.</li>
    <li><strong>Novas Tentativas:</strong> em geral permitidas em caso de falha, salvo quando o teste impõe penalidades ou consequências (ex.: queda, ativação de armadilha, ofender NPC).</li>
    <li><strong>Ajudar:</strong> um líder faz o teste principal enquanto cada ajudante faz um teste contra <strong>CD 10</strong> (mesma perícia ou outra coerente). Cada sucesso concede <strong>+1</strong> ao líder, mais <strong>+1</strong> para cada 10 pontos acima da CD (<code>+2</code> em 20, <code>+3</code> em 30...).</li>
  </ul>

  <h3>Tabela 5-1: Dificuldades</h3>
  ${cdTable}
  <p><em>*Testes fáceis (CD 5) normalmente não são exigidos — servem de referência de escala e costumam resultar em sucesso automático para agilizar o jogo.</em></p>

  <h3>Testes Opostos &amp; Testes sem Rolagens</h3>
  <ul>
    <li><strong>Testes Opostos:</strong> dois ou mais personagens competem entre si; vence o maior resultado. Em empate, vence quem tiver o maior <em>valor de perícia</em>; persistindo o empate, rola-se novamente. Um teste pode ser comum e oposto ao mesmo tempo (passar na CD e obter o maior resultado).</li>
    <li><strong>Escolher 0:</strong> se seu bônus total for igual ou maior que a CD, passa automaticamente (obtendo o grau mínimo de sucesso; rolar ainda é permitido para graus maiores, arriscando 1 natural).</li>
    <li><strong>Escolher 10:</strong> sem pressão, você pode considerar um resultado <strong>10</strong> automático no d20.</li>
    <li><strong>Escolher 20:</strong> sem pressão e sem consequência/penalidade em caso de falha, você pode considerar <strong>20</strong> automático, levando <strong>20 vezes mais tempo</strong> (ou a cena inteira).</li>
  </ul>

  <h3>Testes Estendidos</h3>
  <p>Para tarefas complexas e demoradas, o grupo precisa acumular a quantidade exigida de sucessos antes de sofrer <strong>3 falhas</strong> (falha total):</p>
  ${extendedTable}
  <ul>
    <li><strong>Variações:</strong> podem combinar várias perícias. Em <em>Testes Estendidos Abertos</em>, os jogadores propõem quais perícias usar (cada uma só pode ser usada uma vez). Em <em>Grupo</em>, todos rolam por “rodadas” somando sucessos e falhas.</li>
    <li><strong>Ajuda:</strong> uma perícia usada para ajudar não pode ser usada novamente no mesmo teste estendido (nem para ajudar, nem como teste principal).</li>
    <li><strong>Dificultando:</strong> o mestre pode aplicar <em>dificuldade cumulativa</em> (<strong>CD +2</strong> por teste) e/ou <em>penalidade por falha</em> (ex.: –2 cumulativo em negociação ou 3d6 de dano por falha numa escalada).</li>
  </ul>

  <h2>Tabela 2-1: Resumo das 29 Perícias (JdA)</h2>
  ${summaryTable}
  <p><em>*Atletismo (Natação) e Misticismo (Lançar Magia de Armadura) sofrem penalidade de armadura apenas nesses usos específicos.</em></p>`;

  return {
    name: '1. Visão Geral, Regras & Tabela Resumo',
    text: pageWrap('Tormenta 20 (JdA) — Guia Completo de Perícias e Usos', body)
  };
}

function buildSkillsPage(pageName, title, introText, skills) {
  const intro = introText ? `<p>${escapeHtml(introText)}</p>` : '';
  const body = `${intro}${skills.map(renderSkillBlock).join('\n')}`;
  return {
    name: pageName,
    text: pageWrap(title, body)
  };
}

/**
 * Monta e retorna a especificação do JournalEntry de Perícias de PUB-LIVRO-BASICO.
 * @returns {{ name: string, pages: Array<{ name: string, text: string }> }}
 */
function buildPericiasJournal() {
  // Garante leitura limpa das fontes oficiais (Cap. 2: PDF 120–129; Cap. 5: PDF 226–229)
  const requiredPdfPages = [120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 226, 227, 228, 229];
  for (const pdfPage of requiredPdfPages) {
    verifySourcePage(pdfPage);
  }

  const pages = [
    buildOverviewPage(),
    buildSkillsPage(
      '2. Perícias: Acrobacia a Atuação',
      'Perícias: Acrobacia a Atuação',
      'Acrobacia, Adestramento, Atletismo e Atuação (Tormenta 20 — JdA, pp. 115–116 / PDF pp. 121–122).',
      SKILLS_PAGE_2
    ),
    buildSkillsPage(
      '3. Perícias: Cavalgar a Enganação',
      'Perícias: Cavalgar a Enganação',
      'Cavalgar, Conhecimento, Cura, Diplomacia e Enganação (Tormenta 20 — JdA, pp. 116–119 / PDF pp. 122–125).',
      SKILLS_PAGE_3
    ),
    buildSkillsPage(
      '4. Perícias: Fortitude a Investigação',
      'Perícias: Fortitude a Investigação',
      'Fortitude, Furtividade, Guerra, Iniciativa, Intimidação, Intuição e Investigação (Tormenta 20 — JdA, pp. 119–120 / PDF pp. 125–126).',
      SKILLS_PAGE_4
    ),
    buildSkillsPage(
      '5. Perícias: Jogatina a Nobreza',
      'Perícias: Jogatina a Nobreza',
      'Jogatina, Ladinagem, Luta, Misticismo e Nobreza (Tormenta 20 — JdA, pp. 120–121 / PDF pp. 126–127).',
      SKILLS_PAGE_5
    ),
    buildSkillsPage(
      '6. Perícias: Ofício (Especializações & Fabricação)',
      'Perícias: Ofício — Especializações, Fabricação & Sustento',
      'Detalhamento completo de todas as especializações e usos de Ofício (Tormenta 20 — JdA, pp. 121–122 / PDF pp. 127–128).',
      [OFICIO_SKILL]
    ),
    buildSkillsPage(
      '7. Perícias: Percepção a Vontade',
      'Perícias: Percepção a Vontade',
      'Percepção, Pilotagem, Pontaria, Reflexos, Religião, Sobrevivência e Vontade (Tormenta 20 — JdA, pp. 122–123 / PDF pp. 128–129).',
      SKILLS_PAGE_7
    )
  ];

  const decorated = pages.map((pg, idx) => {
    const prev = idx > 0 ? pages[idx - 1].name : '';
    const next = idx < pages.length - 1 ? pages[idx + 1].name : '';
    const nav = idx === 0 ? hubNav('pericias') : '';
    const foot = pageFooter(prev, next);
    const updated = pg.text.replace(/(<section[^>]*>)/, `$1${nav}`).replace(/<\/section>$/, `${foot}</section>`);
    return { ...pg, text: updated };
  });

  return {
    name: JOURNAL_NAME,
    pages: decorated
  };
}

module.exports = buildPericiasJournal;
