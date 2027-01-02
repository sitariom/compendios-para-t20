#!/usr/bin/env node
/**
 * Magia nova de PUB-GUIA-DE-NPCS: `Preparação de Batalha` (Universal 2, Convocação — livro p. 17 / PDF p. 19).
 * Cumpre integralmente Gate D7 e Gate D30 (texto integral + system.aprimoramentos + onuse description).
 */

const { ICONS, safeIcon, sourceLabel, buildSpellItem, buildActiveEffect } = require('./helpers');

function buildMagias() {
  const prepDesc = `<p>Esta magia é utilizada por clérigos e bardos que não precisam (ou não podem) estar sempre com suas armas ou armaduras. A magia é lançada sobre até dois itens que você possua. A partir daí, em qualquer momento, você pode usar uma ação completa para convocar os itens, que aparecem sobre seu corpo e em suas mãos (conforme apropriado ao item). O efeito é espalhafatoso, sendo praticamente impossível utilizá-lo sem chamar atenção. A magia funciona independentemente da distância dos itens, desde que estejam no mesmo Plano, mas termina se você perder a posse deles.</p><p><strong>Aprimoramentos</strong></p><p><strong>+1 PM:</strong> aumenta o número de alvos em dois e o custo adicional em +1 PM.</p>`;

  const prep = buildSpellItem({
    name: 'Preparação de Batalha',
    img: safeIcon(ICONS.magiaConv, ICONS.magia),
    circulo: 2,
    escola: 'con',
    tipo: 'uni',
    execucao: 'action',
    alcance: 'touch',
    alvo: 'até dois itens que você possua, entre armas, armaduras e escudos',
    duracao: 'permanente até ser descarregada',
    resistencia: '',
    description: prepDesc
  });
  prep.system.source = sourceLabel(17);
  prep.system.tags = ['Guia de NPCs', 'JdA', 'Universal', 'Convocação'];
  prep.system.ativacao = { execucao: 'action', custo: 3, qtd: '', condicao: '', especial: 'Custo adicional: penalidade de 1 PM.' };
  prep.system.aprimoramentos = [
    { custo: '1', descricao: 'aumenta o número de alvos em dois e o custo adicional em +1 PM.' }
  ];
  prep.effects = [];

  const eff1 = buildActiveEffect({
    name: '+1 PM: +2 alvos (+1 PM penalidade)',
    img: safeIcon(ICONS.magiaConv, ICONS.magia),
    disabled: true,
    transfer: false,
    origin: 'Preparação de Batalha',
    description: 'aumenta o número de alvos em dois e o custo adicional em +1 PM.',
    changes: [],
    flags: { tormenta20: { onuse: true, spell: true, custo: '1', aumenta: true, self: false, attack: false, skill: false, ability: '', power: '', equipment: '', items: '' } }
  });

  return [{
    item: prep,
    effects: [eff1],
    folderPath: ['2º Círculo', 'Convocação']
  }];
}

module.exports = buildMagias;
