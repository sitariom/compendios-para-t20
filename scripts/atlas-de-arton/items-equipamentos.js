#!/usr/bin/env node
/**
 * Armas, Equipamentos, Consumíveis e Tesouros de PUB-ATLAS-DE-ARTON
 * (Tormenta 20 — Atlas de Arton, JdA).
 */

const { ICONS, safeIcon, sourceLabel, buildWeaponItem, buildItem, buildActiveEffect } = require('./helpers');

function buildEquipamentos() {
  const out = [];

  // 1. Arma: Ferramenta Agrícola (p. 470, Agricultor Sambur)
  const ferr = buildWeaponItem({
    name: 'Ferramenta Agrícola',
    img: safeIcon(ICONS.lanca),
    description: '<p>Instrumento de trabalho nos campos das Repúblicas Livres de Sambúrdia (foice longa, forcado ou enxada reforçada). Possui exatamente as mesmas estatísticas de uma <strong>lança</strong> (1d6 perfuração, crítico x2, alcance curto, 1 espaço).</p>',
    empunhadura: 'uma',
    dano: '1d6',
    tipoDano: 'perfuracao',
    criticoMargem: 20,
    criticoMultiplicador: 2,
    alcance: 'short',
    proposito: 'corpo-a-corpo',
    tipo: 'corpo-a-corpo',
    espacos: 1,
    preco: 2
  });
  ferr.system.source = sourceLabel(470);
  ferr.system.tags = ['Atlas de Arton', 'JdA', 'Sambúrdia', 'Origem Regional'];
  out.push({ item: ferr, effects: [], folderPath: ['Armas Regionais'] });

  // 2–4. Tatuagens Místicas de Khubar (p. 479)
  const tattoos = [
    {
      name: 'Tatuagem Mística (Defesa +1)',
      desc: '<p>Criada pelos tatuadores tamalus de Khubar com Ofício (tatuador). Precisa estar visível para funcionar e, quando exposta, ocupa o espaço de um item vestido. Fornece <strong>+1 na Defesa</strong>. Custa T$ 1.000 × sua quantidade atual de tatuagens místicas.</p>',
      eff: { name: 'Tatuagem Mística (+1 Defesa)', changes: [{ key: 'system.attributes.defesa.bonus', mode: 2, value: '1', priority: 20 }] }
    },
    {
      name: 'Tatuagem Mística (Resistência a Magia +2)',
      desc: '<p>Criada pelos tatuadores tamalus de Khubar com Ofício (tatuador). Precisa estar visível para funcionar e, quando exposta, ocupa o espaço de um item vestido. Fornece <strong>resistência a magia +2</strong>. Custa T$ 1.000 × sua quantidade atual de tatuagens místicas.</p>',
      eff: { name: 'Tatuagem Mística (RM +2)', changes: [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2', priority: 20 }] }
    },
    {
      name: 'Tatuagem Mística (Magia de 1º Círculo)',
      desc: '<p>Criada pelos tatuadores tamalus de Khubar com Ofício (tatuador). Precisa estar visível para funcionar e, quando exposta, ocupa o espaço de um item vestido. Permite lançar uma <strong>magia de 1º círculo</strong> à escolha (atributo-chave Sabedoria). Custa T$ 1.000 × sua quantidade atual de tatuagens místicas.</p>',
      eff: { name: 'Tatuagem Mística (Magia 1º Círculo)', changes: [] }
    }
  ];
  for (const t of tattoos) {
    const it = buildItem({
      name: t.name,
      type: 'equipamento',
      img: safeIcon(ICONS.simbolo),
      description: t.desc,
      system: { tipo: 'vestuario', espacos: 0, preco: 1000, carregado: true, equipado: false, source: sourceLabel(479), tags: ['Atlas de Arton', 'JdA', 'Khubar', 'Tatuagem Mística'] }
    });
    it.effects = [];
    const ef = buildActiveEffect({ name: t.eff.name, img: safeIcon(ICONS.simbolo), disabled: true, transfer: true, changes: t.eff.changes, origin: t.name });
    out.push({ item: it, effects: [ef], folderPath: ['Tatuagens Místicas'] });
  }

  // 5–9. Equipamentos Regionais das Origens (pp. 471–478)
  const gear = [
    {
      name: 'Aparato Mágico (Receptador das Nuvens)',
      page: 478,
      img: ICONS.orbe,
      tipo: 'geral',
      espacos: 1,
      preco: 0,
      desc: '<p>Item de 1 espaço obtido por meio de contatos em Vectora (1 dia de procura). Apenas o Receptador das Nuvens pode empunhá-lo para lançar uma <strong>magia de 1º círculo</strong> escolhida ao obtê-lo (atributo-chave Inteligência). Limite de até 2 aparatos simultâneos; sem valor comercial.</p>',
      eff: null
    },
    {
      name: 'Lupa (Assistente Forense)',
      page: 471,
      img: ICONS.ferramenta,
      tipo: 'geral',
      espacos: 0.5,
      preco: 30,
      desc: '<p>Instrumento de precisão adotado por investigadores e peritos de Salistick. Conta como uma ferramenta que fornece <strong>+1 em testes de Investigação</strong>.</p>',
      eff: { name: 'Lupa (+1 Investigação)', changes: [{ key: 'system.pericias.inve.outros', mode: 2, value: '1', priority: 20 }] }
    },
    {
      name: 'Títulos de Terras Expirados',
      page: 471,
      img: ICONS.pergaminho,
      tipo: 'geral',
      espacos: 0.5,
      preco: 0,
      desc: '<p>Documentos antigos carregados por barões arruinados de Trebuck. Fornecem <strong>+2 em testes de Diplomacia com nobres e burocratas</strong> (ative o efeito quando aplicável).</p>',
      eff: { name: 'Títulos Expirados (+2 Diplomacia c/ nobres)', changes: [{ key: 'system.pericias.dipl.outros', mode: 2, value: '2', priority: 20 }] }
    },
    {
      name: 'Fragmento de Estandarte',
      page: 474,
      img: ICONS.capa,
      tipo: 'vestuario',
      espacos: 0.5,
      preco: 0,
      desc: '<p>Relíquia de uma tribo extinta dos Ermos Púrpuras. Enquanto vestido, fornece <strong>+1 em testes de Vontade</strong>.</p>',
      eff: { name: 'Fragmento de Estandarte (+1 Vontade)', changes: [{ key: 'system.pericias.vont.outros', mode: 2, value: '1', priority: 20 }] }
    },
    {
      name: 'Tatuagem de Tripulação',
      page: 475,
      img: ICONS.amuleto,
      tipo: 'vestuario',
      espacos: 0,
      preco: 0,
      desc: '<p>Marca da antiga tripulação pirata nos Três Mares. Quando visível, fornece <strong>+1 em testes de Intimidação</strong>.</p>',
      eff: { name: 'Tatuagem de Tripulação (+1 Intimidação)', changes: [{ key: 'system.pericias.inti.outros', mode: 2, value: '1', priority: 20 }] }
    }
  ];
  for (const g of gear) {
    const it = buildItem({
      name: g.name,
      type: 'equipamento',
      img: safeIcon(g.img),
      description: g.desc,
      system: { tipo: g.tipo, espacos: g.espacos, preco: g.preco, carregado: true, equipado: false, source: sourceLabel(g.page), tags: ['Atlas de Arton', 'JdA', 'Regional'] }
    });
    it.effects = [];
    const effs = g.eff ? [buildActiveEffect({ name: g.eff.name, img: safeIcon(g.img), disabled: true, transfer: true, changes: g.eff.changes, origin: g.name })] : [];
    out.push({ item: it, effects: effs, folderPath: ['Equipamentos Regionais'] });
  }

  // 10–13. Consumíveis / Alimentos (Sabores & Aromas p. 464 + Treckod p. 254)
  const mac = buildItem({
    name: 'Macarrão de Caravana',
    type: 'consumivel',
    img: safeIcon(ICONS.racao),
    description: '<p>Receita tradicional das rotas comerciais artonianas (4 porções, vegano), unindo macarrão de Tamu-ra e azeite sambur. O molho de alho, azeitonas pretas, alcaparras, salsinha, tomate seco e pimenta aguenta muitos dias de estrada sem estragar.</p><p><strong>Efeito em Jogo:</strong> Recebe <strong>+2 em testes de Fortitude contra marcha forçada</strong> e em testes contra o perigo complexo <em>jornada pelos ermos</em>.</p>',
    system: { tipo: 'alimento', qtd: 4, espacos: 0.5, preco: 5, source: sourceLabel(464), tags: ['Atlas de Arton', 'JdA', 'Culinária'] }
  });
  mac.effects = [];
  out.push({ item: mac, effects: [], folderPath: ['Alimentos & Receitas'] });

  const assado = buildItem({
    name: 'Assado Deheoni',
    type: 'consumivel',
    img: safeIcon(ICONS.racao),
    description: '<p>Prato tradicional de Deheon servido no dia de Leen (6 porções): frango marinado em suco de laranja, alecrim, tomilho e manteiga temperada, assado lentamente.</p><p><strong>Efeito em Jogo:</strong> Até o fim do dia, você pode <strong>rolar novamente um único teste recém-realizado</strong> (exceto testes de ataque), mas deve ficar com o segundo resultado.</p>',
    system: { tipo: 'alimento', qtd: 6, espacos: 0.5, preco: 10, source: sourceLabel(464), tags: ['Atlas de Arton', 'JdA', 'Culinária', 'Deheon'] }
  });
  assado.effects = [];
  out.push({ item: assado, effects: [], folderPath: ['Alimentos & Receitas'] });

  const buque = buildItem({
    name: 'Buquê de Thantalla',
    type: 'consumivel',
    img: safeIcon(ICONS.racao),
    description: '<p>Sobremesa feérica rara atribuída a banquetes do Reino das Fadas (8 porções), citada na Antologia como feita “de doces e flores”.</p><p><strong>Efeito em Jogo:</strong> Efeitos que recuperem seus pontos de mana recuperam <strong>+1 PM adicional</strong>.</p>',
    system: { tipo: 'alimento', qtd: 8, espacos: 0.5, preco: 150, source: sourceLabel(464), tags: ['Atlas de Arton', 'JdA', 'Culinária', 'Pondsmânia'] }
  });
  buque.effects = [];
  out.push({ item: buque, effects: [], folderPath: ['Alimentos & Receitas'] });

  const treckod = buildItem({
    name: 'Treckod',
    type: 'consumivel',
    img: safeIcon(ICONS.racao),
    description: '<p>Fruto vermelho, amargo e polpudo que forma a base da alimentação dos sckharjagar em Sckharshantallas. Envolto em casca grossa e escamosa, pode ser armazenado por meses sem estragar.</p><p><strong>Efeito em Jogo:</strong> Consumir um treckod inteiro <strong>substitui uma refeição</strong>. Não é vendido dentro de Sckharshantallas (distribuído aos habitantes); fora do reino, alcança <strong>T$ 50</strong> via contrabando (punido com execução).</p>',
    system: { tipo: 'alimento', qtd: 1, espacos: 0.5, preco: 50, source: sourceLabel(254), tags: ['Atlas de Arton', 'JdA', 'Culinária', 'Sckharshantallas'] }
  });
  treckod.effects = [];
  out.push({ item: treckod, effects: [], folderPath: ['Alimentos & Receitas'] });

  // 11. Tesouro / Material: Fardo de Madeira Tollon (p. 278)
  const tol = buildItem({
    name: 'Fardo de Madeira Tollon',
    type: 'tesouro',
    img: safeIcon(ICONS.gema),
    description: '<p>Obtido via teste estendido de Ofício (artesão) ou Sobrevivência (<strong>CD 30, 5 sucessos</strong>) usando ferramentas de mitral, adamante ou encantadas. Suficiente para fabricar uma arma, escudo ou item esotérico reduzindo a zero o custo do material especial (o custo da melhoria ainda precisa ser pago). Ocupa 2 espaços e vale <strong>T$ 1.500</strong>.</p>',
    system: { espacos: 2, preco: 1500, qtd: 1, source: sourceLabel(278), tags: ['Atlas de Arton', 'JdA', 'Tollon', 'Material Especial'] }
  });
  tol.effects = [];
  out.push({ item: tol, effects: [], folderPath: ['Materiais & Tesouros Regionais'] });

  return out;
}

module.exports = buildEquipamentos;
