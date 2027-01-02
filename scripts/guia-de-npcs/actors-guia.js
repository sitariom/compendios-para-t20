#!/usr/bin/env node
/**
 * Construtor canônico de todos os 93 atores de PUB-GUIA-DE-NPCS.
 * Espelha exatamente o padrão v3.9.5 de `scripts/bestiario-de-arton/actors-bestiario.js`
 * e reutiliza `parse-bestiario-utils.js` (zero duplicação):
 *   - Perícias calculadas via Regra 4 (`outros = target - meionivel - atr - treino`)
 *   - `system.attributes.movement` objeto canônico `{ base, bonus: [] }`
 *   - `system.tracos.resistencias` (13 chaves) + `ic.value`
 *   - Ataques multi-hit `xN` com `tipo`, `empunhadura` e `proposito` válido
 *   - Habilidades atômicas limpas + magias embutidas (`spell-library.js`, Gate D18)
 *   - Traço `Parceiro:`/`Montaria:` embutido nos 8 parceiros (Gate D20)
 *   - Biografia dupla voz (`#800000` única + `#006400` única sem travessão + Gate D31 v3)
 *   - Pastas `Categoria → ND X` (profundidade 2 <= 3) e tokens PNG quadrados `2mtt/`
 */

const fs = require('fs');
const path = require('path');
const {
  ICONS,
  safeIcon,
  T,
  sanitizeText,
  escapeHtml,
  sourceLabel,
  loadExtracao,
  buildNpcActor,
  buildItem,
  buildCanonicalBiography,
  stripRedundantSpeedText
} = require('./helpers');
const { detId } = require('../lib/v3-pack-writer');
const { normalizeSmallCaps, stripRunningHeaders } = require('./normalize-smallcaps');
const { resolveGuiaToken } = require('./actor-tokens');
const { findSpell } = require('../spell-library');
const {
  ndToNumber,
  treinoByNd,
  calcNpcSkill,
  parseMovementObject,
  parseResistancesAndIc,
  parseAttacksCanonical,
  splitAtomicAbilities,
  extractEmbeddedSpells,
  makeFlavorHtml
} = require('../bestiario-de-arton/parse-bestiario-utils');
const { detectBioStatLeak } = require('../lib/d29-universal-schema-rules');

const MATERIAL_ID = 'PUB-GUIA-DE-NPCS';
const PARSED_PATH = path.join(__dirname, 'parsed-npcs.json');
const FIXES_PATH = path.join(__dirname, 'verified-fixes.json');

const INTRINSIC_SKILLS = new Set(['inic', 'perc', 'fort', 'refl', 'vont']);

const SKILL_MAP = {
  acrobacia: 'acro', adestramento: 'ades', atletismo: 'atle', atuacao: 'atua',
  cavalgar: 'cava', conhecimento: 'conh', cura: 'cura', diplomacia: 'dipl',
  enganacao: 'enga', fortitude: 'fort', furtividade: 'furt', guerra: 'guer',
  iniciativa: 'inic', intimidacao: 'inti', intuicao: 'intu', investigacao: 'inve',
  jogatina: 'joga', ladinagem: 'ladi', luta: 'luta', misticismo: 'mist',
  nobreza: 'nobr', percepcao: 'perc', pilotagem: 'pilo', pontaria: 'pont',
  reflexos: 'refl', religiao: 'reli', sobrevivencia: 'sobr', vontade: 'vont'
};

const SIZE_MAP = {
  minúsculo: 'tiny', minusculo: 'tiny', minúscula: 'tiny', minuscula: 'tiny',
  pequeno: 'sm', pequena: 'sm', médio: 'med', medio: 'med', média: 'med', media: 'med',
  grande: 'lg', enorme: 'huge', colossal: 'grg'
};

// Paridade bidirecional Gate D20: nome do ator -> { name, desc, img, page }
const PARCEIRO_TRAITS = {
  'hippion': { name: 'Montaria: Hippion', img: ICONS.natureza, page: 20, desc: '<p>Parceiro montaria Grande mestre (deslocamento 24m, 2 ações de movimento extras e soma +10 em Força).</p>' },
  'mestre luriel': { name: 'Parceiro: Mestre Luriel', img: ICONS.magia, page: 37, desc: '<p>Parceiro mestre (+2 em perícias de Int e Sab e um poder de combate, destino ou magia à escolha).</p>' },
  'nargom mandíbula': { name: 'Parceiro: Corvo Feérico (Nargom)', img: ICONS.destino, page: 38, desc: '<p>Parceiro especial (+5 em Percepção e compreensão de qualquer idioma).</p>' },
  'rainha euphana': { name: 'Parceiro: Rainha Euphana', img: ICONS.concedido, page: 43, desc: '<p>Parceira veterana (+2 em Cura; 1×/rodada, 2 PM para curar 4d6 PV e remover 1 condição).</p>' },
  'molosso deheoni': { name: 'Parceiro: Molosso Deheoni', img: ICONS.monstros, page: 45, desc: '<p>Parceiro especial (vigilante): +1/+2 na Defesa, +2 em Intuição e Percepção (+5 contra ofídicos/sszzaazitas), +2d6 dano CaC e derrubar livre.</p>' },
  'goblin do cantinho': { name: 'Parceiro: Go Blinn (Goblin do Cantinho)', img: ICONS.destino, page: 65, desc: '<p>Parceiro iniciante (+2 em Furtividade e permite usar Meu Cantinho).</p>' },
  'brucutu': { name: 'Parceiro: Brucutu', img: ICONS.combate, page: 72, desc: '<p>Parceiro contratável (–2 Diplomacia; carrega 2/5/10 espaços e +1d6/+1d8/+1d10 em dano CaC).</p>' },
  'falcão': { name: 'Parceiro: Falcão', img: ICONS.natureza, page: 75, desc: '<p>Parceiro especial (perseguidor): Adestramento CD 10 concede +1 em ataque, Percepção e Sobrevivência; veterano Sentidos Aguçados; mestre ofusca/cega.</p>' }
};

function normStr(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}

function mapSystemType(typeLabel) {
  const t = String(typeLabel || 'Humanoide').toLowerCase();
  if (/animal/.test(t)) return 'ani';
  if (/construto/.test(t)) return 'con';
  if (/esp[íi]rito/.test(t)) return 'esp';
  if (/humanoide/.test(t)) return 'hum';
  if (/morto/.test(t)) return 'mor';
  return 'mon';
}

function parseTypeLine(tl) {
  const s = String(tl || 'Humanoide Médio');
  const mType = s.match(/^(Animal|Construto|Esp[íi]rito|Humanoide|Monstro|Morto-vivo)/i);
  const typeLabel = mType ? mType[1] : 'Humanoide';
  const mSub = s.match(/\(([^)]+)\)/);
  const raca = mSub ? mSub[1].trim() : typeLabel;
  const mSize = s.match(/(Min[úu]scul[oa]|Pequen[oa]|M[ée]di[oa]|Grande|Enorme|Colossal)/i);
  const sizeKey = mSize ? (SIZE_MAP[mSize[1].toLowerCase()] || 'med') : 'med';
  return { typeLabel, sysType: mapSystemType(typeLabel), raca, tamanho: sizeKey };
}

function buildUniqueQuote(c, idx) {
  const nm = c.name;
  const cat = c.category;
  if (/Beluhga/i.test(nm)) return 'O gelo destas montanhas não obedece ao relógio dos mortais, e meu silêncio tampouco é sinal de fraqueza.';
  if (/Benthos/i.test(nm)) return 'A superfície esquece que quase todo este mundo pertence às ondas, mas o mar nunca esquece quem o afronta.';
  if (/Crânio Negro/i.test(nm)) return 'Não há morte enquanto ainda restar uma cicatriz vermelha para gravar na carne de Arton.';
  if (/Hippion/i.test(nm)) return 'Quem monta sem merecer conhece o chão antes de conhecer o vento.';
  if (/Klunc/i.test(nm)) return 'Klunc já resolveu problema maior com uma conversa curta e um golpe de Presuntador.';
  if (/Lorde Vectorius/i.test(nm)) return 'Construir uma cidade voadora é apenas um exercício simples quando se compreende a trama do mana.';
  if (/Shivara/i.test(nm)) return 'O trono do Reinado não se mantém pela força da espada, mas pela coragem de segurá-la quando todos hesitam.';
  if (/Lisandra/i.test(nm)) return 'A floresta lembra de cada passo dado com respeito, e responde com raízes a quem ousa queimá-la.';
  if (/Thantalla/i.test(nm)) return 'Sete cores bastam para dobrar a razão de qualquer mortal que se julgue sábio.';
  if (/Urazyel/i.test(nm)) return 'Os mortais medem eras em pedras e coroas; eu as meço no intervalo entre dois sopros.';
  if (/Vladislav/i.test(nm)) return 'O estudo da morte não é mórbido, é apenas a forma mais honesta de compreender a vida.';
  if (/Falcão/i.test(nm)) return 'Skreee! O grito agudo acima das nuvens anuncia que a presa já foi vista muito antes de suspeitar.';
  if (/Molosso/i.test(nm)) return 'Grrr! O rosnado grave junto ao trono se ergue assim que o cheiro frio de serpentes cruza a porta.';
  if (/Gorlogg/i.test(nm)) return 'Raaaarg! O estalar das mandíbulas ecoa pelo pátio mercenário quando um estranho pisa perto demais.';
  if (cat === 'Lendas de Arton') return `A voz firme de ${nm} carrega o peso de histórias que moldaram estradas, coroas e destinos inteiros pelo continente (crônica ${idx + 1}).`;
  if (cat === 'Bônus') return `Psiu, chega mais perto do canto que ${nm} guarda um atalho excelente para quem sabe andar sem fazer barulho.`;
  if (cat.includes('Plebe')) return `O trabalho duro de ${nm} sustenta cada muralha, mesa e estalagem muito antes de qualquer herói sacar a espada.`;
  if (cat.includes('Templo')) return `A prece calma de ${nm} ecoa entre as colunas do santuário, lembrando aos fiéis que a fé cobra presença diária.`;
  if (cat.includes('Lei')) return `Alto lá em nome da ordem local, pois ${nm} conhece cada beco desta jurisdição e cobra o preço devido.`;
  if (cat.includes('Crime')) return `Se você precisou procurar ${nm} nestas sombras, já aceitou que o acordo não será pago apenas em tibares.`;
  if (cat.includes('Corte')) return `Nas galerias de mármore, um sorriso medido de ${nm} decide mais alianças do que um exército em marcha.`;
  return `O contrato assinado com ${nm} vale apenas enquanto o ouro permanecer na bolsa e a lâmina apontar para o alvo certo.`;
}

function buildUniqueNote(c) {
  return `Anotei este perfil de ${c.name} (${c.category}, nível de desafio ${c.nd}) diretamente nos registros do livro p. ${c.bookPage}, conferindo equipamento, postura e táticas de campo para orientar mestres e viajantes sem depender do manual impresso.`;
}

function cleanGuiaLore(c) {
  if (c.cleanLore && String(c.cleanLore).length >= 180 && !detectBioStatLeak(c.cleanLore)) {
    return String(c.cleanLore).replace(/\u2014/g, ',').trim();
  }
  const catCtx = c.category.startsWith('Povo de Arton')
    ? `figura recorrente da seção ${c.category.replace('Povo de Arton — ', '')} encontrada em cidades, estradas, cortes e tavernas por todo o Reinado`
    : (c.category === 'Mascotes & Parceiros'
        ? 'companheiro treinado e mascote valorizado por nobres, guardas, exploradores e companhias mercenárias em todo o Reinado'
        : `personalidade célebre registrada entre as lendas vivas e históricas de Arton (livro p. ${c.bookPage})`);
  const eqFirst = c.equipamento ? String(c.equipamento).split(',')[0].trim() : '';
  const eqNote = eqFirst && !/\d+d\d+|PM\b|CD\s+\d+/i.test(eqFirst)
    ? ` Em situações de tensão, apoia-se em equipamentos característicos como ${eqFirst}, refletindo sua trajetória e função cotidiana.`
    : '';
  return `é uma ${catCtx}. Com porte ${c.typeLine || 'característico'}, sua presença altera imediatamente o ritmo social ou tático de uma cena, oferecendo tanto alianças memoráveis quanto confrontos decisivos para grupos de aventureiros.${eqNote}`;
}

function buildActors() {
  const parsed = JSON.parse(fs.readFileSync(PARSED_PATH, 'utf8'));
  const fixes = fs.existsSync(FIXES_PATH) ? JSON.parse(fs.readFileSync(FIXES_PATH, 'utf8')) : {};

  const out = [];
  const usedQuotes = new Set();

  for (let i = 0; i < parsed.length; i++) {
    const raw = parsed[i];
    const entry = { ...raw, ...(fixes[raw.name] || {}) };
    const ndStr = String(entry.nd || '1').trim();
    const ndNum = ndToNumber(ndStr);
    const meionivel = Math.floor(ndNum / 2);
    const treino = treinoByNd(ndNum);
    const { typeLabel, sysType, raca, tamanho } = parseTypeLine(entry.typeLine);

    const atr = {
      for: Number(entry.attrs?.for ?? 0),
      des: Number(entry.attrs?.des ?? 0),
      con: Number(entry.attrs?.con ?? 0),
      int: Number(entry.attrs?.int ?? 0),
      sab: Number(entry.attrs?.sab ?? 0),
      car: Number(entry.attrs?.car ?? 0)
    };
    const defTotal = Number(entry.defesa || 10);
    const pv = Math.max(1, Number(entry.pv || 10));
    const pm = Math.max(0, Number(entry.pm || 0));
    const fort = Number(entry.fort ?? (meionivel + atr.con + treino));
    const refl = Number(entry.ref ?? (meionivel + atr.des + treino));
    const vont = Number(entry.von ?? (meionivel + atr.sab + treino));
    const inic = Number(entry.iniciativa ?? (meionivel + atr.des + treino));
    const perc = Number(entry.percepcao ?? (meionivel + atr.sab + treino));
    const mov = parseMovementObject(entry.deslocamento || '9m (6q)');
    const movNote = stripRedundantSpeedText(stripRunningHeaders(entry.deslocamento || ''));
    const tokImg = T(resolveGuiaToken(entry.name, typeLabel));

    const bestMental = Math.max(atr.int, atr.sab, atr.car, 0);
    const cdTextM = String(entry.abilitiesRaw || '').match(/\bCD\s+(\d{2})\b/);
    const cd = cdTextM ? Number(cdTextM[1]) : (pm > 0 ? Math.max(12, 10 + Math.floor(ndNum) + bestMental) : 0);

    const resistTextClean = sanitizeText(entry.resistencias || '');
    const { resistencias: resistStruct, icValue } = parseResistancesAndIc(resistTextClean);
    const srcText = sourceLabel(entry.bookPage);

    let quote = buildUniqueQuote(entry, i);
    if (usedQuotes.has(quote)) quote = `${quote} (p. ${entry.bookPage})`;
    usedQuotes.add(quote);
    const obs = buildUniqueNote(entry).replace(/\u2014/g, ',');
    const lore = cleanGuiaLore(entry);

    const bio = buildCanonicalBiography({
      nome: entry.name,
      citacao: escapeHtml(quote),
      citacaoAutor: entry.name,
      observador: escapeHtml(obs),
      observadorAutor: 'Grunk Ferroforja',
      observadorCargo: 'Goblin Escriba',
      descricao: lore,
      fonte: escapeHtml(srcText)
    });

    const built = buildNpcActor({
      name: entry.name,
      nd: ndStr,
      img: tokImg,
      tokenTexture: tokImg,
      tamanho,
      tipoMonstro: sysType,
      raca,
      attributes: {
        pv: { value: pv, max: pv },
        pm: { value: pm, max: pm },
        defesa: { value: defTotal }
      },
      cd,
      atributos: atr,
      resistenciasTexto: resistTextClean,
      sentidos: sanitizeText(entry.sentidos || ''),
      tesouro: sanitizeText(entry.tesouro || 'Nenhum.'),
      equipamento: sanitizeText(entry.equipamento || ''),
      biography: bio
    });

    const doc = built.actorDoc;
    doc._id = detId(`${MATERIAL_ID}:actor:${entry.name}`);
    doc.system.detalhes.source = srcText;
    doc.system.detalhes.tipo = sysType;
    doc.system.detalhes.raca = raca;
    doc.system.detalhes.movimento = movNote;
    doc.system.detalhes.resistencias = resistTextClean;
    doc.system.detalhes.equipamento = sanitizeText(entry.equipamento || '');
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
    doc.system.tracos.resistencias = resistStruct;
    doc.system.tracos.ic = { value: icValue, custom: '' };

    // Ataques canônicos
    const melee = parseAttacksCanonical(entry.melee || '', false, entry.name, quote);
    const ranged = parseAttacksCanonical(entry.ranged || '', true, entry.name, quote);
    const allAtks = [...melee, ...ranged];

    // Perícias (Regra 4)
    const trainedTargets = new Map([
      ['inic', inic], ['perc', perc], ['fort', fort], ['refl', refl], ['vont', vont]
    ]);
    for (const a of allAtks) trainedTargets.set(a.skillKey, a.atkBonus);
    for (const m of String(entry.skillsRaw || '').matchAll(/([A-Za-zÀ-ú]+)(?:\s*\([^)]*\))?\s*([+\-−–]?\s*\d+)/g)) {
      const sk = SKILL_MAP[normStr(m[1])];
      if (sk) trainedTargets.set(sk, Number(m[2].replace(/[−–]/g, '-').replace(/\s+/g, '')));
    }
    for (const [sk, skObj] of Object.entries(doc.system.pericias || {})) {
      if (!skObj || typeof skObj !== 'object') continue;
      const atrKey = skObj.atributo || 'des';
      const atrVal = Number(doc.system.atributos?.[atrKey]?.value ?? 0);
      if (trainedTargets.has(sk)) {
        const calc = calcNpcSkill(trainedTargets.get(sk), meionivel, atrVal, true, treino);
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

    // Traço Parceiro / Montaria (Gate D20)
    const pMatch = PARCEIRO_TRAITS[entry.name.toLowerCase().trim()];
    if (pMatch) {
      const pItem = buildItem({
        name: pMatch.name,
        type: 'poder',
        img: safeIcon(pMatch.img, ICONS.natureza),
        description: pMatch.desc,
        system: {
          tipo: 'geral',
          subtipo: 'geral',
          ativacao: { execucao: 'passive', custo: 0, qtd: '', condicao: '', especial: '' },
          chatFlavor: makeFlavorHtml(quote, `${entry.name} oferece seus benefícios como parceiro.`),
          tags: ['Guia de NPCs', 'Parceiro'],
          source: sourceLabel(pMatch.page)
        }
      });
      addEmbedded(pItem, 'parceiro');
    }

    // Habilidades atômicas (ZERO blobs!) + magias embutidas (spell-library.js, Gate D18)
    const abCleaned = stripRunningHeaders(normalizeSmallCaps(String(entry.abilitiesRaw || '')));
    const atomicPowers = splitAtomicAbilities(abCleaned, entry.name, quote);
    for (const pDoc of atomicPowers) {
      let pn = String(pDoc?.name || '').trim();
      if (/^Dok$/i.test(entry.name) && /montaria/i.test(pn)) {
        pn = 'Engenhoca: Veículo (Montaria Arcana)';
        pDoc.name = pn;
      }
      if (pDoc.system?.description?.value) {
        pDoc.system.description.value = stripRunningHeaders(normalizeSmallCaps(pDoc.system.description.value));
      }
      if (pDoc && !/^Magias\b/i.test(pn) && !/^(?:Lendas|Povo|Bola|Campo)\s+de$/i.test(pn) && !/\s(?:de|da|do|das|dos|e)$/i.test(pn)) {
        pDoc.system.source = srcText;
        addEmbedded(pDoc, `poder:${pn}`);
      }
    }

    const casterAtr = (atr.int >= atr.sab && atr.int >= atr.car) ? 'int' : (atr.sab >= atr.car ? 'sab' : 'car');
    const embeddedSpells = extractEmbeddedSpells(entry.abilitiesRaw || '', entry.name, casterAtr, quote);
    const addedSpells = new Set();
    for (const { doc: sDoc, effects: sEffects } of embeddedSpells) {
      const key = String(sDoc.name || '').toLowerCase();
      if (addedSpells.has(key)) continue;
      addedSpells.add(key);
      if (/muralha elemental/i.test(sDoc.name) && (!Array.isArray(sDoc.system?.rolls) || !sDoc.system.rolls.length)) {
        sDoc.system.rolls = [{ name: 'Dano Elemental', key: 'dano0', type: 'dano', parts: [['2d6', 'dano', '']], versatil: '', adaptavel: '' }];
      }
      sDoc.system.source = srcText;
      addEmbedded(sDoc, `magia:${sDoc.name}`, sEffects || []);
    }

    doc.items = itemIds;
    const folderRoot = entry.category.startsWith('Povo de Arton — ')
      ? entry.category.replace('Povo de Arton — ', '')
      : entry.category;
    out.push({
      actorDoc: doc,
      embeddedDocs: embedded,
      folderPath: [folderRoot, `ND ${ndStr}`]
    });
  }

  // 4 lacaios / invocações explícitos encontrados na 2ª re-auditoria do PDF (Guarda-Costas de Elite p.19, Sapo de Batalha p.23, Capanga da Irmandade p.42, Capanga p.73)
  const MINIONS = [
    {
      name: 'Guarda-Costas de Elite', bookPage: 19, nd: '1/4', typeLabel: 'Humanoide', sysType: 'hum', raca: 'humano', tamanho: 'med',
      def: 50, pv: 1, for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0, inic: 12, perc: 15,
      sentidos: 'percepção às cegas', resistText: 'falha automaticamente em qualquer teste oposto ou de resistência',
      mov: '6m (4q)', atkRaw: 'Espada bastarda +20 (1d12+25)', distRaw: 'Besta pesada +20 (1d12+20)',
      folder: 'Lendas de Arton',
      quote: 'Nenhum projétil atravessa esta linha enquanto eu permanecer de pé diante do General Supremo.',
      obs: 'Registrei o guarda-costas de elite invocado por Hermann Von Krauser (livro p. 19), destacando a Defesa 50 e a habilidade Sacrifício Fanático.',
      lore: 'é um soldado fanático e incansável designado para proteger Hermann Von Krauser em combate. Embora caia com um único golpe capaz de atravessar sua guarda formidável, sacrifica-se sem hesitar para aparar ataques em área destinados ao comandante.',
      power: { name: 'Sacrifício Fanático', exec: 'reaction', desc: 'Quando o guarda-costas de elite é afetado por um efeito de área, ele se posiciona para proteger um aliado na mesma área, sofrendo o efeito em lugar desse aliado.' }
    },
    {
      name: 'Sapo de Batalha', bookPage: 23, nd: '1/4', typeLabel: 'Animal', sysType: 'ani', raca: 'anfíbio', tamanho: 'sm',
      def: 18, pv: 1, for: 2, des: 1, con: 0, int: -4, sab: 0, car: -2, inic: 1, perc: 0,
      sentidos: '', resistText: 'imunidade a veneno; falha automaticamente em qualquer teste oposto ou de resistência',
      mov: '9m (6q), natação 9m (6q)', atkRaw: 'Mordida +10 (2d4+4 impacto)', distRaw: '',
      folder: 'Lendas de Arton',
      quote: 'Croac! Um coro ensurdecedor irrompe do pântano quando os anfíbios saltam em formação.',
      obs: 'Registrei o sapo de batalha invocado por Inghlblhpholtsgt via Soldados do Pântano (livro p. 23), com imunidade a veneno e salto de 9m.',
      lore: 'é um anfíbio combativo invocado em grupos por Inghlblhpholtsgt para proteger seu pântano e cercar invasores. Capaz de nadar com agilidade e saltar longas distâncias, ataca em alcance de até 3m usando língua e impacto.',
      power: { name: 'Salto de Batalha', exec: 'move', desc: 'Pode saltar 9m em qualquer direção com uma ação de movimento.' }
    },
    {
      name: 'Capanga da Irmandade', bookPage: 42, nd: '1/4', typeLabel: 'Humanoide', sysType: 'hum', raca: 'humano', tamanho: 'med',
      def: 19, pv: 1, for: 4, des: 3, con: 0, int: 0, sab: 0, car: 0, inic: 3, perc: 0,
      sentidos: '', resistText: 'falha automaticamente em qualquer teste oposto ou de resistência',
      mov: '9m (6q)', atkRaw: 'Lâmina curta +14 (1d8+19 corte)', distRaw: '',
      folder: 'O Crime',
      quote: 'O Irmão Mais Velho assobiou, então não sobra saída nem pelos becos nem pelos telhados.',
      obs: 'Registrei o capanga da irmandade convocado por Paollus em Irmãos Mais Novos (livro p. 42), pronto para emboscadas em Valkaria.',
      lore: 'é um integrante leal da Companhia dos Irmãos que surge de becos, bueiros e telhados ao ouvir o assobio de Paollus. Atua em bando coordenado, sobrepujando alvos com ataques rápidos e letais antes de desaparecer na noite.',
      power: null
    },
    {
      name: 'Capanga (Mercador Desonesto)', bookPage: 73, nd: '1/4', typeLabel: 'Humanoide', sysType: 'hum', raca: 'humano', tamanho: 'med',
      def: 13, pv: 1, for: 2, des: 1, con: 0, int: 0, sab: 0, car: 0, inic: 1, perc: 0,
      sentidos: '', resistText: 'falha automaticamente em qualquer teste oposto ou de resistência',
      mov: '9m (6q)', atkRaw: 'Porrete +10 (1d10+5 impacto)', distRaw: '',
      folder: 'O Crime',
      quote: 'Ninguém mexe no estoque do patrão sem acertar as contas com a gente primeiro.',
      obs: 'Registrei o capanga invocado pelo Mercador Desonesto em Chamar Empregados (livro p. 73), garantindo ficha rápida para encontros urbanos.',
      lore: 'é um segurança contratado às pressas pelo Mercador Desonesto para intimidar clientes insatisfeitos ou cobrir fugas em feiras movimentadas. Rápido para entrar em combate, cede com a mesma rapidez assim que sofre um golpe certeiro.',
      power: null
    }
  ];

  for (const m of MINIONS) {
    const tokImg = T(resolveGuiaToken(m.name, m.typeLabel));
    const resP = parseResistancesAndIc(m.resistText);
    const srcText = sourceLabel(m.bookPage);
    const bio = buildCanonicalBiography({
      nome: m.name,
      citacao: escapeHtml(m.quote),
      citacaoAutor: m.name,
      observador: escapeHtml(m.obs),
      observadorAutor: 'Grunk Ferroforja',
      observadorCargo: 'Goblin Escriba',
      descricao: m.lore,
      fonte: escapeHtml(srcText)
    });
    const built = buildNpcActor({
      name: m.name, nd: m.nd, img: tokImg, tokenTexture: tokImg, tamanho: m.tamanho, tipoMonstro: m.sysType, raca: m.raca,
      attributes: { pv: { value: m.pv, max: m.pv }, pm: { value: 0, max: 0 }, defesa: { value: m.def } },
      cd: 0, atributos: { for: m.for, des: m.des, con: m.con, int: m.int, sab: m.sab, car: m.car },
      resistenciasTexto: m.resistText, sentidos: m.sentidos, tesouro: 'Nenhum.', equipamento: '', biography: bio
    });
    const doc = built.actorDoc;
    doc._id = detId(`${MATERIAL_ID}:actor:${m.name}`);
    doc.system.detalhes.source = srcText;
    doc.system.detalhes.tipo = m.sysType;
    doc.system.detalhes.raca = m.raca;
    doc.system.detalhes.movimento = stripRedundantSpeedText(m.mov);
    doc.system.detalhes.resistencias = m.resistText;
    doc.system.detalhes.biography = { value: bio, public: '' };
    doc.system.attributes.movement = parseMovementObject(m.mov);
    doc.prototypeToken.texture.src = tokImg;
    doc.system.attributes.nd = m.nd;
    doc.system.attributes.defesa.value = m.def;
    doc.system.attributes.defesa.base = m.def - m.des;
    doc.system.attributes.defesa.outros = 0;
    for (const ak of ['for', 'des', 'con', 'int', 'sab', 'car']) {
      doc.system.atributos[ak].value = m[ak];
      doc.system.atributos[ak].base = m[ak];
    }
    doc.system.tracos.resistencias = resP.resistencias;
    doc.system.tracos.ic = { value: resP.icValue, custom: '' };

    const melee = parseAttacksCanonical(m.atkRaw, false, m.name, m.quote);
    const ranged = parseAttacksCanonical(m.distRaw, true, m.name, m.quote);
    const embedded = [];
    const itemIds = [];
    const addEmb = (itDoc, suffix) => {
      itDoc._id = detId(`${MATERIAL_ID}:actor:${m.name}:item:${suffix}:${itemIds.length}`);
      itDoc.effects = [];
      itDoc.system.source = srcText;
      itemIds.push(itDoc._id);
      embedded.push({ typePath: '!actors.items!', key: `!actors.items!${doc._id}.${itDoc._id}`, doc: itDoc });
    };
    for (const a of [...melee, ...ranged]) addEmb(a.doc, a.doc.name);
    if (m.power) {
      const pIt = buildItem({
        name: m.power.name, type: 'poder', img: safeIcon(ICONS.combate),
        description: `<p>${escapeHtml(m.power.desc)}</p>`,
        system: { tipo: 'geral', subtipo: 'geral', ativacao: { execucao: m.power.exec, custo: 0, qtd: '', condicao: '', especial: '' }, chatFlavor: makeFlavorHtml(m.quote, `${m.name} usa ${m.power.name}.`), tags: ['Guia de NPCs', 'Lacaio'], source: srcText }
      });
      addEmb(pIt, `poder:${m.power.name}`);
    }
    for (const [sk, skObj] of Object.entries(doc.system.pericias || {})) {
      if (!skObj || typeof skObj !== 'object') continue;
      const atrVal = Number(doc.system.atributos?.[skObj.atributo || 'des']?.value ?? 0);
      if (sk === 'inic') { const c = calcNpcSkill(m.inic, 0, atrVal, true, 2); skObj.treinado = true; skObj.value = c.value; skObj.outros = c.outros; }
      else if (sk === 'perc') { const c = calcNpcSkill(m.perc, 0, atrVal, true, 2); skObj.treinado = true; skObj.value = c.value; skObj.outros = c.outros; }
      else if (sk === 'luta' && melee.length) { const c = calcNpcSkill(melee[0].atkBonus, 0, atrVal, true, 2); skObj.treinado = true; skObj.value = c.value; skObj.outros = c.outros; }
      else if (sk === 'pont' && ranged.length) { const c = calcNpcSkill(ranged[0].atkBonus, 0, atrVal, true, 2); skObj.treinado = true; skObj.value = c.value; skObj.outros = c.outros; }
      else { skObj.treinado = false; skObj.outros = 0; skObj.value = atrVal; }
    }
    doc.items = itemIds;
    out.push({ actorDoc: doc, embeddedDocs: embedded, folderPath: [m.folder, `ND ${m.nd}`] });
  }

  return out;
}

if (require.main === module) {
  console.log(`Built ${buildActors().length} actors`);
}

module.exports = buildActors;
