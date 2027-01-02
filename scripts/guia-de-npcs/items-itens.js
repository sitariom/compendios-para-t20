#!/usr/bin/env node
/**
 * Armas, Armaduras, Acessórios, Artefatos e Tesouros/Reagentes de PUB-GUIA-DE-NPCS.
 * Respeita integralmente Gate D29 (`equipado: false`, `penalidade <= 0`, `empunhadura` válida, zero SVG).
 */

const { ICONS, safeIcon, sourceLabel, buildWeaponItem, buildItem, buildActiveEffect } = require('./helpers');

function mkWeapon({ name, page, img, description, dano, tipoDano, critM = 20, critX = 2, alcance = '', proposito = 'corpo-a-corpo', empunhadura = 'uma', proficiencia = 'marcial', preco = 0, espacos = 1, tags = [], folder = 'Armas', effects = [] }) {
  const w = buildWeaponItem({
    name,
    img: safeIcon(img, ICONS.espada),
    description: description.startsWith('<') ? description : `<p>${description}</p>`,
    dano,
    tipoDano,
    criticoMargem: critM,
    criticoMultiplicador: critX,
    alcance,
    proposito,
    tipo: proposito === 'corpo-a-corpo' ? 'corpo-a-corpo' : 'distancia',
    empunhadura,
    proficiencia,
    preco,
    espacos
  });
  w.system.source = sourceLabel(page);
  w.system.tags = ['Guia de NPCs', 'JdA', ...tags];
  w.effects = [];
  return { item: w, effects, folderPath: [folder] };
}

function mkEquip({ name, page, img, tipo = 'acessorio', preco = 0, espacos = 1, defesa = 0, penalidade = 0, description, tags = [], folder = 'Equipamentos & Artefatos', effects = [] }) {
  const it = buildItem({
    name,
    type: 'equipamento',
    img: safeIcon(img, ICONS.armaduraPesada),
    description: description.startsWith('<') ? description : `<p>${description}</p>`,
    system: {
      tipo,
      qtd: 1,
      espacos,
      preco,
      equipado: false,
      equipado2: { slot: 0, type: tipo === 'acessorio' ? 'body' : 'body' },
      ...(defesa || penalidade ? { armadura: { value: defesa, penalidade: penalidade > 0 ? -penalidade : penalidade } } : {}),
      source: sourceLabel(page),
      tags: ['Guia de NPCs', 'JdA', ...tags]
    }
  });
  it.effects = [];
  return { item: it, effects, folderPath: [folder] };
}

function mkTesouro({ name, page, img = ICONS.material, preco = 0, espacos = 0.5, description, tags = [], folder = 'Tesouros & Artefatos' }) {
  const it = buildItem({
    name,
    type: 'tesouro',
    img: safeIcon(img, ICONS.material),
    description: description.startsWith('<') ? description : `<p>${description}</p>`,
    system: {
      qtd: 1,
      espacos,
      preco,
      source: sourceLabel(page),
      tags: ['Guia de NPCs', 'JdA', ...tags]
    }
  });
  it.effects = [];
  return { item: it, effects: [], folderPath: [folder] };
}

function buildItens() {
  const out = [];

  // =========================================================================
  // ARMAS (12 itens — pub-guia-npcs-armas)
  // =========================================================================
  out.push(mkWeapon({
    name: 'Cajado de Batalha', page: 17, img: ICONS.cajado,
    dano: '1d8', tipoDano: 'impacto', critM: 20, critX: 2, empunhadura: 'duas', proficiencia: 'marcial', preco: 10, espacos: 2,
    folder: 'Armas Mundanas & Exóticas', tags: ['Arma Marcial', 'Arma Dupla'],
    description: '<p>Um cajado reforçado com chapas de metal nas pontas. Uma arma discreta, usada por andarilhos que não querem levantar suspeitas. O cajado de batalha é uma arma dupla (1d8/1d8).</p>'
  }));

  out.push(mkWeapon({
    name: 'Kum’shrak', page: 36, img: ICONS.machado,
    dano: '1d6', tipoDano: 'impacto', critM: 20, critX: 2, empunhadura: 'uma', proficiencia: 'exotica', preco: 0, espacos: 1,
    folder: 'Armas Mundanas & Exóticas', tags: ['Arma Exótica', 'Duyshidakk'],
    description: '<p>Arma ritualística dos melhores guerreiros duyshidakk que extrai poder de suas vítimas. Começa como osso (arma improvisada, –2 em ataques, 1d6, x2); ao matar 1 vítima vira clava; 5 vítimas vira machado de batalha; 10, 20, 40… recebe melhorias (até 4).</p><ul><li><strong>Eviscerador:</strong> vítima fica sangrando (Fort CD For evita).</li><li><strong>Necrótico:</strong> vítima fica fraca (Fort CD For evita).</li><li><strong>Peçonhento:</strong> vítima perde 1d6 PV por veneno.</li></ul>'
  }));

  out.push(mkWeapon({
    name: 'Maça de Guerra', page: 63, img: ICONS.maca,
    dano: '1d12', tipoDano: 'impacto', critM: 20, critX: 3, empunhadura: 'uma', proficiencia: 'exotica', preco: 25, espacos: 1,
    folder: 'Armas Mundanas & Exóticas', tags: ['Arma Exótica'],
    description: '<p>Versão mais perigosa da maça comum, com cabeça formada por grandes placas de metal. Arma exótica de uma mão.</p>'
  }));

  out.push(mkWeapon({
    name: 'Machado de Lenha', page: 69, img: ICONS.machado,
    dano: '1d6', tipoDano: 'corte', critM: 20, critX: 3, empunhadura: 'uma', proficiencia: 'simples', preco: 15, espacos: 1,
    folder: 'Armas Mundanas & Exóticas', tags: ['Arma Simples'],
    description: '<p>Uma ferramenta comum. Sua lâmina projetada para cortar madeira rígida é capaz de <strong>ignorar 5 pontos de RD de objetos e construtos</strong>.</p>'
  }));

  out.push(mkWeapon({
    name: 'Balestra Explosiva', page: 42, img: ICONS.besta,
    dano: '2d6', tipoDano: 'perfuracao', critM: 19, critX: 3, alcance: 'long', proposito: 'disparo', empunhadura: 'duas', proficiencia: 'exotica', preco: 150, espacos: 2,
    folder: 'Armas Mundanas & Exóticas', tags: ['Disparo', 'Paollus'],
    description: '<p>Besta pesada especial usada por Paollus, disparando virotes de impacto perfurante (1d12/2d6, crítico 19, alcance longo).</p>'
  }));

  out.push(mkWeapon({
    name: 'Pistola-Tambor', page: 19, img: ICONS.pistola,
    dano: '2d6', tipoDano: 'perfuracao', critM: 19, critX: 3, alcance: 'short', proposito: 'disparo', empunhadura: 'uma', proficiencia: 'exotica', preco: 2100, espacos: 1,
    folder: 'Armas Mundanas & Exóticas', tags: ['Arma de Fogo', 'Mecanismo Complexo'],
    description: '<p>Esta arma de fogo possui um tambor giratório que armazena <strong>4 munições</strong>. Esse tambor conta como uma melhoria para a arma. Recarregar uma pistola-tambor é uma <strong>ação completa</strong>. Arma de Fogo, À Distância, Uma Mão, <strong>T$ 2.100</strong>.</p>'
  }));

  out.push(mkWeapon({
    name: 'Pistola-tambor de Von Krauser', page: 19, img: ICONS.pistola,
    dano: '2d6', tipoDano: 'perfuracao', critM: 19, critX: 3, alcance: 'short', proposito: 'disparo', empunhadura: 'uma', proficiencia: 'exotica', preco: 2100, espacos: 1,
    folder: 'Armas Específicas & Mágicas', tags: ['Arma de Fogo', 'Hermann Von Krauser'],
    description: '<p><strong>Pistola-tambor de mitral precisa anti-humanoides caçadora magnífica.</strong> Arma especial de Hermann Von Krauser que armazena <strong>12 munições</strong>, em vez das 4 normais.</p>'
  }));

  out.push(mkWeapon({
    name: 'Punhal Escarlate', page: 26, img: ICONS.adaga,
    dano: '1d4', tipoDano: 'perfuracao', critM: 19, critX: 2, empunhadura: 'uma', proficiencia: 'simples', preco: 41000, espacos: 1,
    folder: 'Armas Específicas & Mágicas', tags: ['Arma Específica Média', 'Kallyadranoch', 'Irmãs da Nova Escama'],
    description: '<p>Criada por Hemera (só funciona com devotos de Kallyadranoch). Esta adaga formidável causa <strong>+1d6 pontos de dano de essência</strong> e conta como um <em>orbe cristalino</em>. Arma específica média, <strong>T$ 41.000</strong>.</p>'
  }));

  out.push(mkWeapon({
    name: 'Báculo da Fé', page: 69, img: ICONS.cajado,
    dano: '1d6', tipoDano: 'impacto', critM: 20, critX: 2, empunhadura: 'duas', proficiencia: 'simples', preco: 45000, espacos: 2,
    folder: 'Armas Específicas & Mágicas', tags: ['Arma Específica Maior', 'Divino'],
    description: '<p>Bordão banhado a ouro formidável dedicado a uma divindade específica. Quando empunhado por um devoto dessa divindade, causa <strong>+1d6 pontos de dano de fogo</strong> (energia positiva) ou <strong>+1d6 pontos de dano de frio</strong> (energia negativa). Arma mágica específica maior, <strong>T$ 45.000</strong>.</p>'
  }));

  out.push(mkWeapon({
    name: 'Avir', page: 55, img: ICONS.montante,
    dano: '2d6', tipoDano: 'corte', critM: 19, critX: 2, empunhadura: 'duas', proficiencia: 'marcial', preco: 96000, espacos: 2,
    folder: 'Armas Específicas & Mágicas', tags: ['Arma Específica Maior', 'Sislach'],
    description: '<p><strong>Montante aumentado macabro maciço formidável tumular.</strong> Arma específica maior, <strong>T$ 96.000</strong>.</p>'
  }));

  out.push(mkWeapon({
    name: 'Presuntador', page: 29, img: ICONS.machadoGuerra,
    dano: '3d6', tipoDano: 'essencia', critM: 20, critX: 3, empunhadura: 'duas', proficiencia: 'marcial', preco: 120000, espacos: 2,
    folder: 'Armas Específicas & Mágicas', tags: ['Arma Específica Maior', 'Klunc'],
    description: '<p>Feito de mana solidificado e dado a Klunc como recompensa heroica. Machado de guerra aumentado energético magnífico (<strong>Defesa 35, RD 50, 50 PV</strong>). Arma mágica específica maior, <strong>T$ 120.000</strong>.</p>'
  }));

  out.push(mkWeapon({
    name: 'Carthalkan, a Espada Cristalina', page: 45, img: ICONS.espada,
    dano: '4d8', tipoDano: 'corte', critM: 18, critX: 2, empunhadura: 'uma', proficiencia: 'marcial', preco: 0, espacos: 1,
    folder: 'Armas Artefatos', tags: ['Artefato', 'Shivara Sharpblade'],
    description: '<p><strong>Artefato.</strong> Espada longa atroz e pungente feita de cristal translúcido. Quando brandida por um herdeiro da família Sharpblade, revela todos os seus poderes: torna-se uma espada longa atroz pungente ameaçadora magnífica com <strong>dano base 4d8</strong>.</p>'
  }));

  out.push(mkWeapon({
    name: 'O Artefato de Cross', page: 48, img: ICONS.pistola,
    dano: '2d12', tipoDano: 'perfuracao', critM: 19, critX: 3, alcance: 'medium', proposito: 'disparo', empunhadura: 'duas', proficiencia: 'exotica', preco: 0, espacos: 2,
    folder: 'Armas Artefatos', tags: ['Artefato', 'Arma de Fogo', 'Senhor Porrada'],
    description: '<p><strong>Artefato (mundano e tecnológico).</strong> Arma de fogo de duas mãos com canos giratórios (dano <strong>2d12</strong>, crítico <strong>19/x3</strong>, alcance médio, perfuração). Fornece <strong>+10 em ataques</strong> e causa <strong>+1d12 de dano</strong> para cada 2 pontos pelos quais o ataque superar a Defesa do alvo. Recarga: ação padrão.</p>'
  }));

  // =========================================================================
  // EQUIPAMENTOS, ARMADURAS, ACESSÓRIOS & ARTEFATOS (9 itens — pub-guia-npcs-equipamentos)
  // =========================================================================
  out.push(mkEquip({
    name: 'Braceletes das Escamas', page: 26, img: ICONS.bracelete, tipo: 'acessorio', preco: 21000, espacos: 1,
    folder: 'Acessórios & Armaduras Específicas', tags: ['Acessório Médio', 'Kallyadranoch', 'Irmãs da Nova Escama'],
    description: '<p>Criados por Acteia (só funcionam com devotos de Kallyadranoch). Fornecem <strong>redução de dano 5</strong> e contam como uma <em>luva de ferro</em>. Acessório médio, <strong>T$ 21.000</strong>.</p>',
    effects: [buildActiveEffect({
      name: 'Braceletes das Escamas (RD 5)', img: safeIcon(ICONS.bracelete), disabled: false, transfer: true,
      origin: 'Braceletes das Escamas', description: 'Redução de dano 5 (devotos de Kallyadranoch).',
      changes: [{ key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5', priority: 20 }]
    })]
  }));

  out.push(mkEquip({
    name: 'Face Dracônica', page: 26, img: ICONS.mascara, tipo: 'acessorio', preco: 25000, espacos: 1,
    folder: 'Acessórios & Armaduras Específicas', tags: ['Acessório Médio', 'Kallyadranoch', 'Irmãs da Nova Escama'],
    description: '<p>Fruto do poder de Ilítia (só funciona com devotos de Kallyadranoch). Máscara dourada que fornece <strong>+2 na CD para resistir a habilidades mágicas</strong> (incluindo magias) e conta como um <em>medalhão de prata</em>. Acessório médio, <strong>T$ 25.000</strong>.</p>'
  }));

  out.push(mkEquip({
    name: 'Armadura de Khalmyr', page: 41, img: ICONS.armaduraPesada, tipo: 'pesada', preco: 42000, espacos: 5, defesa: 10, penalidade: -3,
    folder: 'Acessórios & Armaduras Específicas', tags: ['Armadura Específica Média', 'Khalmyr', 'Paladina de Khalmyr'],
    description: '<p>Armadura completa sob medida defensora armazenada magicamente em uma gargantilha de Khalmyr. Enquanto guardada, não ocupa espaço nem aplica penalidade. Invocar ou guardar é ação livre. Armadura específica média, <strong>T$ 42.000</strong>.</p>'
  }));

  out.push(mkEquip({
    name: 'Batina Consagrada', page: 69, img: ICONS.armaduraAcolchoada, tipo: 'leve', preco: 80000, espacos: 2, defesa: 2, penalidade: 0,
    folder: 'Acessórios & Armaduras Específicas', tags: ['Armadura Específica Maior', 'Divino'],
    description: '<p>Armadura acolchoada guardiã refletora dedicada a uma divindade específica. Conta como um <em>manto eclesiástico aprimorado</em> e, se vestida por devoto da divindade, fornece <strong>RD 5</strong>. Armadura específica maior, <strong>T$ 80.000</strong>.</p>',
    effects: [buildActiveEffect({
      name: 'Batina Consagrada (RD 5 devoto)', img: safeIcon(ICONS.armaduraAcolchoada), disabled: true, transfer: true,
      origin: 'Batina Consagrada', description: 'Ative se for devoto da divindade à qual a batina é dedicada.',
      changes: [{ key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5', priority: 20 }]
    })]
  }));

  out.push(mkEquip({
    name: 'Armadura de Crânio Negro', page: 9, img: ICONS.armaduraPesada, tipo: 'leve', preco: 0, espacos: 2, defesa: 10, penalidade: 0,
    folder: 'Artefatos', tags: ['Artefato', 'Crânio Negro'],
    description: '<p><strong>Artefato.</strong> Armadura completa fortificada guardiã macabra criada pelos diabretes negociantes a partir das memórias de Ellisa Thorn. Conta como <strong>armadura leve com penalidade 0</strong>, mas bombardeia o usuário com impressões do Esquadrão do Inferno.</p>'
  }));

  out.push(mkEquip({
    name: 'Anel da Felicidade de Vallen', page: 9, img: ICONS.anel, tipo: 'acessorio', preco: 0, espacos: 0,
    folder: 'Artefatos', tags: ['Artefato', 'Crânio Negro'],
    description: '<p><strong>Artefato.</strong> Criado pelos diabretes negociantes a partir da felicidade de Vallen Allond. Fornece <strong>cura acelerada 10</strong> (após 1 dia de uso, recupera até perda de vida). Se o usuário morrer usando-o, recupera 1 PV/dia e ressuscita ao ficar positivo. Efeito colateral: compulsão por proteger Vallen Allond.</p>'
  }));

  out.push(mkEquip({
    name: 'Coroa de Madeira e Vinhas', page: 32, img: ICONS.coroa, tipo: 'acessorio', preco: 0, espacos: 1,
    folder: 'Artefatos', tags: ['Artefato', 'Allihanna', 'Lisandra'],
    description: '<p><strong>Artefato.</strong> Criado pela Deusa da Natureza. Concede <strong>For +3, Con +3 e redução de dano 20</strong>.</p>',
    effects: [buildActiveEffect({
      name: 'Coroa de Madeira e Vinhas', img: safeIcon(ICONS.coroa), disabled: false, transfer: true,
      origin: 'Coroa de Madeira e Vinhas', description: 'For +3, Con +3 e RD 20.',
      changes: [
        { key: 'system.atributos.for.bonus', mode: 2, value: '3', priority: 20 },
        { key: 'system.atributos.con.bonus', mode: 2, value: '3', priority: 20 },
        { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '20', priority: 20 }
      ]
    })]
  }));

  out.push(mkEquip({
    name: 'Coroa Imperial', page: 45, img: ICONS.coroa, tipo: 'acessorio', preco: 0, espacos: 1,
    folder: 'Artefatos', tags: ['Artefato', 'Shivara Sharpblade', 'Reinado'],
    description: '<p><strong>Artefato.</strong> Símbolo supremo de liderança do Reinado, usado por sucessivos monarcas. Confere imunidade a encantamento e autoridade majestosa ao soberano legítimo.</p>'
  }));

  out.push(mkEquip({
    name: 'Gemas Eternas', page: 59, img: ICONS.amuleto, tipo: 'acessorio', preco: 0, espacos: 1,
    folder: 'Artefatos', tags: ['Artefato', 'Thantalla-Dhaedelin'],
    description: '<p><strong>Artefato.</strong> Correntinha de mitral adornada com safiras, esmeraldas, rubis e diamantes. Concede <strong>+2 em Carisma, +5 na Defesa e +1 PM por nível</strong> (após 1 dia de uso), além de <strong>+2 na CD de magias arcanas</strong>.</p>',
    effects: [buildActiveEffect({
      name: 'Gemas Eternas', img: safeIcon(ICONS.amuleto), disabled: false, transfer: true,
      origin: 'Gemas Eternas', description: '+2 em Carisma, +5 na Defesa (+1 PM/nível e +2 CD arcana).',
      changes: [
        { key: 'system.atributos.car.bonus', mode: 2, value: '2', priority: 20 },
        { key: 'system.attributes.defesa.bonus', mode: 2, value: '5', priority: 20 }
      ]
    })]
  }));

  // =========================================================================
  // TESOUROS / ARTEFATOS & REAGENTES (2 itens — pub-guia-npcs-tesouros)
  // =========================================================================
  out.push(mkTesouro({
    name: 'Rubi da Virtude de Megalokk', page: 45, img: ICONS.gema, preco: 0, espacos: 0.5,
    folder: 'Artefatos', tags: ['Artefato', 'Megalokk', 'Shivara Sharpblade'],
    description: '<p><strong>Artefato.</strong> Um dos lendários Rubis da Virtude portados pela Rainha-Imperatriz Shivara Sharpblade.</p>'
  }));

  out.push(mkTesouro({
    name: 'Fragmentos de Runas', page: 70, img: ICONS.material, preco: 200, espacos: 0.5,
    folder: 'Reagentes Extraíveis', tags: ['Reagente', 'Extração', 'Golem Guardião'],
    description: '<p>Extraídos de um <em>Golem Guardião</em> (<strong>CD 21</strong> para extrair). Valem <strong>T$ 200</strong> para fabricar catalisadores.</p>'
  }));

  return out;
}

module.exports = buildItens;
