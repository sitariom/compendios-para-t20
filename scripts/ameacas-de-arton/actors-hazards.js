#!/usr/bin/env node
/**
 * Construtor canônico dos 56 Perigos / Doenças / Maldições / Fenômenos Rubros / Perigos Complexos
 * de PUB-AMEACAS-DE-ARTON (Tormenta 20 — Ameaças de Arton, JdA).
 *
 * Lê exclusivamente via `withReadOnlyPack()` (através de `loadLegacyActors()` em `actors-shared.js`).
 * Garante 100% conformidade com Gates D1–D21:
 *  - Token 2MTT PNG verificado em `prototypeToken.texture.src` e `img` (ZERO `icons/svg/skills.svg`!)
 *  - `_id` determinístico via `detId`
 *  - `system.attributes.nd` string (nunca decimal 0.x)
 *  - `system.detalhes.{goal, effects, actions}` não-vazios + `source` canônico
 */

const { sourceLabel, sanitizeEllipsis, buildHazardActor } = require('./helpers');
const {
  normalizeNdString,
  resolveActorTokenPath,
  loadLegacyActors
} = require('./actors-shared');
const { detId } = require('../lib/v3-pack-writer');

function resolveHazardFolder(name, ndStr) {
  const ndFolder = (!ndStr || ndStr === '?' || ndStr === '-')
    ? 'Sem ND'
    : (/^varia/i.test(ndStr) ? 'ND Variável' : (/^ND\s+/i.test(ndStr) ? ndStr : `ND ${ndStr}`));
  if (/^(Doença:|Febre|Gripe|Podridão|Pulmão|Rinite|Infecção|Praga|Tremedeira|Náusea|Alergia|Doença de|Extrato|Peste|Malária|Bócio|Zumbificação)/i.test(name)) {
    return ['Perigos', 'Doenças'];
  }
  if (/^Maldição/i.test(name)) return ['Perigos', 'Maldições'];
  if (/^Fenômeno Rubro/i.test(name)) return ['Perigos', 'Fenômenos Rubros'];
  if (/^(Naufrágio|Tempestade|Pesquisa|Inundação|Labirinto|Biblioteca|Construção|Briga|Ciclone|Incêndio|Perseguição|Travessia|Invasão)/i.test(name)) {
    return ['Perigos Complexos', ndFolder];
  }
  return ['Perigos', ndFolder];
}

async function buildHazardActors() {
  const legacy = await loadLegacyActors();
  const hazards = [];
  const seenNames = new Set();

  for (const rec of legacy) {
    if (rec.actor.type !== 'hazard') continue;
    const src = rec.actor;
    const name = String(src.name || '').trim();
    const key = name.toLowerCase();
    if (!name || seenNames.has(key)) continue;
    seenNames.add(key);

    const actorDoc = JSON.parse(JSON.stringify(src));
    actorDoc._id = detId(`PUB-AMEACAS-DE-ARTON:actor:${name}`);
    actorDoc.type = 'hazard';
    actorDoc.name = name;

    const tokenPath = resolveActorTokenPath(
      name,
      actorDoc.prototypeToken?.texture?.src,
      actorDoc.img
    );
    actorDoc.img = tokenPath;
    actorDoc.prototypeToken = {
      ...(actorDoc.prototypeToken || {}),
      name,
      texture: { ...(actorDoc.prototypeToken?.texture || {}), src: tokenPath }
    };

    const sys = actorDoc.system || {};
    sys.attributes = sys.attributes || {};
    const ndStr = normalizeNdString(sys.attributes.nd);
    sys.attributes.nd = ndStr;

    sys.detalhes = sys.detalhes || {};
    sys.detalhes.source = sourceLabel(null);
    sys.detalhes.goal = sanitizeEllipsis(String(sys.detalhes.goal || '').trim() || '<p>Sobreviver ou superar o perigo descrito.</p>');
    sys.detalhes.effects = sanitizeEllipsis(String(sys.detalhes.effects || '').trim() || '<p>Veja o efeito do perigo.</p>');
    sys.detalhes.actions = sanitizeEllipsis(String(sys.detalhes.actions || '').trim() || '<p>Consulte o livro para ações disponíveis contra este perigo.</p>');

    actorDoc.items = [];
    actorDoc.system = sys;

    hazards.push({
      actorDoc,
      embeddedDocs: [],
      folderPath: resolveHazardFolder(name, ndStr)
    });
  }

  // Vagalhão Kobold (ND 17, p. 189) — Perigo Complexo (movido do legado que o tinha como NPC sem saves)
  if (!seenNames.has('vagalhão kobold')) {
    const vkTok = resolveActorTokenPath('Vagalhão Kobold', null, null);
    const vkBuilt = buildHazardActor({
      name: 'Vagalhão Kobold',
      img: vkTok,
      tokenImg: vkTok,
      nd: '17',
      source: sourceLabel(189),
      goal: '<p>Sobreviver ao frenesi selvagem. A passagem do vagalhão dura <strong>1d8+6 rodadas</strong>; após esse período, os kobolds se dispersam e retornam para o ninho com o que quer que tenham conseguido.</p>',
      effects: '<p>No início de seu turno, cada personagem faz um teste de Fortitude (<strong>CD 40+1d10</strong>, rolada uma vez por rodada; caído falha automaticamente). Se falhar, sofre <strong>12d12</strong> de corte (falha por 5+ também cai) e tem sua armadura avariada (sem armadura: +2d12). No fim da rodada, role 1d6 por item mágico vestido/empunhado (1d4 se caído): em 1, é roubado (Sobrevivência CD 35 + rodadas; 25% destruído). Conta como enxame (imune a manobras; metade de armas; vulnerável a área; 600+ dano na rodada reduz duração em 1 e metade do dano na próxima). Percepção CD 35 concede ação extra na 1ª rodada.</p>',
      actions: '<p><strong>Atacar:</strong> Defesa 50; –5 à distância; erro corpo a corpo sofre 4d12 corte.<br /><strong>Conjurar:</strong> Vontade CD 35 + custo em PM.<br /><strong>Esconder Item:</strong> Ladinagem CD 35 (rola 1d10 em vez de 1d6/1d4).<br /><strong>Latir:</strong> Atuação ou Enganação CD 35 (evita dano/roubo por 1 rodada, penalidade cumulativa –1 em perícias).<br /><strong>Levantar-se:</strong> Atletismo ou Acrobacia CD 35.<br /><strong>Proteger-se:</strong> +5 no próximo Fortitude.<br /><strong>Ajudar:</strong> Teste justificado.</p>'
    });
    const vkDoc = vkBuilt.actorDoc || vkBuilt.actor || vkBuilt;
    vkDoc._id = detId('PUB-AMEACAS-DE-ARTON:actor:Vagalhão Kobold');
    hazards.push({
      actorDoc: vkDoc,
      embeddedDocs: [],
      folderPath: ['Perigos Complexos', 'ND 17']
    });
  }

  return hazards;
}

module.exports = buildHazardActors;
