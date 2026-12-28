#!/usr/bin/env node
/**
 * Sub-poderes independentes das 5 habilidades multi-uso de Distinções — PUB-DEUSES-DE-ARTON.
 * Deriva automaticamente cada opção verbatim de `items-distincoes-1.js` e `items-distincoes-2.js`
 * (zero drift do PDF, 100% drag-and-drop na ficha):
 *   - Cabriolas de Bobo (Bufão de Hyninn): 8 poderes
 *   - Forma Monstruosa (Colecionador Monstruoso): 11 poderes
 *   - Informantes (Detetive de Tanna-Toh): 6 poderes
 *   - Pose de Combate (Herói Henshin): 7 poderes
 *   - Barganha Planar (Taumaturgista): 4 poderes
 * Total: 36 poderes independentes (`tipo: 'geral'`, `subtipo: 'distincao'`).
 */

const { makePowerEntry, buildActiveEffect } = require('./helpers');
const buildDistincoes1 = require('./items-distincoes-1');
const buildDistincoes2 = require('./items-distincoes-2');

const TARGET_PARENTS = new Set([
  'Cabriolas de Bobo',
  'Forma Monstruosa',
  'Informantes',
  'Pose de Combate',
  'Barganha Planar'
]);

const EXTRA_EFFECTS = {
  'Pose de Combate: Calor do Combate': (img) => [
    buildActiveEffect({
      name: 'Pose de Combate: Calor do Combate (+2 Atk/Dano, -2 Def)',
      img,
      disabled: true,
      transfer: true,
      description: '+2 em testes de ataque e rolagens de dano, –2 na Defesa (aumenta +1 a cada dois outros poderes da distinção).',
      origin: 'Pose de Combate: Calor do Combate',
      changes: [
        { key: 'system.modificadores.ataque.geral', mode: 2, value: '2', priority: 20 },
        { key: 'system.modificadores.dano.geral', mode: 2, value: '2', priority: 20 },
        { key: 'system.attributes.defesa.outros', mode: 2, value: '-2', priority: 20 }
      ]
    })
  ],
  'Pose de Combate: Defender o Sonho': (img) => [
    buildActiveEffect({
      name: 'Pose de Combate: Defender o Sonho (+2 Perícias)',
      img,
      disabled: true,
      transfer: true,
      description: 'Aliados recebem +2 em testes de perícia (exceto ataques).',
      origin: 'Pose de Combate: Defender o Sonho',
      changes: [
        { key: 'system.modificadores.pericias.geral', mode: 2, value: '2', priority: 20 }
      ]
    })
  ],
  'Pose de Combate: Poder da Amizade': (img) => [
    buildActiveEffect({
      name: 'Pose de Combate: Poder da Amizade (+5 PV Temp base)',
      img,
      disabled: true,
      transfer: true,
      description: 'PV temporários base (5 + total de poderes da distinção).',
      origin: 'Pose de Combate: Poder da Amizade',
      changes: [
        { key: 'system.attributes.pv.temp', mode: 2, value: '5', priority: 20 }
      ]
    })
  ]
};

module.exports = function buildDistincoesSubpoderes() {
  const parents = [...buildDistincoes1(), ...buildDistincoes2()].filter((e) =>
    TARGET_PARENTS.has(e.item.name)
  );
  const out = [];
  for (const parent of parents) {
    const pName = parent.item.name;
    const pImg = parent.item.img;
    const pPage = Number((parent.item.system?.source || '').match(/p\.\s*(\d+)/)?.[1] || 70);
    const distName = parent.folderPath?.[2] || 'Distinções';
    const html = String(parent.item.system?.description?.value || '');
    const lis = [...html.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
    for (const rawLi of lis) {
      const m = rawLi.match(/^<strong>([^<]+)<\/strong>\s*([\s\S]*)$/);
      if (!m) continue;
      let rawTitle = m[1].replace(/[.:]\s*$/, '').trim();
      let custo = 0;
      const cm = rawTitle.match(/\(\+(\d+)\s*PM\)/i);
      if (cm) {
        custo = Number(cm[1]);
        rawTitle = rawTitle.replace(/\s*\(\+\d+\s*PM\)/i, '').trim();
      }
      const cleanBody = m[2]
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/\.\.\.$/, '…');
      const fullName = `${pName}: ${rawTitle}`;
      const effects = EXTRA_EFFECTS[fullName] ? EXTRA_EFFECTS[fullName](pImg) : [];
      out.push(makePowerEntry({
        name: fullName,
        tipo: 'geral',
        subtipo: 'distincao',
        execucao: pName === 'Forma Monstruosa' ? 'passive' : 'action',
        custo,
        page: pPage,
        img: pImg,
        tags: ['Distinção', distName, pName],
        folderPath: ['Geral', 'Distinção', distName],
        requisitos: `${pName}.`,
        description: `<p>${cleanBody}</p>`,
        effects
      }));
    }
  }
  return out;
};
