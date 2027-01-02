#!/usr/bin/env node
/**
 * Utilitários canônicos de parsing e reconstrução para PUB-BESTIARIO-DE-ARTON.
 * Segue estritamente OpenSpec Regras 3, 4, 5, 8, 9, 11, 12, 18, 28, 30, 34, 41, 43:
 *   - Perícias: outros = target - meioNivel - atr - (treinado ? treino : 0)
 *   - Resistências: 13 chaves oficiais de system.tracos.resistencias + system.tracos.ic
 *   - Ataques: buildWeaponAttack() com bonusDano, extraDano, ataques, critM/X, proposito válido
 *   - Habilidades atômicas: cada poder individual com execucao, custo, cd, resistencia, rolls[]
 *   - Magias embutidas: clonadas via spell-library.js, sem "CD \d+" (Gate D18)
 *   - Lore limpa extraída do PDF sem cortes no meio de palavra nem dump de statblock
 */

const { findSpell } = require('../spell-library');
const { detectBioStatLeak, BIO_STAT_LEAK_GLOBAL_RX } = require('../lib/d29-universal-schema-rules');
const {
  ICONS,
  safeIcon,
  sanitizeText,
  escapeHtml,
  buildWeaponAttack,
  buildSpecialPower,
  buildSpellItem,
  buildActiveEffect
} = require('./helpers');

const VALID_RESIST_KEYS = new Set([
  'dano', 'perda', 'acido', 'corte', 'eletricidade', 'essencia',
  'fogo', 'frio', 'impacto', 'luz', 'psiquico', 'perfuracao', 'trevas'
]);

const DAMAGE_WORD_MAP = {
  'acido': 'acido', 'ácido': 'acido',
  'corte': 'corte', 'cortante': 'corte',
  'eletricidade': 'eletricidade', 'eletrico': 'eletricidade', 'elétrico': 'eletricidade',
  'essencia': 'essencia', 'essência': 'essencia',
  'fogo': 'fogo', 'chama': 'fogo', 'chamas': 'fogo',
  'frio': 'frio', 'gelo': 'frio',
  'impacto': 'impacto', 'esmagamento': 'impacto',
  'luz': 'luz',
  'psiquico': 'psiquico', 'psíquico': 'psiquico',
  'perfuracao': 'perfuracao', 'perfuração': 'perfuracao',
  'trevas': 'trevas',
  'dano': 'dano',
  'perda': 'perda'
};

const IC_WORD_MAP = [
  [/atordoamento|atordoado/i, 'atordoamento'],
  [/cansa[çc]o|fatigado|exausto/i, 'cansaco'],
  [/paralisia|paralisado/i, 'paralisia'],
  [/medo|abalado|apavorado/i, 'medo'],
  [/efeitos?\s+mentais?|mental|encantamento/i, 'mental'],
  [/veneno|envenenado/i, 'veneno'],
  [/doen[çc]a/i, 'doenca'],
  [/metamorfose/i, 'metamorfose'],
  [/movimento/i, 'movimento'],
  [/petrifica[çc][ãa]o|petrificado/i, 'petrificacao'],
  [/surpreendido/i, 'surpreendido'],
  [/sangramento|sangrando/i, 'sangramento'],
  [/enredado/i, 'enredado'],
  [/derrubado|ca[íi]do/i, 'caido'],
  [/cego|cegueira/i, 'cegueira'],
  [/surdo|surdez/i, 'surdez'],
  [/enfeiti[çc]ado/i, 'encantamento'],
  [/metabolismo|metab[óo]lico/i, 'metabolismo']
];

const EXEC_MAP = [
  [/^padr[ãa]o/i, 'action'],
  [/^movimento/i, 'move'],
  [/^livre/i, 'free'],
  [/^completa/i, 'full'],
  [/^rea[çc][ãa]o/i, 'reaction']
];

function normKey(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function ndToNumber(nd) {
  const s = String(nd || '1').trim().toUpperCase();
  if (s === 'S' || s === 'S+') return 20;
  if (s.includes('/')) {
    const [a, b] = s.split('/').map(Number);
    return b ? a / b : 0.5;
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : 1;
}

function treinoByNd(ndNum) {
  if (ndNum >= 15) return 6;
  if (ndNum >= 7) return 4;
  return 2;
}

function calcNpcSkill(target, meionivel, atrVal, treinado, treino) {
  const t = Number(target);
  const m = Number(meionivel);
  const a = Number(atrVal);
  const tr = treinado ? Number(treino) : 0;
  return {
    treinado: Boolean(treinado),
    value: t,
    outros: t - m - a - tr
  };
}

/**
 * Converte texto verbatim de resistências/imunidades/vulnerabilidades em estrutura
 * oficial `system.tracos.resistencias` (apenas as 13 chaves válidas!) + `ic.value`.
 */
function parseResistancesAndIc(resistText) {
  const raw = sanitizeText(resistText || '');
  const res = {};
  for (const k of VALID_RESIST_KEYS) {
    res[k] = { value: 0, base: 0, bonus: [], excecao: 0, imunidade: false, vulnerabilidade: false, danoPorDado: false };
  }
  const icSet = new Set();

  if (!raw) return { resistencias: res, icValue: [] };

  const dmgNamesRx = '(?:ácido|acido|corte|eletricidade|essência|essencia|fogo|frio|impacto|luz|psíquico|psiquico|perfuração|perfuracao|trevas)';

  // Redução de dano geral: "redução de dano 10/mitral" ou "redução de dano 15"
  for (const m of raw.matchAll(/redu[çc][ãa]o\s+de\s+dano\s+(\d+)(?:\s*\/\s*([a-zà-ú0-9\s]+?))?(?=[,;.]|$)/gi)) {
    const val = Number(m[1]);
    if (val > res.dano.base) {
      res.dano.base = val;
      res.dano.value = val;
      if (m[2]) res.dano.excecao = m[2].trim();
    }
  }

  // Redução de tipos específicos: "redução de corte, frio e perfuração 5" ou "redução de dano de luz, fogo, frio e trevas 10"
  for (const m of raw.matchAll(new RegExp(`redu[çc][ãa]o\\s+de\\s+(?:dano\\s+de\\s+)?(${dmgNamesRx}(?:\\s*(?:,|\\be\\b)\\s*${dmgNamesRx})*)\\s+(\\d+)`, 'gi'))) {
    const val = Number(m[2]);
    const list = m[1].split(/\s*(?:,|\be\b)\s*/i).map(normKey);
    for (const w of list) {
      const key = DAMAGE_WORD_MAP[w];
      if (key && VALID_RESIST_KEYS.has(key) && val > res[key].base) {
        res[key].base = val;
        res[key].value = val;
      }
    }
  }

  // Imunidade a dano / condições: separa cláusula "imunidade a ..." até próximo ponto/vírgula de outra regra
  const immMatch = raw.match(/imunidade\s+a\s+([^;.]+?)(?=(?:,\s*(?:redu[çc][ãa]o|resist[êe]ncia|vulnerabilidade|cura\s+acelerada|evas[ãa]o|fortifica[çc][ãa]o|incorp[óo]reo|maior\s+que)|[;.]|$))/gi);
  if (immMatch) {
    for (const clause of immMatch) {
      const body = clause.replace(/^imunidade\s+a\s+/i, '');
      for (const part of body.split(/\s*(?:,|\be\b)\s*/i)) {
        const pn = normKey(part);
        const dk = DAMAGE_WORD_MAP[pn];
        if (dk && VALID_RESIST_KEYS.has(dk)) {
          res[dk].imunidade = true;
        }
        for (const [rx, icKey] of IC_WORD_MAP) {
          if (rx.test(part)) icSet.add(icKey);
        }
      }
    }
  }

  // Vulnerabilidade a tipos específicos
  const vulnMatch = raw.match(/vulnerabilidade\s+a\s+([^;.]+?)(?=(?:,\s*(?:redu[çc][ãa]o|resist[êe]ncia|imunidade|cura|evas[ãa]o|fortifica[çc][ãa]o|incorp[óo]reo)|[;.]|$))/gi);
  if (vulnMatch) {
    for (const clause of vulnMatch) {
      const body = clause.replace(/^vulnerabilidade\s+a\s+/i, '');
      for (const part of body.split(/\s*(?:,|\be\b)\s*/i)) {
        const pn = normKey(part);
        const dk = DAMAGE_WORD_MAP[pn];
        if (dk && VALID_RESIST_KEYS.has(dk)) {
          res[dk].vulnerabilidade = true;
        } else if (pn === 'veneno') {
          res.perda.vulnerabilidade = true;
        }
      }
    }
  }

  return { resistencias: res, icValue: [...icSet] };
}

function inferDamageTypeFromText(text, weaponName = '') {
  const s = `${text} ${weaponName}`.toLowerCase();
  if (/trev/.test(s)) return 'trevas';
  if (/ps[íi]q/.test(s)) return 'psiquico';
  if (/fogo|cham|flamej/.test(s)) return 'fogo';
  if (/frio|gel|g[ée]lid/.test(s)) return 'frio';
  if (/eletr|raio|choq/.test(s)) return 'eletricidade';
  if (/[áa]cid/.test(s)) return 'acido';
  if (/ess[êe]nc/.test(s)) return 'essencia';
  if (/luz|radiant/.test(s)) return 'luz';
  if (/cort|espada|cimitarra|machado|garra|l[âa]mina|serra|gadanho|foice|pin[çc]a/.test(s)) return 'corte';
  if (/perf|mord|chifr|ferr|azagaia|flecha|lan[çc]|adaga|gl[áa]dio|besta|balestra|canh|pistola|espinh|sering|picad|presa/.test(s)) return 'perfuracao';
  return 'impacto';
}

function parseAtaquesCount(wName) {
  const m = wName.match(/^(duas|dois|tr[êe]s|quatro|cinco|seis)\s+/i);
  if (!m) return 1;
  const k = normKey(m[1]);
  return { duas: 2, dois: 2, tres: 3, quatro: 4, cinco: 5, seis: 6 }[k] || 1;
}

function makeFlavorHtml(phrase, action) {
  const p = String(phrase || '').replace(/^["'“”]+|["'“”]+$/g, '').trim();
  const a = String(action || '').trim();
  return `<div style="font-family: Arial, sans-serif; line-height: 1.5; margin-bottom: 8px;">${p ? `<blockquote style="background-color: #f0f0f0; border-left: 5px solid #800000; padding: 8px 10px; margin-bottom: 8px; font-style: italic;">"${escapeHtml(p)}"</blockquote>` : ''}${a ? `<p style="margin:0;">${escapeHtml(a)}</p>` : ''}</div>`;
}

function parseMovementObject(raw) {
  const s = String(raw || '9m').toLowerCase();
  const grab = (rx) => {
    const m = s.match(rx);
    return m ? Number(String(m[1]).replace(',', '.')) : 0;
  };
  const walkMatch = s.match(/(?:^|[,;]\s*)(\d+(?:[.,]\d+)?)\s*m/);
  const burrow = grab(/escava(?:ção|r)?\s*(\d+(?:[.,]\d+)?)\s*m/);
  const climb = grab(/escala(?:da|r)?\s*(\d+(?:[.,]\d+)?)\s*m/);
  const fly = grab(/vo(?:o|ar)\s*(\d+(?:[.,]\d+)?)\s*m/);
  const swim = grab(/nata(?:ção|r)?\s*(\d+(?:[.,]\d+)?)\s*m/);
  const walk = walkMatch ? Number(String(walkMatch[1]).replace(',', '.')) : ((burrow || climb || fly || swim) ? 0 : 9);
  const hover = fly > 0 && /pairar|incorp[óo]reo|flutu/i.test(s);
  return {
    burrow: { base: burrow, bonus: [] },
    climb: { base: climb, bonus: [] },
    fly: { base: fly, bonus: [] },
    swim: { base: swim, bonus: [] },
    walk: { base: walk, bonus: [] },
    hover,
    unit: 'm',
    tags: []
  };
}

/**
 * Analisa ataques corpo a corpo ou à distância gerando documentos `Item:arma`
 * canônicos via `buildWeaponAttack()`, com `bonusDano`, `extraDano`, `ataques`
 * (incluindo multiplicadores `x2`/`x3`/`x4` antes de `+atk`), `tipo` (`corpo-a-corpo`/`distancia`),
 * `proposito` (`corpo-a-corpo`, `disparo` ou `arremesso`) e `chatFlavor` único.
 */
function parseAttacksCanonical(raw, isRanged, actorName, flavorPhrase) {
  const s = sanitizeText(raw || '');
  if (!s) return [];
  const items = [];
  const rx = /([A-ZÀ-Úa-zà-ú0-9'\u2019\- ]{2,44}?)\s*(?:x(\d+)\s*)?\+\s*(\d+)\s*\(([^)]+)\)/g;
  let m;
  let idx = 0;
  while ((m = rx.exec(s)) !== null && idx < 5) {
    let wName = m[1]
      .replace(/^[\s,.;]+/, '')
      .replace(/^(?:e|ou|mais)\s+/i, '')
      .trim();
    if (!wName || wName.length < 2 || /^(?:mais|com|para|contra|bando)$/i.test(wName)) continue;
    wName = wName.charAt(0).toUpperCase() + wName.slice(1);
    const xMult = m[2] ? Math.max(1, Number(m[2])) : 1;
    const atkBonus = Number(m[3]);
    const paren = m[4].trim();

    // Multi-ataques pelo nome ("Duas garras" -> 2) ou sufixo explícito ("x3" -> 3)
    const ataques = Math.max(parseAtaquesCount(wName), xMult);

    // Dano principal + bônus fixo
    const primaryMatch = paren.match(/(\d+d\d+)(?:\s*([+\-−–])\s*(\d+))?/);
    const baseDice = primaryMatch ? primaryMatch[1] : '1d6';
    const bonusDano = primaryMatch && primaryMatch[3]
      ? Number(primaryMatch[3]) * (/[-−–]/.test(primaryMatch[2]) ? -1 : 1)
      : 0;
    const baseTypeText = primaryMatch ? paren.slice(primaryMatch.index + primaryMatch[0].length).split(/mais|,/i)[0] : paren;
    const tipoDano = inferDamageTypeFromText(baseTypeText, wName);

    // Dano extra ("mais 2d8 trevas", "mais 8d8 impacto", "mais 3d12+15 frio")
    let extraDano = null;
    const extraMatch = paren.match(/mais\s+(\d+d\d+(?:\s*[+\-−–]\s*\d+)?)\s*([a-zà-ú]+)?/i);
    if (extraMatch) {
      const eFormula = extraMatch[1].replace(/[\u2013\u2014\u2212]/g, '-').replace(/\s+/g, '');
      const eTypeWord = normKey(extraMatch[2] || '');
      const eType = DAMAGE_WORD_MAP[eTypeWord] || inferDamageTypeFromText(extraMatch[2] || '', '');
      extraDano = [[eFormula, eType, '']];
    }

    // Crítico (19/x3, 18, x4)
    const critPair = paren.match(/\b(1[5-9])\s*\/\s*x([2-5])\b/i);
    const critOnlyM = paren.match(/(?:^|,\s*)(1[5-9])(?:\s|,|$)/);
    const critOnlyX = paren.match(/\bx([2-5])\b/i);
    const criticoM = critPair ? Number(critPair[1]) : (critOnlyM ? Number(critOnlyM[1]) : 20);
    const criticoX = critPair ? Number(critPair[2]) : (critOnlyX ? Number(critOnlyX[1]) : 2);

    // Propósito canônico (NUNCA 'ataque-a-distancia')
    const isThrown = /azagaia|adaga|lan[çc]a|espinh|pedra|dardo|machadinha|faca|bomba|frasco|martelo de arrem/i.test(wName);
    const proposito = isRanged ? (isThrown ? 'arremesso' : 'disparo') : 'corpo-a-corpo';
    const skillKey = isRanged ? 'pont' : 'luta';
    const wImg = safeIcon(
      isRanged
        ? ICONS.arco
        : (/mordid/i.test(wName) ? ICONS.mordida : (/espada|gl[áa]dio|cimitarra|machado|gadanho|lan[çc]|adaga|tacape|bord[ãa]o|martelo|ma[çc]a|foice|alabarda/i.test(wName) ? ICONS.espada : ICONS.garra))
    );

    const actionText = isRanged
      ? `${actorName} mira e dispara ${wName.toLowerCase()} contra seu alvo.`
      : `${actorName} desfere um golpe feroz usando ${wName.toLowerCase()}.`;

    const doc = buildWeaponAttack({
      name: wName,
      img: wImg,
      dano: baseDice,
      bonusDano,
      tipoDano,
      extraDano,
      skill: skillKey,
      criticoM,
      criticoX,
      alcance: isRanged ? 'short' : '',
      proposito,
      ataques,
      description: `<p>Ataque ${isRanged ? (isThrown ? 'à distância (arremesso)' : 'à distância (disparo)') : 'corpo a corpo'} de <strong>${escapeHtml(actorName)}</strong>: ${ataques > 1 ? `<strong>${ataques}×</strong> ` : ''}<strong>+${atkBonus}</strong> (${escapeHtml(paren)}).</p>`,
      flavorPhrase,
      flavorAction: actionText
    });
    doc.system.tipo = isRanged ? 'distancia' : 'corpo-a-corpo';
    doc.system.empunhadura = 'uma';

    items.push({ doc, atkBonus, skillKey });
    idx++;
  }
  return items;
}

/**
 * Extrai danos em dados de uma habilidade textual para gerar `rolls[]`.
 */
function extractDamageRolls(text) {
  const rolls = [];
  const rx = /(\d+d\d+(?:\s*[+\-−–]\s*\d+)?)\s*(?:pontos\s+de\s+)?(?:dano\s+(?:de\s+|por\s+)?)?(ácido|acido|corte|eletricidade|essência|essencia|fogo|frio|impacto|luz|psíquico|psiquico|perfuração|perfuracao|trevas|pv|vida)?/gi;
  let m;
  let idx = 0;
  while ((m = rx.exec(text)) !== null && idx < 2) {
    const rawWord = normKey(m[2] || '');
    const context = text.slice(Math.max(0, m.index - 25), Math.min(text.length, m.index + m[0].length + 25)).toLowerCase();
    if (!/dano|perde|sofre|causa|recupera/.test(context)) continue;
    const formula = m[1].replace(/[\u2013\u2014\u2212]/g, '-').replace(/\s+/g, '');
    const isHeal = /recupera|cura/.test(context);
    const tipo = isHeal ? 'cura' : (DAMAGE_WORD_MAP[rawWord] || 'dano');
    rolls.push({
      name: isHeal ? 'Cura' : (idx === 0 ? 'Dano' : 'Dano Extra'),
      key: `${isHeal ? 'cura' : 'dano'}${idx}`,
      type: 'dano',
      parts: [[formula, isHeal ? '' : (tipo === 'dano' ? 'dano' : tipo), '']],
      versatil: '',
      adaptavel: ''
    });
    idx++;
  }
  return rolls;
}

/**
 * Extrai rolagens de manobra (Agarrar/Derrubar/Desarmar/Empurrar) `teste +X`.
 */
function extractManeuverRolls(name, body) {
  const m = String(body || '').match(/teste\s*\+\s*(\d+)/i);
  if (!m) return [];
  const bonus = Number(m[1]);
  return [{
    name: `Manobra (${name})`,
    key: 'formula0',
    type: 'formula',
    parts: [[`1d20+${bonus}`, '', '']],
    versatil: '',
    adaptavel: ''
  }];
}

/**
 * Divide `abilitiesRaw` em poderes atômicos individuais (`Item:poder`),
 * eliminando totalmente blobs `"Habilidades de <Nome>"`, ruídos de cabeçalho
 * (`Corpo a Corpo`, `Deslocamento`, `Médio`, `Magias` bruto) e perdas silenciosas
 * (`Congelar as Trevas`, `Rogar Maldição`, `Magia Acelerada`, etc.).
 */
function splitAtomicAbilities(abilitiesRaw, actorName, flavorPhrase) {
  let raw = sanitizeText(abilitiesRaw || '')
    .replace(/\s+e\s*$/i, '')
    .replace(/\.{3}/g, '…')
    .trim();
  if (!raw || raw.length < 8) return [];

  // Remove prefixo de página / deslocamento / corpo a corpo / rodapés "NN Criaturas" vazados do PDF 2-colunas
  raw = raw
    .replace(/^\d{1,3}\s+(?=[A-ZÀ-Ú])/, '')
    .replace(/^(?:Deslocamento\s+[^A-ZÀ-Ú]*?(?:m\s*\(\d+q\)(?:\s*,\s*(?:voo|nata[çc][ãa]o|escala(?:da|r)?|escava[çc][ãa]o)\s+\d+(?:[.,]\d+)?m\s*\(\d+q\))*)(?:,\s*sem\s+redu[çc][ãa]o\s+por\s+terreno\s+dif[íi]cil(?:\s+natural)?)?)\s*/i, '')
    .replace(/^Corpo a Corpo\s+[^.]*\.\s*/i, '')
    .replace(/^À Dist[âa]ncia\s+[^.]*\.\s*/i, '')
    .replace(/\s+(?:e\s+)?ND\s+(?:\d+\/\d+|\d+|S\+?)\s+\d{1,3}\s+Criaturas\b/gi, ' ')
    .replace(/\b\d{1,3}\s+Criaturas(?:\s+\d{1,3})?\b/g, ' ')
    .replace(/\bND\s+(?:\d+\/\d+|\d+|S\+?)\b/gi, ' ')
    .replace(/([.!?])\s+e\s+(?=[A-ZÀ-Ú])/g, '$1 ')
    .replace(/\s+/g, ' ')
    .trim();

  // Separa bloco "Magias Como um ..." em uma trait resumida "Conjuração",
  // evitando despejar bullets de magias como poderes "Magias" / "Até".
  let conjuracaoSummary = '';
  const magIdx = raw.search(/(?:^|\.\s+)Magias\s+Como\s+um/i);
  if (magIdx >= 0) {
    const magChunk = raw.slice(magIdx).replace(/^[.\s]+/, '');
    const sentMatch = magChunk.match(/^Magias\s+(Como\s+[^•]+?)(?=\s*•|\s+For\s+|$)/i);
    if (sentMatch) {
      conjuracaoSummary = sentMatch[1].replace(/[.]+$/, '').trim();
    }
    raw = raw.slice(0, magIdx).trim();
  }

  // Corta qualquer vazamento posterior de ficha vizinha (bloco completo de 6 atributos / Tesouro / Iniciativa / Defesa / Médio Iniciativa)
  const leakCut = raw.search(/\s+(?:For\s+[+\-−–—\d]+\s*,\s*Des\s+[+\-−–—\d]+\s*,\s*Con\s+|Per[íi]cias\s+[A-ZÀ-Ú]|Tesouro\s+(?:Padr[ãa]o|Metade|Dobro|Nenhum|\d)|(?:Min[úu]scul[oa]|Pequen[oa]|M[ée]di[oa]|Grande|Enorme|Colossal)\s+Iniciativa\s+[+\-−–]?\d+|Iniciativa\s+[+\-−–]?\d+\s*,\s*Percep[çc][ãa]o)/i);
  if (leakCut > 0) {
    raw = raw.slice(0, leakCut).trim();
  }

  // Preposições/artigos permitidos dentro de títulos de habilidades T20 (inclui `as`, `os`, `ao`, `às`, etc.)
  const PREP = '(?:de|da|do|das|dos|e|a|as|o|os|à|às|ao|aos|em|na|nas|no|nos|com|sem|para|por|pelo|pela|pelos|pelas)';
  const ACTION_PAREN = '\\(((?:(?:Padr[ãa]o|Movimento|Livre|Completa|Rea[çc][ãa]o)(?:\\s*,\\s*\\+?\\d+\\s*PM)?(?:\\s*,?\\s*sustentada)?)|\\+\\d+\\s*PM)\\)';
  const headingRx = new RegExp(
    `(?:^|(?<=[.!?)]\\s+))([A-ZÀ-Ú][a-zà-ú0-9'\\u2019-]+[,!]?(?:\\s+(?:${PREP}|[A-ZÀ-Ú][a-zà-ú0-9'\\u2019-]+[,!]?)){0,5})(?:\\s*${ACTION_PAREN})?\\s+(?=[A-ZÀ-Ú0-9“"•+]|Se\\b|Uma\\b|Um\\b|O\\b|A\\b|Os\\b|As\\b|Quando\\b|Enquanto\\b|No\\b|Na\\b|Em\\b|Cada\\b|Qualquer\\b|Todas\\b|Todos\\b|Garra\\b|Mordida\\b|Tent[áa]culo\\b|Chifres\\b|Cauda\\b|Pin[çc]as\\b|L[íi]ngua\\b|Pancada\\b|Pe[çc]onha\\b|Veneno\\b|Duas\\b|Tr[êe]s\\b|Quatro\\b|Até\\b)`,
    'g'
  );

  const BANNED_TITLES = /^(Se|No|Na|Em|Ao|Aos|Uma|Um|Os|As|O|A|Para|Como|Por|Quando|Enquanto|Cada|Qualquer|Todas|Todos|Esse|Essa|Este|Esta|Isso|Ele|Ela|Eles|Elas|Recarga|Vontade|Fortitude|Reflexos|Per[íi]cias|Tesouro|Equipamento|For|Des|Con|Int|Sab|Car|Defesa|Pontos|Iniciativa|Metabolismo|Maldi[çc][ãa]o|Forma|Além|Entretanto|Contudo|Alternativamente|Neste|Nessa|Corpo\s+a\s+Corpo|À\s+Dist[âa]ncia|Deslocamento|M[ée]di[oa]|Grande|Enorme|Colossal|Pequen[oa]|Min[úu]scul[oa]|Até|Dano|Magias|Magia|Ataque|Olhar|Contra-atacar|Escapar|Debilidade|Doen[çc]a|Fraqueza|Isolamento|Cauda-[a-zà-ú]+|Basta|Nunca|Sempre|Apenas|Também|Ainda|Mas|Porém|Então|Depois|Antes|Primeiro|Segundo|Terceiro|Est[áa]gios|Perde)$/i;

  const matches = [];
  let m;
  while ((m = headingRx.exec(raw)) !== null) {
    // Nunca quebra imediatamente após um bullet "• " ou logo após "• Cabeçalho. "
    const prevSlice = raw.slice(Math.max(0, m.index - 52), m.index);
    if (/•\s*(?:[^.•]{1,42}\.\s*)?$/.test(prevSlice)) continue;
    let cand = m[1].trim();
    let matchLen = m[0].length;
    let actionParen = m[2] || '';
    // Se capturou conjunção condicional no fim do título (ex.: "Liga Drolem Se o", "Imortal Caso o"), devolve para o corpo
    const condTail = cand.match(/\s+((?:Se|Quando|Caso|Enquanto)\s+(?:o|a|os|as|um|uma))$/i);
    if (condTail && !actionParen) {
      cand = cand.slice(0, cand.length - condTail[0].length).trim();
      matchLen = m[0].indexOf(condTail[1]);
    }
    // Caso o regex corte antes de um modificador conhecido como "Furtivo", "Acelerada", "Enervante"
    const afterText = raw.slice(m.index + matchLen);
    if (/^Fonte\s+de$/i.test(cand) && /^Poder:\s*/i.test(afterText)) {
      const ext = afterText.match(/^(Poder:\s*[A-ZÀ-Ú][a-zà-ú0-9'\u2019-]+(?:\s+(?:de|da|do|das|dos|[A-ZÀ-Ú][a-zà-ú0-9'\u2019-]+)){0,4})\s+/);
      if (ext) {
        cand = `Fonte de ${ext[1]}`;
        matchLen += ext[0].length;
      }
    } else if (/^Ataque$/i.test(cand) && /^Furtivo\b/i.test(afterText)) {
      const ext = afterText.match(/^(Furtivo)(?:\s+|(?=[+\-]))/i);
      if (ext) {
        cand = `Ataque ${ext[1]}`;
        matchLen += ext[0].length;
      }
    } else if (/^Magia$/i.test(cand) && /^(Acelerada|Ilus[óo]ria|Rápida)\b/i.test(afterText)) {
      const ext = afterText.match(/^(Acelerada|Ilus[óo]ria|Rápida)(?:\s*\(([^)]+)\))?\s+/i);
      if (ext) {
        cand = `Magia ${ext[1]}`;
        matchLen += ext[0].length;
        actionParen = ext[2] || actionParen;
      }
    } else if (/^Olhar$/i.test(cand) && /^[A-ZÀ-Ú][a-zà-ú]+\./.test(afterText)) {
      const ext = afterText.match(/^([A-ZÀ-Ú][a-zà-ú]+)\.\s*/);
      if (ext) {
        cand = `Olhar ${ext[1]}`;
        matchLen += ext[0].length;
      }
    }
    if (BANNED_TITLES.test(cand)) continue;
    if (cand.length < 3 || cand.length > 52) continue;
    matches.push({ idx: m.index, name: cand, actionParen, bodyStart: m.index + matchLen });
  }

  const out = [];
  const usedNames = new Set();

  if (matches.length === 0 && raw.length >= 12) {
    const firstWords = raw.split(/\s+/).slice(0, 3).join(' ').replace(/[.,;:]+$/, '');
    out.push(buildSpecialPower({
      name: `Traço Especial (${firstWords || actorName})`,
      img: safeIcon(ICONS.monstros),
      tipo: 'geral',
      subtipo: 'ameaca',
      execucao: 'passive',
      custo: 0,
      description: `<p>${escapeHtml(raw)}</p>`,
      flavorPhrase,
      flavorAction: `${actorName} manifesta uma habilidade especial.`,
      rolls: extractDamageRolls(raw)
    }));
  }

  for (let i = 0; i < matches.length; i++) {
    const cur = matches[i];
    const end = i + 1 < matches.length ? matches[i + 1].idx : raw.length;
    const body = raw.slice(cur.bodyStart, end).replace(/^[.\s]+/, '').trim();
    if (!body || body.length < 3) continue;

    let name = cur.name.replace(/\s+/g, ' ').trim();
    // Ignora cabeçalhos corrompidos por drop-shadow/bullets do PDF
    if (/^Aspecto\s+de\s+Aspecto/i.test(name) || /^Elfa-do-gelo\s+Elfa-do-gelo/i.test(name) || /^Pesadelo\s+de$/i.test(name)) continue;
    // Gate D1 (magia × poder): preserva habilidades próprias de criatura cujo nome coincide com uma magia canônica
    if (findSpell(name)) {
      name = `${name} (Habilidade)`;
    }
    if (usedNames.has(name.toLowerCase())) continue;
    usedNames.add(name.toLowerCase());

    let execucao = 'passive';
    let custo = 0;
    if (cur.actionParen) {
      for (const [rx, code] of EXEC_MAP) {
        if (rx.test(cur.actionParen)) { execucao = code; break; }
      }
      const pmM = cur.actionParen.match(/(\d+)\s*PM/i);
      if (pmM) custo = Number(pmM[1]);
    }

    // Resistência / CD
    let resObj = null;
    let cdVal = null;
    const cdM = body.match(/\b(Fort(?:itude)?|Ref(?:l|lexos)?|Von(?:t|tade)?)\s+CD\s+(\d+)/i);
    if (cdM) {
      const k = cdM[1].toLowerCase();
      cdVal = Number(cdM[2]);
      resObj = {
        txt: `${cdM[1]} CD ${cdM[2]}`,
        pericia: k.startsWith('fort') ? 'fort' : (k.startsWith('ref') ? 'refl' : 'vont'),
        atributo: k.startsWith('fort') ? 'con' : (k.startsWith('ref') ? 'des' : 'sab'),
        bonus: 0
      };
    }

    const pImg = safeIcon(
      /sopro|fogo|chama|raio|energia|magia|aura|rajada|pulso|v[óo]rtice|tempestade|maldi[çc]/i.test(name)
        ? ICONS.magia
        : (/agarrar|derrubar|investida|mordida|garra|pancada|f[úu]ria|atropelar|dilacerar|ataque|bote|varrer|segar|coice/i.test(name) ? ICONS.combate : ICONS.monstros)
    );

    const dmgRolls = extractDamageRolls(body);
    const manRolls = extractManeuverRolls(name, body);

    const pDoc = buildSpecialPower({
      name,
      img: pImg,
      tipo: 'geral',
      subtipo: 'ameaca',
      execucao,
      custo,
      cd: cdVal,
      resistencia: resObj,
      description: `<p>${escapeHtml(body)}</p>`,
      flavorPhrase,
      flavorAction: `${actorName} ativa ${name}.`,
      rolls: [...manRolls, ...dmgRolls]
    });
    out.push(pDoc);

    // Poderes multi-opção (`• Opção. Descrição`): mantém o poder principal E cria
    // um poder atômico independente para cada sub-opção/cauda/cabeça/efeito!
    if (body.includes('•') && !/^Conjura[çc][ãa]o$/i.test(name)) {
      const bulletChunks = body.split(/\s*•\s*/).slice(1);
      for (const ch of bulletChunks) {
        const bm = ch.match(/^([A-ZÀ-Úa-zà-ú0-9'\u2019\- ]{2,42}?)(?:\s*\(([^)]+)\))?\.\s+([\s\S]{6,})$/);
        if (!bm) continue;
        let subName = bm[1].trim();
        const subParen = bm[2] || '';
        const subBody = bm[3].trim();
        if (!subName || subName.length < 2) continue;
        // Evita duplicar se uma magia canônica escorreu para dentro do bullet
        if (findSpell(subName) && /\bPM\b/i.test(subParen)) continue;
        const fullSubName = findSpell(subName) ? `${subName} (Habilidade)` : subName;
        if (usedNames.has(fullSubName.toLowerCase())) continue;
        usedNames.add(fullSubName.toLowerCase());
        let subExec = 'passive';
        let subCusto = 0;
        if (subParen) {
          for (const [rx, code] of EXEC_MAP) {
            if (rx.test(subParen)) { subExec = code; break; }
          }
          const pmM = subParen.match(/(\d+)\s*PM/i);
          if (pmM) subCusto = Number(pmM[1]);
        }
        let subRes = null;
        let subCd = null;
        const sCdM = subBody.match(/\b(Fort(?:itude)?|Ref(?:l|lexos)?|Von(?:t|tade)?)\s+CD\s+(\d+)/i);
        if (sCdM) {
          const sk = sCdM[1].toLowerCase();
          subCd = Number(sCdM[2]);
          subRes = {
            txt: `${sCdM[1]} CD ${sCdM[2]}`,
            pericia: sk.startsWith('fort') ? 'fort' : (sk.startsWith('ref') ? 'refl' : 'vont'),
            atributo: sk.startsWith('fort') ? 'con' : (sk.startsWith('ref') ? 'des' : 'sab'),
            bonus: 0
          };
        }
        out.push(buildSpecialPower({
          name: fullSubName,
          img: pImg,
          tipo: 'geral',
          subtipo: 'ameaca',
          execucao: subExec,
          custo: subCusto,
          cd: subCd,
          resistencia: subRes,
          description: `<p><em>Sub-opção de ${escapeHtml(name)}.</em> ${escapeHtml(subBody)}</p>`,
          flavorPhrase,
          flavorAction: `${actorName} usa ${subName}.`,
          rolls: [...extractManeuverRolls(subName, subBody), ...extractDamageRolls(subBody)]
        }));
      }
    }
  }

  // Adiciona trait limpa "Conjuração" se a criatura tinha bloco "Magias Como um ..."
  if (conjuracaoSummary) {
    out.push(buildSpecialPower({
      name: 'Conjuração',
      img: safeIcon(ICONS.magia),
      tipo: 'geral',
      subtipo: 'ameaca',
      execucao: 'passive',
      custo: 0,
      description: `<p>${escapeHtml(conjuracaoSummary)}. As magias individuais encontram-se embutidas nesta ficha.</p>`,
      flavorPhrase,
      flavorAction: `${actorName} canaliza sua tradição mágica.`
    }));
  }

  return out;
}

/**
 * Extrai magias canônicas referenciadas em `abilitiesRaw` usando `scripts/spell-library.js`.
 * Garante Gate D18 (zero `CD \d+` dentro da magia embutida).
 */
function extractEmbeddedSpells(abilitiesRaw, actorName, casterAtr = 'car', flavorPhrase = '') {
  const raw = sanitizeText(abilitiesRaw || '');
  if (!raw) return [];
  const found = new Map();

  // 1. Bullets explícitos: "• Bola de Fogo (Padrão, 6 PM) ..."
  for (const m of raw.matchAll(/•\s*([A-ZÀ-Ú][a-zà-úA-ZÀ-Ú'\-\s]{2,36}?)\s*\(([^)]*?\d+\s*PM[^)]*)\)/g)) {
    const sName = m[1].trim();
    const pmM = m[2].match(/(\d+)\s*PM/i);
    const pm = pmM ? Number(pmM[1]) : 1;
    const hit = findSpell(sName);
    if (hit && !found.has(hit.name.toLowerCase())) {
      found.set(hit.name.toLowerCase(), { spell: hit, pm });
    }
  }

  // 2. Menções em prosa: "pode lançar (a magia|as magias)? X (, Y e Z)?"
  for (const m of raw.matchAll(/(?:pode\s+lan[çc]ar|lan[çc]a\s+como|conjur[ae])\s+(?:a\s+magia\s+|as\s+magias\s+)?([^.]{3,140})/gi)) {
    const chunk = m[1].replace(/\s+como\s+(?:um|uma)\s+[^,.]+/gi, '').replace(/\([^)]*\)/g, '');
    for (const part of chunk.split(/\s*(?:,|;| e | ou )\s*/i)) {
      const cleaned = part.replace(/^a\s+magia\s+|^as\s+magias\s+/i, '').trim();
      if (cleaned.length < 4 || cleaned.length > 40) continue;
      const hit = findSpell(cleaned);
      if (hit && !found.has(hit.name.toLowerCase())) {
        found.set(hit.name.toLowerCase(), { spell: hit, pm: null });
      }
    }
  }

  const out = [];
  for (const { spell, pm } of found.values()) {
    const baseDesc = String(spell.description || spell.system?.description?.value || '<p>Magia canônica de Tormenta20.</p>')
      .replace(/\bCD\s*\d+/gi, 'CD da magia');
    const cleanTxt = String(spell.resistencia?.txt || '')
      .replace(/\bCD\s*\d+/gi, 'CD da magia');
    const execCode = spell.execucao || spell.ativacao?.execucao || 'action';
    const pmCost = pm ?? (Number(spell.ativacao?.custo || spell.custo) || (Number(spell.circulo || 1) === 1 ? 1 : (Number(spell.circulo) - 1) * 2 + 1));

    const doc = buildSpellItem({
      name: spell.name,
      img: safeIcon(spell.img || ICONS.magia, ICONS.magia),
      circulo: Number(spell.circulo || 1),
      tipo: ['arc', 'div', 'uni'].includes(spell.tipo) ? spell.tipo : 'arc',
      escola: ['abj', 'adv', 'con', 'enc', 'evo', 'ilu', 'nec', 'tra'].includes(spell.escola) ? spell.escola : 'evo',
      execucao: execCode,
      alcance: spell.alcance || 'short',
      alvo: spell.alvo || '',
      area: spell.area || '',
      efeito: spell.efeito || '',
      duracao: spell.duracao || 'inst',
      resistencia: {
        txt: cleanTxt,
        pericia: '',
        atributo: ['int', 'sab', 'car'].includes(casterAtr) ? casterAtr : 'car',
        bonus: 0
      },
      description: baseDesc.startsWith('<') ? baseDesc : `<p>${escapeHtml(baseDesc)}</p>`
    });
    doc.system.ativacao.custo = pmCost;
    doc.system.rolls = Array.isArray(spell.rolls) ? spell.rolls : [];
    doc.system.chatFlavor = makeFlavorHtml(flavorPhrase, `${actorName} conjura ${spell.name}.`);
    doc.effects = [];
    const effs = (Array.isArray(spell.effects) ? spell.effects : []).map((ef) =>
      buildActiveEffect({
        name: ef.name || spell.name,
        img: safeIcon(ef.img && !String(ef.img).includes('icons/svg/') ? ef.img : doc.img, doc.img),
        disabled: ef.disabled ?? true,
        transfer: false,
        origin: spell.name,
        description: String(ef.description || '').replace(/\bCD\s*\d+/gi, 'CD da magia'),
        changes: Array.isArray(ef.changes) ? ef.changes : [],
        flags: ef.flags || { tormenta20: { onuse: true, self: true, custo: '' } }
      })
    );
    out.push({ doc, effects: effs });
  }
  return out;
}

const BIO_STAT_LEAK_RX = /\b(?:Iniciativa\s+[+\-−–]?\d|Percep[çc][ãa]o\s+[+\-−–]?\d|Defesa\s+\d+\s*,|Pontos\s+de\s+Vida\s+\d|Pontos\s+de\s+Mana\s+\d|Deslocamento\s+\d+m|Corpo\s+a\s+Corpo\s+[A-ZÀ-Ú][^\n.]{0,40}\+\d|À\s+Dist[âa]ncia\s+[A-ZÀ-Ú][^\n.]{0,40}\+\d|For\s+[+\-−–—\d]+\s*,\s*Des\s+|Per[íi]cias\s+[A-ZÀ-Úa-zà-ú]+\s+[+\-−–]\d|Equipamento\s+[A-ZÀ-Ú]|Tesouro\s+(?:Padr|Metad|Dobr|Nenhum|\d)|Fort\s+[+\-−–]?\d+\s*,?\s*Ref|ND\s+(?:\d+\/\d+|\d+|S\+?)\b|CD\s+\d+\b|a[çc][ãa]o\s+(?:padr[ãa]o|movimento|completa|livre|de\s+movimento)|Agarrar\s+Aprimorado|Parceiro\s+(?:O|A|Um)\s|\((?:Livre|Rea[çc][ãa]o|Padr[ãa]o|Completa|Movimento)[,)\s]|•|\b\d+\s*PM\b|\b\d+d\d+(?:\s*[+\-]\s*\d+)?\b|pontos\s+de\s+dano|vendid[oa]s?\s+com|\d+%\s+de\s+desconto|Pontos\s+de\s+Vida\.\s*\d|Mestre:\s+seu\s+deslocamento|Se\s+falhar,\s+pelas\s+pr[óo]ximas|Se\s+houver\s+uma\s+parede\s+ou\s+outro|Se\s+acumular\s+uma\s+penalidade|recuperar\s+seu\s+sonho|Sonho\s+de\s+Destrui)/i;

function cleanLoreText(raw, creatureName) {
  let s = sanitizeText(String(raw || ''))
    .replace(/-\s*\r?\n\s*/g, '')
    .replace(/\r?\n/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s*\u2014\s*/g, ', ')
    .replace(/,\s*,+/g, ',')
    .replace(/\s+([,;:.!?])/g, '$1')
    .replace(/\b\d{1,3}\s+Criaturas\b/gi, ' ')
    .trim();
  if (!s) return '';

  // Corta TUDO antes do último marcador de statblock (Tesouro, Perícias, Equipamento, ND X, Defesa, Corpo a Corpo, À Distância, For/Des, "Criaturas")
  const statEndPatterns = [
    /Tesouro\s+(?:Padr[ãa]o|Metade|Dobro|Nenhum|Especial|\d)[^.]*\./gi,
    /Equipamento\s+[^.]*\./gi,
    /Per[íi]cias\s+[^.]*\./gi,
    /Corpo\s+a\s+Corpo\s+[^.]*\./gi,
    /À\s+Dist[âa]ncia\s+[^.]*\./gi,
    /For\s+[+\-−–—\d]+\s*,\s*Des\s+[+\-−–—\d]+\s*,\s*Con\s+[+\-−–—\d]+[^.]*?(?:\.|$)/gi,
    /\bND\s+(?:\d+\/\d+|\d+|S\+?)\b/gi,
    /\bCriaturas\b/gi
  ];
  for (const rx of statEndPatterns) {
    const matches = [...s.matchAll(rx)];
    if (matches.length > 0) {
      const last = matches[matches.length - 1];
      if (last.index + last[0].length < s.length - 60) {
        s = s.slice(last.index + last[0].length).trim();
      } else {
        s = s.slice(0, last.index).trim();
      }
    }
  }

  // Remove título/drop-shadow repetido da criatura no início
  const shortName = String(creatureName || '').replace(/\s*\([^)]*\)/g, '').split(',')[0].trim();
  if (shortName) {
    const esc = shortName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['\u2019`]?");
    const shortWords = shortName.split(/\s+/).filter((w) => w.length >= 4);
    const escLast = shortWords.length > 0 ? shortWords[shortWords.length - 1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '';
    for (let i = 0; i < 3; i++) {
      s = s.replace(new RegExp(`^${esc}\\s+`, 'i'), '').trim();
      if (escLast) s = s.replace(new RegExp(`^${escLast}\\s+`, 'i'), '').trim();
    }
  }

  // Remove lixo inicial minúsculo / pontuação / números de página
  s = s.replace(/^\d+\s+/, '').replace(/^[.,;:)\]\s]+/, '').trim();
  if (/^[a-zà-ú]/.test(s)) {
    const nextDot = s.indexOf('. ');
    if (nextDot > 0 && s.length - nextDot > 120) {
      s = s.slice(nextDot + 2).trim();
    }
  }

  // Se ainda houver frase com vazamento de statblock, descarta frases poluídas individualmente
  const sentences = s.split(/(?<=[.!?])\s+/).filter((sent) => {
    const t = sent.trim();
    if (t.length < 15) return false;
    if (BIO_STAT_LEAK_RX.test(t) || BIO_STAT_LEAK_GLOBAL_RX.test(t)) return false;
    if (/^[+\-−–]?\d+\s*,/.test(t)) return false;
    return true;
  });
  s = sentences.join(' ').replace(/\b([a-zà-ú]{5,})\s+\1\b/gi, '$1').trim();
  if (s.length > 900) {
    const cut = s.lastIndexOf('.', 900);
    if (cut > 200) s = s.slice(0, cut + 1);
  }
  return s;
}

/**
 * Re-extrai parágrafo completo e limpo de lore do PDF (ZERO vazamento de statblock).
 */
function extractCompleteLore(entry, pagesByNum) {
  if (entry.cleanLore && String(entry.cleanLore).length >= 120 && !BIO_STAT_LEAK_RX.test(entry.cleanLore)) {
    return String(entry.cleanLore).replace(/\u2014/g, ',').trim();
  }
  const pNum = Number(entry.pdfPage || (entry.bookPage ? entry.bookPage + 4 : 0));
  if (pNum && pagesByNum.has(pNum)) {
    const prev = sanitizeText(pagesByNum.get(pNum - 1) || '');
    const cur = sanitizeText(pagesByNum.get(pNum) || '');
    const combo = `${prev}\n${cur}`
      .replace(/-\s*\r?\n\s*/g, '')
      .replace(/\r?\n/g, ' ')
      .replace(/\s+/g, ' ');
    const shortName = entry.name.replace(/\s*\([^)]*\)/g, '').split(',')[0].trim();
    const esc = shortName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['\u2019`]?");
    const headMatch = combo.match(new RegExp(`${esc}\\s+(?:Animal|Construto|Esp[íi]rito|Humanoide|Monstro|Morto-vivo)`, 'i'));
    if (headMatch && headMatch.index > 100) {
      const before = combo.slice(Math.max(0, headMatch.index - 1400), headMatch.index).trim();
      const cleaned = cleanLoreText(before, entry.name);
      if (cleaned.length >= 200 && !BIO_STAT_LEAK_RX.test(cleaned) && !detectBioStatLeak(cleaned)) {
        return cleaned;
      }
    }
  }
  const fallback = cleanLoreText(entry.loreHint || '', entry.name);
  if (fallback.length >= 200 && !BIO_STAT_LEAK_RX.test(fallback) && !detectBioStatLeak(fallback)) {
    return fallback;
  }
  return '';
}

module.exports = {
  VALID_RESIST_KEYS,
  ndToNumber,
  treinoByNd,
  calcNpcSkill,
  parseMovementObject,
  parseResistancesAndIc,
  parseAttacksCanonical,
  splitAtomicAbilities,
  extractEmbeddedSpells,
  extractCompleteLore,
  makeFlavorHtml
};
