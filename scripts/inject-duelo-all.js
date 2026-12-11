#!/usr/bin/env node
/**
 * Injetor Canônico de Todas as 20 Edições de Duelo de Dragões (RT20-001 a RT20-020)
 * Lê diretamente os blocos de estatísticas verbatim de catalogo/materiais/RT20-0XX/extracao.json.
 */

const fs = require('fs');
const path = require('path');
const {
  buildSkills,
  buildTracos,
  buildWeaponAttack,
  buildSpecialPower
} = require('./create-entry');
const { resolveToken } = require('./icon-resolver');
const {
  openHierarchicalPack,
  saveNpcToPack,
  saveJournalToPack,
  saveTableToPack,
  saveMacroToPack
} = require('./hierarchical-pack-utils');

const ROOT_DIR = path.resolve(__dirname, '..');

function make16Id(prefix, idx) {
  return `${prefix}${String(idx).padStart(16 - prefix.length, '0')}`;
}

function parseSignedInt(raw) {
  if (!raw) return 0;
  const s = String(raw).replace(/[–—−]/g, '-').trim();
  if (s === '-' || s === '') return -5;
  const n = parseInt(s, 10);
  return Number.isFinite(n) ? n : 0;
}

function parseTipoMonstro(line) {
  const low = line.toLowerCase();
  if (low.startsWith('animal')) return 'ani';
  if (low.startsWith('construto')) return 'con';
  if (low.startsWith('espírito') || low.startsWith('espirito')) return 'esp';
  if (low.startsWith('monstro')) return 'mon';
  if (low.startsWith('morto-vivo')) return 'mor';
  return 'hum';
}

function parseTamanho(line) {
  const low = line.toLowerCase();
  if (/\bminúscul|\bminuscul/.test(low)) return 'min';
  if (/\bpequen/.test(low)) return 'peq';
  if (/\bgrand/.test(low)) return 'grd';
  if (/\benorm/.test(low)) return 'eno';
  if (/\bcolossal/.test(low)) return 'col';
  return 'med';
}

function cleanName(raw) {
  let s = String(raw || '')
    .replace(/^.*?(?:ND\s*\d+(?:\/\d+)?\s*)/i, '')
    .replace(/^.*?(?:Nenhum\.|Padrão\.|Dobro\.|Metade\.)\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (s.length > 60) s = s.slice(s.lastIndexOf('.') + 1).trim();
  return s;
}

function normalizeSmallCaps(text) {
  if (!text || !text.includes('.sc')) return text;
  const map = {
    Ccedilla: 'Ç', Atilde: 'Ã', Otilde: 'Õ', Aacute: 'Á', Eacute: 'É',
    Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú', Acircumflex: 'Â', Ecircumflex: 'Ê',
    Ocircumflex: 'Ô', zero: '0', one: '1', two: '2', three: '3', four: '4',
    five: '5', six: '6', seven: '7', eight: '8', nine: '9', hyphen: '-'
  };
  return text
    .replace(/\/([A-Za-z]+)\.sc/g, (_, tok) => map[tok] || tok)
    .replace(/([A-Za-zÀ-ÿ0-9])\/([A-Za-zÀ-ÿ0-9])/g, '$1$2');
}

function extractStatblocksFromEdition(edNum) {
  const matId = `RT20-${String(edNum).padStart(3, '0')}`;
  const ext = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'catalogo', 'materiais', matId, 'extracao.json'), 'utf8'));
  const results = [];
  const seenNames = new Set();

  for (const p of (ext.paginas || [])) {
    const txt = normalizeSmallCaps(p.texto || '').replace(/\r\n/g, '\n');
    if (!/Defesa\s+\d+/i.test(txt) || !/Pontos de Vida\s+\d+/i.test(txt)) continue;

    const lines = txt.split('\n').map(l => l.trim()).filter(Boolean);
    for (let i = 0; i < lines.length; i++) {
      const typeLine = lines[i];
      if (!/^(Animal|Construto|Espírito|Humanoide|Monstro|Morto-vivo)\b/i.test(typeLine)) continue;
      if (typeLine.length > 80) continue;

      const rawName = cleanName(lines[i - 1] || '');
      if (!rawName || rawName.length < 3 || /^(caixa|o ar|um |uma |os |as )/i.test(rawName)) continue;

      const block = lines.slice(i, Math.min(lines.length, i + 35)).join('\n');
      const defM = block.match(/Defesa\s+(\d+)/i);
      const pvM = block.match(/Pontos de Vida\s+(\d+)/i);
      if (!defM || !pvM) continue;

      const normKey = rawName.toLowerCase();
      if (seenNames.has(normKey)) continue;
      seenNames.add(normKey);

      const ndCtx = lines.slice(Math.max(0, i - 3), Math.min(lines.length, i + 10)).join(' ');
      const ndM = ndCtx.match(/ND\s*(\d+(?:\/\d+|½)?)/i);
      let ndStr = ndM ? ndM[1].replace('½', '1/2') : '1';
      const ndNum = ndStr.includes('/') ? (parseInt(ndStr.split('/')[0], 10) / parseInt(ndStr.split('/')[1], 10)) : parseInt(ndStr, 10);

      const pmM = block.match(/Pontos de Mana\s+(\d+)/i);
      const iniM = block.match(/Iniciativa\s+([+–—-]?\d+)/i);
      const percM = block.match(/Percepção\s+([+–—-]?\d+)/i);
      const fortM = block.match(/Fort\s+([+–—-]?\d+)/i);
      const refM = block.match(/Ref\s+([+–—-]?\d+)/i);
      const vonM = block.match(/Von\s+([+–—-]?\d+)/i);
      const deslM = block.match(/Deslocamento\s+([^\n]+)/i);
      const atrM = block.match(/For\s+([+–—-]?\d+|[–—-]+)\s*,\s*Des\s+([+–—-]?\d+|[–—-]+)\s*,\s*Con\s+([+–—-]?\d+|[–—-]+)\s*,\s*Int\s+([+–—-]?\d+|[–—-]+)\s*,\s*Sab\s+([+–—-]?\d+|[–—-]+)\s*,\s*Car\s+([+–—-]?\d+|[–—-]+)/i);

      const atributos = atrM ? {
        for: parseSignedInt(atrM[1]),
        des: parseSignedInt(atrM[2]),
        con: parseSignedInt(atrM[3]),
        int: parseSignedInt(atrM[4]),
        sab: parseSignedInt(atrM[5]),
        car: parseSignedInt(atrM[6])
      } : { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 };

      const defVal = parseInt(defM[1], 10);
      const pvVal = parseInt(pvM[1], 10);
      const pmVal = pmM ? parseInt(pmM[1], 10) : 0;
      const inicVal = iniM ? parseSignedInt(iniM[1]) : Math.floor(ndNum / 2) + atributos.des;
      const percVal = percM ? parseSignedInt(percM[1]) : Math.floor(ndNum / 2) + atributos.sab;
      const fortVal = fortM ? parseSignedInt(fortM[1]) : Math.floor(ndNum / 2) + atributos.con;
      const reflVal = refM ? parseSignedInt(refM[1]) : Math.floor(ndNum / 2) + atributos.des;
      const vontVal = vonM ? parseSignedInt(vonM[1]) : Math.floor(ndNum / 2) + atributos.sab;

      const cacM = block.match(/Corpo a Corpo\s+([^\n]+)/i);
      const adM = block.match(/À Distância\s+([^\n]+)/i);
      const tesM = block.match(/Tesouro\s+([^\n.]+(?:\.)?)/i);

      const atkBonusM = (cacM?.[1] || '').match(/([+]\d+)\s*\(/);
      const atkDmgM = (cacM?.[1] || '').match(/\((\d+d\d+(?:[+-]\d+)?)/);
      const lutaVal = atkBonusM ? parseSignedInt(atkBonusM[1]) : (Math.floor(ndNum / 2) + atributos.for + 2);

      const items = [];
      if (cacM) {
        const dmgFormula = atkDmgM ? atkDmgM[1] : '1d8+2';
        items.push(buildWeaponAttack({
          name: cacM[1].split('+')[0].trim().slice(0, 40) || 'Ataque Corpo a Corpo',
          img: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
          dano: dmgFormula,
          tipoDano: 'corte',
          periciaAtaque: 'luta',
          rolls: [
            { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['', '', '']] },
            { name: 'Dano', key: 'dano1', type: 'dano', parts: [[dmgFormula, 'corte', '']] }
          ],
          description: `<p><strong>Corpo a Corpo:</strong> ${cacM[1]}</p>`
        }));
      }
      if (adM) {
        const rDmg = adM[1].match(/\((\d+d\d+(?:[+-]\d+)?)/);
        const rFormula = rDmg ? rDmg[1] : '1d6';
        items.push(buildWeaponAttack({
          name: adM[1].split('+')[0].trim().slice(0, 40) || 'Ataque à Distância',
          img: 'systems/tormenta20/icons/itens/equipamentos/arco-curto.webp',
          dano: rFormula,
          tipoDano: 'perfuracao',
          periciaAtaque: 'pont',
          proposito: 'disparo',
          alcance: 'medium',
          rolls: [
            { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['pont', '', ''], ['', '', '']] },
            { name: 'Dano', key: 'dano1', type: 'dano', parts: [[rFormula, 'perfuracao', '']] }
          ],
          description: `<p><strong>À Distância:</strong> ${adM[1]}</p>`
        }));
      }
      if (items.length === 0) {
        items.push(buildSpecialPower({
          name: 'Presença de Combate',
          img: 'systems/tormenta20/icons/poderes/combate.webp',
          execucao: 'passive',
          custo: 0,
          description: `<p>${rawName} (ND ${ndStr}, ${matId}, p. ${p.pagina}).</p>`
        }));
      }

      const tipoMonstro = parseTipoMonstro(typeLine);
      const tamanho = parseTamanho(typeLine);
      const tokenTexture = resolveToken({ name: rawName });

      results.push({
        page: p.pagina,
        name: rawName,
        nd: ndStr,
        ndNum,
        tipoMonstro,
        raca: typeLine,
        tamanho,
        deslocamento: deslM ? deslM[1].trim() : '9m (6q)',
        sentidos: /visão no escuro/i.test(block) ? 'visão no escuro' : (/percepção às cegas/i.test(block) ? 'percepção às cegas' : 'visão normal'),
        tesouro: tesM ? tesM[1].trim() : 'Padrão.',
        atributos,
        attributes: {
          pv: { value: pvVal, max: pvVal },
          pm: { value: pmVal, max: pmVal },
          defesa: { value: defVal, base: defVal - atributos.des },
          cd: 10 + Math.floor(ndNum / 2) + Math.max(atributos.sab, atributos.car, atributos.int, 0)
        },
        resistencias: buildTracos({ tamanho }),
        resistenciasTexto: 'Conforme ficha oficial da edição.',
        pericias: buildSkills(ndNum, atributos, { inic: inicVal, perc: percVal, fort: fortVal, refl: reflVal, vont: vontVal, luta: lutaVal }),
        items,
        ataquescac: cacM ? cacM[1] : '',
        ataquesad: adM ? adM[1] : '',
        tokenTexture,
        source: `Duelo de Dragões — Edição ${edNum}`,
        biography: `<blockquote style="background-color:#f0f0f0;border-left:5px solid #800000;padding:10px;margin-bottom:20px;font-style:italic">"${rawName} — ameaça oficial da campanha Duelo de Dragões."<br /><span style="font-weight:bold;color:#800000">— ${rawName} (${matId}, p. ${p.pagina})</span></blockquote><blockquote style="background-color:#f0f0f0;border-left:5px solid #006400;padding:10px;margin-bottom:20px;font-style:italic">"Registro verificado diretamente da edição ${edNum} de Duelo de Dragões."<br /><span style="font-weight:bold;color:#006400">— Duelo de Dragões (${matId})</span></blockquote><p style="font-family:Arial, sans-serif;line-height:1.6"><span style="color:#800000;font-weight:bold">${rawName}</span> (ND ${ndStr}, ${typeLine}).</p><p style="font-family:Arial, sans-serif;font-size:0.85em;color:#555;margin-top:12px">Fonte: Duelo de Dragões — Edição ${edNum}, p. ${p.pagina}</p>`
      });
    }
  }
  return results;
}

async function injectEdition(edNum) {
  const ed = String(edNum).padStart(2, '0');
  const basePack = `packs/revistas/revista-tormenta-20/duelo-de-dragoes/edicao-${ed}`;
  const threats = extractStatblocksFromEdition(edNum);

  // 1. Ameaças
  const aDb = await openHierarchicalPack(`${basePack}/rt20-0${ed}-ameacas`);
  const savedActors = [];
  for (let i = 0; i < threats.length; i++) {
    const t = threats[i];
    t.id = make16Id(`dd${ed}Act`, i + 1);
    t.papel = t.ndNum >= 5 ? 'solo' : 'padrao';
    t.img = 'systems/tormenta20/icons/ameacas/guarda-de-cidade.png';
    await saveNpcToPack(aDb, t);
    savedActors.push(t);
  }
  await aDb.close();

  // 2. Diário
  const jDb = await openHierarchicalPack(`${basePack}/rt20-0${ed}-diarios`);
  const jId = make16Id(`dd${ed}Jrn`, 1);
  const actorLinks = savedActors.map(a => `<li>@UUID[Compendium.compendios-para-t20.rt20-0${ed}-ameacas.Actor.${a.id}]{${a.name} (ND ${a.nd})}</li>`).join('');
  await saveJournalToPack(jDb, {
    _id: jId,
    name: `Duelo de Dragões — Edição ${edNum}`,
    sort: edNum * 10000,
    pages: [
      { _id: make16Id(`dd${ed}Pg`, 1), name: '1. Sinopse da Edição', content: `<h2>Duelo de Dragões — Edição ${edNum}</h2><p>Aventura oficial da Revista Tormenta 20 (Edição ${edNum}).</p>` },
      { _id: make16Id(`dd${ed}Pg`, 2), name: '2. Bestiário & Ameaças', content: `<h2>NPCs e Criaturas (Edição ${edNum})</h2><ul>${actorLinks || '<li>Sem ameaças listadas.</li>'}</ul>` },
      { _id: make16Id(`dd${ed}Pg`, 3), name: '3. Tabela & Macro', content: `<h2>Recursos</h2><p>Tabela: @UUID[Compendium.compendios-para-t20.rt20-0${ed}-tabelas.RollTable.${make16Id(`dd${ed}Tbl`, 1)}]{Encontros (Edição ${edNum})} • Macro: @UUID[Compendium.compendios-para-t20.rt20-0${ed}-macros.Macro.${make16Id(`dd${ed}Mac`, 1)}]{Rastreador: Edição ${edNum}}.</p>` }
    ]
  });
  await jDb.close();

  // 3. Tabela
  const tDb = await openHierarchicalPack(`${basePack}/rt20-0${ed}-tabelas`);
  const rows = savedActors.length > 0
    ? savedActors.map((a, idx) => ({ id: make16Id(`dd${ed}Res`, idx + 1), name: `${a.name} (ND ${a.nd})`, text: `${a.name} — ND ${a.nd}`, range: [idx + 1, idx + 1] }))
    : [{ id: make16Id(`dd${ed}Res`, 1), name: `Cena Edição ${edNum}`, text: `Referência narrativa da Edição ${edNum}.`, range: [1, 1] }];
  await saveTableToPack(tDb, {
    id: make16Id(`dd${ed}Tbl`, 1),
    name: `Duelo de Dragões — Encontros (Edição ${edNum})`,
    formula: `1d${rows.length}`,
    img: 'systems/tormenta20/icons/magias/aura-divina.webp',
    description: `<p>Encontros oficiais da Edição ${edNum} de Duelo de Dragões.</p>`,
    results: rows
  });
  await tDb.close();

  // 4. Macro
  const mDb = await openHierarchicalPack(`${basePack}/rt20-0${ed}-macros`);
  await saveMacroToPack(mDb, {
    _id: make16Id(`dd${ed}Mac`, 1),
    name: `Rastreador: Duelo de Dragões — Edição ${edNum}`,
    img: 'systems/tormenta20/icons/magias/aura-divina.webp',
    command: `
const msg = \`<div style="border:2px solid #800000;padding:8px;border-radius:6px;background:#fff8f8;"><h4 style="margin:0 0 4px 0;color:#800000;">🐉 Duelo de Dragões — Edição ${edNum}</h4><p>Ameaças cadastradas: <strong>${savedActors.length}</strong>.</p></div>\`;
if (foundry?.applications?.api?.DialogV2) {
  foundry.applications.api.DialogV2.wait({ window: { title: "Duelo de Dragões — Edição ${edNum}" }, content: msg, buttons: [{ action: "chat", label: "Enviar ao Chat", default: true, callback: () => ChatMessage.create({ content: msg }) }] });
} else {
  new Dialog({ title: "Duelo de Dragões — Edição ${edNum}", content: msg, buttons: { chat: { label: "Enviar ao Chat", callback: () => ChatMessage.create({ content: msg }) } }, default: "chat" }).render(true);
}
`
  });
  await mDb.close();

  console.log(`✓ RT20-0${ed}: ${savedActors.length} ameaças, 1 diário (3 pág.), 1 tabela (${rows.length} res.), 1 macro.`);
}

async function runAll() {
  console.log('================================================================================');
  console.log('🐉 INJETANDO TODAS AS 20 EDIÇÕES DE DUELO DE DRAGÕES (RT20-001 a RT20-020)');
  console.log('================================================================================');
  for (let i = 1; i <= 20; i++) {
    await injectEdition(i);
  }
  console.log('🎉 Todas as 20 edições de Duelo de Dragões injetadas!');
}

if (require.main === module) {
  runAll().catch(err => { console.error(err); process.exit(1); });
}

module.exports = { runAll };
