/**
 * Fonte única de verdade para integridade universal de TODOS os tipos e subtipos
 * do DataModel Tormenta20 (`tormenta20 1.5.015` / Foundry VTT v13) — **Gate D29**.
 *
 * Compartilhada entre:
 *   - `scripts/lib/v3-pack-writer.js` (bloqueio fail-fast no write-time)
 *   - `scripts/validate-spec-conformance.js` (auditoria pós-build em TODOS os packs v3)
 *   - `scripts/audit-pdf-completeness.js` (`--strict`)
 *
 * Princípio: defeitos estruturais que já são 0 em todo o acervo v3 são bloqueados
 * UNIVERSALMENTE (sem allowlist por publicação); dívidas pré-existentes em packs
 * antigos (`equipado=true`, `custo>0` passivo, `Parceiro:` sem AE) são reportadas
 * em modo `strict` para remediação progressiva sem silenciar erros.
 */

const { detectSmallCapsLeak, RUNNING_HEADERS_RX } = require('./smallcaps-normalizer');

const VALID_PROPOSITOS = new Set([
  '', 'corpo-a-corpo', 'corpo-a-corpo-arremesso', 'disparo', 'arremesso',
  'adaptavel', 'dupla', 'agil', 'alongada', 'desarmar', 'derrubar', 'versatil'
]);

// Case-sensitive onde há risco de prosa ("combate corpo a corpo se..." é legítimo,
// mas "Corpo a Corpo Mordida +47" ou "Perícias Atletismo +9" são cabeçalhos de statblock).
const BIO_STAT_LEAK_GLOBAL_RX = /(?:^|[\s.;])(?:Iniciativa\s+[+\-−–]?\d|Percep[çc][ãa]o\s+[+\-−–]?\d|Defesa\s+\d+\s*,|Pontos\s+de\s+Vida\s+\d|Pontos\s+de\s+Mana\s+\d|Deslocamento\s+\d+m|Corpo\s+a\s+Corpo\s+[A-ZÀ-Ú][^\n.]{0,40}\+\d|À\s+Dist[âa]ncia\s+[A-ZÀ-Ú][^\n.]{0,40}\+\d|For\s+[+\-−–—\d]+\s*,\s*Des\s+[+\-−–—\d]+\s*,\s*Con\s+|Per[íi]cias\s+[A-ZÀ-Úa-zà-ú]+\s+[+\-−–]\d|Equipamento\s+[A-ZÀ-Ú]|Tesouro\s+(?:Padr|Metad|Dobr|Nenhum|\d)|Fort\s+[+\-−–]?\d+\s*,?\s*Ref|CD\s+\d+\s*(?:evita|reduz|para\s+extrair))/;

const TRUNCATED_POWER_TITLE_RX = /\s+(?:Se|Quando|Caso|Enquanto)\s+(?:o|a|os|as|um|uma)$|\s+(?:de|da|do|das|dos)$|^Aspecto\s+de\s+Aspecto|^Elfa-do-gelo\s+Elfa-do-gelo|^Tra[çc]o\s+Especial\s*\(•|^Pesadelo\s+de$|^(?:Perde|Est[áa]gios|Fonte\s+de|Corpo\s+a\s+Corpo|À\s+Dist[âa]ncia|Deslocamento|Magia|Ataque|Olhar)$/i;

const VALID_RESIST_KEYS = new Set([
  'dano', 'perda', 'acido', 'corte', 'eletricidade', 'essencia',
  'fogo', 'frio', 'impacto', 'luz', 'psiquico', 'perfuracao', 'trevas'
]);

const VALID_SPELL_TYPES = new Set(['arc', 'div', 'uni']);
const VALID_SPELL_SCHOOLS = new Set(['abj', 'adv', 'con', 'enc', 'evo', 'ilu', 'nec', 'tra']);

function extractBioNarrativeBody(bioHtml) {
  const s = String(bioHtml || '');
  const parts = s.split(/<\/blockquote>/i);
  const tail = parts.length >= 3 ? parts.slice(2).join('') : s.replace(/<blockquote[\s\S]*?<\/blockquote>/gi, '');
  return tail.replace(/<p[^>]*>\s*Fonte:[\s\S]*$/i, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function detectBioStatLeak(bioHtml) {
  const body = extractBioNarrativeBody(bioHtml);
  if (!body) return null;
  const m = body.match(BIO_STAT_LEAK_GLOBAL_RX);
  return m ? m[0].trim() : null;
}

/**
 * Valida universalmente um conjunto de documentos (`{ key, doc }`) de qualquer pack v3.
 * @param {Array<{key: string, doc: object}>} docs
 * @param {{ strict?: boolean }} [opts]
 * @returns {Array<{where: string, message: string, severity: 'error'|'warn'}>}
 */
function checkUniversalPackRules(docs, { strict = false } = {}) {
  const issues = [];
  const err = (where, message) => issues.push({ where, message, severity: 'error' });
  const warn = (where, message) => issues.push({ where, message, severity: strict ? 'error' : 'warn' });

  for (const { key, doc } of docs || []) {
    if (!doc) continue;
    const isRootItem = key.startsWith('!items!');
    const isEmbeddedItem = key.startsWith('!actors.items!');
    const isNpc = key.startsWith('!actors!') && doc.type === 'npc';
    const isHazard = key.startsWith('!actors!') && doc.type === 'hazard';
    const name = String(doc.name || '(sem nome)');

    // --- ACTORS ---
    if (isNpc) {
      if (!String(doc.system?.detalhes?.source || '').trim()) {
        warn(name, 'Gate D30 [npc]: system.detalhes.source ausente');
      }
      const walk = doc.system?.attributes?.movement?.walk;
      if (typeof walk !== 'object' || walk === null || typeof walk.base !== 'number' || !Number.isFinite(walk.base)) {
        err(name, 'Gate D29 [npc]: system.attributes.movement.walk deve ser objeto { base: number, bonus: [] }');
      }
      const leak = detectBioStatLeak(doc.system?.detalhes?.biography?.value);
      if (leak) {
        err(name, `Gate D29 [npc]: dado estatístico vazado na biografia ("${leak}")`);
      }
      const bioBody = extractBioNarrativeBody(doc.system?.detalhes?.biography?.value);
      if (bioBody) {
        const dupWord = bioBody.match(/\b([A-ZÀ-Úa-zà-ú]{5,})\s+\1\b/i);
        if (dupWord && !/^(muito|pouco|passo|dia)$/i.test(dupWord[1])) {
          // Só erro em modo estrito (evita falso positivo raro de prosa enfática fora do escopo)
          warn(name, `Gate D29 [npc]: palavra duplicada na biografia ("${dupWord[0]}")`);
        }
        // Gate D31: bloqueia biografias genéricas (boilerplate) e vazamentos de habilidades/parceiros
        if (/catalogad[ao]\s+no\s+Besti[áa]rio\s+de\s+Arton|conhecida\s+nos\s+relatos\s+de\s+exploradores|desafiar\s+grupos\s+inteiros\s+com\s+sua\s+presen[çc]a\s+marcante/i.test(bioBody)) {
          err(name, 'Gate D31 [npc]: biografia genérica (boilerplate) proibida — use descrição narrativa do PDF');
        }
        const abLeak = bioBody.match(/\b(?:Agarrar\s+Aprimorado|Parceiro\s+(?:O|A|Um)\s|Ela\s+aumenta\s+o\s+tamanho|Habilidades\s+dos\s+|Pistoleiro\s+mec[âa]nico|Grifo-rei\s+Grifo-rei|Aranha-[óo]ssea\s+Aranha-[óo]ssea|Falsa\s+vidente\s+Falsa\s+vidente|Grifo\s+celestial\s+Grifo\s+celestial)\b|\((?:Livre|Rea[çc][ãa]o|Padr[ãa]o|Completa|Movimento)(?:[,)\s])/i);
        if (abLeak && !/^Pistoleiro Mec[âa]nico$/i.test(name)) {
          err(name, `Gate D31 [npc]: vazamento de habilidade/parceiro/cabeçalho na biografia ("${abLeak[0]}")`);
        }
        // Gate D31 v3: bloqueia cabeçalho-sombra duplicado genérico (ex.: "Salamandra plebeia Salamandra plebeia", "Vestígio da Vestígio da")
        const dupHeader = bioBody.match(/([A-ZÀ-Ú][a-zà-ú]+(?:\s+[a-zà-ú]+){1,2})\s+\1\b/);
        if (dupHeader) {
          err(name, `Gate D31 [npc]: cabeçalho duplicado na biografia ("${dupHeader[0]}")`);
        }
        // Gate D31 v3: bloqueia bullets de magia/poder, custos PM, fragmentos de regra e início truncado (ex.: Mestre da Feitiçaria Rubra, Falso Vidente)
        const bioRuleLeak = bioBody.match(/•|\b\d+\s*PM\b|\b\d+d\d+(?:\s*[+\-]\s*\d+)?\b|pontos\s+de\s+dano|\bCD\s+\d+\b|vendid[oa]s?\s+com|\d+%\s+de\s+desconto|Pontos\s+de\s+Vida\.\s*\d|\bMestre:\s+seu\s+deslocamento|\bSe\s+falhar,\s+pelas\s+pr[óo]ximas|\bSe\s+houver\s+uma\s+parede\s+ou\s+outro|\bSe\s+acumular\s+uma\s+penalidade/i);
        if (bioRuleLeak && !/^Melhor Amigo\b/i.test(name) && !/^Armadilhas Vivas$/i.test(name)) {
          err(name, `Gate D31 [npc]: bloco de regra/magia/fragmento vazado na biografia ("${bioRuleLeak[0]}")`);
        }
      }
      const resKeys = Object.keys(doc.system?.tracos?.resistencias || {});
      for (const rk of resKeys) {
        if (!VALID_RESIST_KEYS.has(rk)) {
          err(name, `Gate D29 [npc]: chave inválida em tracos.resistencias ("${rk}")`);
        }
      }
      // Gate D31: bloqueia detalhes.tesouro truncado em ponto de milhar (ex.: "valem T$ 1.") ou parêntese aberto
      const tesStr = String(doc.system?.detalhes?.tesouro || '').trim();
      if (tesStr && (/T\$\s*\d{1,3}\.$/.test(tesStr) || /\b(?:vale|valem|CD)\s*$/i.test(tesStr) || ((tesStr.match(/\(/g) || []).length > (tesStr.match(/\)/g) || []).length))) {
        err(name, `Gate D31 [npc]: detalhes.tesouro truncado ("${tesStr}")`);
      }
      // Gate D31: bloqueia vazamento de statblock em attributes.sentidos.custom (ex.: Príncipe Centauro)
      const sentCustom = String(doc.system?.attributes?.sentidos?.custom || '').trim();
      if (sentCustom && /Defesa\s+\d+|Pontos\s+de\s+Vida|Corpo\s+a\s+Corpo|ND\s+\d+|\bCriaturas\b/i.test(sentCustom)) {
        err(name, `Gate D31 [npc]: vazamento de statblock em sentidos.custom ("${sentCustom.slice(0, 80)}")`);
      }
    }

    if (isHazard) {
      const det = doc.system?.detalhes || {};
      if (!det.goal || !det.effects || !det.actions) {
        err(name, 'Gate D29 [hazard]: goal, effects e actions são obrigatórios');
      }
    }

    // --- ITEMS (TODOS OS SUBTIPOS) ---
    if (!isRootItem && !isEmbeddedItem) continue;

    if (doc.type === 'arma') {
      const prop = String(doc.system?.proposito || '');
      const emp = String(doc.system?.empunhadura || '');
      if (prop === 'ataque-a-distancia' || (prop && !VALID_PROPOSITOS.has(prop))) {
        err(name, `Gate D29 [arma]: proposito inválido "${prop}"`);
      }
      if (emp === 'uma-mao') {
        err(name, 'Gate D29 [arma]: empunhadura inválida "uma-mao" (use "uma", "duas" ou "leve")');
      }
      if (isRootItem) {
        const hasDano = Boolean(String(doc.system?.dano || '').trim()) || (Array.isArray(doc.system?.rolls) && doc.system.rolls.length > 0);
        if (!hasDano) err(name, 'Gate D29 [arma]: arma standalone sem dano nem rolls[]');
        const preco = Number(doc.system?.preco ?? 0);
        const espacos = Number(doc.system?.espacos ?? 0);
        if (!Number.isFinite(preco) || preco < 0) err(name, `Gate D29 [arma]: preço inválido (${doc.system?.preco})`);
        if (!Number.isFinite(espacos) || espacos < 0) err(name, `Gate D29 [arma]: espaços inválido (${doc.system?.espacos})`);
      }
      if (/^(?:e|ou|mais)\s+/i.test(name.trim())) {
        err(name, `Gate D29 [arma]: nome inicia com conjunção residual ("${name}")`);
      }
    } else if (doc.type === 'equipamento') {
      if (doc.system?.tipo === 'arma') {
        err(name, 'Gate D29 [equipamento]: system.tipo="arma" proibido (use Item:arma)');
      }
      if (isEmbeddedItem && doc.system?.equipado === true) {
        err(name, 'Gate D29 [equipamento]: equipamento embutido em NPC deve usar equipado=false');
      }
      if (isRootItem) {
        const preco = Number(doc.system?.preco ?? 0);
        const espacos = Number(doc.system?.espacos ?? 0);
        const armPen = Number(doc.system?.armadura?.penalidade ?? 0);
        if (!Number.isFinite(preco) || preco < 0) err(name, `Gate D29 [equipamento]: preço inválido (${doc.system?.preco})`);
        if (!Number.isFinite(espacos) || espacos < 0) err(name, `Gate D29 [equipamento]: espaços inválido (${doc.system?.espacos})`);
        if (doc.system?.armadura && Number.isFinite(armPen) && armPen > 0) {
          err(name, `Gate D29 [equipamento]: system.armadura.penalidade deve ser <= 0 (negativa), recebeu ${armPen}`);
        }
        if (doc.system?.equipado === true) {
          warn(name, 'Gate D29 [equipamento]: equipamento standalone com equipado=true');
        }
      }
    } else if (doc.type === 'consumivel' && isRootItem) {
      const preco = Number(doc.system?.preco ?? 0);
      const qtd = Number(doc.system?.qtd ?? 1);
      const espacos = Number(doc.system?.espacos ?? 0);
      if (!Number.isFinite(preco) || preco < 0) err(name, `Gate D29 [consumivel]: preço inválido (${doc.system?.preco})`);
      if (!Number.isFinite(qtd) || qtd < 1) err(name, `Gate D29 [consumivel]: qtd inválida (${doc.system?.qtd})`);
      if (!Number.isFinite(espacos) || espacos < 0) err(name, `Gate D29 [consumivel]: espaços inválido (${doc.system?.espacos})`);
    } else if (doc.type === 'tesouro' && isRootItem) {
      const preco = Number(doc.system?.preco ?? 0);
      const espacos = Number(doc.system?.espacos ?? 0);
      const descLen = String(doc.system?.description?.value || '').replace(/<[^>]+>/g, '').trim().length;
      if (!Number.isFinite(preco) || preco < 0) err(name, `Gate D29 [tesouro]: preço inválido (${doc.system?.preco})`);
      if (!Number.isFinite(espacos) || espacos < 0) err(name, `Gate D29 [tesouro]: espaços inválido (${doc.system?.espacos})`);
      if (descLen < 10) err(name, `Gate D29 [tesouro]: descrição vazia/muito curta (${descLen} chars)`);
    } else if (doc.type === 'magia') {
      const circ = Number(doc.system?.circulo);
      if (!Number.isFinite(circ) || circ < 1 || circ > 5) err(name, `Gate D29 [magia]: círculo inválido (${doc.system?.circulo})`);
      if (!VALID_SPELL_TYPES.has(String(doc.system?.tipo || ''))) err(name, `Gate D29 [magia]: tipo inválido (${doc.system?.tipo})`);
      if (!VALID_SPELL_SCHOOLS.has(String(doc.system?.escola || ''))) err(name, `Gate D29 [magia]: escola inválida (${doc.system?.escola})`);
    } else if (doc.type === 'poder') {
      if (isEmbeddedItem && /^Habilidades\s+de\s+/i.test(name)) {
        err(name, 'Gate D29 [poder]: poder blob "Habilidades de <Nome>" proibido');
      }
      if (isEmbeddedItem && TRUNCATED_POWER_TITLE_RX.test(name.trim())) {
        err(name, `Gate D29 [poder]: título truncado/corrompido ("${name}")`);
      }
      if (isEmbeddedItem && /^Magias$/i.test(name.trim()) && (strict || String(doc.system?.description?.value || '').includes('•'))) {
        err(name, 'Gate D29 [poder]: poder bruto "Magias" proibido (use Conjuração + magias individuais)');
      }
      if (isEmbeddedItem) {
        const embPlain = String(doc.system?.description?.value || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        const fLeak = embPlain.match(/\b\d{1,3}\s+Criaturas\b|\be\s+ND\s+\d+|\bDefesa\s+\d+\s*,\s*Fort|\bIniciativa\s+[+\-−–]?\d+\s*,\s*Percep|\bPontos\s+de\s+Vida\s+\d+/);
        if (fLeak) {
          err(name, `Gate D31 [poder embutido]: vazamento de rodapé/statblock na descrição ("${fLeak[0]}")`);
        }
      }
      if (isRootItem) {
        const custo = Number(doc.system?.ativacao?.custo || 0);
        const exec = String(doc.system?.ativacao?.execucao || 'passive');
        if (custo > 0 && exec === 'passive') {
          warn(name, `Gate D29 [poder]: custo=${custo} PM com execucao="passive"`);
        }
        if (/^Parceiro:\s+/i.test(name) && (!Array.isArray(doc.effects) || doc.effects.length === 0)) {
          warn(name, 'Gate D29 [poder]: Parceiro sem ActiveEffects por nível');
        }
      }
    } else if (doc.type === 'classe' && isRootItem) {
      if (!Number.isFinite(Number(doc.system?.pvPorNivel)) || !Number.isFinite(Number(doc.system?.pmPorNivel))) {
        err(name, 'Gate D29 [classe]: pvPorNivel e pmPorNivel numéricos são obrigatórios');
      }
    } else if (doc.type === 'race' && isRootItem) {
      const dyn = doc.system?.atributosDinamicos;
      if (!dyn || typeof dyn !== 'object' || typeof dyn.description !== 'string') {
        err(name, 'Gate D29 [race]: atributosDinamicos={ value: {}, description } obrigatório');
      }
    } else if ((doc.type === 'comodo' || doc.type === 'mobilia') && isRootItem) {
      const preco = Number(doc.system?.preco ?? 0);
      if (!Number.isFinite(preco) || preco < 0) err(name, `Gate D29 [${doc.type}]: preço inválido (${doc.system?.preco})`);
    }
  }

  // Gate D30: integridade de aprimoramentos e descrições em magias standalone
  const effByItemId = new Map();
  for (const { key, doc } of docs || []) {
    if (key.startsWith('!items.effects!') && doc) {
      const itemId = key.split('!')[2]?.split('.')[0];
      if (!itemId) continue;
      if (!effByItemId.has(itemId)) effByItemId.set(itemId, []);
      effByItemId.get(itemId).push(doc);
    }
  }
  for (const { key, doc } of docs || []) {
    if (!key.startsWith('!items!') || !doc || doc.type !== 'magia') continue;
    const spName = String(doc.name || '(sem nome)');
    const onUseEffs = (effByItemId.get(doc._id) || []).filter((e) => e.flags?.tormenta20?.onuse === true || e.system?.onuse === true);
    const sysApr = Array.isArray(doc.system?.aprimoramentos) ? doc.system.aprimoramentos : [];
    const plain = String(doc.system?.description?.value || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (onUseEffs.length > 0 && sysApr.length === 0 && /\+\d+\s*PM\b|\bTruque\s*:/i.test(plain)) {
      err(spName, 'Gate D30 [magia]: possui aprimoramentos no texto e efeitos onuse mas system.aprimoramentos está vazio');
    }
    if (sysApr.length > 0 && !/\+\d+\s*PM\b|\bTruque\s*:/i.test(plain)) {
      err(spName, 'Gate D30 [magia]: possui system.aprimoramentos mas description.value omite os aprimoramentos');
    }
    for (const e of onUseEffs) {
      if (e.flags?.tormenta20?.tormenta20) {
        err(spName, `Gate D30 [magia]: efeito onuse "${String(e.name || '').slice(0, 50)}" contém flags.tormenta20.tormenta20 aninhado`);
      }
      if (!String(e.description || '').trim()) {
        warn(spName, `Gate D30 [magia]: efeito onuse "${String(e.name || '').slice(0, 50)}" sem e.description`);
      }
    }
  }

  // Gate D30: consumíveis standalone com dados acionáveis de dano/cura/perda precisam de rolls[]
  for (const { key, doc } of docs || []) {
    if (!key.startsWith('!items!') || !doc || doc.type !== 'consumivel') continue;
    const rolls = Array.isArray(doc.system?.rolls) ? doc.system.rolls : [];
    if (rolls.length === 0 && inferDamageAndHealRolls(doc).length > 0) {
      warn(String(doc.name || '(sem nome)'), 'Gate D30 [consumivel]: descrição possui dano/cura/perda em dados mas system.rolls[] está vazio');
    }
  }

  // Gate D32: higiene small-caps (Jambô PDFs sem espaço) e cabeçalhos corridos em `detalhes.movimento`
  for (const { key, doc } of docs || []) {
    if (!doc) continue;
    const nm = String(doc.name || '(sem nome)');
    if (key.startsWith('!actors!') && doc.type === 'npc') {
      const movTxt = String(doc.system?.detalhes?.movimento || '');
      if (RUNNING_HEADERS_RX.test(movTxt)) {
        RUNNING_HEADERS_RX.lastIndex = 0;
        err(nm, `Gate D32 [npc]: cabeçalho corrido vazado em detalhes.movimento ("${movTxt.slice(0, 60)}")`);
      }
      RUNNING_HEADERS_RX.lastIndex = 0;
      const scMov = detectSmallCapsLeak(movTxt);
      if (scMov) err(nm, `Gate D32 [npc]: vazamento small-caps em detalhes.movimento ("${scMov}")`);
    } else if (key.startsWith('!actors.items!') && doc.type === 'poder') {
      const scName = detectSmallCapsLeak(nm);
      if (scName) err(nm, `Gate D32 [poder embutido]: vazamento small-caps no nome ("${scName}")`);
      const plainDesc = String(doc.system?.description?.value || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const scDesc = detectSmallCapsLeak(plainDesc);
      if (scDesc) warn(nm, `Gate D32 [poder embutido]: vazamento small-caps na descrição ("${scDesc}")`);
    }
  }

  return issues;
}

/**
 * Infere a execução canônica de um poder com custo > 0 a partir do seu texto oficial.
 * Usado pelos builders quando um poder ainda está marcado como `passive` com `custo > 0`.
 */
function inferPowerExecucao(descHtml) {
  const txt = String(descHtml || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase();
  if (/a[çc][ãa]o\s+completa/.test(txt)) return 'full';
  if (/a[çc][ãa]o\s+de\s+movimento/.test(txt)) return 'move';
  if (/a[çc][ãa]o\s+padr[ãa]o/.test(txt)) return 'action';
  if (/a[çc][ãa]o\s+livre/.test(txt)) return 'free';
  if (/\brea[çc][ãa]o\b|quando\s+(?:voc[êe]\s+)?(?:sofre|recebe|faz|ataca|acerta|erra|lan[çc]a|usa|falha|passa|entra|sofrer)|ao\s+(?:usar|fazer|lan[çc]ar|sofrer|acertar|errar|receber)|sempre\s+que/.test(txt)) return 'reaction';
  return 'free';
}

const DAMAGE_TYPE_PATTERNS = [
  ['acido', /\b[áa]cid[oa]\b/i],
  ['eletricidade', /\beletric(?:idade|o)\b/i],
  ['essencia', /\bess[êe]ncia\b/i],
  ['fogo', /\bfogo\b|\bchamas\b/i],
  ['frio', /\bfrio\b|\bgelo\b|\bg[ée]lid[oa]\b/i],
  ['luz', /\bluz\b|\bsagrad[oa]\b/i],
  ['psiquico', /\bps[íi]quic[oa]\b|\bmental\b/i],
  ['trevas', /\btrevas\b|\bnecr[óo]tic[oa]\b|\bprofan[oa]\b/i],
  ['perfuracao', /\bperfura[çc][ãa]o\b|\bperfurante\b/i],
  ['corte', /\bcorte\b|\bcortante\b/i],
  ['impacto', /\bimpacto\b|\bcontundente\b/i]
];

function inferDamageType(snippet) {
  for (const [key, rx] of DAMAGE_TYPE_PATTERNS) {
    if (rx.test(snippet)) return key;
  }
  return 'dano';
}

/**
 * Infere rolagens canônicas (`tormenta20 1.5.015`) para consumíveis e poderes embutidos
 * que descrevem dano, cura, perda de PV ou perda/recuperação de PM em dados mas ainda
 * possuem `system.rolls` vazio.
 *
 * Conservadora por projeto: ignora `Parceiro:`, durações (`1d4 rodadas`, `1d10 dias`),
 * invocações (`2d6 serpentes`) e reduções de dano (`reduzido em –1d6`).
 *
 * @param {object} doc Documento Item (`consumivel` ou `poder`)
 * @returns {Array<object>} Array de rolls (vazio se não houver fórmula acionável)
 */
function inferDamageAndHealRolls(doc) {
  if (!doc || (doc.type !== 'consumivel' && doc.type !== 'poder')) return [];
  const name = String(doc.name || '');
  if (/^Parceiro\b/i.test(name)) return [];
  const plain = String(doc.system?.description?.value || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[−–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain || !/\b\d+d\d+\b/i.test(plain)) return [];

  // 1) Ignorar descrições que só citam tempo, redução ou invocação de criaturas
  const mkRoll = (idx, label, formula, rollType, dmgType) => ({
    name: label,
    key: `dano${idx}`,
    type: rollType,
    parts: [[formula.replace(/\s+/g, ''), dmgType, '']],
    adaptavel: '',
    versatil: ''
  });

  const rolls = [];
  const seen = new Set();
  const pushUnique = (label, formula, rollType, dmgType) => {
    const cleanF = formula.replace(/\s+/g, '').replace(/^\+/, '');
    const sig = `${rollType}:${dmgType}:${cleanF}`;
    if (seen.has(sig)) return;
    seen.add(sig);
    rolls.push(mkRoll(rolls.length, label, cleanF, rollType, dmgType));
  };

  // Poções / cura / recuperação de PV ou PM
  for (const m of plain.matchAll(/(?:cura(?:m|r)?|recupera(?:m|r)?|restaura(?:m|r)?)\s+(\+?\d+d\d+(?:\s*\+\s*\d+)?)\s*(pontos?\s+de\s+mana|pontos?\s+de\s+vida|\bPM\b|\bPV\b)?/gi)) {
    const unit = String(m[2] || '').toLowerCase();
    const isPm = /\bpm\b|mana/.test(unit);
    if (isPm) pushUnique('Recuperação de PM', m[1], 'dano', 'curapm');
    else pushUnique('Cura', m[1], 'dano', 'curapv');
  }

  // Perda de PV ou PM
  for (const m of plain.matchAll(/(?:perde(?:m|r)?)\s+(\d+d\d+(?:\s*\+\s*\d+)?)\s*(?:pontos?\s+de\s+)?(PV|pontos?\s+de\s+vida|PM|pontos?\s+de\s+mana)/gi)) {
    const unit = String(m[2] || '').toLowerCase();
    if (/\bpm\b|mana/.test(unit)) {
      pushUnique('Perda de PM', m[1], 'formula', '');
    } else {
      pushUnique('Perda de PV', m[1], 'dano', 'perda');
    }
  }

  // Dano direto (causa/causando/sofre/sofrem/mais XdY [pontos de] dano [de TIPO])
  for (const m of plain.matchAll(/(?:causa(?:m|r|ndo)?|sofre(?:m|r)?|\bmais)\s+\+?(\d+d\d+(?:\s*\+\s*\d+)?)\s*(?:pontos?\s+de\s+dano(?:\s+(?:de\s+)?([a-zà-ú]+))?|\bde\s+dano(?:\s+(?:de\s+)?([a-zà-ú]+))?)/gi)) {
    const afterStart = (m.index || 0);
    const context = plain.slice(Math.max(0, afterStart - 25), afterStart + m[0].length + 25);
    if (/reduzid[oa]\s+em|dano\s+de\s+queda\s+que\s+voc[êe]\s+sofre\s+[ée]\s+reduzid/i.test(context)) continue;
    const rawType = String(m[2] || m[3] || '');
    const dmgType = inferDamageType(rawType || context);
    const label = dmgType === 'dano' ? 'Dano' : `Dano (${rawType || dmgType})`;
    pushUnique(label, m[1], 'dano', dmgType);
  }

  // Caso especial: "dano ... +1d6" ou "em chamas (1d6)" para itens/poderes que mencionam só "sofre XdY" sem "dano"
  if (rolls.length === 0) {
    for (const m of plain.matchAll(/(?:causa(?:m|ndo)?|sofre(?:m)?)\s+\+?(\d+d\d+(?:\s*\+\s*\d+)?)\b(?!\s*(?:rodadas?|dias?|horas?|minutos?|meses?|metros?|m\b|q\b|serpentes?|animais?|criaturas?|x\s*\d))/gi)) {
      const ctx = plain.slice(Math.max(0, (m.index || 0) - 20), (m.index || 0) + m[0].length + 30);
      if (/reduzid[oa]\s+em|arremessa|deslocamento|rodadas?|dias?|horas?|minutos?|pm\b/i.test(ctx)) continue;
      if (/pv\b|pontos?\s+de\s+vida|veneno|chamas|fogo|ácido|acido|frio|trevas|luz|dano/i.test(ctx)) {
        const isVeneno = /veneno|pe[çc]onha|cicuta|p[óo]\s+de\s+lich/i.test(`${name} ${ctx}`);
        if (isVeneno) pushUnique('Perda de PV', m[1], 'dano', 'perda');
        else pushUnique('Dano', m[1], 'dano', inferDamageType(`${name} ${ctx}`));
      }
    }
  }

  return rolls;
}

module.exports = {
  BIO_STAT_LEAK_GLOBAL_RX,
  TRUNCATED_POWER_TITLE_RX,
  VALID_RESIST_KEYS,
  extractBioNarrativeBody,
  detectBioStatLeak,
  inferPowerExecucao,
  inferDamageAndHealRolls,
  checkUniversalPackRules
};
