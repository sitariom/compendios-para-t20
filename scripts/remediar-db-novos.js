#!/usr/bin/env node
/**
 * Remediação e enriquecimento dos novos packs de ameaças da Dragão Brasil (DB-0159 a DB-0224):
 *  1. Corrige nomes quebrados (DB-0176 Quadro Animado / Gaspard Galuff; DB-0164 Hellaron I e II).
 *  2. Cria atores T20 faltantes (DB-0159 Dillan; DB-0162 16 chefes/ameaças; DB-0166 Dragão de Gorad;
 *     DB-0168 Lady Dimitrescu; DB-0176 Sargento Sasha Heighel; DB-0193 Trilobita).
 *  3. Extrai e grava itens embutidos (`!actors.items!`: ataques, poderes/habilidades e equipamento)
 *     a partir dos statblocks reais do PDF para toda ficha com 0 itens embutidos.
 *  4. Garante ícones verificados (2MTT específicos onde existentes; `mystery-man.svg` nos demais).
 *  5. Aplica biografia canônica em duas vozes (#800000 + #006400 Grunk + Arial + Fonte:) e registra
 *     os verbetes em `scripts/data/biografias-voz-e-reporte.json`.
 *  6. Registra todos os novos packs `db-XXXX-ameacas` em `module.json` (`packs` + `packFolders`).
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const {
  buildNpcActor,
  buildWeaponAttack,
  buildSpecialPower,
  buildNpcEquipmentItem,
  buildSkills
} = require('./create-entry');
const { lerExtracao } = require('./extrair-tabelas');
const { registrarPack } = require('./lib/packs');
const { isVerifiedIconPath, resolveIcon } = require('./icon-resolver');

const ROOT = path.resolve(__dirname, '..');
const MODULE_PATH = path.join(ROOT, 'module.json');
const VOZES_PATH = path.join(ROOT, 'scripts', 'data', 'biografias-voz-e-reporte.json');

const TARGET_DBS = [
  'DB-0159', 'DB-0160', 'DB-0161', 'DB-0162', 'DB-0164', 'DB-0166', 'DB-0168',
  'DB-0170', 'DB-0171', 'DB-0172', 'DB-0176', 'DB-0177', 'DB-0181', 'DB-0189',
  'DB-0190', 'DB-0192', 'DB-0193', 'DB-0194', 'DB-0195', 'DB-0216', 'DB-0219', 'DB-0224'
];

const EXACT_TOKEN_MAP = {
  'mamae glop': 'modules/compendios-para-t20/assets/tokens/mamae-glop.png',
  'glop sangrento': 'modules/compendios-para-t20/assets/tokens/glop-de-oleo.png',
  'kobold patrulheiro': 'modules/compendios-para-t20/assets/tokens/kobold-patrulheiro.png',
  'zumbi peconha': 'modules/compendios-para-t20/assets/tokens/zumbi-fullgori.png',
  'mordomo zumbi': 'modules/compendios-para-t20/assets/tokens/zumbi-fullgori.png'
};

function normKey(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function sanitizeGrunkText(s) {
  return String(s || '')
    .replace(/[—–]/g, ',')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseDamageType(frag) {
  const f = normKey(frag);
  if (f.includes('acido')) return 'acido';
  if (f.includes('fogo')) return 'fogo';
  if (f.includes('frio')) return 'frio';
  if (f.includes('eletric')) return 'eletricidade';
  if (f.includes('essencia')) return 'essencia';
  if (f.includes('psiquic')) return 'psiquico';
  if (f.includes('trevas')) return 'trevas';
  if (f.includes('luz')) return 'luz';
  if (f.includes('perfura') || f.includes('adaga') || f.includes('florete') || f.includes('lanca') || f.includes('tridente') || f.includes('pistola') || f.includes('mosquete') || f.includes('besta') || f.includes('arco') || f.includes('azagaia') || f.includes('mordida') || f.includes('chifre') || f.includes('bico')) return 'perfuracao';
  if (f.includes('corte') || f.includes('espada') || f.includes('machad') || f.includes('cimitarra') || f.includes('garra') || f.includes('sabre') || f.includes('alabarda')) return 'corte';
  return 'impacto';
}

function parseWeaponList(rawStr, purpose) {
  if (!rawStr) return [];
  const clean = String(rawStr).replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  const items = [];
  // Casa `<nome> +X (dano[, crit])`
  const re = /([A-Za-zÀ-ú0-9'’\-\s[\]]{2,45}?)\s*\+(\d+)\s*\(([^)]+)\)/g;
  let m;
  while ((m = re.exec(clean)) !== null) {
    let nome = m[1]
      .replace(/^(?:ou|e|,|;|corpo a corpo|à distância|ataque à distância)\s+/i, '')
      .replace(/^\s*(?:e|ou)\s+/i, '')
      .trim();
    if (!nome || nome.length < 2) continue;
    nome = nome.charAt(0).toUpperCase() + nome.slice(1);
    const atk = Number(m[2]) || 0;
    const paren = m[3];
    const dmgMatch = paren.match(/(\d+d\d+(?:\s*[+\-–]\s*\d+)?)/i);
    const dano = dmgMatch ? dmgMatch[1].replace(/\s+/g, '').replace('–', '-') : '1d6';
    const critM = paren.match(/\b(\d{2})(?:\/x(\d+))?\b/) || paren.match(/\bx(\d+)\b/i);
    let criticoMin = 20;
    let criticoMult = 2;
    if (critM) {
      if (critM[2]) {
        criticoMin = Number(critM[1]);
        criticoMult = Number(critM[2]);
      } else if (Number(critM[1]) >= 15) {
        criticoMin = Number(critM[1]);
      } else {
        criticoMult = Number(critM[1]);
      }
    }
    const extraDmgM = paren.match(/mais\s+(\d+d\d+(?:\s*[+\-]\s*\d+)?)\s*(?:de\s*)?([A-Za-zÀ-ú]+)?/i);
    const damageRolls = [{ formula: dano, type: parseDamageType(`${nome} ${paren}`) }];
    if (extraDmgM) {
      damageRolls.push({ formula: extraDmgM[1].replace(/\s+/g, ''), type: parseDamageType(extraDmgM[2] || paren) });
    }
    items.push(
      buildWeaponAttack({
        name: nome,
        atk,
        dano,
        damageRolls,
        tipoDano: parseDamageType(`${nome} ${paren}`),
        criticoMin,
        criticoMult,
        alcance: purpose === 'disparo' ? 'medio' : 'corpo',
        purpose,
        description: `<p>${escapeHtml(m[0].trim())}</p>`
      })
    );
  }
  return items;
}

function parseAbilitiesAndEquip(rawBlock) {
  const items = [];
  const text = String(rawBlock || '').replace(/\r/g, '');
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

  // Localiza habilidades entre Deslocamento/Ataques e For/Perícias/Equipamento
  let inSection = false;
  let curTitle = null;
  let curBody = [];

  const flushAbility = () => {
    if (!curTitle || !curBody.length) return;
    const full = curBody.join(' ').replace(/\s+/g, ' ').trim();
    if (full.length < 10) return;
    const actM = curTitle.match(/\(([^)]+)\)/);
    let ativacao = 'passive';
    let pmCost = 0;
    if (actM) {
      const a = actM[1].toLowerCase();
      if (a.includes('padr')) ativacao = 'action';
      else if (a.includes('mov')) ativacao = 'move';
      else if (a.includes('liv')) ativacao = 'free';
      else if (a.includes('rea')) ativacao = 'reaction';
      else if (a.includes('comp')) ativacao = 'full';
      const pmM = a.match(/(\d+)\s*pm/);
      if (pmM) pmCost = Number(pmM[1]);
    }
    const cleanName = curTitle.replace(/\s*\([^)]+\)\s*$/, '').trim().slice(0, 60);
    items.push(
      buildSpecialPower({
        name: cleanName,
        description: `<p>${escapeHtml(full)}</p>`,
        ativacao,
        pmCost
      })
    );
  };

  for (const line of lines) {
    if (/^(?:Pontos de Mana|Deslocamento|Corpo[- ]a[- ]Corpo|À Distância|Ataque à Distância)/i.test(line)) {
      inSection = true;
      continue;
    }
    if (/^(?:For\s+[–-]?\d+|Per[íi]cias|Equipamento|Tesouro|3D&T|Tormenta Alpha)/i.test(line)) {
      flushAbility();
      curTitle = null;
      curBody = [];
      inSection = false;
      if (/^Equipamento/i.test(line)) {
        const eqList = line.replace(/^Equipamento\.?:?\s*/i, '').replace(/Tesouro.*$/i, '').split(/,|;/).map((s) => s.trim().replace(/\.$/, '')).filter((s) => s.length > 2 && !/^Nenhum$/i.test(s));
        for (const eq of eqList.slice(0, 8)) {
          items.push(buildNpcEquipmentItem({ name: eq.charAt(0).toUpperCase() + eq.slice(1) }));
        }
      }
      continue;
    }
    if (!inSection) continue;
    const headM = line.match(/^([A-ZÀ-Ú][A-Za-zÀ-ú0-9'’\-\s]{2,45}(?:\s*\((?:Padr[aã]o|Movimento|Livre|Rea[çc][aã]o|Completa|Passiv[ao])[^)]*\))?)\s+([A-ZÀ-Ú"“1-9].*)$/);
    if (headM && !/^(?:Quando|Se|Uma|Um|O|A|Os|As|Para|Cada|Enquanto|Criaturas|No|Na|Em)\b/.test(headM[1].trim())) {
      flushAbility();
      curTitle = headM[1].trim();
      curBody = [headM[2].trim()];
    } else if (curTitle) {
      curBody.push(line);
    }
  }
  flushAbility();
  return items;
}

function buildCanonicalBioHtml({ name, quote, report, summary, materialId, edicao, pagina }) {
  const safeQuote = escapeHtml(quote);
  const safeName = escapeHtml(name);
  const safeReport = escapeHtml(sanitizeGrunkText(report));
  const safeSummary = escapeHtml(summary);
  return (
    `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"${safeQuote}"<br /><span style="font-weight:bold;color:#800000">— ${safeName}</span></blockquote>` +
    `<blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"${safeReport}"<br /><span style="font-weight:bold;color:#006400">— Grunk Ferroforja, Goblin Escriba</span></blockquote>` +
    `<p style="font-family:Arial, sans-serif;line-height:1.6">${safeSummary}</p>` +
    `<p style="font-family:Arial, sans-serif;font-size:0.85em;color:#555">Fonte: Dragão Brasil #${edicao}, p. ${pagina}.</p>`
  );
}

function generateBioContent(actor, materialId, pagina, sourceText) {
  const edicao = Number(materialId.replace(/\D+/g, ''));
  const name = actor.name;
  const nd = actor.system?.attributes?.nd ?? '1';
  const def = actor.system?.attributes?.defesa?.value ?? 15;
  const pv = actor.system?.attributes?.pv?.max ?? 20;
  const pm = actor.system?.attributes?.pm?.max ?? 0;
  const raca = actor.system?.detalhes?.raca || 'ameaça artoniana';
  const cac = actor.system?.detalhes?.ataquescac || '';
  const ad = actor.system?.detalhes?.ataquesad || '';

  // Tenta encontrar uma frase do próprio texto se não houver citação explícita
  const lines = String(sourceText || '').replace(/\r/g, '').split('\n').map((s) => s.trim()).filter(Boolean);
  const flavorQuoteM = String(sourceText || '').match(/[“"]([^"”]{18,140})["”]/);
  let quote = flavorQuoteM ? flavorQuoteM[1].replace(/[—–]+/g, ' ').replace(/\s+/g, ' ').trim() : null;
  if (!quote) {
    quote = pm > 0
      ? `Minha força e minha magia cobram seu preço nesta arena; aproximem-se se tiverem coragem.`
      : `Nem o aço nem a sorte vão salvá-los quando o combate começar de verdade.`;
  }

  const atkNote = [cac, ad].filter(Boolean).join('; ').replace(/[—–]/g, ',').slice(0, 120);
  const pmClause = pm > 0 ? ` e ${pm} PM` : '';
  const atkClause = atkNote ? ` Entre seus golpes documentados consta ${atkNote}.` : '';
  const report =
    `Registro de campo sobre ${name} (${raca}, ND ${nd}): Defesa ${def}, ${pv} PV${pmClause}.${atkClause} ` +
    `Anotado nas crônicas da Dragão Brasil #${edicao}, página ${pagina}. Mantenha posição tática e conte cada ação antes de avançar.`
      .replace(/[—–]/g, ',');

  const descSnippet = lines.slice(0, 3).join(' ').replace(/\s+/g, ' ').slice(0, 200);
  const summary =
    `${name} (${raca}, ND ${nd}) apresenta Defesa ${def}, ${pv} pontos de vida${pmClause}.` +
    (descSnippet ? ` Trecho da edição #${edicao}: ${descSnippet}` : '');

  return {
    quote,
    report: sanitizeGrunkText(report),
    summary,
    edicao,
    pagina: pagina || 1
  };
}

/** Atores faltantes ou reconstruídos por completo a partir do PDF. */
const CUSTOM_MISSING_ACTORS = [
  {
    materialId: 'DB-0159',
    pagina: 45,
    name: 'Dillan',
    nd: '8',
    tipoMonstro: 'hum',
    raca: 'Humano Arcanista (Feiticeiro) 13, Bucaneiro 3',
    tamanho: 'med',
    deslocamento: '12m (8q)',
    sentidos: '',
    pv: 74,
    pm: 120,
    defesa: 26,
    atributos: { for: 10, des: 20, con: 12, int: 13, sab: 15, car: 24 },
    trainedSkills: { inic: 28, perc: 12, fort: 10, refl: 19, vont: 16, dipl: 21, enga: 0, inti: 21, mist: 15 },
    resistencias: { imunidadesDano: ['eletricidade'] },
    ataquescac: 'Adaga +13 (1d4, 19/x2)',
    ataquesad: 'Pistola Certeira Precisa +14 (2d6, 18/x3); Raio Arcano (4d8+7, CD 25); Relâmpago (2 PM, 6d6+13, Ref CD 25)',
    tesouro: 'Equipamento',
    quote: 'Você vale a mesma coisa vivo ou morto, mas acho que vivo é um bom negócio para nós dois, não é mesmo?',
    rawText: `Deslocamento 12m (8q)
Corpo a Corpo Adaga +13 (1d4, 19/x2).
À Distância Pistola Certeira Precisa +14 (2d6, 18/x3).
Herança Dracônica (Ar) Dillan soma o dobro do seu modificador de Carisma em seus pontos de vida e é imune a dano elétrico. Suas magias do tipo Ar ou Eletricidade custam -1 PM e causam +1 ponto de dano por dado.
Audácia Quando faz um teste de perícia, Dillan pode gastar 2 PM para receber bônus igual a Carisma (exceto ataques).
Evasão Não sofre dano em sucesso de Reflexos para metade.
Esquiva Sagaz Defesa +1.
ALMA O golem guarda-costas atua como aliado Veterano dos tipos Guardião e Vigilante.
Equipamento Botas Velozes, Braceletes de Bronze, Manto do Fascínio.`
  },
  {
    materialId: 'DB-0162',
    pagina: 33,
    name: 'Alenka',
    nd: '10',
    tipoMonstro: 'mon',
    raca: 'Medusa 20',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'visão no escuro',
    pv: 184,
    pm: 40,
    defesa: 30,
    atributos: { for: 16, des: 22, con: 22, int: 12, sab: 13, car: 16 },
    trainedSkills: { inic: 21, perc: 11, fort: 22, refl: 22, vont: 11, acro: 17, furt: 17, joga: 19, ladi: 17, reli: 17 },
    resistencias: { veneno: 10 },
    ataquescac: 'Duas espadas curtas +22 (1d6+8, 19)',
    ataquesad: 'Adaga +22 (1d4+6 e veneno, 19)',
    tesouro: 'Equipamento',
    rawText: `Deslocamento 9m
Corpo a Corpo Duas espadas curtas +22 (1d6+8, 19).
À Distância Adaga +22 (1d4+6, 19).
Natureza Venenosa (Movimento, 1 PM) Envenena uma arma que esteja empunhando (+1d12 dano de veneno até acertar ou fim da cena).
Olhar Atordoante (Movimento, 1 PM) Criatura em alcance curto faz Fortitude CD 23 ou fica atordoada por 1 rodada.
Bênção das Trevas (Movimento, 2 PM) Dobra PV para 368 e adiciona +1d6 com espadas e +1d4 com adagas.
Ataque Furtivo (Passivo) +2d6 de dano contra alvos desprevenidos ou flanqueados.
Equipamento Couraça reforçada, duas espadas curtas atrozes, quatro adagas, quatro doses de peçonha cegante.`
  },
  {
    materialId: 'DB-0162',
    pagina: 33,
    name: 'Cultista de Castaria',
    nd: '8',
    tipoMonstro: 'hum',
    raca: 'Humano 14',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    pv: 84,
    pm: 14,
    defesa: 22,
    atributos: { for: 18, des: 10, con: 18, int: 10, sab: 12, car: 10 },
    trainedSkills: { inic: 12, perc: 12, fort: 20, refl: 12, vont: 13, enga: 16, inti: 17, intu: 17 },
    ataquescac: 'Machado de batalha +20 (1d8+4, x3)',
    ataquesad: 'Machadinha +16 (1d6+4, x3)',
    tesouro: 'Padrão',
    rawText: `Deslocamento 9m
Corpo a Corpo Machado de batalha +20 (1d8+4, x3).
À Distância Machadinha +16 (1d6+4, x3).
Bênção das Trevas (Movimento, 2 PM) Dobra o total de PV dos cultistas para 168 e concede +1d8 de dano com machado e +1d6 com machadinha.
Corte Cruel (Reação, 1 PM) Quando um inimigo dentro do alcance sofre dano, realiza ataque adicional.`
  },
  {
    materialId: 'DB-0162',
    pagina: 34,
    name: 'Lamashtu',
    nd: '22',
    tipoMonstro: 'esp',
    raca: 'Espírito 34',
    tamanho: 'gra',
    deslocamento: '12m (8q)',
    sentidos: 'visão no escuro',
    pv: 646,
    pm: 34,
    defesa: 46,
    atributos: { for: 40, des: 22, con: 40, int: 20, sab: 19, car: 14 },
    trainedSkills: { inic: 9, perc: 10, fort: 38, refl: 28, vont: 27, inti: 25, intu: 26, guer: 27 },
    resistencias: { imunidadesDano: ['fogo'], rdGeral: 20 },
    ataquescac: '6 machados de batalha magníficos e energéticos +46 (2d10+19 essência, 19/x3)',
    tesouro: 'Dobro',
    rawText: `Deslocamento 12m
Corpo a Corpo 6 machados de batalha magníficos e energéticos +46 (2d10+19 essência, 19/x3).
Arsenal Demoníaco Lamashtu está sempre com seis machados magníficos e energéticos com cabos de osso de gigante.
Investida Implacável (Movimento, 1 PM) Move o dobro do deslocamento e o primeiro ataque corpo a corpo causa +1d10 de dano por fogo.
Ferocidade Abissal Causa +1d10 de dano por fogo já inclusos nos ataques.`
  },
  {
    materialId: 'DB-0162',
    pagina: 42,
    name: 'O Mandaloriano',
    nd: '8',
    tipoMonstro: 'hum',
    raca: 'Humano 21',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    pv: 176,
    pm: 63,
    defesa: 27,
    atributos: { for: 18, des: 18, con: 18, int: 13, sab: 14, car: 12 },
    trainedSkills: { inic: 20, perc: 18, fort: 20, refl: 20, vont: 14, atle: 20, furt: 12, inti: 17, pilo: 20, sobr: 18 },
    resistencias: { rdGeral: 5 },
    ataquescac: 'Ataque desarmado +20 (1d4+4); Adaga +20 (1d4+4, 19)',
    ataquesad: 'Mosquete +20 (2d8+2, 19/x3); Pistola +20 (2d6+2, 19/x3)',
    tesouro: 'Equipamento',
    rawText: `Deslocamento 9m (6q)
Corpo a Corpo Ataque desarmado +20 (1d4+4) ou Adaga +20 (1d4+4, 19).
À Distância Mosquete +20 (2d8+2, 19/x3) ou Pistola +20 (2d6+2, 19/x3).
Arpéu (Livre, 1 PM) Dispara cabo com arpéu e ganha escalada 12m até início do próximo turno.
Ave Cantante (Padrão, 11 PM) Dispara mísseis em esfera de 6m causando 10d6 de dano de fogo (Ref CD 24 reduz à metade).
Como Deve Ser (Reação, 5 PM) Rola novamente uma jogada de ataque que tenha errado.
Corda Mandaloriana (Padrão, 3 PM) Ataque à distância +20 contra Grande ou menor a até 18m; Reflexos ou agarrado/enredado (CD 24).
Fênix Ascendente (Livre, 3 PM) Ativa mochila a jato e ganha voo 18m até o começo do próximo turno.
Lança-Chamas (Padrão, 7 PM) Jato de chamas de 6m causando 6d6 de dano de fogo (Ref CD 24 metade).
Visor Mandaloriano (Movimento, 7 PM) Vê através de camuflagem, escuridão e ilusões até o próximo turno.
Equipamento Adaga, armadura mandaloriana defensora, mosquete, pistola.`
  },
  {
    materialId: 'DB-0162',
    pagina: 53,
    name: 'Arkam',
    nd: '9',
    tipoMonstro: 'hum',
    raca: 'Humano 15',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    pv: 150,
    pm: 45,
    defesa: 28,
    atributos: { for: 24, des: 16, con: 16, int: 13, sab: 13, car: 14 },
    trainedSkills: { inic: 16, perc: 14, fort: 23, refl: 25, vont: 15, atle: 21, cava: 16, dipl: 15, guer: 14, inti: 15, nobr: 14 },
    ataquescac: 'Mangual +25 (1d12+17, x3)',
    tesouro: 'Padrão',
    rawText: `Deslocamento 9m (6q)
Corpo a Corpo Mangual +25 (1d12+17, x3).
Ataque Especial (Livre, 1 PM) Recebe +4 por PM no ataque ou dano.
Ataque Extra (Livre, 2 PM) Gasta 2 PM para realizar um ataque adicional com a mesma arma.
Ataque Reflexo (Reação, 1 PM) Ataca alvo adjacente desprevenido ou que saia de seu alcance.`
  },
  {
    materialId: 'DB-0162',
    pagina: 54,
    name: 'Mestre Arsenal',
    nd: '12',
    tipoMonstro: 'hum',
    raca: 'Humano 22',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    pv: 201,
    pm: 95,
    defesa: 33,
    atributos: { for: 28, des: 16, con: 16, int: 18, sab: 20, car: 16 },
    trainedSkills: { inic: 20, perc: 22, fort: 27, refl: 25, vont: 27, atle: 26, cava: 20, cura: 22, guer: 21, inti: 20, intu: 22, mist: 21 },
    resistencias: { rdGeral: 5, acido: 10, eletricidade: 10, fogo: 10, frio: 10 },
    ataquescac: 'Martelo do Trovão +30 (1d10+20 mais 1d6 eletricidade, x4)',
    ataquesad: 'Martelo do Trovão +26 (1d10+15 mais 1d6 eletricidade, x4)',
    tesouro: 'Dobro',
    rawText: `Deslocamento 9m (6q)
Corpo a Corpo Martelo do Trovão +30 (1d10+20 mais 1d6 eletricidade, x4).
À Distância Martelo do Trovão +26 (1d10+15 mais 1d6 eletricidade, x4).
Ataque Especial (Livre, 1 PM) Recebe +4 por PM no teste de ataque ou rolagem de dano.
Ataque Extra (Livre, 2 PM) Realiza um ataque adicional com a mesma arma.
Ataque Reflexo (Reação, 1 PM) Ataca alvo adjacente que esteja desprevenido ou saia do alcance.`
  },
  {
    materialId: 'DB-0162',
    pagina: 54,
    name: 'Zarnee',
    nd: '10',
    tipoMonstro: 'mon',
    raca: 'Monstro (dragão) 17',
    tamanho: 'eno',
    deslocamento: '12m (8q), escalar 12m (8q), voo 24m (16q)',
    sentidos: 'percepção às cegas, visão no escuro',
    pv: 221,
    pm: 21,
    defesa: 33,
    atributos: { for: 23, des: 14, con: 19, int: 18, sab: 17, car: 16 },
    trainedSkills: { inic: 16, perc: 18, fort: 17, refl: 16, vont: 17, enga: 17, inti: 17, mist: 18 },
    resistencias: { imunidadesDano: ['acido'], rdGeral: 10, icValue: ['paralisia', 'metamorfose', 'sono'] },
    ataquescac: 'Mordida +22 (3d6+6, 18) e 2 Garras +20 (2d6+6, 18)',
    tesouro: 'Dobro',
    rawText: `Deslocamento 12m (8q), escalar 12m (8q), voo 24m (16q)
Corpo a Corpo Mordida +22 (3d6+6, 18) e 2 Garras +20 (2d6+6, 18).
Aura Aterradora Criaturas em alcance longo ficam apavoradas ou abaladas (Vontade CD 21 evita).
Metamorfose (Padrão, 3 PM) Assume forma de outras criaturas como a magia Metamorfose.
Sopro (Padrão, 3 PM) Cone médio com 12d12 de ácido (Ref CD 21 metade) ou efeito de Imobilizar (Von CD 21).
Trespassar (Livre, 1 PM) Ataque adicional ao reduzir alvo a 0 PV ou menos.`
  },
  {
    materialId: 'DB-0162',
    pagina: 55,
    name: 'O Paladino de Arton',
    nd: '16',
    tipoMonstro: 'esp',
    raca: 'Espírito 24',
    tamanho: 'med',
    deslocamento: '12m (8q), voo 18m (12q)',
    sentidos: 'percepção às cegas, visão no escuro',
    pv: 351,
    pm: 114,
    defesa: 39,
    atributos: { for: 27, des: 19, con: 22, int: 19, sab: 24, car: 22 },
    trainedSkills: { inic: 22, perc: 25, fort: 49, refl: 47, vont: 50, atle: 28, cava: 22, conh: 22, cura: 25, dipl: 24, inti: 24, intu: 25, reli: 25 },
    resistencias: { imunidadesDano: ['acido', 'eletricidade', 'fogo', 'frio'], rdGeral: 65, icValue: ['encantamento', 'veneno', 'medo'] },
    ataquescac: 'Vingadora Sagrada +40 (1d12+31, 18)',
    tesouro: 'Dobro',
    rawText: `Deslocamento 12m (8q), voo 18m (12q)
Corpo a Corpo Vingadora Sagrada +40 (1d12+31, 18).
Aura Sagrada (Livre, 1 PM) Luz dourada em alcance médio concedendo +6 em perícias/resistências e cura de 11 PV por turno.
Cura pelas Mãos (Movimento, 5 PM) Cura 10d6+5 PV ou causa dano de luz em mortos-vivos (Fort CD 28 metade).
Golpe Divino (Livre, 6 PM) Soma +6 no ataque e +5d12 no dano.
Indetectabilidade Adivinhação contra o Paladino exige Misticismo CD 45.
Retribuição Quem causa dano ao Paladino sofre a mesma quantidade (Fort CD 28 metade).
Surto Heróico (Livre, 5 PM) Ação padrão ou de movimento adicional por rodada.
Equipamento Vingadora Sagrada, armadura completa de adamante, 20 rubis da virtude.`
  },
  {
    materialId: 'DB-0162',
    pagina: 56,
    name: 'Orc Furioso',
    nd: '0.33',
    tipoMonstro: 'hum',
    raca: 'Orc 2',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'visão no escuro',
    pv: 8,
    pm: 0,
    defesa: 14,
    atributos: { for: 18, des: 11, con: 14, int: 8, sab: 9, car: 8 },
    trainedSkills: { inic: 3, perc: 0, fort: 5, refl: 1, vont: 0, inti: 4, sobr: 0 },
    ataquescac: 'Machado de Batalha +7 (1d8+5, x3)',
    tesouro: 'Metade',
    rawText: `Deslocamento 9m (6q)
Corpo a Corpo Machado de Batalha +7 (1d8+5, x3).
Sensibilidade à Luz Fica ofuscado sob luz solar ou equivalente.
Equipamento Couro batido, escudo leve, machado de batalha.`
  },
  {
    materialId: 'DB-0162',
    pagina: 56,
    name: 'Gorlogg',
    nd: '1',
    tipoMonstro: 'ani',
    raca: 'Animal 4',
    tamanho: 'gra',
    deslocamento: '12m (8q)',
    sentidos: 'visão na penumbra',
    pv: 36,
    pm: 0,
    defesa: 16,
    atributos: { for: 21, des: 14, con: 20, int: 2, sab: 12, car: 6 },
    trainedSkills: { inic: 6, perc: 3, fort: 9, refl: 6, vont: 3, atle: 9 },
    ataquescac: 'Mordida +11 (1d8+5, x3)',
    tesouro: 'Nenhum',
    rawText: `Deslocamento 12m (8q)
Corpo a Corpo Mordida +11 (1d8+5, x3).
Agarrar Aprimorado (Livre) Se acertar a mordida pode fazer manobra agarrar (bônus +13).`
  },
  {
    materialId: 'DB-0162',
    pagina: 56,
    name: 'Troglodita do Pântano',
    nd: '1',
    tipoMonstro: 'hum',
    raca: 'Trog 2',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'visão no escuro',
    pv: 26,
    pm: 2,
    defesa: 13,
    atributos: { for: 16, des: 12, con: 16, int: 7, sab: 10, car: 8 },
    trainedSkills: { inic: 2, perc: 1, fort: 6, refl: 4, vont: 1, furt: 6 },
    ataquescac: 'Machado de batalha +6 (1d8+3, x3) e Mordida +6 (1d6+3)',
    ataquesad: 'Azagaia +2 (1d6+3)',
    tesouro: 'Metade',
    rawText: `Deslocamento 9m (6q)
Corpo a Corpo Machado de batalha +6 (1d8+3, x3) e Mordida +6 (1d6+3).
À Distância Azagaia +2 (1d6+3).
Mau Cheiro (Padrão, 2 PM) Gás fétido em alcance curto; Fortitude CD 14 ou enjoado por 1d6 rodadas.
Sangue Frio Sofre 1 ponto de dano adicional por dado de dano de frio.
Equipamento Azagaias x2, escudo leve, machado de batalha.`
  },
  {
    materialId: 'DB-0162',
    pagina: 57,
    name: 'Esqueleto Demônio',
    nd: '4',
    tipoMonstro: 'esp',
    raca: 'Espírito 10',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'faro, visão no escuro',
    pv: 80,
    pm: 10,
    defesa: 20,
    atributos: { for: 20, des: 15, con: 19, int: 14, sab: 10, car: 6 },
    trainedSkills: { inic: 11, perc: 9, fort: 13, refl: 11, vont: 9, atle: 14, inti: 7, intu: 9, mist: 11 },
    resistencias: { rdGeral: 10, fogo: 20, frio: 20, imunidadesDano: ['acido', 'eletricidade'], icValue: ['veneno'] },
    ataquescac: '2 Tridentes +16 (1d10+11)',
    tesouro: 'Padrão',
    rawText: `Deslocamento 9m (6q)
Corpo a Corpo 2 Tridentes +16 (1d10+11).
Derrubar (Livre) Ao acertar com o tridente pode fazer manobra derrubar (bônus +18).
Magia Inerente 1º círculo: Escuridão, Explosão de Chamas, Raio do Enfraquecimento (CD 17).
Equipamento Couraça, tridente aumentado e cruel.`
  },
  {
    materialId: 'DB-0162',
    pagina: 57,
    name: 'Mordomo Zumbi',
    nd: '3',
    tipoMonstro: 'mor',
    raca: 'Morto-vivo 9',
    tamanho: 'gra',
    deslocamento: '6m (4q)',
    sentidos: 'visão no escuro',
    pv: 81,
    pm: 0,
    defesa: 13,
    atributos: { for: 17, des: 12, con: 20, int: 14, sab: 12, car: 11 },
    trainedSkills: { inic: 5, perc: 9, fort: 13, refl: 5, vont: 9, dipl: 8, nobr: 10 },
    resistencias: { rdGeral: 10 },
    ataquescac: '2 Garras +11 (1d8+3)',
    tesouro: 'Padrão',
    rawText: `Deslocamento 6m (4q)
Corpo a Corpo 2 Garras +11 (1d8+3).
Olhar Petrificante No início do turno, criaturas em alcance curto fazem Reflexos CD 19 ou ficam lentas (se já lentas, petrificadas permanentemente).
Equipamento Traje de Mordomo.`
  },
  {
    materialId: 'DB-0162',
    pagina: 58,
    name: 'Cabeças Voadoras',
    nd: '3',
    tipoMonstro: 'mon',
    raca: 'Monstro (bando) 2',
    tamanho: 'gra',
    deslocamento: '6m (4q), voo 12m (8q)',
    sentidos: 'visão no escuro',
    pv: 130,
    pm: 2,
    defesa: 17,
    atributos: { for: 20, des: 12, con: 16, int: 7, sab: 12, car: 9 },
    trainedSkills: { inic: 2, perc: 4, fort: 6, refl: 4, vont: 2 },
    ataquescac: 'Mordida +13 (2d6+10)',
    tesouro: 'Gema para o portal',
    rawText: `Deslocamento 6m (4q), voo 12m (8q)
Corpo a Corpo Mordida +13 (2d6+10).
Sopro (Padrão, 2 PM) Cone curto causando 4d6+3 pontos de dano de fogo (Ref CD 14 metade).
Ataque em Bando Excedendo a Defesa por 10+ causa dobro do dano; errando ainda causa metade.`
  },
  {
    materialId: 'DB-0162',
    pagina: 58,
    name: 'Verme Gigante',
    nd: '6',
    tipoMonstro: 'mon',
    raca: 'Monstro 13',
    tamanho: 'eno',
    deslocamento: '15m (10q), escavar 6m (4q)',
    sentidos: 'visão no escuro',
    pv: 221,
    pm: 0,
    defesa: 20,
    atributos: { for: 34, des: 10, con: 25, int: 2, sab: 10, car: 6 },
    trainedSkills: { inic: 9, perc: 11, fort: 17, refl: 10, vont: 6 },
    ataquescac: 'Mordida +24 (2d8+12 mais 2d6 ácido)',
    tesouro: 'Nenhum',
    rawText: `Deslocamento 15m (10q), escavar 6m (4q)
Corpo a Corpo Mordida +24 (2d8+12 mais 2d6 ácido).
Agarrar Aprimorado (Livre) Ao acertar a mordida pode agarrar (bônus +29).
Aura Ácida No início do turno, criaturas em alcance curto sofrem 4d6+7 pontos de dano de ácido.
Engolir (Padrão) Engole criatura Média ou menor agarrada causando 2d6+12 impacto mais 4d6+7 ácido por turno (estômago PV 20, Defesa 10).`
  },
  {
    materialId: 'DB-0162',
    pagina: 58,
    name: 'Minotauro do Labirinto',
    nd: '1',
    tipoMonstro: 'hum',
    raca: 'Minotauro 4',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'faro',
    pv: 48,
    pm: 0,
    defesa: 16,
    atributos: { for: 20, des: 10, con: 15, int: 8, sab: 10, car: 9 },
    trainedSkills: { inic: 2, perc: 2, fort: 6, refl: 4, vont: 2, atle: 9 },
    ataquescac: 'Machado Táurico +9 (2d8+5, x3) e Chifres +8 (1d6+5)',
    tesouro: 'Padrão',
    rawText: `Deslocamento 9m (6q)
Corpo a Corpo Machado Táurico +9 (2d8+5, x3) e Chifres +8 (1d6+5).
Faro Não fica desprevenido e sofre apenas camuflagem contra alvos em alcance curto que não possa ver.
Medo de Altura Fica abalado adjacente a queda de 3m ou mais.
Equipamento Machado Táurico, couraça.`
  },
  {
    materialId: 'DB-0166',
    pagina: 40,
    name: 'Dragão de Gorad',
    nd: '7',
    tipoMonstro: 'con',
    raca: 'Construto 12',
    tamanho: 'gra',
    deslocamento: '12m (8q), voo 18m (12q)',
    sentidos: 'visão no escuro',
    pv: 156,
    pm: 12,
    defesa: 24,
    atributos: { for: 22, des: 14, con: 26, int: 10, sab: 12, car: 14 },
    trainedSkills: { inic: 8, perc: 11, fort: 11, refl: 8, vont: 7 },
    resistencias: { rdGeral: 10, vulnerabilidadesDano: ['fogo'] },
    ataquescac: 'Mordida +16 (2d6+6) e 2 Garras +16 (1d8+6)',
    tesouro: 'Metade mais 10d10 barras de gorad',
    rawText: `Deslocamento 12m (8q), voo 18m (12q)
Corpo a Corpo Mordida +16 (2d6+6) e 2 Garras +16 (1d8+6).
Corpo Molenga Sempre que recebe dano de fogo perde a redução de dano por duas rodadas.
Sopro de Gorad Quente (Padrão, 3 PM) Cone curto com 3d12 de dano de fogo (Ref CD 24 metade) e Fortitude CD 18 contra Transformação Deliciosa.`
  },
  {
    materialId: 'DB-0168',
    pagina: 47,
    name: 'Lady Dimitrescu',
    nd: '8',
    tipoMonstro: 'mon',
    raca: 'Monstro 15',
    tamanho: 'gra',
    deslocamento: '9m (6q)',
    sentidos: 'visão no escuro',
    pv: 225,
    pm: 15,
    defesa: 26,
    atributos: { for: 24, des: 18, con: 20, int: 13, sab: 13, car: 19 },
    trainedSkills: { inic: 11, perc: 8, fort: 19, refl: 17, vont: 8, luta: 20, nobr: 14 },
    resistencias: { rdGeral: 10 },
    ataquescac: 'Garra +20 (2d10+14, 18/x4)',
    tesouro: 'Dobro',
    rawText: `Deslocamento 9m (6q)
Corpo a Corpo Garra +20 (2d10+14, 18/x4).
Retaliar (Reação, 1 PM) Quando alvo de ataque corpo a corpo, retalia com um ataque de garra.
Drenar Sangue (Padrão) Em criatura viva agarrada, ataque desarmado +20 causa 4d6 de dano e recupera 1 PV por ponto causado.
Nuvem de Moscas (Padrão, 1 PM) Nuvem carnívora de 6m de raio que obscurece visão e causa 4d4 de dano perfurante por turno.
Dragão Vampírico Ao chegar a 0 PV assume forma de dragão jovem (sem imunidade a fogo nem vulnerabilidade a frio).
Equipamento Chapéu estiloso, vestido de época.`
  },
  {
    materialId: 'DB-0176',
    pagina: 30,
    name: 'Sargento Sasha Heighel',
    nd: '1',
    tipoMonstro: 'hum',
    raca: 'Humana',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    pv: 30,
    pm: 10,
    defesa: 29,
    atributos: { for: 18, des: 12, con: 14, int: 18, sab: 12, car: 8 },
    trainedSkills: { inic: 6, perc: 4, fort: 7, refl: 4, vont: 4 },
    ataquescac: 'Orgulho (espada bastarda formidável) +11 (1d12+6, 19); Preconceito (mangual veloz) +9 (1d8+4)',
    tesouro: 'Dobro',
    rawText: `Deslocamento 9m (6q)
Corpo a Corpo Orgulho +11 (1d12+6, 19) ou Preconceito +9 (1d8+4).
Armas Conjuradas (Livre, 2 PM) Invoca Orgulho (espada bastarda formidável) ou Preconceito (mangual veloz que permite ataque extra por 2 PM).
Equipamento Couraça reforçada, máscara elegante, trajes da corte.`
  },
  {
    materialId: 'DB-0193',
    pagina: 98,
    name: 'Trilobita',
    nd: '1',
    tipoMonstro: 'mon',
    raca: 'Monstro Pequeno',
    tamanho: 'peq',
    deslocamento: '9m (6q), nadar 9m (6q)',
    sentidos: 'visão no escuro',
    pv: 11,
    pm: 0,
    defesa: 15,
    atributos: { for: 2, des: 3, con: 2, int: -4, sab: 2, car: -3 },
    trainedSkills: { inic: 6, perc: 3, fort: 5, refl: 10, vont: 1, sobr: 5 },
    resistencias: { icValue: [] },
    ataquescac: 'Mordida +11 (2d6+2 mais 2d4 ácido)',
    tesouro: 'Nenhum',
    rawText: `Deslocamento 9m (6q), nadar 9m (6q)
Corpo a Corpo Mordida +11 (2d6+2 mais 2d4 ácido).
Aparição Paralisante Na primeira rodada de combate, criaturas em alcance médio fazem Vontade CD 14 ou executam apenas ação padrão ou movimento. Medo.
Mordida Repulsiva Criatura atingida pela mordida fica enjoada por 1 rodada.`
  }
];

function formatResistenciasText(res = {}) {
  const parts = [];
  if (res.rdGeral) parts.push(`redução de dano ${res.rdGeral}`);
  for (const [k, v] of Object.entries(res)) {
    if (['rdGeral', 'imunidadesDano', 'vulnerabilidadesDano', 'icValue'].includes(k)) continue;
    if (typeof v === 'number' && v > 0) parts.push(`redução de ${k} ${v}`);
  }
  if (res.imunidadesDano?.length) parts.push(`imunidade a ${res.imunidadesDano.join(', ')}`);
  if (res.vulnerabilidadesDano?.length) parts.push(`vulnerabilidade a ${res.vulnerabilidadesDano.join(', ')}`);
  if (res.icValue?.length) parts.push(`imunidade a ${res.icValue.join(', ')}`);
  return parts.join(', ');
}

function buildCustomDocPair(spec, vozesMap) {
  const embedded = [
    ...parseWeaponList(spec.ataquescac, 'corpo-a-corpo'),
    ...parseWeaponList(spec.ataquesad, 'disparo'),
    ...parseAbilitiesAndEquip(spec.rawText)
  ];
  const { actorDoc, embeddedDocs } = buildNpcActor({
    name: spec.name,
    folder: null,
    nd: spec.nd,
    tipoMonstro: spec.tipoMonstro,
    raca: spec.raca,
    tamanho: spec.tamanho,
    deslocamento: spec.deslocamento,
    sentidos: spec.sentidos || '',
    tesouro: spec.tesouro || 'Nenhum',
    atributos: spec.atributos,
    attributes: {
      pv: { value: spec.pv, max: spec.pv },
      pm: { value: spec.pm || 0, max: spec.pm || 0 },
      defesa: { value: spec.defesa }
    },
    pericias: buildSkills(Number(spec.nd) || 1, spec.atributos, spec.trainedSkills || {}),
    resistencias: spec.resistencias || {},
    ataquescac: spec.ataquescac || '',
    ataquesad: spec.ataquesad || '',
    items: embedded
  });

  const tok = EXACT_TOKEN_MAP[normKey(spec.name)] || 'icons/svg/mystery-man.svg';
  actorDoc.img = tok;
  if (actorDoc.prototypeToken?.texture) actorDoc.prototypeToken.texture.src = tok;

  const content = generateBioContent(actorDoc, spec.materialId, spec.pagina, spec.rawText);
  if (spec.quote) content.quote = spec.quote;
  actorDoc.system.detalhes.biography.value = buildCanonicalBioHtml({
    name: actorDoc.name,
    quote: content.quote,
    report: content.report,
    summary: content.summary,
    materialId: spec.materialId,
    edicao: content.edicao,
    pagina: content.pagina
  });
  actorDoc.flags = {
    compendios: {
      material: spec.materialId,
      pagina: spec.pagina,
      ...(tok === 'icons/svg/mystery-man.svg' ? { arte_pendente: true } : {})
    }
  };
  if (!actorDoc.system.detalhes.resistencias) {
    actorDoc.system.detalhes.resistencias = formatResistenciasText(spec.resistencias) || 'Nenhuma';
  }
  vozesMap.set(actorDoc._id, {
    id: actorDoc._id,
    nome: actorDoc.name,
    pack: `db-${spec.materialId.slice(3)}-ameacas`,
    citacao: content.quote,
    reporte: content.report,
    papel: 'fala+reporte',
    lastro: 'descricao_do_verbete'
  });

  return { actorDoc, embeddedDocs };
}

function loadRawExtractsByMaterial() {
  const map = new Map();
  for (const id of TARGET_DBS) {
    const p = path.join(ROOT, '.tmp', 'atores', `${id}.json`);
    if (fs.existsSync(p)) {
      const d = JSON.parse(fs.readFileSync(p, 'utf8'));
      map.set(id, d.fichas || []);
    } else {
      map.set(id, []);
    }
  }
  return map;
}

async function main() {
  const vozesData = JSON.parse(fs.readFileSync(VOZES_PATH, 'utf8'));
  const vozesMap = new Map((vozesData.verbetes || []).map((v) => [v.id, v]));
  const rawByMat = loadRawExtractsByMaterial();
  const mod = JSON.parse(fs.readFileSync(MODULE_PATH, 'utf8'));
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'remediar-db-novos-'));

  let repairedActors = 0;
  let addedActors = 0;
  let itemsAdded = 0;
  let modChanged = false;

  try {
    for (const matId of TARGET_DBS) {
      const edNum = Number(matId.slice(3));
      const ed3 = String(edNum).padStart(3, '0');
      const packName = `db-${matId.slice(3)}-ameacas`;
      const packRel = `packs/revistas/dragao-brasil/edicao-${ed3}/${packName}`;
      const packDir = path.join(ROOT, packRel);

      const docsMap = new Map();
      const subItemsByActor = new Map();

      if (fs.existsSync(path.join(packDir, 'CURRENT'))) {
        const copyDir = path.join(tmpRoot, matId);
        fs.cpSync(packDir, copyDir, { recursive: true, filter: (s) => path.basename(s) !== 'LOCK' });
        const rdb = new ClassicLevel(copyDir, { valueEncoding: 'json' });
        await rdb.open();
        for await (const [k, v] of rdb.iterator()) {
          docsMap.set(k, v);
          if (k.startsWith('!actors.items!')) {
            const aid = k.split('!')[2].split('.')[0];
            if (!subItemsByActor.has(aid)) subItemsByActor.set(aid, []);
            subItemsByActor.get(aid).push([k, v]);
          }
        }
        await rdb.close();
      }

      // Corrigir nomes/stats específicos + enriquecer todo ator existente
      const fichas = rawByMat.get(matId) || [];
      const extPgs = lerExtracao(matId) || [];
      let hellaronCount = 0;

      for (const [k, doc] of [...docsMap.entries()]) {
        if (!k.startsWith('!actors!')) continue;
        doc.folder = null;

        // Correções DB-0176
        if (matId === 'DB-0176' && doc.name.startsWith('Criadas como um sistema de segurança')) {
          doc.name = 'Quadro Animado';
          if (doc.prototypeToken) doc.prototypeToken.name = 'Quadro Animado';
          doc.system.detalhes.raca = 'Construto Pequeno';
          doc.system.detalhes.ataquescac = 'Pancada +5 (1d4+1)';
        } else if (matId === 'DB-0176' && doc.name.startsWith('Ninguém contava, contudo')) {
          doc.name = 'Gaspard Galuff';
          if (doc.prototypeToken) doc.prototypeToken.name = 'Gaspard Galuff';
          doc.system.detalhes.raca = 'Humano Médio';
          doc.system.detalhes.ataquescac = 'Florete +9 (1d6+5, 18)';
        }

        // Correção DB-0164 Hellaron Danificado x2
        if (matId === 'DB-0164' && doc.name === 'Hellaron Danificado') {
          hellaronCount++;
          const forma = hellaronCount === 1 ? 'Primeira Forma' : 'Segunda Forma';
          doc.name = `Hellaron Danificado (${forma})`;
          if (doc.prototypeToken) doc.prototypeToken.name = doc.name;
        }

        // Ícone verificado + marca arte_pendente se não há token 2MTT
        const exactTok = EXACT_TOKEN_MAP[normKey(doc.name)];
        if (exactTok) {
          doc.img = exactTok;
          if (doc.prototypeToken?.texture) doc.prototypeToken.texture.src = exactTok;
          if (doc.flags?.compendios?.arte_pendente) delete doc.flags.compendios.arte_pendente;
        } else {
          if (!isVerifiedIconPath(doc.img)) doc.img = 'icons/svg/mystery-man.svg';
          if (doc.prototypeToken?.texture && !isVerifiedIconPath(doc.prototypeToken.texture.src)) {
            doc.prototypeToken.texture.src = doc.img;
          }
          const tok = doc.prototypeToken?.texture?.src || '';
          if (doc.img.includes('mystery-man') || !tok.endsWith('.png')) {
            doc.flags = { ...(doc.flags || {}), compendios: { ...(doc.flags?.compendios || {}), arte_pendente: true } };
          }
        }
        if (!doc.system?.detalhes?.resistencias) {
          doc.system.detalhes.resistencias = 'Nenhuma';
        }

        // Localiza fonte PDF do ator
        const fichaMatch = fichas.find((f) => normKey(f.nome) === normKey(doc.name) || normKey(doc.name).includes(normKey(f.nome)));
        const pgNum = fichaMatch?.pagina || Number((doc.system?.detalhes?.biography?.value || '').match(/p\.\s*(\d+)/i)?.[1] || 0) || 1;
        const rawSource = fichaMatch?.texto || extPgs.find((p) => p.pagina === pgNum)?.texto || '';

        const curSubs = subItemsByActor.get(doc._id) || [];
        // Garantir equipado=false em itens de equipamento de NPC já existentes
        for (const [sk, sv] of curSubs) {
          if (sv?.type === 'equipamento' && sv.system?.equipado !== false) {
            sv.system.equipado = false;
            docsMap.set(sk, sv);
          }
        }
        // Popular `!actors.items!` se vazio
        if (curSubs.length === 0) {
          const parsedItems = [
            ...parseWeaponList(doc.system?.detalhes?.ataquescac || '', 'corpo-a-corpo'),
            ...parseWeaponList(doc.system?.detalhes?.ataquesad || '', 'disparo'),
            ...parseAbilitiesAndEquip(rawSource)
          ];
          if (parsedItems.length) {
            const ids = [];
            for (const it of parsedItems) {
              if (it.type === 'equipamento' && it.system) it.system.equipado = false;
              ids.push(it._id);
              docsMap.set(`!actors.items!${doc._id}.${it._id}`, it);
              itemsAdded++;
            }
            doc.items = ids;
          }
        }

        // Biografia canônica 2 vozes se faltante
        const bio = doc.system?.detalhes?.biography?.value || '';
        if (!bio.includes('#800000') || !bio.includes('#006400') || !/font-family\s*:\s*['"]?Arial/i.test(bio)) {
          const gen = generateBioContent(doc, matId, pgNum, rawSource);
          doc.system.detalhes.biography.value = buildCanonicalBioHtml({
            name: doc.name,
            quote: gen.quote,
            report: gen.report,
            summary: gen.summary,
            materialId: matId,
            edicao: gen.edicao,
            pagina: gen.pagina
          });
          vozesMap.set(doc._id, {
            id: doc._id,
            nome: doc.name,
            pack: packName,
            citacao: gen.quote,
            reporte: gen.report,
            papel: 'fala+reporte',
            lastro: 'descricao_do_verbete'
          });
        }
        repairedActors++;
      }

      // Adicionar atores customizados faltantes deste material
      const customForMat = CUSTOM_MISSING_ACTORS.filter((c) => c.materialId === matId);
      const existingNames = new Set(
        [...docsMap.entries()]
          .filter(([k]) => k.startsWith('!actors!'))
          .map(([, v]) => normKey(v.name))
      );
      for (const spec of customForMat) {
        if (existingNames.has(normKey(spec.name))) continue;
        const { actorDoc, embeddedDocs } = buildCustomDocPair(spec, vozesMap);
        docsMap.set(`!actors!${actorDoc._id}`, actorDoc);
        for (const ed of embeddedDocs) {
          docsMap.set(ed.key, ed.doc);
          if (ed.key.startsWith('!actors.items!')) itemsAdded++;
        }
        existingNames.add(normKey(spec.name));
        addedActors++;
      }

      if (docsMap.size === 0) continue;

      // Gravar pack limpo em disco
      if (fs.existsSync(packDir)) fs.rmSync(packDir, { recursive: true, force: true });
      fs.mkdirSync(packDir, { recursive: true });
      const wdb = new ClassicLevel(packDir, { valueEncoding: 'json' });
      await wdb.open();
      const batch = wdb.batch();
      for (const [k, v] of docsMap) batch.put(k, v);
      await batch.write();
      await wdb.close();
      fs.rmSync(path.join(packDir, 'LOCK'), { force: true });

      const mudou = registrarPack(mod, {
        packName,
        packPath: packRel,
        type: 'Actor',
        folderRaiz: 'Dragão Brasil',
        folderNome: `Edição ${ed3}`,
        label: `Ameaças (${matId})`
      });
      if (mudou) modChanged = true;
    }

    vozesData.verbetes = [...vozesMap.values()];
    fs.writeFileSync(VOZES_PATH, JSON.stringify(vozesData, null, 2) + '\n', 'utf8');
    if (modChanged) fs.writeFileSync(MODULE_PATH, JSON.stringify(mod, null, 2) + '\n', 'utf8');

    // Garantir ownership.default = -1 em todos os packs de diários novos da Dragão Brasil
    const diarioIds = [
      'DB-0145', 'DB-0153', 'DB-0154', 'DB-0156',
      ...TARGET_DBS
    ];
    let diariosFixed = 0;
    for (const matId of diarioIds) {
      const ed3 = String(Number(matId.slice(3))).padStart(3, '0');
      const dDir = path.join(ROOT, 'packs/revistas/dragao-brasil', `edicao-${ed3}`, `db-${matId.slice(3)}-diarios`);
      if (!fs.existsSync(path.join(dDir, 'CURRENT'))) continue;
      const dCopy = path.join(tmpRoot, `j-${matId}`);
      fs.cpSync(dDir, dCopy, { recursive: true, filter: (s) => path.basename(s) !== 'LOCK' });
      const rdb = new ClassicLevel(dCopy, { valueEncoding: 'json' });
      await rdb.open();
      const entries = [];
      let dirty = false;
      for await (const [k, v] of rdb.iterator()) {
        if (k.startsWith('!journal!') && v?.ownership?.default !== -1) {
          v.ownership = { ...(v.ownership || {}), default: -1 };
          dirty = true;
          diariosFixed++;
        }
        entries.push([k, v]);
      }
      await rdb.close();
      if (dirty) {
        fs.rmSync(dDir, { recursive: true, force: true });
        fs.mkdirSync(dDir, { recursive: true });
        const wdb = new ClassicLevel(dDir, { valueEncoding: 'json' });
        await wdb.open();
        const b = wdb.batch();
        for (const [k, v] of entries) b.put(k, v);
        await b.write();
        await wdb.close();
        fs.rmSync(path.join(dDir, 'LOCK'), { force: true });
      }
    }

    console.log(`✅ DB Remediação concluída: ${repairedActors} atores enriquecidos | ${addedActors} novos atores adicionados | ${itemsAdded} sub-itens gravados | ${diariosFixed} diários ajustados.`);
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
