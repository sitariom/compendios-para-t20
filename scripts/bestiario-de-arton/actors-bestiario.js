#!/usr/bin/env node
/**
 * Constrói todos os 183 atores canônicos de PUB-BESTIARIO-DE-ARTON (v3.8.0):
 *   - 181 criaturas do Apêndice B (ND 1/4 a ND S), com overrides PDF-verificados e Errata p. 190
 *   - 1 variante Chefe Final: Ankhenaten (Chefe Final — Mestra da Fonte) (Baú Secreto, p. 1)
 *   - 1 Perigo Complexo (Actor:hazard): Briga de Taverna (p. 130)
 *
 * Total conformidade com OpenSpec (Regras 1–44, Gates D1–D27) & `tormenta20 1.5.015`:
 *   - Perícias: `outros = target - meionivel - atr - (treinado ? treino : 0)` (Regra 4)
 *   - Resistências & Imunidades estruturadas em `system.tracos.resistencias` (13 chaves) + `ic.value`
 *   - Armas via `buildWeaponAttack()` c/ `bonusDano`, `extraDano`, `ataques`, `proposito` (`corpo-a-corpo`/`disparo`/`arremesso`)
 *   - Habilidades atômicas individuais (`Item:poder`) — ZERO blobs `"Habilidades de <Nome>"`
 *   - Magias canônicas embutidas (`Item:magia`) via `spell-library.js` (Gate D18 limpo)
 *   - Biografias dupla voz 100% únicas (#800000 + #006400 sem travessão + lore completa do PDF + Fonte:)
 *   - Pastas `<Categoria> → ND X` (`depth 2 <= 3`) e tokens PNG quadrados `2mtt/` (Gate D24 estrito)
 */

const fs = require('fs');
const path = require('path');
const {
  ICONS,
  safeIcon,
  T,
  detId,
  sanitizeText,
  escapeHtml,
  sourceLabel,
  loadExtracao,
  stripRedundantSpeedText,
  buildNpcActor,
  buildHazardActor,
  buildWeaponAttack,
  buildSpecialPower,
  buildSpellItem,
  buildActiveEffect,
  buildItem,
  buildCanonicalBiography
} = require('./helpers');
const { findSpell } = require('../spell-library');
const { resolveBestiarioToken } = require('./actor-tokens');
const { PARCEIROS_A2 } = require('./items-parceiros-chefes');
const {
  NATUREZAS_PESADELO,
  PESADELO_PRIMORDIAL_DESC,
  CAUDAS_BY_TIER,
  MESTRE_BASE,
  NAMED_MESTRES_PESADELO,
  JUDARA_DATA
} = require('./pesadelos-data');
const {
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
} = require('./parse-bestiario-utils');
const { getActorVoice } = require('./actor-voices');

const MATERIAL_ID = 'PUB-BESTIARIO-DE-ARTON';

const ERRATA_SUBTYPE = [
  [/^grifilho$/i, 'Animal', ''],
  [/^nogg$/i, 'Construto', ''],
  [/^khelk['’]kar/i, 'Monstro', 'khelk’kar'],
  [/^l[âa]mia|^ankhenaten/i, 'Monstro', 'lâmia'],
  [/^salamandra/i, 'Espírito', 'salamandra']
];

const PARCEIRO_BY_NAME = new Map(
  PARCEIROS_A2.map((p) => [p.name.toLowerCase().replace(/[’']/g, "'"), p])
);

const INTRINSIC_SKILLS = new Set(['inic', 'perc', 'fort', 'refl', 'vont']);


function resolveCategory(name, typeLabel, isBoss = false) {
  if (isBoss) return 'Chefes Finais';
  const t = String(typeLabel || 'Monstro').toLowerCase();
  if (/animal/.test(t)) return 'Animais';
  if (/construto/.test(t)) return 'Construtos & Engenhômatos';
  if (/esp[íi]rito/.test(t)) return 'Espíritos & Aspectos';
  if (/humanoide/.test(t)) return 'Humanoides';
  if (/morto/.test(t)) return 'Mortos-Vivos';
  return 'Monstros';
}

function mapSystemType(typeLabel) {
  const t = String(typeLabel || 'Monstro').toLowerCase();
  if (/animal/.test(t)) return 'ani';
  if (/construto/.test(t)) return 'con';
  if (/esp[íi]rito/.test(t)) return 'esp';
  if (/humanoide/.test(t)) return 'hum';
  if (/morto/.test(t)) return 'mor';
  return 'mon';
}

function buildOneNpc(entry, pagesByNum, { isBoss = false } = {}) {
  let typeLabel = entry.typeLabel || 'Monstro';
  let subtype = '';
  for (const [rx, tFix, subFix] of ERRATA_SUBTYPE) {
    if (rx.test(entry.name)) {
      typeLabel = tFix;
      if (subFix) subtype = subFix;
    }
  }
  const sysType = mapSystemType(typeLabel);
  const ndStr = String(entry.nd || '1').trim();
  const ndNum = ndToNumber(ndStr);
  const meionivel = Math.floor(ndNum / 2);
  const treino = treinoByNd(ndNum);

  const atr = {
    for: Number(entry.atributos?.for ?? 2),
    des: Number(entry.atributos?.des ?? 1),
    con: Number(entry.atributos?.con ?? 2),
    int: Number(entry.atributos?.int ?? -2),
    sab: Number(entry.atributos?.sab ?? 0),
    car: Number(entry.atributos?.car ?? -1)
  };
  const defTotal = Number(entry.def ?? Math.max(12, 12 + Math.round(ndNum * 2)));
  const pv = Math.max(1, Number(entry.pv ?? Math.round(10 + ndNum * 15)));
  const pm = Math.max(0, Number(entry.pm ?? 0));
  const fort = Number(entry.fort ?? Math.round(meionivel + atr.con + treino));
  const refl = Number(entry.refl ?? Math.round(meionivel + atr.des + treino));
  const vont = Number(entry.vont ?? Math.round(meionivel + atr.sab + treino));
  const inic = Number(entry.inic ?? (meionivel + atr.des + treino));
  const perc = Number(entry.perc ?? (meionivel + atr.sab + treino));
  const mov = parseMovementObject(entry.movimentoRaw);
  if (/incorp[óo]reo/i.test(entry.resistText || '') && mov.fly.base > 0) mov.hover = true;
  const movNote = stripRedundantSpeedText(entry.movimentoRaw || '');
  const tokRel = resolveBestiarioToken(entry.name, typeLabel);
  const tokImg = T(tokRel);

  const casterAtr = (atr.int >= atr.sab && atr.int >= atr.car)
    ? 'int'
    : (atr.sab >= atr.car ? 'sab' : 'car');
  const bestMental = Math.max(atr.int, atr.sab, atr.car, 0);

  // Tenta extrair a CD real do texto das habilidades; override explícito em `entry.cd`; fallback canônico para conjuradores
  const cdTextM = String(entry.abilitiesRaw || '').match(/\bCD\s+(\d{2})\b/);
  const cd = Number(entry.cd) > 0
    ? Number(entry.cd)
    : (cdTextM ? Number(cdTextM[1]) : (pm > 0 ? Math.max(12, 10 + Math.floor(ndNum) + bestMental) : 0));

  // Resistências e Imunidades estruturadas + verbatim
  const resistTextClean = sanitizeText(entry.resistText || '');
  const { resistencias: resistStruct, icValue } = parseResistancesAndIc(resistTextClean);

  const equipText = /saedius caecilianus/i.test(entry.name)
    ? String(entry.equipamentoRaw || '').replace(/(?<!gl[áa]dio\s)\bcerteiro\b/i, 'gládio certeiro')
    : (entry.equipamentoRaw || '');

  // Dupla voz 100% única + lore completa re-extraída do PDF (ZERO statblock dump)
  const { quote, obs } = getActorVoice(entry, typeLabel, sysType, subtype);
  const escActorName = entry.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rawLore = extractCompleteLore(entry, pagesByNum) ||
    `é uma ameaça do tipo ${subtype ? `${typeLabel} (${subtype})` : typeLabel} catalogada no Bestiário de Arton (ND ${ndStr}), conhecida nos relatos de exploradores por desafiar grupos inteiros com sua presença marcante, seus instintos implacáveis e seu estilo próprio de combate em Arton.`;
  const loreText = rawLore.replace(new RegExp(`^(?:${escActorName}\\s+)+`, 'i'), '').trim();
  const srcText = isBoss
    ? 'Tormenta 20 — Bestiário de Arton (JdA), Baú Secreto, p. 1'
    : sourceLabel(entry.bookPage);

  const bio = buildCanonicalBiography({
    nome: entry.name,
    citacao: escapeHtml(quote),
    citacaoAutor: entry.name,
    observador: escapeHtml(obs),
    observadorAutor: 'Grunk Ferroforja',
    observadorCargo: 'Goblin Escriba',
    descricao: loreText,
    fonte: escapeHtml(srcText)
  });

  const built = buildNpcActor({
    name: entry.name,
    nd: ndStr,
    img: tokImg,
    tokenTexture: tokImg,
    tamanho: entry.size || 'med',
    tipoMonstro: sysType,
    raca: subtype || typeLabel,
    attributes: {
      pv: { value: pv, max: pv },
      pm: { value: pm, max: pm },
      defesa: { value: defTotal }
    },
    cd,
    atributos: atr,
    resistenciasTexto: resistTextClean,
    sentidos: entry.senses || '',
    tesouro: entry.tesouroRaw || 'Nenhum',
    equipamento: sanitizeText(equipText),
    biography: bio
  });

  const doc = built.actorDoc;
  doc._id = detId(`${MATERIAL_ID}:actor:${entry.name}`);
  doc.system.detalhes.source = srcText;
  doc.system.detalhes.tipo = sysType;
  doc.system.detalhes.raca = subtype || typeLabel;
  doc.system.detalhes.movimento = movNote;
  doc.system.detalhes.resistencias = resistTextClean;
  doc.system.detalhes.equipamento = sanitizeText(equipText);
  doc.system.detalhes.biography = { value: bio, public: '' };
  doc.system.attributes.movement = mov;
  doc.prototypeToken.texture.src = tokImg;
  doc.system.attributes.nd = ndStr;
  doc.system.attributes.cd = cd;
  doc.system.attributes.defesa.value = defTotal;
  doc.system.attributes.defesa.base = defTotal - atr.des;
  doc.system.attributes.defesa.outros = 0;

  for (const ak of ['for', 'des', 'con', 'int', 'sab', 'car']) {
    doc.system.atributos[ak].value = atr[ak];
    doc.system.atributos[ak].base = atr[ak];
  }

  // Resistências e imunidades estruturadas (13 chaves oficiais, Gate D25 limpo)
  doc.system.tracos.resistencias = resistStruct;
  doc.system.tracos.ic = {
    value: icValue,
    custom: ''
  };

  // Armas embutidas canônicas (`buildWeaponAttack`)
  const melee = parseAttacksCanonical(entry.cacRaw, false, entry.name, quote);
  const ranged = parseAttacksCanonical(entry.distRaw, true, entry.name, quote);
  const allAtks = [...melee, ...ranged];

  // Perícias canônicas (Regra 4: outros = target - meionivel - atr - treino)
  const trainedSkillTargets = new Map();
  trainedSkillTargets.set('inic', inic);
  trainedSkillTargets.set('perc', perc);
  trainedSkillTargets.set('fort', fort);
  trainedSkillTargets.set('refl', refl);
  trainedSkillTargets.set('vont', vont);
  for (const a of allAtks) {
    trainedSkillTargets.set(a.skillKey, a.atkBonus);
  }
  if (entry.skills && typeof entry.skills === 'object') {
    for (const [sk, val] of Object.entries(entry.skills)) {
      if (Number.isFinite(Number(val))) trainedSkillTargets.set(sk, Number(val));
    }
  }

  for (const [sk, skObj] of Object.entries(doc.system.pericias || {})) {
    if (!skObj || typeof skObj !== 'object') continue;
    const atrKey = skObj.atributo || 'des';
    const atrVal = Number(doc.system.atributos?.[atrKey]?.value ?? 0);
    if (trainedSkillTargets.has(sk)) {
      const calc = calcNpcSkill(trainedSkillTargets.get(sk), meionivel, atrVal, true, treino);
      skObj.treinado = true;
      skObj.value = calc.value;
      skObj.outros = calc.outros;
    } else if (INTRINSIC_SKILLS.has(sk)) {
      const calc = calcNpcSkill(skObj.value ?? (meionivel + atrVal + treino), meionivel, atrVal, true, treino);
      skObj.treinado = true;
      skObj.value = calc.value;
      skObj.outros = calc.outros;
    } else {
      skObj.treinado = false;
      skObj.outros = 0;
      skObj.value = meionivel + atrVal;
    }
  }

  const embedded = [];
  const itemIds = [];
  const addEmbedded = (itemDoc, keySuffix, rawEffects = []) => {
    itemDoc._id = detId(`${MATERIAL_ID}:actor:${entry.name}:item:${keySuffix}:${itemIds.length}`);
    const effIds = [];
    for (const ef of rawEffects) {
      const effId = detId(`${MATERIAL_ID}:actor:${entry.name}:eff:${itemDoc._id}:${ef.name}:${effIds.length}`);
      ef._id = effId;
      ef.origin = `Actor.${doc._id}.Item.${itemDoc._id}`;
      effIds.push(effId);
      embedded.push({
        typePath: '!actors.items.effects!',
        key: `!actors.items.effects!${doc._id}.${itemDoc._id}.${effId}`,
        doc: ef
      });
    }
    itemDoc.effects = effIds;
    itemIds.push(itemDoc._id);
    embedded.push({ typePath: '!actors.items!', key: `!actors.items!${doc._id}.${itemDoc._id}`, doc: itemDoc });
  };

  for (const a of allAtks) {
    a.doc.system.source = srcText;
    addEmbedded(a.doc, a.doc.name);
  }

  // Traço Parceiro / Montaria / Familiar (paridade bidirecional Gate D20)
  const pMatch = PARCEIRO_BY_NAME.get(entry.name.toLowerCase().replace(/[’']/g, "'"));
  if (pMatch) {
    const pItem = buildItem({
      name: `Parceiro: ${pMatch.name}`,
      type: 'poder',
      img: safeIcon(pMatch.img, ICONS.natureza),
      description: pMatch.desc,
      system: {
        tipo: 'geral',
        subtipo: 'geral',
        ativacao: { execucao: 'passive', custo: 0, qtd: '', condicao: '', especial: '' },
        chatFlavor: makeFlavorHtml(quote, `${entry.name} oferece seus benefícios como parceiro.`),
        tags: ['Bestiário de Arton', 'Parceiro', 'Tabela A-2'],
        source: sourceLabel(pMatch.page)
      }
    });
    addEmbedded(pItem, 'parceiro');
  }

  // Habilidades atômicas individuais (ZERO blob "Habilidades de <Nome>")
  const isSpecialPesadelo = /^(Judara, Soberana dos Pesadelos|Mestre do Pesadelo|Arquean, Mestre do Pesadelo|Zulfahar, Mestre do Pesadelo|Daennya, Mestra do Pesadelo|Tolzir, Mestre do Pesadelo)/.test(entry.name);
  const atomicPowers = isSpecialPesadelo ? [] : splitAtomicAbilities(entry.abilitiesRaw, entry.name, quote);
  for (const pDoc of atomicPowers) {
    if (pDoc.name === 'Montaria Feérica' && /\balce\b/i.test(pDoc.system?.description?.value || '')) {
      pDoc.name = 'Montaria Feérica (Alce)';
    }
    pDoc.system.source = srcText;
    addEmbedded(pDoc, `poder:${pDoc.name}`);
  }

  // Magias canônicas embutidas via spell-library.js (Gate D18 limpo + ActiveEffects/onuse)
  const embeddedSpells = isSpecialPesadelo ? [] : extractEmbeddedSpells(entry.abilitiesRaw, entry.name, casterAtr, quote);
  for (const { doc: sDoc, effects: sEffects } of embeddedSpells) {
    sDoc.system.source = srcText;
    addEmbedded(sDoc, `magia:${sDoc.name}`, sEffects);
  }

  const addCanonicalSpell = (spellName, pmCost) => {
    const sp = findSpell(spellName);
    if (!sp) return;
    const baseDesc = String(sp.description || sp.system?.description?.value || `<p>Magia canônica ${spellName}.</p>`).replace(/\bCD\s*\d+/gi, 'CD da magia');
    const sDoc = buildSpellItem({
      name: sp.name,
      img: safeIcon(sp.img || ICONS.magia, ICONS.magia),
      circulo: Number(sp.circulo || 1),
      tipo: ['arc', 'div', 'uni'].includes(sp.tipo) ? sp.tipo : 'arc',
      escola: ['abj', 'adv', 'con', 'enc', 'evo', 'ilu', 'nec', 'tra'].includes(sp.escola) ? sp.escola : 'ilu',
      execucao: sp.execucao || sp.ativacao?.execucao || 'action',
      alcance: sp.alcance || 'short',
      alvo: sp.alvo || '',
      area: sp.area || '',
      efeito: sp.efeito || '',
      duracao: sp.duracao || 'inst',
      resistencia: { txt: String(sp.resistencia?.txt || '').replace(/\bCD\s*\d+/gi, 'CD da magia'), pericia: '', atributo: 'car', bonus: 0 },
      description: baseDesc.startsWith('<') ? baseDesc : `<p>${escapeHtml(baseDesc)}</p>`
    });
    sDoc.system.ativacao.custo = pmCost ?? sDoc.system.ativacao.custo;
    sDoc.system.rolls = Array.isArray(sp.rolls) ? sp.rolls : [];
    sDoc.system.source = srcText;
    sDoc.system.chatFlavor = makeFlavorHtml(quote, `${entry.name} manifesta ${sp.name}.`);
    const sEffects = (Array.isArray(sp.effects) ? sp.effects : []).map((ef) =>
      buildActiveEffect({
        name: ef.name || sp.name,
        img: safeIcon(ef.img && !String(ef.img).includes('icons/svg/') ? ef.img : sDoc.img, sDoc.img),
        disabled: ef.disabled ?? true,
        transfer: false,
        origin: sp.name,
        description: String(ef.description || '').replace(/\bCD\s*\d+/gi, 'CD da magia'),
        changes: Array.isArray(ef.changes) ? ef.changes : [],
        flags: ef.flags || { tormenta20: { onuse: true, self: true, custo: '' } }
      })
    );
    addEmbedded(sDoc, `magia:${sp.name}`, sEffects);
  };

  const addTailSet = (tierKey, mainPowerName, mainDesc) => {
    const cfg = CAUDAS_BY_TIER[tierKey];
    if (!cfg) return;
    // Marca pontaria como treinada para Cauda-espinho (disparo)
    const pontObj = doc.system.pericias.pont;
    if (pontObj) {
      const pCalc = calcNpcSkill(cfg.atk, meionivel, Number(doc.system.atributos.des.value || 0), true, treino);
      pontObj.treinado = true;
      pontObj.value = pCalc.value;
      pontObj.outros = pCalc.outros;
    }
    const existingNames = new Set(embedded.filter((e) => e.typePath === '!actors.items!').map((e) => `${e.doc.type}:${e.doc.name.toLowerCase()}`));
    if (!existingNames.has(`poder:${mainPowerName.toLowerCase()}`)) {
      const mp = buildSpecialPower({
        name: mainPowerName,
        img: safeIcon(ICONS.monstros),
        tipo: 'geral',
        subtipo: 'ameaca',
        execucao: 'passive',
        custo: 0,
        description: `<p>${escapeHtml(mainDesc)}</p>`,
        flavorPhrase: quote,
        flavorAction: `${entry.name} emprega suas caudas especializadas.`
      });
      mp.system.source = srcText;
      addEmbedded(mp, `poder:${mainPowerName}`);
    }
    for (const t of cfg.tails) {
      // Poder independente da cauda (se já não existir)
      if (!existingNames.has(`poder:${t.name.toLowerCase()}`)) {
        const rolls = [];
        if (t.maneuverBonus) {
          rolls.push({ name: `Agarrar (${t.name})`, key: 'formula0', type: 'formula', parts: [[`1d20+${t.maneuverBonus}`, '', '']], versatil: '', adaptavel: '' });
        }
        rolls.push({ name: 'Dano', key: 'dano0', type: 'dano', parts: [[`${t.dano}+${t.bonusDano}`, t.tipoDano, '']], versatil: '', adaptavel: '' });
        const tp = buildSpecialPower({
          name: t.name,
          img: safeIcon(t.ranged ? ICONS.arco : ICONS.garra),
          tipo: 'geral',
          subtipo: 'ameaca',
          execucao: 'passive',
          custo: 0,
          cd: t.cd || null,
          resistencia: t.cd ? { txt: `Fort CD ${t.cd}`, pericia: 'fort', atributo: 'con', bonus: 0 } : null,
          description: `<p><em>Sub-opção de ${escapeHtml(mainPowerName)}.</em> ${escapeHtml(t.desc)}</p>`,
          flavorPhrase: quote,
          flavorAction: `${entry.name} golpeia com ${t.name.toLowerCase()}.`,
          rolls
        });
        tp.system.source = srcText;
        addEmbedded(tp, `poder:${t.name}`);
      }
      // Arma independente rolável para cada cauda
      if (!existingNames.has(`arma:${t.name.toLowerCase()}`)) {
        const wDoc = buildWeaponAttack({
          name: t.name,
          img: safeIcon(t.ranged ? ICONS.arco : ICONS.garra),
          dano: t.dano,
          bonusDano: t.bonusDano,
          tipoDano: t.tipoDano,
          skill: t.ranged ? 'pont' : 'luta',
          criticoM: t.critM,
          criticoX: t.critX,
          alcance: t.ranged ? 'short' : '',
          proposito: t.ranged ? 'disparo' : 'corpo-a-corpo',
          ataques: 1,
          description: `<p>${escapeHtml(t.desc)}</p>`,
          flavorPhrase: quote,
          flavorAction: `${entry.name} ataca com ${t.name.toLowerCase()}.`
        });
        wDoc.system.tipo = t.ranged ? 'distancia' : 'corpo-a-corpo';
        wDoc.system.empunhadura = 'uma';
        wDoc.system.source = srcText;
        addEmbedded(wDoc, `arma:${t.name}`);
      }
    }
  };

  // Enriquecimento canônico de Zangão do Pesadelo / Pesadelo Polivalente (caudas independentes!)
  if (entry.name === 'Zangão do Pesadelo') {
    addTailSet('zangao', 'Cauda Especializada', 'Cada zangão do pesadelo possui um tipo de cauda conforme sua função (Cauda-espinho, Cauda-ferrão, Cauda-lâmina ou Cauda-tentáculo).');
  } else if (entry.name === 'Pesadelo Polivalente') {
    addTailSet('polivalente', 'Múltiplas Caudas', 'O pesadelo possui quatro caudas diferentes. Ao usar a ação agredir, pode atacar uma vez com cada uma de suas caudas e uma vez com sua mordida.');
  }

  // Enriquecimento canônico completo dos Mestres do Pesadelo (genérico + 4 conhecidos)
  if (/^(Mestre do Pesadelo|Arquean, Mestre do Pesadelo|Zulfahar, Mestre do Pesadelo|Daennya, Mestra do Pesadelo|Tolzir, Mestre do Pesadelo)/.test(entry.name)) {
    const mkP = (nm, desc, opts = {}) => {
      const pd = buildSpecialPower({
        name: nm,
        img: safeIcon(opts.img || ICONS.tormenta),
        tipo: 'geral',
        subtipo: 'ameaca',
        execucao: opts.exec || 'passive',
        custo: opts.custo || 0,
        cd: opts.cd || null,
        resistencia: opts.res || null,
        description: `<p>${desc}</p>`,
        flavorPhrase: quote,
        flavorAction: `${entry.name} ativa ${nm}.`,
        rolls: opts.rolls || []
      });
      pd.system.source = srcText;
      addEmbedded(pd, `poder:${nm}`);
    };
    mkP('Manifestar Pesadelo', 'Pode lançar a magia <em>Sonho</em>, bem como qualquer magia de ilusão, como um feiticeiro de 15º nível sem gastar PM (CD 40, limite de PM 15).', { img: ICONS.magia });
    mkP('Mente Alienígena', 'Quando uma criatura usa um efeito mental ou de encantamento contra o Mestre, ela sofre <strong>12d6 pontos de dano psíquico</strong> e fica atordoada por 1 rodada e abalada (Von CD 40 reduz à metade e evita as condições).', {
      cd: 40,
      res: { txt: 'Von CD 40', pericia: 'vont', atributo: 'sab', bonus: 0 },
      rolls: [{ name: 'Dano Psíquico', key: 'dano0', type: 'dano', parts: [['12d6', 'psiquico', '']], versatil: '', adaptavel: '' }]
    });
    mkP('Natureza Onírica', 'O Mestre tem 50% de chance de ignorar dano, condições e penalidades causadas por fontes não mágicas.');
    mkP('Partilhar Pesadelo', 'Emana uma aura com 30m de raio. Outras criaturas do pesadelo dentro dessa área podem usar a habilidade <em>Natureza do Pesadelo</em> do Mestre.');
    mkP('Pesadelo Primordial', 'Cada Mestre possui a habilidade <em>Natureza do Pesadelo</em> correspondente ao pesadelo que representa (<em>Desastre</em>, <em>Fracasso</em>, <em>Perseguição</em> ou <em>Morte</em>) e pode aplicá-la também com seus ataques de <strong>garra</strong> (além da mordida).');
    const natKeys = entry.naturezaKey ? [entry.naturezaKey] : NATUREZAS_PESADELO.map((n) => n.key);
    for (const nk of natKeys) {
      const nat = NATUREZAS_PESADELO.find((n) => n.key === nk);
      if (nat) mkP(nat.name, nat.shortDesc, { cd: nk === 'morte' ? null : 40, res: nk === 'morte' ? null : { txt: 'Von CD 40', pericia: 'vont', atributo: 'sab', bonus: 0 } });
    }
    addTailSet('mestre', 'Múltiplas Caudas', 'O Mestre possui quatro caudas diferentes. Ao usar a ação agredir, pode atacar uma vez com cada uma de suas caudas e uma vez com sua mordida.');
    addCanonicalSpell('Sonho', 0);
  }

  // Enriquecimento canônico completo de Judara, Soberana dos Pesadelos (PDF pp. 150–151)
  if (entry.name === 'Judara, Soberana dos Pesadelos') {
    const mkP = (nm, desc, opts = {}) => {
      const pd = buildSpecialPower({
        name: nm,
        img: safeIcon(opts.img || ICONS.tormenta),
        tipo: 'geral',
        subtipo: 'ameaca',
        execucao: opts.exec || 'passive',
        custo: opts.custo || 0,
        cd: opts.cd || null,
        resistencia: opts.res || null,
        description: `<p>${desc}</p>`,
        flavorPhrase: quote,
        flavorAction: `${entry.name} ativa ${nm}.`,
        rolls: opts.rolls || []
      });
      pd.system.source = srcText;
      addEmbedded(pd, `poder:${nm}`);
    };
    mkP('Manifestar Pesadelo', 'Judara pode lançar a magia <em>Sonho</em>, bem como qualquer magia de encantamento e ilusão, como uma feiticeira de 17º nível sem gastar PM (CD 46, limite de PM 17). Uma vez por rodada, pode lançar uma dessas magias como uma ação livre.', { img: ICONS.magia, exec: 'free' });
    mkP('Mente Alienígena', 'Quando uma criatura usa um efeito mental ou de encantamento contra Judara, ela sofre <strong>15d6 pontos de dano psíquico</strong> e fica atordoada por 1 rodada e abalada (Von CD 46 reduz à metade e evita as condições).', {
      cd: 46,
      res: { txt: 'Von CD 46', pericia: 'vont', atributo: 'sab', bonus: 0 },
      rolls: [{ name: 'Dano Psíquico', key: 'dano0', type: 'dano', parts: [['15d6', 'psiquico', '']], versatil: '', adaptavel: '' }]
    });
    mkP('Partilhar Pesadelos', 'Judara emana uma aura com 30m de raio. Outras criaturas do pesadelo dentro dessa área podem usar as habilidades <em>Natureza do Pesadelo</em> dela.');
    mkP('Epítome do Pesadelo', 'Judara possui todas as quatro habilidades de <em>Natureza do Pesadelo</em> (Desastre, Fracasso, Perseguição e Morte) e pode usar cada uma uma vez por rodada com um ataque de tentáculo onírico diferente.');
    for (const nat of NATUREZAS_PESADELO) {
      mkP(nat.name, nat.shortDesc, { cd: nat.key === 'morte' ? null : 46, res: nat.key === 'morte' ? null : { txt: 'Von CD 46', pericia: 'vont', atributo: 'sab', bonus: 0 } });
    }
    mkP('Vilã Modular', 'Judara é uma vilã modular (p. 179) com três partes de <strong>288 PV</strong> cada (Defesa, resistências, imunidades e RD de Judara). Para cada parte ativa, recebe um turno extra (iniciativa –5, –10 e –15).');
    mkP('Parte: Emaranhado Tentacular', 'Energia onírica amplia o alcance dos tentáculos de Judara (288 PV). Sub-habilidades: <em>Tentáculos Disruptivos</em>, <em>Agarrar Aprimorado (Movimento)</em> e <em>Arremesso Tentacular (Padrão)</em>.', { img: ICONS.combate });
    mkP('Tentáculos Disruptivos', '<em>Sub-opção de Emaranhado Tentacular.</em> Uma área de 9m de raio ao redor de Judara é considerada terreno difícil.', { img: ICONS.combate });
    mkP('Agarrar Aprimorado', '<em>Sub-opção de Emaranhado Tentacular.</em> Faz a manobra agarrar contra uma criatura em alcance curto (teste +44). Pode manter até quatro criaturas agarradas.', {
      img: ICONS.combate,
      exec: 'move',
      rolls: [{ name: 'Manobra Agarrar', key: 'formula0', type: 'formula', parts: [['1d20+44', '', '']], versatil: '', adaptavel: '' }]
    });
    mkP('Arremesso Tentacular', '<em>Sub-opção de Emaranhado Tentacular.</em> Arremessa uma criatura menor agarrada 1d6 × 1,5m. A vítima fica caída e sofre 1d6 de dano de impacto por 1,5m se atingir um obstáculo.', {
      img: ICONS.combate,
      exec: 'action',
      rolls: [{ name: 'Dano de Impacto (por 1,5m)', key: 'dano0', type: 'dano', parts: [['1d6', 'impacto', '']], versatil: '', adaptavel: '' }]
    });
    mkP('Parte: Escudo Mental', 'Um redemoinho de sonhos protege a mente de Judara (288 PV). Sub-habilidades: <em>Mente Protegida</em>, <em>Erguer Defesas (Reação)</em> e <em>Rajada Mental (Padrão)</em>.', { img: ICONS.magia });
    mkP('Mente Protegida', '<em>Sub-opção de Escudo Mental.</em> Judara recebe +5 em Vontade e imunidade a dano psíquico.', { img: ICONS.magia });
    mkP('Erguer Defesas', '<em>Sub-opção de Escudo Mental.</em> Uma vez por rodada, ao fazer teste de Vontade, rola dois dados e usa o melhor resultado; se passar, acumula 1 carga psíquica.', { img: ICONS.magia, exec: 'reaction' });
    mkP('Rajada Mental', '<em>Sub-opção de Escudo Mental.</em> Funciona como <em>Adaga Mental</em> sem gastar PM (CD 35, limite de PM 17), gastando cargas psíquicas para +2d6 de dano por carga. Recarga (movimento).', {
      img: ICONS.magia,
      exec: 'action',
      cd: 35,
      res: { txt: 'Von CD 35', pericia: 'vont', atributo: 'sab', bonus: 0 },
      rolls: [{ name: 'Dano por Carga', key: 'dano0', type: 'dano', parts: [['2d6', 'psiquico', '']], versatil: '', adaptavel: '' }]
    });
    mkP('Parte: Gerador de Aura', 'Judara gera uma aura psíquica de 9m ao seu redor (288 PV). Sub-habilidades: <em>Aura Obscurecente</em> e <em>Pulso Agressivo (Padrão)</em>.', { img: ICONS.tormenta });
    mkP('Aura Obscurecente', '<em>Sub-opção de Gerador de Aura.</em> Todas as criaturas dentro da aura psíquica têm camuflagem leve (Judara percebe normalmente).');
    mkP('Pulso Agressivo', '<em>Sub-opção de Gerador de Aura.</em> A aura causa <strong>10d6 pontos de dano de essência</strong> em todos os inimigos em seu interior (Von CD 35 reduz à metade).', {
      exec: 'action',
      cd: 35,
      res: { txt: 'Von CD 35', pericia: 'vont', atributo: 'sab', bonus: 0 },
      rolls: [{ name: 'Dano de Essência', key: 'dano0', type: 'dano', parts: [['10d6', 'essencia', '']], versatil: '', adaptavel: '' }]
    });
    addCanonicalSpell('Sonho', 0);
    addCanonicalSpell('Adaga Mental', 0);
  }

  // Poderes de Chefe Final explícitos em Ankhenaten (evita mesclar Emanação dentro de Fonte de Poder)
  if (/^Ankhenaten \(Chefe Final/i.test(entry.name)) {
    const addBossP = (name, desc, exec = 'passive') => {
      const p = buildSpecialPower({
        name,
        img: safeIcon(ICONS.tormenta),
        tipo: 'geral',
        subtipo: 'ameaca',
        execucao: exec,
        custo: 0,
        cd: 35,
        resistencia: { txt: 'CD 35', pericia: 'vont', atributo: 'sab', bonus: 0 },
        description: `<p>${desc}</p>`,
        flavorPhrase: quote,
        flavorAction: `${entry.name} manifesta ${name}.`
      });
      p.system.source = srcText;
      addEmbedded(p, `poder:${name}`);
    };
    addBossP('Fonte de Poder: Labirinto da Mente', 'O Sarcófago dos Condenados (CD 35, 3 sucessos em Diplomacia ou Intuição) sustenta o poder mental da rainha.');
    addBossP('Emanação: Vórtice de Mana', 'O custo em PM das habilidades de Ankhenaten é reduzido em –1 e cada personagem perde 2d4 PM no início do turno dela (cada 4 PM drenados recupera 10 PV). Estágios 1–3 exigem Misticismo ou Vontade (CD 35).', 'free');
  }

  doc.items = itemIds;
  const cat = resolveCategory(entry.name, typeLabel, isBoss);
  return {
    actorDoc: doc,
    embeddedDocs: embedded,
    folderPath: [cat, `ND ${ndStr}`]
  };
}

function buildActors() {
  const parsed = JSON.parse(fs.readFileSync(path.join(__dirname, 'parsed-creatures.json'), 'utf8'));
  const fixes = JSON.parse(fs.readFileSync(path.join(__dirname, 'verified-fixes.json'), 'utf8'));
  const extracao = loadExtracao();
  const pagesByNum = new Map((extracao?.paginas || []).map((p) => [p.pagina, p.texto || '']));

  const out = [];
  let ankhenatenBase = null;

  for (const raw of parsed) {
    const fix = fixes[raw.name] || {};
    let merged = {
      ...raw,
      ...fix,
      atributos: { ...(raw.atributos || {}), ...(fix.atributos || {}) },
      skills: fix.replaceSkills ? { ...(fix.skills || {}) } : { ...(raw.skills || {}), ...(fix.skills || {}) }
    };
    if (/^judara,\s*soberana/i.test(merged.name)) {
      merged = { ...merged, ...JUDARA_DATA, cleanLore: JUDARA_DATA.lore };
    } else if (merged.name === 'Mestre do Pesadelo') {
      merged = { ...merged, ...MESTRE_BASE, cleanLore: fix.cleanLore || 'Os quatro Mestres do Pesadelo foram as primeiras criaturas a surgir no Reino dos Pesadelos: Arquean (Desastre), Zulfahar (Fracasso), Daennya (Perseguição) e Tolzir (Morte).' };
    }
    if (/^ankhenaten, a rainha de antylia$/i.test(merged.name)) {
      ankhenatenBase = merged;
    }
    out.push(buildOneNpc(merged, pagesByNum));
  }

  // 4 Mestres do Pesadelo conhecidos (PDF p. 148 / livro p. 144)
  for (const nm of NAMED_MESTRES_PESADELO) {
    out.push(buildOneNpc({
      ...MESTRE_BASE,
      name: nm.name,
      naturezaKey: nm.naturezaKey,
      cleanLore: nm.lore
    }, pagesByNum));
  }

  // Chefe Final variant: Ankhenaten (Baú Secreto, p. 1)
  if (ankhenatenBase) {
    const boss = {
      ...ankhenatenBase,
      name: 'Ankhenaten (Chefe Final — Mestra da Fonte)',
      pv: 1520,
      pm: 171,
      resistText: 'imunidade a atordoamento e efeitos mentais, redução de dano 20, redução de psíquico 10, resistência a magia +5',
      abilitiesRaw: 'Maior que a Morte A rainha é imune a efeitos de morte instantânea enquanto estiver acima de metade dos PV. ' + (ankhenatenBase.abilitiesRaw || '')
    };
    out.push(buildOneNpc(boss, pagesByNum, { isBoss: true }));
  }

  // Hazard: Briga de Taverna (p. 130)
  const hazardTok = T(resolveBestiarioToken('Anão Brigão', 'Humanoide'));
  const hazardBuilt = buildHazardActor({
    name: 'Briga de Taverna',
    nd: '2',
    img: hazardTok,
    tokenImg: hazardTok,
    goal: '<p>Conter a confusão incitada pelo <em>Anão Brigão</em> na taverna antes que o grupo seja desacordado e saqueado.</p>',
    effects: '<p>A briga funciona como um <strong>teste estendido em grupo de Luta (CD 20, 5 sucessos)</strong>. Para cada falha, todos os personagens sofrem <strong>1d4 pontos de dano de impacto não letal</strong> e o anão usa <em>Soco Larápio</em> (rouba 1d8+5 T$, Percepção CD 16 evita). Em falha total, o grupo desperta 1d4 horas depois em um beco qualquer. Variante: se usar <em>Ameaças de Arton</em> (p. 363), substitua pelo perigo complexo completo.</p>',
    actions: '<p><strong>Encerrar a Briga:</strong> teste estendido de Luta (CD 20, 5 sucessos).<br/><strong>Proteger os Bolsos:</strong> Percepção (CD 16) contra <em>Soco Larápio</em>.</p>'
  });
  hazardBuilt.actorDoc._id = detId(`${MATERIAL_ID}:actor:Briga de Taverna`);
  hazardBuilt.actorDoc.system.detalhes.source = sourceLabel(130);
  out.push({
    actorDoc: hazardBuilt.actorDoc,
    embeddedDocs: [],
    folderPath: ['Perigos', 'ND 2']
  });

  return out;
}

module.exports = buildActors;
