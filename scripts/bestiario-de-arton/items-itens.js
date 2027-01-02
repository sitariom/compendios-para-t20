#!/usr/bin/env node
/**
 * Armas, Equipamentos (Acessório Maior + Mercadorias Falsificadas),
 * Consumíveis (venenos, alimentação, catalisador, raros, falsificações)
 * e Materiais Especiais / Reagentes Extraíveis de PUB-BESTIARIO-DE-ARTON.
 */

const { ICONS, safeIcon, sourceLabel, buildWeaponItem, buildItem, buildActiveEffect } = require('./helpers');

function mkTesouro({ name, page, img = ICONS.material, preco = 0, espacos = 0.5, description, tags = [], folder = 'Reagentes Extraíveis' }) {
  const item = buildItem({
    name,
    type: 'tesouro',
    img: safeIcon(img, ICONS.material),
    description: description.startsWith('<') ? description : `<p>${description}</p>`,
    system: {
      qtd: 1,
      espacos,
      preco,
      source: page === 'bau2' ? `${sourceLabel()} (Baú Secreto, p. 2)` : sourceLabel(page),
      tags: ['Bestiário de Arton', 'JdA', ...tags]
    }
  });
  item.effects = [];
  return { item, effects: [], folderPath: [folder] };
}

function mkConsumivel({ name, page, img = ICONS.veneno, tipo = 'outro', preco = 0, espacos = 0.5, description, tags = [], folder = 'Consumíveis' }) {
  const item = buildItem({
    name,
    type: 'consumivel',
    img: safeIcon(img, ICONS.veneno),
    description: description.startsWith('<') ? description : `<p>${description}</p>`,
    system: {
      tipo,
      qtd: 1,
      espacos,
      preco,
      source: page === 'bau2' ? `${sourceLabel()} (Baú Secreto, p. 2)` : sourceLabel(page),
      tags: ['Bestiário de Arton', 'JdA', ...tags]
    }
  });
  item.effects = [];
  return { item, effects: [], folderPath: [folder] };
}

function buildItens() {
  const out = [];

  // =========================================================================
  // ARMAS (pub-best-art-armas) — 2 armas oficiais do Bestiário de Arton
  // =========================================================================
  const machadoLenha = buildWeaponItem({
    name: 'Machado de Lenha',
    img: safeIcon(ICONS.machado, ICONS.espada),
    description: '<p>Uma ferramenta comum. Sua lâmina projetada para cortar madeira rígida é capaz de <strong>ignorar 5 pontos de RD de objetos e construtos</strong>.</p><p><strong>Tipo:</strong> Arma Simples, Corpo a Corpo, Uma Mão.</p>',
    dano: '1d6',
    tipoDano: 'corte',
    criticoMargem: 20,
    criticoMultiplicador: 3,
    proposito: 'corpo-a-corpo',
    tipo: 'corpo-a-corpo',
    empunhadura: 'uma',
    proficiencia: 'simples',
    preco: 15,
    espacos: 1
  });
  machadoLenha.system.source = sourceLabel(71);
  machadoLenha.system.tags = ['Bestiário de Arton', 'JdA', 'Arma Simples'];
  machadoLenha.effects = [];
  out.push({ item: machadoLenha, effects: [], folderPath: ['Armas Simples'] });

  const gladio = buildWeaponItem({
    name: 'Gládio',
    img: safeIcon(ICONS.espadaCurta, ICONS.espada),
    description: '<p>Uma espada de lâmina curta, mas pesada e sem guarda. O gládio tem uma ponta muito afiada, capaz de infligir ferimentos precisos e letais. É uma das armas padrão dos legionários do Império de Tauron.</p><p><strong>Tipo:</strong> Arma Marcial, Corpo a Corpo, Uma Mão.</p>',
    dano: '1d6',
    tipoDano: 'perfuracao',
    criticoMargem: 19,
    criticoMultiplicador: 3,
    proposito: 'corpo-a-corpo',
    tipo: 'corpo-a-corpo',
    empunhadura: 'uma',
    proficiencia: 'marcial',
    preco: 12,
    espacos: 1
  });
  gladio.system.source = sourceLabel(105);
  gladio.system.tags = ['Bestiário de Arton', 'JdA', 'Arma Marcial', 'Império de Tauron'];
  gladio.effects = [];
  out.push({ item: gladio, effects: [], folderPath: ['Armas Marciais'] });

  // =========================================================================
  // EQUIPAMENTOS (pub-best-art-equipamentos) — Acessório Maior + Falsificações
  // =========================================================================
  const amuletoNeru = buildItem({
    name: 'Amuleto de Neruíte',
    type: 'equipamento',
    img: safeIcon(ICONS.amuleto, ICONS.material),
    description: '<p>Pingente protetor criado durante a ascensão de Neruíte, a Deusa Menor do Sono. Não pode ser fabricado normalmente.</p><p><strong>Efeitos em Jogo:</strong></p><ul><li>Quando descansa em condições normais ou melhores, sua recuperação de PM aumenta em <strong>um passo</strong>.</li><li>Você recebe <strong>redução de dano psíquico 20</strong>.</li><li>Quando sofre um efeito que permite teste de Vontade para reduzir perda de PM à metade, você não perde PM se passar e perde apenas metade se falhar.</li></ul><p><em>Acessório maior, 1 espaço.</em></p>',
    system: {
      tipo: 'acessorio',
      qtd: 1,
      espacos: 1,
      preco: 0,
      equipado: false,
      equipado2: { slot: 0, type: 'body' },
      source: sourceLabel(147),
      tags: ['Bestiário de Arton', 'JdA', 'Item Mágico', 'Acessório Maior', 'Neruíte']
    }
  });
  amuletoNeru.effects = [];
  out.push({
    item: amuletoNeru,
    effects: [buildActiveEffect({
      name: 'Amuleto de Neruíte (RD Psíquico 20)',
      img: safeIcon(ICONS.amuleto, ICONS.material),
      disabled: false,
      transfer: true,
      origin: 'Amuleto de Neruíte',
      description: 'Redução de dano psíquico 20 enquanto estiver vestindo o amuleto.',
      changes: [{ key: 'system.tracos.resistencias.psiquico.bonus', mode: 2, value: '20', priority: 20 }]
    })],
    folderPath: ['Acessórios Mágicos']
  });

  const armaQuebradica = buildWeaponItem({
    name: 'Arma Quebradiça (Mercadoria Falsificada)',
    img: safeIcon(ICONS.espadaCurta, ICONS.espada),
    description: '<p><strong>Qualidade Falsa (Mercador Desonesto):</strong> Esta arma certeira custa metade do preço. Entretanto, com um acerto crítico, ela se estilhaça além de qualquer conserto.</p>',
    dano: '1d6',
    tipoDano: 'corte',
    criticoMargem: 19,
    criticoMultiplicador: 2,
    proposito: 'corpo-a-corpo',
    tipo: 'corpo-a-corpo',
    empunhadura: 'uma',
    proficiencia: 'marcial',
    preco: 0,
    espacos: 1
  });
  armaQuebradica.system.source = sourceLabel(129);
  armaQuebradica.system.tags = ['Bestiário de Arton', 'JdA', 'Falsificação', 'Mercador Desonesto'];
  armaQuebradica.effects = [];
  out.push({ item: armaQuebradica, effects: [], folderPath: ['Mercadorias Falsificadas'] });

  const falsEquip = [
    ['Armadura de Papelão (Mercadoria Falsificada)', 'leve', ICONS.armaduraCouro, '<p><strong>Qualidade Falsa (Mercador Desonesto):</strong> Réplica perfeita de uma armadura delicada, feita com materiais de terceira qualidade. Vendida pela metade do preço, desmancha ao ser imersa em qualquer líquido ou sob chuva forte.</p>'],
    ['Ferramenta de Brinquedo (Mercadoria Falsificada)', 'ferramenta', ICONS.ferramenta, '<p><strong>Qualidade Falsa (Mercador Desonesto):</strong> Ferramentas aprimoradas originalmente produzidas para crianças e pintadas como o item real. Vendidas pela metade do preço, quebram além de conserto se o usuário falhar em um teste com elas por 5 ou mais (ou rolar 1 natural).</p>']
  ];
  for (const [nm, tipoEq, ic, desc] of falsEquip) {
    const it = buildItem({
      name: nm,
      type: 'equipamento',
      img: safeIcon(ic, ICONS.ferramenta),
      description: desc,
      system: {
        tipo: tipoEq,
        qtd: 1,
        espacos: 1,
        preco: 0,
        equipado: false,
        equipado2: { slot: 0, type: tipoEq === 'ferramenta' ? 'hand' : 'body' },
        source: sourceLabel(129),
        tags: ['Bestiário de Arton', 'JdA', 'Falsificação', 'Mercador Desonesto']
      }
    });
    it.effects = [];
    out.push({ item: it, effects: [], folderPath: ['Mercadorias Falsificadas'] });
  }

  // =========================================================================
  // CONSUMÍVEIS (pub-best-art-consumiveis)
  // =========================================================================
  const vOsseo = mkConsumivel({
    name: 'Veneno Ósseo',
    page: 61,
    img: ICONS.veneno,
    tipo: 'veneno',
    preco: 20,
    espacos: 0.5,
    folder: 'Venenos',
    tags: ['Drigg', 'Veneno'],
    description: '<p>Pó de osso tratado fabricado apenas por driggs com habilidades inatas (não pode ser produzido por outros alquimistas). A poeira fina corrói as fossas nasais e provoca sangramento severo.</p><p><strong>Efeito em Jogo:</strong> Inalação, perde <strong>4d4 PV</strong> e fica <strong>sangrando</strong> (perde 2d4 PV por rodada).</p>'
  });
  vOsseo.item.system.rolls = [{ name: 'Perda de PV (Inalação)', key: 'dano0', type: 'dano', parts: [['4d4', 'perda', '']], versatil: '', adaptavel: '' }];
  out.push(vOsseo);

  const bOssea = mkConsumivel({
    name: 'Bomba Óssea',
    page: 'bau2',
    img: ICONS.bomba,
    tipo: 'veneno',
    preco: 30,
    espacos: 0.5,
    folder: 'Venenos',
    tags: ['Drigg', 'Veneno', 'Baú Secreto'],
    description: '<p>Frasco contendo mistura de veneno e farelo de osso fabricado apenas por driggs com o poder <em>Artesão de Ossos</em>.</p><p><strong>Efeito em Jogo:</strong> Ação padrão, arremessar em ponto em alcance curto. Criaturas a até 3m perdem <strong>4d4 PV por veneno</strong> e ficam <strong>sangrando</strong> (Fortitude CD Des reduz à metade e evita a condição).</p>'
  });
  bOssea.item.system.ativacao = { execucao: 'action', custo: 0, qtd: '', condicao: '', especial: '' };
  bOssea.item.system.alcance = 'short';
  bOssea.item.system.resistencia = { txt: 'Fortitude CD Des reduz à metade e evita sangramento', pericia: 'fort', atributo: 'des', bonus: 0 };
  bOssea.item.system.rolls = [{ name: 'Dano de Veneno (3m)', key: 'dano0', type: 'dano', parts: [['4d4', 'perda', '']], versatil: '', adaptavel: '' }];
  out.push(bOssea);

  out.push(mkConsumivel({
    name: 'Mel de Abelha-Grifo',
    page: 20,
    img: ICONS.comida,
    tipo: 'alimentacao',
    preco: 43,
    espacos: 0.5,
    folder: 'Alimentação & Raros',
    tags: ['Abelha-Grifo', 'Alimentação', 'Prato Especial'],
    description: '<p>Capaz de durar indefinidamente, este mel é muito valorizado por seu sabor e suas propriedades energéticas. Não pode ser fabricado normalmente.</p><p><strong>Efeito em Jogo:</strong> Funciona como um prato especial (<em>Tormenta20</em>, p. 162) que aumenta seu <strong>limite de PM em +2</strong>.</p>'
  }));

  out.push(mkConsumivel({
    name: 'Língua Amaldiçoada',
    page: 79,
    img: ICONS.veneno,
    tipo: 'alquimico',
    preco: 150,
    espacos: 0.5,
    folder: 'Catalisadores',
    tags: ['Fera-da-Desgraça', 'Catalisador', 'Necromancia'],
    description: '<p>Língua esbranquiçada extraída apenas do cadáver de uma fera-da-desgraça (CD 27 para extrair). Não pode ser fabricada normalmente.</p><p><strong>Efeito em Jogo:</strong> Catalisador que fornece <strong>+2 na CD de magias de necromancia</strong> e, se usado para lançar <em>Rogar Maldição</em>, também reduz seu custo em <strong>–2 PM</strong>.</p>'
  }));

  out.push(mkConsumivel({
    name: 'Pena de Fênix',
    page: 78,
    img: ICONS.luz,
    tipo: 'outro',
    preco: 5000,
    espacos: 0.5,
    folder: 'Alimentação & Raros',
    tags: ['Fênix', 'Thyatis', 'Ressurreição'],
    description: '<p>Pena extremamente rara que carrega uma porção da capacidade de ressurreição de uma fênix (CD 25 para extrair no momento do sacrifício, abrindo mão do teste de resistência). Sua venda é considerada sacrilégio aos olhos dos devotos de Thyatis.</p><p><strong>Efeito em Jogo:</strong> Ação completa; consuma a pena para ressuscitar uma criatura que esteja tocando, como pelo efeito do poder <em>Dom da Ressurreição</em> (<em>Tormenta20</em>, p. 133).</p>'
  }));

  out.push(mkConsumivel({
    name: 'Pergaminho com Erros Gramaticais (Mercadoria Falsificada)',
    page: 129,
    img: ICONS.pergaminho,
    tipo: 'pergaminho',
    preco: 0,
    espacos: 0.5,
    folder: 'Mercadorias Falsificadas',
    tags: ['Falsificação', 'Mercador Desonesto'],
    description: '<p><strong>Qualidade Falsa (Mercador Desonesto):</strong> Pergaminho de magia de 1º ou 2º círculo vendido com 20% de desconto. Ao usar, exige teste de Conhecimento ou Ofício (escriba) <strong>CD 20</strong>. Se falhar, a magia é lançada com o <strong>efeito oposto</strong> (cura vira perda de vida, bônus viram penalidades etc.).</p>'
  }));

  out.push(mkConsumivel({
    name: 'Poção Aguada (Mercadoria Falsificada)',
    page: 129,
    img: ICONS.essencia,
    tipo: 'pocao',
    preco: 0,
    espacos: 0.5,
    folder: 'Mercadorias Falsificadas',
    tags: ['Falsificação', 'Mercador Desonesto'],
    description: '<p><strong>Qualidade Falsa (Mercador Desonesto):</strong> Poção de magia de 1º ou 2º círculo vendida com 20% de desconto. Todos os efeitos numéricos são reduzidos à <strong>metade</strong> e sua duração diminui em <strong>um passo</strong> (um dia → uma cena → uma rodada).</p>'
  }));

  // =========================================================================
  // TESOUROS / MATERIAIS ESPECIAIS & REAGENTES EXTRAÍVEIS (pub-best-art-tesouros)
  // =========================================================================
  out.push(mkTesouro({
    name: 'Carapaça de Ankthyr',
    page: 25,
    preco: 2000,
    espacos: 1,
    folder: 'Materiais Especiais',
    tags: ['Material Especial'],
    description: '<p>Material especial extraído de ankthyrs (CD 23 para extrair), usado apenas em armaduras de placas (couraça, meia armadura, armadura de placas ou armadura de quitina) e escudos.</p><p><strong>Armadura leve e escudo (1 peça):</strong> RD 1.<br/><strong>Armadura pesada (3 peças):</strong> RD 2.</p>'
  }));

  out.push(mkTesouro({
    name: 'Osso Entalhado (Material Especial)',
    page: 'bau2',
    preco: 300,
    espacos: 0.5,
    folder: 'Materiais Especiais',
    tags: ['Drigg', 'Material Especial', 'Baú Secreto'],
    description: '<p>Ossos tratados pelos driggs (requer poder <em>Artesão de Ossos</em>).</p><ul><li><strong>Arma (+T$ 300):</strong> Um veneno aplicado não desaparece ao fim da cena (acaba apenas ao acertar).</li><li><strong>Armadura e Escudo (+T$ 300):</strong> Permite aplicar veneno de contato e gastá-lo contra um atacante corpo a corpo.</li><li><strong>Esotérico (+T$ 300):</strong> Permite aplicar veneno de contato e gastá-lo no alvo de magia de necromancia.</li></ul>'
  }));

  out.push(mkTesouro({
    name: 'Cera de Abelha-Grifo',
    page: 20,
    preco: 1500,
    espacos: 1,
    folder: 'Materiais Especiais',
    tags: ['Abelha-Grifo', 'Material Especial'],
    description: '<p>Material especial obtido em colmeias de abelhas-grifo (não pode ser produzido). Pode ser empregado em <strong>armaduras leves e escudos</strong>: itens feitos desta cera <strong>não aplicam sua penalidade de armadura em Furtividade</strong>. Material especial, <strong>+T$ 1.500</strong>.</p>'
  }));

  out.push(mkTesouro({
    name: 'Ninho de Roca',
    page: 149,
    preco: 0,
    espacos: 0,
    folder: 'Tesouros Especiais',
    tags: ['Roca', 'Tesouro Especial', 'Local'],
    img: ICONS.natureza,
    description: '<p>Embora uma roca seja um desafio para aventureiros muito experientes, explorar seu ninho (principalmente quando a criatura está distante) pode ser um objetivo para aventureiros não tão veteranos.</p><p>Um típico ninho de roca é semelhante a um ninho de passarinho comum, uma grande “cesta” de galhos e folhagens entrelaçadas. A diferença é que ele é gigantesco, podendo ocupar a área de um pequeno castelo. Suas paredes são formadas por troncos, vinhas grossas e destroços de carroças, barcos e até pequenas casas, e seu interior é marcado por ossadas, pedaços de couro e carapaças, enormes bolas de pelo e pilhas de destroços não utilizados. Verdadeiras galerias e corredores se formam pela estrutura do ninho, muitas vezes habitadas por criaturas menores que vivem em comunhão com a roca.</p><p><strong>Habitantes (1d8):</strong> 1 — Orc mutante (ND 5); 2 — Serpe (ND 5); 3 — Enlouquecido rubro (ND 6); 4 — Urso coruja x2 (ND 6); 5 — Amálgama esqueleto (ND 7); 6 — Ameba gigante (ND 7); 7 — Mantícora x2 (ND 8); 8 — Ankthyr (ND 8).</p><p><strong>Tesouro (1d6):</strong> 1 — Metade; 2–3 — Padrão; 4 — Dobro de dinheiro e padrão para itens; 5 — Padrão de dinheiro e dobro para itens; 6 — Dobro.</p><p><em>Use as tabelas de rolagem <strong>Ninho de Rocas: Habitantes</strong> e <strong>Ninho de Rocas: Tesouro</strong> para sortear o conteúdo durante a exploração.</em></p>'
  }));

  const reagentes = [
    ['Cinzas de Fênix', 78, 0, ICONS.gemaElem, 'Extraída de uma fênix (<strong>CD 25</strong>). Vale <strong>1 PM</strong> para fabricar um item mágico relacionado a fogo (como uma arma <em>flamejante</em> ou <em>besta explosiva</em>).'],
    ['Liga Drolem', 59, 0, ICONS.material, 'Extraída do Dragão-de-Aço (<strong>CD 32</strong>). Reduz em <strong>1 PM</strong> o custo para fabricar um item mágico.'],
    ['Âmbar Dourado', 150, 0, ICONS.gemaElem, 'Extraído de um rodrocentar (<strong>CD 32</strong>). Vale <strong>1 PM</strong> para fabricar um item mágico que forneça bônus em Constituição ou cure pontos de vida.'],
    ['Orbe de Essência', 168, 0, ICONS.orbe, 'Extraído de um vórtice de mana (<strong>CD 31</strong>, 1d3 orbes). Cada orbe reduz em <strong>1 PM</strong> o custo para fabricar um item mágico.'],
    ['Essência de Morte', 85, 0, ICONS.trevas, 'Extraída de uma criatura sombria específica (<strong>CD 32</strong>). Reduz em <strong>1 PM</strong> o custo para fabricar uma arma com o encanto <em>tumular</em>.'],
    ['Centelha Elemental', 91, 0, ICONS.gemaElem, 'Extraída do Guardião dos Juncos/Elemental (<strong>CD 33</strong>). Vale <strong>1 PM</strong> para fabricar um item mágico que cause dano de ácido, eletricidade, fogo ou frio.'],
    ['Centelha Onírica', 145, 0, ICONS.orbe, 'Extraída de um Mestre do Pesadelo (<strong>CD 30</strong>). Se absorvida, permite lançar uma magia de <strong>ilusão</strong> de até 2º círculo (atributo-chave Carisma).'],
    ['Centelha Onírica Real', 147, 0, ICONS.orbe, 'Extraída de Judara, Soberana dos Pesadelos (<strong>CD 32</strong>). Se absorvida, permite lançar duas magias, de <strong>encantamento e ilusão</strong>, de até 2º círculo (atributo-chave Carisma).'],
    ['Ovo de Euríade', 76, 5000, ICONS.material, 'Encontrado no covil de uma euríade ou matriarca (25% de chance). Item raro avaliado em <strong>T$ 5.000</strong>.'],
    ['Lascas de Mitral', 39, 4000, ICONS.material, 'Extraídas (<strong>CD 31</strong>). Valem <strong>T$ 4.000</strong> para fabricar itens de mitral.'],
    ['Destroços Recicláveis (Mecanófago)', 115, 3000, ICONS.ferramenta, 'Extraídos de um mecanófago (<strong>CD 29</strong>). Valem <strong>T$ 3.000</strong> para fabricar armas e armaduras superiores.'],
    ['Glândula Salivar (Megalonte)', 118, 360, ICONS.essencia, 'Extraída de um lagarto/mastim-de-Megalon (<strong>CD 22</strong>). Vale <strong>T$ 360</strong> para fabricar poções de magias de transmutação.'],
    ['Glândula Salivar Monstruosa (Megalonte)', 118, 2560, ICONS.essencia, 'Extraída de criatura de Megalon colossal (<strong>CD 31</strong>). Vale <strong>T$ 2.560</strong> para fabricar poções de magias de transmutação.'],
    ['Peças Reaproveitáveis (Pistoleiro Mecânico)', 134, 1000, ICONS.ferramenta, 'Recuperadas de um pistoleiro mecânico (junto de duas pistolas certeiras precisas, CD 26). Valem <strong>T$ 1.000</strong> para fabricar engenhocas.'],
    ['Couro de Crocodilo', 54, 30, ICONS.armaduraCouro, 'Extraído de um crocodilo (<strong>CD 17</strong>). Vale <strong>T$ 30</strong> para fabricar armaduras superiores.'],
    ['Couro de Fobossuco', 83, 100, ICONS.armaduraCouro, 'Extraído de um fobossuco (<strong>CD 21</strong>). Vale <strong>T$ 100</strong> para fabricar armaduras superiores.'],
    ['Coração Ressecado de Quimera', 173, 100, ICONS.trevas, 'Extraído de uma quimera zumbi (<strong>CD 20</strong>). Vale <strong>T$ 100</strong> para fabricar uma dose de <em>elixir quimérico</em>.'],
    ['Espinhos Putrefatos', 173, 45, ICONS.veneno, 'Extraídos de uma mantícora zumbi (<strong>CD 18</strong>). Contam como <strong>T$ 45</strong> em matéria-prima para fabricar ossos de monstro.'],
    ['Pena Gélida', 94, 0, ICONS.material, 'Extraída de um hipogrifo abissal (<strong>CD 22</strong>, 1d6 penas). Cada pena gélida equivale a uma dose de <em>líquen lilás</em>.'],
    ['Larva de Abelha Guerreira', 20, 0, ICONS.natureza, 'Estágio larval para domesticar uma abelha-grifo guerreira (atinge maturidade em 30 dias alimentada com 1 porção de <em>Mel de Abelha-Grifo</em> por dia; obedece apenas ao tratador).']
  ];
  for (const [nm, pg, preco, ic, desc] of reagentes) {
    out.push(mkTesouro({
      name: nm,
      page: pg,
      preco,
      img: ic,
      tags: ['Reagente', 'Extração'],
      description: desc
    }));
  }

  return out;
}

module.exports = buildItens;
