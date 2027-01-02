#!/usr/bin/env node
/**
 * Itens Litúrgicos & Artefatos Divinos — PUB-DEUSES-DE-ARTON
 * Fontes: Tormenta 20 — Deuses de Arton (JdA):
 *   - Capítulo 1: Itens Litúrgicos, livro pp. 55–59 (PDF pp. 57–61) — 35 itens
 *     (17 armas, 1 armadura, 17 acessórios)
 *   - Capítulo 3: Artefatos Divinos, livro pp. 246–249 (PDF pp. 248–251) — 6 artefatos
 *     (2 armas, 1 armadura, 3 equipamentos/vestuário)
 *
 * Total: 41 itens.
 */

const {
  ICONS,
  safeIcon,
  deityIcon,
  makeWeaponEntry,
  makeArmorEntry,
  makeGearEntry,
  buildActiveEffect
} = require('./helpers');

const EQ = (file) => safeIcon(`systems/tormenta20/icons/itens/equipamentos/${file}`, ICONS.espadaLonga);
const IM = (file) => safeIcon(`systems/tormenta20/icons/itens/itens-magicos/${file}`, ICONS.amuleto);
const GE = (file) => safeIcon(`systems/tormenta20/icons/itens/gerais/${file}`, ICONS.mochila);

function fmtPreco(preco) {
  return Number(preco || 0).toLocaleString('pt-BR');
}

function eff({ name, img, description, changes, disabled = false, origin = '' }) {
  return buildActiveEffect({
    name,
    img: safeIcon(img, ICONS.defaultWebp),
    transfer: true,
    disabled,
    description: description || name,
    origin: origin || name,
    changes: changes.map((c) => ({
      key: c.key,
      mode: c.mode ?? 2,
      value: String(c.value)
    }))
  });
}

function applyWeaponRollBonuses(entry, { atkBonus = 0, dmgBonus = 0, extraDice = null, attackSkill = null } = {}) {
  const rolls = entry.item.system.rolls || [];
  const atk = rolls.find((r) => r.type === 'ataque');
  const dmg = rolls.find((r) => r.type === 'dano');
  if (atk) {
    if (attackSkill) atk.parts[1] = [attackSkill, '', ''];
    if (atkBonus) atk.parts[2] = [String(atkBonus), '', ''];
  }
  if (dmg) {
    if (dmgBonus) dmg.parts.push([String(dmgBonus), '', '']);
    if (extraDice) dmg.parts.push([extraDice.formula, extraDice.tipo, '']);
  }
  return entry;
}

function litigWeapon(opts, { deity, categoria, atkBonus = 0, dmgBonus = 0, extraDice = null, effects = [] } = {}) {
  const header = `<p><strong>Divindade:</strong> ${deity} &nbsp;|&nbsp; <strong>Categoria:</strong> Arma Específica (${categoria}) &nbsp;|&nbsp; <strong>Preço:</strong> T$ ${fmtPreco(opts.preco)}</p>`;
  const entry = makeWeaponEntry({
    ...opts,
    description: `${header}${opts.description}`,
    effects,
    tags: ['Deuses de Arton', 'Item Litúrgico', deity],
    folderPath: ['Itens Litúrgicos', 'Armas']
  });
  return applyWeaponRollBonuses(entry, { atkBonus, dmgBonus, extraDice });
}

function litigArmor(opts, { deity, categoria, maxAtr = 0, extraEffects = [] } = {}) {
  const header = `<p><strong>Divindade:</strong> ${deity} &nbsp;|&nbsp; <strong>Categoria:</strong> Armadura Específica (${categoria}) &nbsp;|&nbsp; <strong>Preço:</strong> T$ ${fmtPreco(opts.preco)}</p>`;
  const entry = makeArmorEntry({
    ...opts,
    description: `${header}${opts.description}`,
    extraEffects,
    tags: ['Deuses de Arton', 'Item Litúrgico', deity],
    folderPath: ['Itens Litúrgicos', 'Armaduras']
  });
  if (entry.item.system?.armadura && maxAtr !== null) {
    entry.item.system.armadura.maxAtr = maxAtr;
  }
  return entry;
}

function litigGear(opts, { deity, categoria, effects = [] } = {}) {
  const header = `<p><strong>Divindade:</strong> ${deity} &nbsp;|&nbsp; <strong>Categoria:</strong> Acessório ${categoria} &nbsp;|&nbsp; <strong>Preço:</strong> T$ ${fmtPreco(opts.preco)}</p>`;
  return makeGearEntry({
    ...opts,
    type: 'equipamento',
    tipo: opts.tipo || 'geral',
    description: `${header}${opts.description}`,
    effects,
    tags: ['Deuses de Arton', 'Item Litúrgico', deity],
    folderPath: ['Itens Litúrgicos', 'Acessórios']
  });
}

function buildLiturgicos() {
  return [
    // === AHARADAK ===
    litigGear({
      name: 'Cilício Vivo',
      preco: 37000,
      espacos: 1,
      tipo: 'vestuario',
      img: GE('materia-vermelha.webp'),
      page: 55,
      description: '<p>Esta cinta de couro possui anzóis enferrujados e afiados. Para usar o cilício vivo, você deve amarrá-lo em sua coxa ou braço (ele conta como um item vestido), de forma a cravar os anzóis em sua carne. O cilício então bebe de seu sangue, adquirindo uma consistência úmida e pulsante. Isso <strong>reduz seus PV máximos em 1 por nível</strong>. Porém, a dor constante o mantém vigilante, fornecendo um bônus de <strong>+1 em todos os seus testes</strong> (cumulativo com outros bônus de itens). Se você for um devoto de Aharadak, o bônus aumenta para <strong>+2</strong>. Se for um devoto de Aharadak de patamar campeão ou superior, o cilício vivo também <strong>aumenta seus PM máximos em +1 por nível</strong>.</p>'
    }, {
      deity: 'Aharadak',
      categoria: 'Maior',
      effects: [
        eff({
          name: 'Cilício Vivo (+1 em todos os testes)',
          img: GE('materia-vermelha.webp'),
          disabled: false,
          origin: 'Cilício Vivo',
          description: 'Bônus contínuo para qualquer usuário (reduz PV máx em 1/nível manualmente).',
          changes: [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '1' }]
        }),
        eff({
          name: 'Cilício Vivo — Devoto de Aharadak (+1 extra em testes)',
          img: deityIcon('Aharadak'),
          disabled: true,
          origin: 'Cilício Vivo',
          description: 'Ative se for devoto de Aharadak (soma +2 total em todos os testes).',
          changes: [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '1' }]
        })
      ]
    }),
    litigGear({
      name: 'Coração Corrompido',
      preco: 45000,
      espacos: 1,
      img: IM('caveira-maldita.webp'),
      page: 55,
      description: '<p>Este pequeno baú de madeira esconde um coração cinzento e ressequido. Se um devoto de Aharadak matar uma criatura inteligente e derramar um pouco do sangue dela no coração, ele volta à “vida”, ficando vermelho e pulsante. Enquanto o coração corrompido estiver vivo, qualquer dano ou condição causado ao devoto será absorvido pelo item. O coração pode absorver até <strong>100 pontos de dano e três condições</strong>. Quando isso acontecer, volta ao seu estado “morto”… até um novo sacrifício ser feito. O devoto não precisa estar em posse do coração para o efeito funcionar, apenas saber onde ele está.</p>'
    }, {
      deity: 'Aharadak',
      categoria: 'Maior'
    }),

    // === ALLIHANNA ===
    litigGear({
      name: 'Coroa de Flores',
      preco: 9000,
      espacos: 1,
      tipo: 'vestuario',
      img: IM('tiara.webp'),
      page: 55,
      description: '<p>Este adereço é feito com ramos verdejantes e flores brancas, rosas, amarelas e lilases e, abençoado pela magia da natureza, permanece sempre vistoso. Se você for um devoto de Allihanna e vestir a coroa de flores, recebe <strong>+1 em Sabedoria</strong> (apenas após 1 dia de uso) e suas magias com efeitos numéricos variáveis recebem um bônus de <strong>+1 por dado</strong> (por exemplo, <em>Curar Ferimentos</em> lançada para curar 4d8+4 PV irá curar 4d8+8 PV).</p>'
    }, {
      deity: 'Allihanna',
      categoria: 'Menor',
      effects: [
        eff({
          name: 'Coroa de Flores (+1 Sabedoria)',
          img: IM('tiara.webp'),
          disabled: true,
          origin: 'Coroa de Flores',
          description: 'Ative se for devoto de Allihanna após 1 dia de uso.',
          changes: [{ key: 'system.atributos.sab.bonus', mode: 2, value: '1' }]
        })
      ]
    }),
    litigWeapon({
      name: 'Cajado das Matas',
      empunhadura: 'duas',
      dano: '1d6',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 27000,
      espacos: 2,
      img: EQ('bordao.webp'),
      page: 55,
      description: '<p>Este bordão é feito com galhos retorcidos e trançados com couro. Se você for devoto de Allihanna, ele se torna um bordão <em>formidável</em> (+2 em testes de ataque e rolagens de dano) e, enquanto você estiver ao ar livre e pisando sobre terra, fornece <strong>+2 na Defesa</strong> (cumulativo com outros bônus de itens). Se for um devoto de patamar campeão ou superior, a arma se torna um bordão <em>magnífico</em> (+4 em ataque e dano).</p>'
    }, {
      deity: 'Allihanna',
      categoria: 'Menor',
      atkBonus: 2,
      dmgBonus: 2,
      effects: [
        eff({
          name: 'Cajado das Matas (+2 Defesa ao ar livre sobre terra)',
          img: EQ('bordao.webp'),
          disabled: true,
          origin: 'Cajado das Matas',
          description: 'Ative se for devoto de Allihanna ao ar livre e pisando sobre terra.',
          changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '2' }]
        })
      ]
    }),

    // === ARSENAL ===
    litigGear({
      name: 'Tapeçaria da Guerra',
      preco: 35000,
      espacos: 1,
      tipo: 'ferramenta',
      img: GE('tabardo.webp'),
      page: 55,
      description: '<p>Esta tapeçaria velha e manchada de sangue mostra um campo de batalha, com imagens representando terreno, tropas e objetivos. Analisar a tapeçaria aguça a sua percepção estratégica — ela funciona como uma ferramenta aprimorada, fornecendo <strong>+2 em Guerra</strong>. Se você for um devoto de Arsenal, estiver em combate e gastar uma ação completa para analisar a tapeçaria, as imagens se movem para representar a batalha na qual você está. Como parte da ação completa, faça um teste de Guerra (CD 20). Se passar, o bônus em Guerra se estende para todos os testes de perícia, seus e de seus aliados em alcance curto, até o fim da cena. Se passar por 20 ou mais (40 ou mais no teste), você e seus aliados em alcance curto recebem uma ação padrão adicional no próximo turno (uma vez por cena). Analisar a tapeçaria requer as duas mãos.</p>'
    }, {
      deity: 'Arsenal',
      categoria: 'Maior',
      effects: [
        eff({
          name: 'Tapeçaria da Guerra (+2 Guerra)',
          img: GE('tabardo.webp'),
          disabled: false,
          origin: 'Tapeçaria da Guerra',
          description: 'Ferramenta aprimorada para testes de Guerra.',
          changes: [{ key: 'system.pericias.guer.outros', mode: 2, value: '2' }]
        })
      ]
    }),
    litigWeapon({
      name: 'Machado da Bravura',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 25000,
      espacos: 1,
      img: EQ('machado-de-batalha.webp'),
      page: 55,
      description: '<p>Este machado de batalha <em>certeiro</em> e <em>cruel</em> tem cabo de madeira marrom escura com reforço de metal nas laterais e lâmina única entalhada com batalhas e monstros. Se você for um devoto de Arsenal, ele se torna um machado de batalha <em>certeiro cruel formidável</em> (+3 em testes de ataque e +4 em rolagens de dano). Sempre que você fizer uma investida, recebe <strong>1 PM temporário cumulativo</strong> (máximo por dia igual à sua Sabedoria).</p>'
    }, {
      deity: 'Arsenal',
      categoria: 'Menor',
      atkBonus: 3,
      dmgBonus: 4,
      effects: [
        eff({
          name: 'Machado da Bravura (+1 PM temp por investida)',
          img: EQ('machado-de-batalha.webp'),
          disabled: true,
          origin: 'Machado da Bravura',
          description: 'Ative ao realizar uma investida como devoto de Arsenal (cumulativo; máx/dia igual à Sabedoria).',
          changes: [{ key: 'system.attributes.pm.temp', mode: 2, value: '1' }]
        })
      ]
    }),

    // === AZGHER ===
    litigWeapon({
      name: 'Alfange Dourado',
      empunhadura: 'duas',
      dano: '2d6',
      tipoDano: 'corte',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 36000,
      espacos: 2,
      img: EQ('alfange.webp'),
      page: 56,
      description: '<p>A lâmina deste alfange maciço é feita de ouro alquimicamente tratado para ser duro como aço. Isso o torna muito pesado (<strong>–2 em testes de ataque</strong>), mas muda seu dano base para <strong>2d6</strong>. Se você for um devoto de Azgher, pode gastar uma ação completa para entoar palavras sagradas e encostar ouro (itens ou tibares) na lâmina. Até o fim do dia, o alfange dourado perde sua penalidade em testes de ataque e recebe um bônus em testes de ataque e rolagens de dano de acordo com o sacrifício: <strong>+2</strong> para T$ 10, <strong>+3</strong> para T$ 100, <strong>+4</strong> para T$ 500 e <strong>+5</strong> para T$ 1.000.</p>'
    }, {
      deity: 'Azgher',
      categoria: 'Média',
      atkBonus: -2
    }),
    litigWeapon({
      name: 'Cimitarra Solar',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'corte',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 54000,
      espacos: 1,
      img: EQ('cimitarra.webp'),
      page: 56,
      description: '<p>Esta cimitarra <em>pungente</em> tem cabo de marfim e lâmina de aço reluzente. Se você for um devoto de Azgher, a arma se torna uma cimitarra <em>pungente flamejante formidável</em> (+4 em testes de ataque, +2 em dano e +1d6 de fogo). Sob a luz do sol, a cimitarra reluz mais forte e aumenta o dano da bola de fogo que dispara (pelo encanto <em>flamejante</em>) para <strong>12d6</strong>. Se for de patamar campeão ou superior, a arma se torna uma cimitarra <em>precisa flamejante magnífica</em>.</p>'
    }, {
      deity: 'Azgher',
      categoria: 'Média',
      atkBonus: 4,
      dmgBonus: 2,
      extraDice: { formula: '1d6', tipo: 'fogo' }
    }),

    // === HYNINN ===
    litigWeapon({
      name: 'Adaga Sorrateira',
      empunhadura: 'leve',
      dano: '1d4',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 22500,
      espacos: 1,
      img: EQ('adaga.webp'),
      page: 56,
      description: '<p>Esta adaga é feita do que parece ser metal enferrujado. Se você for um devoto de Hyninn, ela se torna uma adaga <em>formidável</em> (+2 em testes de ataque e rolagens de dano). Além disso, na primeira vez em que você passar em um teste de Enganação ou Furtividade em cada cena, você recebe <strong>+5 em um teste ou rolagem a sua escolha</strong> até o fim da cena (cumulativo com outros bônus de itens). Se for de patamar campeão ou superior, torna-se <em>magnífica</em> (+4/+4).</p>'
    }, {
      deity: 'Hyninn',
      categoria: 'Menor',
      atkBonus: 2,
      dmgBonus: 2,
      effects: [
        eff({
          name: 'Adaga Sorrateira (+5 em um teste/rolagem)',
          img: EQ('adaga.webp'),
          disabled: true,
          origin: 'Adaga Sorrateira',
          description: 'Ative na primeira vez que passar em Enganação ou Furtividade na cena como devoto de Hyninn.',
          changes: [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '5' }]
        })
      ]
    }),
    litigGear({
      name: 'Cubo Armadilha',
      preco: 25000,
      espacos: 1,
      img: GE('engrenagens.webp'),
      page: 56,
      description: '<p>Este pequeno cubo de metal possui diversos botões em sua superfície, mas se você apertá-los nada acontece… exceto se for devoto de Hyninn. Um devoto da Trapaça pode gastar uma ação padrão para apertar os botões e escolher um espaço desocupado em alcance curto. O cubo flutua até lá e fica invisível e intangível. O primeiro inimigo que entrar nesse espaço sofre <strong>10d8 pontos de dano de corte</strong> (Ref CD Int reduz à metade). Para cada resultado mínimo ou máximo (“1” ou “8”), role 1d8 extra, repetindo o processo. O cubo então retorna ao dono (até alcance longo) ou cai no chão. Procurar armadilhas exige Investigação (CD 30 + Int do usuário); se passar e for devoto de Hyninn, o cubo adota o descobridor como novo dono!</p>'
    }, {
      deity: 'Hyninn',
      categoria: 'Médio'
    }),

    // === KALLYADRANOCH ===
    litigWeapon({
      name: 'Lança da Dominação',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 45000,
      espacos: 1,
      img: EQ('lanca.webp'),
      page: 56,
      description: '<p>Esta lança <em>maciça</em> é feita de uma única haste de metal cinza escuro com tênue brilho alaranjado. Se você for devoto de Kallyadranoch, fornece <strong>+1 em testes de ataque e rolagens de dano</strong> e, a cada acerto, causa <strong>+1d10 pontos de dano de ácido, eletricidade, fogo ou frio</strong> (a escolha do usuário a cada golpe). Cada vez que você sobe de nível enquanto estiver com a lança, os bônus de ataque e dano aumentam em +1 (até o máximo de <strong>+6</strong>). A cada mês separado da arma, os bônus diminuem em –1 (mínimo +1).</p>'
    }, {
      deity: 'Kallyadranoch',
      categoria: 'Média',
      atkBonus: 1,
      dmgBonus: 1,
      extraDice: { formula: '1d10', tipo: 'fogo' }
    }),
    litigGear({
      name: 'Ossos Dracônicos',
      preco: 90000,
      espacos: 1,
      tipo: 'vestuario',
      img: GE('dente-de-dragao.webp'),
      page: 56,
      description: '<p>Este acessório — colar, máscara, colete ou par de brincos — é feito de ossos especialmente densos e duros. Qualquer um que toque sente uma tênue energia elemental. Se forem vestidos, fornecem <strong>+4 em Intimidação e –2 em Diplomacia</strong>. Se forem vestidos por um devoto de Kallyadranoch, fornecem também <strong>+2 em Força, +2 em Carisma e +2 na CD de todas as habilidades</strong>.</p>'
    }, {
      deity: 'Kallyadranoch',
      categoria: 'Maior',
      effects: [
        eff({
          name: 'Ossos Dracônicos (+4 Intimidação, –2 Diplomacia)',
          img: GE('dente-de-dragao.webp'),
          disabled: false,
          origin: 'Ossos Dracônicos',
          description: 'Bônus e penalidade contínuos ao vestir os ossos dracônicos.',
          changes: [
            { key: 'system.pericias.inti.outros', mode: 2, value: '4' },
            { key: 'system.pericias.dipl.outros', mode: 2, value: '-2' }
          ]
        }),
        eff({
          name: 'Ossos Dracônicos — Devoto de Kallyadranoch (+2 For/Car/CD)',
          img: deityIcon('Kallyadranoch'),
          disabled: true,
          origin: 'Ossos Dracônicos',
          description: 'Ative se for devoto de Kallyadranoch.',
          changes: [
            { key: 'system.atributos.for.bonus', mode: 2, value: '2' },
            { key: 'system.atributos.car.bonus', mode: 2, value: '2' },
            { key: 'system.attributes.cd', mode: 2, value: '2' }
          ]
        })
      ]
    }),

    // === KHALMYR ===
    litigWeapon({
      name: 'Espada Monástica',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 54000,
      espacos: 1,
      img: EQ('espada-longa.webp'),
      page: 57,
      description: '<p>Esta espada longa <em>certeira</em> possui lâmina de aço reluzente e cabo de ouro com orações ao Deus da Justiça inscritas. Se você for um devoto de Khalmyr e estiver empunhando-a, pode gastar uma ação de movimento para ler um dos versículos inscritos e fazer um teste de Religião (CD 20). Se passar, a arma se torna <em>formidável</em> (+2/+2, além de certeira). Se passar por 10 ou mais, gera o efeito básico de <em>Oração</em>. Se passar por 20 ou mais, a arma se torna <em>magnífica</em> (+4/+4). Os efeitos duram até o fim da cena.</p>'
    }, {
      deity: 'Khalmyr',
      categoria: 'Média',
      atkBonus: 1
    }),
    litigArmor({
      name: 'Armadura do Julgamento',
      isShield: false,
      tipo: 'pesada',
      defesa: 11,
      penalidade: -4,
      espacos: 5,
      preco: 54000,
      img: IM('armadura-da-luz.webp'),
      page: 57,
      description: '<p>Esta armadura completa <em>polida reforçada</em> (+11 Defesa, –4 penalidade) é feita de aço reluzente quase tão reflexivo quanto um espelho. Se você for um devoto de Khalmyr, ela se torna <em>defensora</em> (+2 Defesa adicional). Sempre que uma criatura atacá-lo, você pode gastar 2 PM para fazê-la ver seus pecados refletidos na armadura: ela fica <em>pasma</em> por 1 rodada (uma vez por cena) e <em>frustrada</em> (Von CD Sab reduz para apenas frustrada). Se for de patamar campeão ou superior, torna-se <em>guardiã</em> (+4 Defesa adicional).</p>'
    }, {
      deity: 'Khalmyr',
      categoria: 'Média',
      extraEffects: [
        eff({
          name: 'Armadura do Julgamento — Defensora (+2 Defesa)',
          img: IM('armadura-da-luz.webp'),
          disabled: true,
          origin: 'Armadura do Julgamento',
          description: 'Ative se for devoto de Khalmyr (ajuste para +4 se patamar campeão ou superior / guardiã).',
          changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '2' }]
        })
      ]
    }),

    // === LENA ===
    litigGear({
      name: 'Caldeirão da Vida',
      preco: 25000,
      espacos: 1,
      tipo: 'ferramenta',
      img: GE('panela.webp'),
      page: 57,
      description: '<p>Esta grande panela de ferro é abençoada com o poder de Lena e permite preparar refeições únicas. Gaste 1 hora, T$ 5 e faça um teste de Ofício (cozinheiro) contra CD 15. Se passar, prepara comida suficiente para até 5 criaturas Médias ou Pequenas (Minúscula metade, Grande/Enorme dobro, Colossal quádruplo). Todos que se alimentarem recebem <strong>+2 nos testes de resistência</strong> por um dia e, se forem devotos de Lena, recebem também <strong>10 PV temporários</strong>. Também permite preparar um prato especial (CD +5, somando o custo), acumulando os benefícios.</p>'
    }, {
      deity: 'Lena',
      categoria: 'Médio',
      effects: [
        eff({
          name: 'Caldeirão da Vida (+2 Resistências)',
          img: GE('panela.webp'),
          disabled: true,
          origin: 'Caldeirão da Vida',
          description: 'Ative após consumir a refeição preparada no Caldeirão da Vida (dura 1 dia).',
          changes: [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }]
        }),
        eff({
          name: 'Caldeirão da Vida — Devoto de Lena (+10 PV temp)',
          img: deityIcon('Lena'),
          disabled: true,
          origin: 'Caldeirão da Vida',
          description: 'Ative se for devoto de Lena após consumir a refeição preparada no Caldeirão da Vida.',
          changes: [{ key: 'system.attributes.pv.temp', mode: 2, value: '10' }]
        })
      ]
    }),

    // === LIN-WU ===
    litigWeapon({
      name: 'Alabarda da Coragem',
      empunhadura: 'duas',
      dano: '1d10',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 36000,
      espacos: 2,
      img: EQ('alabarda.webp'),
      page: 57,
      description: '<p>Esta alabarda <em>certeira precisa</em> possui fitas decorativas que dançam como a cauda de um dragão. Se você for um devoto de Lin-Wu, ela se torna uma alabarda <em>certeira precisa formidável</em> (+3 em ataque, +2 em dano, +1 margem de ameaça) que fornece <strong>+5 em Iniciativa</strong>. Sempre que você for o primeiro a agir em um combate, recebe <strong>2 PM temporários por nível</strong> até o fim da cena.</p>'
    }, {
      deity: 'Lin-Wu',
      categoria: 'Média',
      atkBonus: 3,
      dmgBonus: 2,
      effects: [
        eff({
          name: 'Alabarda da Coragem (+5 Iniciativa)',
          img: EQ('alabarda.webp'),
          disabled: true,
          origin: 'Alabarda da Coragem',
          description: 'Ative se for devoto de Lin-Wu empunhando a alabarda.',
          changes: [{ key: 'system.pericias.inic.outros', mode: 2, value: '5' }]
        })
      ]
    }),
    litigWeapon({
      name: 'Katana da Determinação',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 54000,
      espacos: 1,
      img: EQ('katana.webp'),
      page: 57,
      description: '<p>Esta katana <em>precisa</em> e <em>pungente</em> é feita de aço tamuraniano com lâmina avermelhada. Se você for um devoto de Lin-Wu, torna-se uma katana <em>precisa pungente formidável</em> (+4 em ataque, +2 em dano, +1 margem de ameaça) que ignora a imunidade a acertos críticos de lefeu. Sempre que derrotar um lefeu com ela, cura <strong>2d8+2 PV</strong> e recebe <strong>+2 nas rolagens de dano</strong> (cumulativo) até o fim da cena. Se for de patamar campeão ou superior, torna-se <em>magnífica</em>.</p>'
    }, {
      deity: 'Lin-Wu',
      categoria: 'Média',
      atkBonus: 4,
      dmgBonus: 2
    }),

    // === MARAH ===
    litigGear({
      name: 'Instrumento da Alegria',
      preco: 10500,
      espacos: 1,
      tipo: 'ferramenta',
      img: GE('alaude-elfico.webp'),
      page: 57,
      description: '<p>Um instrumento musical comum, como um bandolim, flauta ou tambor, aprimorado (<strong>+1 em Atuação</strong>). Se você for treinado em Atuação e estiver empunhando o instrumento da alegria, pode gastar uma ação padrão e 1 PM para tocar uma música envolvente, que fornece <strong>+2 em testes de perícia</strong> para você e seus aliados em alcance médio até o fim da cena (cumulativo com outros bônus de itens). Se for devoto de Marah e usar um poder de Música, pode ativar o efeito com uma ação livre.</p>'
    }, {
      deity: 'Marah',
      categoria: 'Médio',
      effects: [
        eff({
          name: 'Instrumento da Alegria (+1 Atuação)',
          img: GE('alaude-elfico.webp'),
          disabled: false,
          origin: 'Instrumento da Alegria',
          description: 'Bônus contínuo de instrumento aprimorado.',
          changes: [{ key: 'system.pericias.atua.outros', mode: 2, value: '1' }]
        })
      ]
    }),
    litigGear({
      name: 'Véu Diáfano',
      preco: 13500,
      espacos: 1,
      tipo: 'vestuario',
      img: GE('veste-de-seda.webp'),
      page: 57,
      description: '<p>Esta roupa leve e semitransparente conta como uma veste de seda aprimorada (<strong>+1 em Enganação</strong>). Se você for um devoto de Marah, o véu diáfano torna sua aparência misteriosa e sedutora, fornecendo <strong>+1 em Carisma</strong> (apenas após 1 dia de uso) e <strong>+2 na Defesa</strong> (cumulativo com outros bônus de itens).</p>'
    }, {
      deity: 'Marah',
      categoria: 'Médio',
      effects: [
        eff({
          name: 'Véu Diáfano (+1 Enganação)',
          img: GE('veste-de-seda.webp'),
          disabled: false,
          origin: 'Véu Diáfano',
          description: 'Bônus contínuo de veste de seda aprimorada.',
          changes: [{ key: 'system.pericias.enga.outros', mode: 2, value: '1' }]
        }),
        eff({
          name: 'Véu Diáfano — Devoto de Marah (+1 Carisma, +2 Defesa)',
          img: GE('veste-de-seda.webp'),
          disabled: true,
          origin: 'Véu Diáfano',
          description: 'Ative se for devoto de Marah após 1 dia de uso.',
          changes: [
            { key: 'system.atributos.car.bonus', mode: 2, value: '1' },
            { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
          ]
        })
      ]
    }),

    // === MEGALOKK ===
    litigGear({
      name: 'Colar de Presas',
      preco: 21000,
      espacos: 1,
      tipo: 'vestuario',
      img: GE('dente-de-dragao.webp'),
      page: 57,
      description: '<p>Este adereço é feito com dentes e garras de monstros unidos por tendões. Se for vestido, fornece <strong>+2 em Intimidação</strong>, mas impõe <strong>–2 em Diplomacia</strong>. Se você for um devoto de Megalokk, fornece também <strong>+2 em testes de ataque e rolagens de dano com armas naturais</strong>.</p>'
    }, {
      deity: 'Megalokk',
      categoria: 'Médio',
      effects: [
        eff({
          name: 'Colar de Presas (+2 Intimidação, –2 Diplomacia)',
          img: GE('dente-de-dragao.webp'),
          disabled: false,
          origin: 'Colar de Presas',
          description: 'Bônus e penalidade contínuos ao vestir o colar.',
          changes: [
            { key: 'system.pericias.inti.outros', mode: 2, value: '2' },
            { key: 'system.pericias.dipl.outros', mode: 2, value: '-2' }
          ]
        }),
        eff({
          name: 'Colar de Presas — Devoto de Megalokk (+2 Ataque/Dano natural)',
          img: deityIcon('Megalokk'),
          disabled: true,
          origin: 'Colar de Presas',
          description: 'Ative se for devoto de Megalokk ao atacar com armas naturais.',
          changes: [
            { key: 'system.modificadores.ataque.cac', mode: 2, value: '2' },
            { key: 'system.modificadores.dano.cac', mode: 2, value: '2' }
          ]
        })
      ]
    }),
    litigWeapon({
      name: 'Maça Monstruosa',
      empunhadura: 'uma',
      dano: '2d6',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 27000,
      espacos: 2,
      img: EQ('maca-de-guerra.webp'),
      page: 58,
      description: '<p>Esta maça <em>atroz</em> é feita de rocha vulcânica pontiaguda e afiada. Se você for um devoto de Megalokk, ela se torna uma arma <em>formidável</em> (+2 em ataque e dano) e seu dano aumenta em <strong>dois passos</strong> (para 2d6). Se for de patamar campeão ou superior, seu dano aumenta em mais dois passos (quatro ao todo).</p>'
    }, {
      deity: 'Megalokk',
      categoria: 'Menor',
      atkBonus: 2,
      dmgBonus: 2
    }),

    // === NIMB ===
    litigWeapon({
      name: 'Alguma Coisa de Nimb…',
      empunhadura: 'uma',
      dano: '3d8',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 54000,
      espacos: 1,
      img: IM('espada-sortuda.webp'),
      page: 58,
      description: '<p>Uma frigideira. Um salame. Uma pluma de avestruz prateada. Todos esses objetos, e quaisquer outros, podem ser itens litúrgicos de Nimb. Só aparecem para devotos do Caos e sempre em momentos inesperados. Nas mãos de um devoto de Nimb, funciona como uma arma corpo a corpo simples de uma mão <em>formidável veloz</em> (+2 em ataque e dano) que causa <strong>3d8 pontos de dano</strong> (role 1d3 por ataque: 1 = corte, 2 = impacto, 3 = perfuração), crítico ×2. Ao atacar, você pode gastar 1 PM; se acertar, para cada resultado <strong>ímpar</strong> nos dados de dano, role um dado extra repetindo o processo.</p>'
    }, {
      deity: 'Nimb',
      categoria: 'Média',
      atkBonus: 2,
      dmgBonus: 2
    }),

    // === OCEANO ===
    litigGear({
      name: 'Jarro das Profundezas',
      preco: 9000,
      espacos: 1,
      img: GE('odre.webp'),
      page: 58,
      description: '<p>Este vaso de madrepérola é coberto de imagens de animais marítimos. Se você for um devoto do Oceano e estiver empunhando-o, pode gastar uma ação padrão e PM para gerar efeitos: por <strong>1 PM</strong>, cria 2 litros de água salgada (serve para cumprir suas Obrigações &amp; Restrições); por <strong>1 PM</strong>, dispara uma onda em cone de 6m que derruba criaturas na área (Ref CD Sab evita); por <strong>2 PM</strong>, invoca um elemental da água que atua como parceiro destruidor (dano de frio) ou guardião veterano até o fim da cena.</p>'
    }, {
      deity: 'Oceano',
      categoria: 'Menor'
    }),
    litigWeapon({
      name: 'Tridente Aquoso',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 54000,
      espacos: 1,
      img: EQ('tridente.webp'),
      page: 58,
      description: '<p>Este tridente <em>pungente</em> é feito de coral azulado e suas três pontas emanam uma tênue névoa gelada. Se você for um devoto do Oceano, torna-se um tridente <em>pungente congelante formidável</em> (+4 em ataque, +2 em dano e +1d6 de frio). Se for mergulhado em água (ação de movimento em reservatório grande o suficiente), torna-se <em>magnífico</em> até o fim da cena.</p>'
    }, {
      deity: 'Oceano',
      categoria: 'Média',
      atkBonus: 4,
      dmgBonus: 2,
      extraDice: { formula: '1d6', tipo: 'frio' }
    }),

    // === SSZZAAS ===
    litigWeapon({
      name: 'Adaga Ofídica',
      empunhadura: 'leve',
      dano: '1d4',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 36000,
      espacos: 1,
      img: IM('punhal-traicoeiro.webp'),
      page: 58,
      description: '<p>Esta adaga <em>cruel</em> é feita da presa de uma serpente gigantesca. Possui um compartimento oco no cabo com veneno (<em>peçonha concentrada</em>) que é magicamente reposto a cada golpe. Se você for um devoto de Sszzaas, ela se torna uma adaga <em>cruel formidável</em> (+2 em ataque e +3 em dano) que ignora qualquer resistência ou imunidade a veneno de uma criatura atingida. Se for de patamar campeão ou superior, o veneno vira <em>peçonha potente</em>.</p>'
    }, {
      deity: 'Sszzaas',
      categoria: 'Média',
      atkBonus: 2,
      dmgBonus: 3
    }),

    // === TANNA-TOH ===
    litigWeapon({
      name: 'Bordão Sabichão',
      empunhadura: 'duas',
      dano: '1d6',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 72000,
      espacos: 2,
      img: IM('cajado-do-poder.webp'),
      page: 58,
      description: '<p>Este bordão <em>maciço</em> é feito de metal e cravejado de gemas da mesma cor. Se você for um devoto de Tanna-Toh, torna-se um bordão <em>maciço formidável piedoso</em> (+2 em ataque e dano). Além disso, sempre que você faz um teste de perícia, pode gastar <strong>2 PM</strong> para o item sussurrar um conselho ou lembrete, permitindo que você <strong>some sua Sabedoria ao teste</strong>.</p>'
    }, {
      deity: 'Tanna-Toh',
      categoria: 'Maior',
      atkBonus: 2,
      dmgBonus: 2,
      effects: [
        eff({
          name: 'Bordão Sabichão (+Sab em teste de perícia)',
          img: IM('cajado-do-poder.webp'),
          disabled: true,
          origin: 'Bordão Sabichão',
          description: 'Ative ao gastar 2 PM como devoto de Tanna-Toh para somar sua Sabedoria a um teste de perícia.',
          changes: [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '@sab' }]
        })
      ]
    }),
    litigGear({
      name: 'Escrivaninha Consagrada',
      preco: 9000,
      espacos: 2,
      tipo: 'ferramenta',
      img: GE('colecao-de-livros.webp'),
      page: 58,
      description: '<p>Esta caixa de madeira repleta de dobradiças possui o símbolo de Tanna-Toh pintado na tampa e se desdobra em uma escrivaninha portátil. Se você for devoto da Deusa do Conhecimento e estudar nela por 1 hora, <strong>dobra seu bônus de treinamento em uma perícia baseada em Int ou Sab</strong> a sua escolha por 1 dia. Além disso, caso possa fabricar pergaminhos, uma vez por aventura recebe <strong>1d3 pergaminhos</strong> que poderia ter criado.</p>'
    }, {
      deity: 'Tanna-Toh',
      categoria: 'Menor'
    }),

    // === TENEBRA ===
    litigGear({
      name: 'Vestido Noturno',
      preco: 21000,
      espacos: 1,
      tipo: 'vestuario',
      img: IM('manto-da-noite.webp'),
      page: 58,
      description: '<p>Este vestido negro possui pequenos diamantes costurados em seu tecido, cintilando como as estrelas do céu noturno. Conta como uma <em>veste de seda aprimorada cravejada de gemas</em>, fornecendo <strong>+2 em Enganação e Reflexos</strong>. Se você for um devoto de Tenebra e vestir este item, pode gastar uma ação padrão e <strong>5 PM</strong> para ficar <strong>invisível até o fim da cena</strong> (camuflagem total e +10 em Furtividade contra ouvir; termina se realizar ação hostil direta, como a magia <em>Invisibilidade</em>).</p>'
    }, {
      deity: 'Tenebra',
      categoria: 'Médio',
      effects: [
        eff({
          name: 'Vestido Noturno (+2 Enganação e Reflexos)',
          img: IM('manto-da-noite.webp'),
          disabled: false,
          origin: 'Vestido Noturno',
          description: 'Bônus contínuos ao vestir o vestido noturno.',
          changes: [
            { key: 'system.pericias.enga.outros', mode: 2, value: '2' },
            { key: 'system.pericias.refl.outros', mode: 2, value: '2' }
          ]
        })
      ]
    }),

    // === THWOR ===
    litigWeapon({
      name: 'Machado Lamnoriano',
      empunhadura: 'duas',
      dano: '1d12',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 22500,
      espacos: 2,
      img: EQ('machado-de-guerra.webp'),
      page: 59,
      description: '<p>Este machado de guerra <em>atroz</em> possui cabo de madeira de árvores milenares do continente sul e lâmina regada pelo sangue dos massacres de Lamnor. Se você for um devoto de Thwor, torna-se <em>formidável</em> (+2 em ataque e dano). Sempre que você entrar em <em>fúria</em>, ele se retorce e cresce, aumentando seu dano em <strong>um passo</strong> (e mais um passo — dois ao todo — se for de patamar campeão ou superior).</p>'
    }, {
      deity: 'Thwor',
      categoria: 'Menor',
      atkBonus: 2,
      dmgBonus: 2
    }),

    // === THYATIS ===
    litigWeapon({
      name: 'Espada Imaculada',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 45000,
      espacos: 1,
      img: IM('lamina-da-luz.webp'),
      page: 59,
      description: '<p>Esta espada longa <em>precisa</em> tem cabo de aço tingido de vermelho vivo com asas de pássaro servindo de guarda-mão. Se você for um devoto de Thyatis, torna-se <em>precisa formidável</em> (+2 em ataque e dano, +1 margem de ameaça). Você pode gastar <strong>2 PM</strong> para transformar a lâmina em plasma vermelho até o fim da cena: bônus de ataque muda para <strong>+4</strong>, o dano aumenta em <strong>dois passos</strong>, muda para <strong>fogo não letal</strong> e ignora <strong>20 pontos de redução de dano</strong>.</p>'
    }, {
      deity: 'Thyatis',
      categoria: 'Média',
      atkBonus: 2,
      dmgBonus: 2
    }),
    litigGear({
      name: 'Pira Póstera',
      preco: 15000,
      espacos: 1,
      img: IM('bola-de-cristal.webp'),
      page: 59,
      description: '<p>Esta pequena bacia de cerâmica negra possui linhas rajadas vermelhas. Se você for um devoto de Thyatis e estiver em posse da pira póstera, recebe <strong>+1 em Sabedoria</strong> (apenas após 1 dia de posse). Além disso, uma vez por dia pode enchê-la de água e olhar dentro dela para ter visões de perigos futuros: uma vez até o fim do dia, pode rolar novamente um teste de <strong>Iniciativa, Percepção ou de resistência</strong>.</p>'
    }, {
      deity: 'Thyatis',
      categoria: 'Médio',
      effects: [
        eff({
          name: 'Pira Póstera (+1 Sabedoria)',
          img: IM('bola-de-cristal.webp'),
          disabled: true,
          origin: 'Pira Póstera',
          description: 'Ative se for devoto de Thyatis após 1 dia de posse.',
          changes: [{ key: 'system.atributos.sab.bonus', mode: 2, value: '1' }]
        })
      ]
    }),

    // === VALKARIA ===
    litigGear({
      name: 'Botas Inquietas',
      preco: 15000,
      espacos: 1,
      tipo: 'vestuario',
      img: IM('botas-velozes.webp'),
      page: 59,
      description: '<p>Esse par de botas reforçadas é bastante surrado, com marcas dos diversos terrenos pelos quais já passou. Se você for um devoto de Valkaria e vesti-las, recebe <strong>+1 em Constituição</strong> (apenas após 1 dia de uso) e <strong>+5 em testes de Fortitude para marcha forçada</strong>. Além disso, sempre que realizar uma investida em combate, recebe <strong>1 PM temporário cumulativo</strong> (máximo de 3 PM por patamar por dia).</p>'
    }, {
      deity: 'Valkaria',
      categoria: 'Médio',
      effects: [
        eff({
          name: 'Botas Inquietas (+1 Constituição)',
          img: IM('botas-velozes.webp'),
          disabled: true,
          origin: 'Botas Inquietas',
          description: 'Ative se for devoto de Valkaria após 1 dia de uso.',
          changes: [{ key: 'system.atributos.con.bonus', mode: 2, value: '1' }]
        }),
        eff({
          name: 'Botas Inquietas (+5 Fortitude para marcha forçada)',
          img: IM('botas-velozes.webp'),
          disabled: true,
          origin: 'Botas Inquietas',
          description: 'Ative em testes de Fortitude para marcha forçada.',
          changes: [{ key: 'system.pericias.fort.outros', mode: 2, value: '5' }]
        })
      ]
    }),
    litigWeapon({
      name: 'Mangual Aventureiro',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 40000,
      espacos: 1,
      img: EQ('mangual.webp'),
      page: 59,
      description: '<p>Este mangual <em>certeiro</em> e <em>cruel</em> tem o cabo e a cabeça de aço, interligados por uma corrente folheada a ouro. Se você for um devoto de Valkaria, ele se torna um mangual <em>dançarino formidável</em> (+2 em ataque e dano). Se você estiver lutando em um lugar no qual nunca esteve antes, o dano do mangual aventureiro aumenta em <strong>dois passos</strong>.</p>'
    }, {
      deity: 'Valkaria',
      categoria: 'Média',
      atkBonus: 2,
      dmgBonus: 2
    }),

    // === WYNNA ===
    litigGear({
      name: 'Argolas Místicas',
      preco: 25500,
      espacos: 1,
      tipo: 'vestuario',
      img: IM('bracelete-ouro.webp'),
      page: 59,
      description: '<p>Esta peculiar peça de vestuário consiste de tiras de couro cru conectadas por pequenas argolas metálicas, abençoadas por louvores a Wynna. Se você estiver vestindo as argolas místicas, for um devoto de Wynna e lançar uma magia, recebe <strong>+2 PM para gastar em aprimoramentos</strong>. Esses PM podem ultrapassar o limite de gasto de mana do devoto. Podem ser usadas sobre outras roupas (respeitando o limite de quatro itens vestidos).</p>'
    }, {
      deity: 'Wynna',
      categoria: 'Médio'
    }),
    litigGear({
      name: 'Varinha da Generosidade',
      preco: 30000,
      espacos: 1,
      tipo: 'esoterico',
      img: GE('varinha-arcana.webp'),
      page: 59,
      description: '<p>Esta varinha arcana <em>poderosa</em> de madeira Tollon tem várias runas que emanam um brilho púrpura ao luar. Se você for um devoto de Wynna, a varinha gera um campo de força que fornece <strong>redução de dano 5</strong>. Além disso, sempre que você lança uma magia, um aliado em alcance curto recebe <strong>1 PM temporário por círculo da magia lançada</strong> (limitado pelo total de PM gastos na magia; cada aliado só pode receber mana desta varinha uma vez por dia).</p>'
    }, {
      deity: 'Wynna',
      categoria: 'Médio',
      effects: [
        eff({
          name: 'Varinha da Generosidade (RD 5)',
          img: GE('varinha-arcana.webp'),
          disabled: true,
          origin: 'Varinha da Generosidade',
          description: 'Ative se for devoto de Wynna.',
          changes: [{ key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5' }]
        })
      ]
    })
  ];
}

function buildArtefatos() {
  const folderPath = ['Artefatos Divinos'];
  return [
    makeArmorEntry({
      name: 'A Armadura Risonha',
      isShield: false,
      tipo: 'pesada',
      defesa: 14,
      penalidade: 0,
      espacos: 5,
      preco: 0,
      img: IM('armadura-da-luz.webp'),
      page: 246,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Nimb'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único) &nbsp;|&nbsp; <strong>Divindade:</strong> Nimb</p><p>A armadura-espelho prateada e impecável do lendário Cavaleiro Risonho, forjada em Al-Gazara com caos puro. É uma <strong>armadura completa guardiã reluzente</strong> (+14 Defesa total) que <strong>não restringe os movimentos</strong> do usuário — ele é considerado sem armadura e sob efeito de <em>Libertação</em> (<em>Tormenta20</em>, p. 196). Além disso, sempre que uma criatura em alcance curto fizer um teste, deve rolar <strong>2d20 e usar o pior resultado</strong>; devotos de Nimb, Hyninn e outras criaturas especialmente caóticas rolam 2d20 e usam o <strong>melhor resultado</strong>. Quando encontrada, às vezes é acompanhada por um <em>escudo pesado guardião refletor</em> cujo encanto <em>refletor</em> não consome PM (ainda limitado a uma vez por rodada).</p>'
    }),
    makeGearEntry({
      name: 'O Cálice dos Deuses',
      type: 'equipamento',
      tipo: 'geral',
      preco: 0,
      espacos: 1,
      img: GE('caneca.webp'),
      page: 246,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Panteão'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único)</p><p>Moldado em metal reluzente e adornado com as divindades do antigo Panteão (incluindo Glórienn, Keenn, Ragnar e Tauron). Qualquer líquido despejado em seu interior — mesmo o mais tóxico veneno, embora preferencialmente hidromel — é purificado e transformado em uma versão límpida, potável e mágica. Quem bebe desse licor recebe por <strong>24 horas</strong> (cumulativo com itens, não pode ser encerrado nem suprimido): <strong>+5 em todos os testes e rolagens de dano</strong>, <strong>50 PV temporários</strong>, <strong>20 PM temporários</strong> e <strong>imunidade a medo</strong>. Contudo, é tomado por confiança desmedida e <strong>não pode usar Furtividade, preparar ações ou escolher 10 ou 20 em testes</strong>.</p>',
      effects: [
        eff({
          name: 'Licor do Cálice dos Deuses (+5 testes/dano, +50 PV/+20 PM temp)',
          img: GE('caneca.webp'),
          disabled: true,
          origin: 'O Cálice dos Deuses',
          description: 'Ative após beber do Cálice dos Deuses (dura 24 horas; também concede imunidade a medo).',
          changes: [
            { key: 'system.modificadores.pericias.geral', mode: 2, value: '5' },
            { key: 'system.modificadores.dano.geral', mode: 2, value: '5' },
            { key: 'system.attributes.pv.temp', mode: 2, value: '50' },
            { key: 'system.attributes.pm.temp', mode: 2, value: '20' }
          ]
        })
      ]
    }),
    applyWeaponRollBonuses(makeWeaponEntry({
      name: 'Holy Avenger',
      empunhadura: 'uma',
      dano: '1d10',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 0,
      espacos: 1,
      img: IM('vingadora-sagrada.webp'),
      page: 247,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Arsenal'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único) &nbsp;|&nbsp; <strong>Portador Atual:</strong> Arsenal</p><p>A espada mágica mais poderosa em toda a Criação, incrustada com o vigésimo primeiro Rubi da Virtude. É uma <strong>espada bastarda</strong> que fornece <strong>+10 em testes de ataque</strong> e causa <strong>+4d12 pontos de dano de essência</strong>. Seu usuário recebe <strong>+5 em testes de resistência</strong> e pode gastar uma ação padrão para lançar <em>Dissipar Magia</em> (apenas o efeito básico; usa Luta no lugar de Misticismo). Por fim, ao atacar com a espada, seu usuário pode gastar <strong>20 PM</strong>: se atingir o alvo, ele é <strong>completamente destruído</strong>, sem direito a teste de resistência — efeito capaz de destruir até mesmo um deus maior em seu próprio reino divino.</p>',
      effects: [
        eff({
          name: 'Holy Avenger (+5 em testes de resistência)',
          img: IM('vingadora-sagrada.webp'),
          disabled: false,
          origin: 'Holy Avenger',
          description: 'Bônus contínuo concedido ao portador da Holy Avenger.',
          changes: [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '5' }]
        })
      ]
    }), {
      atkBonus: 10,
      extraDice: { formula: '4d12', tipo: 'essencia' }
    }),
    applyWeaponRollBonuses(makeWeaponEntry({
      name: 'Rhumnam, a Espada-Pistola',
      empunhadura: 'uma',
      dano: '1d10',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 0,
      espacos: 1,
      img: EQ('pistola.webp'),
      page: 248,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Khalmyr'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único) &nbsp;|&nbsp; <strong>Divindade:</strong> Khalmyr</p><p>A lendária espada de Khalmyr, remodelada por Ingram Brassbones em uma forja divina de Tenebra. É uma <strong>espada-calibre aumentada pungente defensora magnífica</strong> (+6 em ataque, +4 em dano, +2 na Defesa). No modo corpo a corpo possui o encanto <em>energética</em>; no modo pistola, <em>caçadora</em>. É uma <strong>arma inteligente</strong> (nível 20, Ego 40, Int 3, Sab 5, Car 4, 31 PM; Conhecimento +19, Intuição +21, Percepção +21; magias <em>Compreensão</em>, <em>Círculo da Justiça</em>, <em>Visão Mística</em> CD 25, atributo-chave Sabedoria; fala todos os idiomas de Arton e tem percepção às cegas em alcance médio).</p><p>Nas mãos de um <strong>portador indigno</strong>, reduz-se a uma espada-calibre aumentada mundana e causa pesadelos terríveis (como o aprimoramento de <em>Sonho</em>, Vontade CD 49). Empunhada por alguém <strong>digno</strong>, torna o portador <strong>imune a magias arcanas</strong> e causa <strong>dano dobrado</strong> contra alvos malignos ou culpados de crimes graves. Não causa dano a criaturas inocentes.</p>',
      effects: [
        eff({
          name: 'Rhumnam — Defensora (+2 Defesa)',
          img: EQ('pistola.webp'),
          disabled: true,
          origin: 'Rhumnam, a Espada-Pistola',
          description: 'Ative quando empunhada por um portador digno.',
          changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '2' }]
        })
      ]
    }), {
      atkBonus: 6,
      dmgBonus: 4
    }),
    makeGearEntry({
      name: 'A Toga do Reitor',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 0,
      espacos: 1,
      img: IM('robe-do-arquimago.webp'),
      page: 248,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Wynna'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único) &nbsp;|&nbsp; <strong>Divindade:</strong> Wynna</p><p>O manto lendário ofertado por Wynna a Talude, Mestre Máximo da Grande Academia Arcana. Conta como um <strong>robe místico aprimorado</strong> (+2 Misticismo). Se o usuário for treinado em Conhecimento e Misticismo e puder lançar magias arcanas de 4º círculo ou superior, fornece <strong>+10 na Defesa</strong>, <strong>+5 em testes de resistência</strong> e <strong>redução 20 contra ácido, eletricidade, essência, fogo, frio, luz, psíquico e trevas</strong>. Sempre que o usuário for alvo de uma magia de até 3º círculo, não sofre nenhum efeito e recebe <strong>PM temporários iguais ao custo da magia</strong>. Sempre que lança uma magia, recebe <strong>+5 PM para gastar em aprimoramentos</strong>. Para outros usuários, é apenas um robe místico aprimorado mundano.</p>',
      effects: [
        eff({
          name: 'A Toga do Reitor (Robe Místico Aprimorado: +2 Misticismo)',
          img: IM('robe-do-arquimago.webp'),
          disabled: false,
          origin: 'A Toga do Reitor',
          description: 'Bônus básico concedido a qualquer usuário.',
          changes: [{ key: 'system.pericias.mist.outros', mode: 2, value: '2' }]
        }),
        eff({
          name: 'A Toga do Reitor — Poderes Arcanos (+10 Def, +5 Res, RD 20 Elemental)',
          img: IM('robe-do-arquimago.webp'),
          disabled: true,
          origin: 'A Toga do Reitor',
          description: 'Ative se for treinado em Conhecimento e Misticismo e lançar magias arcanas de 4º círculo ou superior.',
          changes: [
            { key: 'system.attributes.defesa.outros', mode: 2, value: '10' },
            { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '5' },
            { key: 'system.tracos.resistencias.acido.bonus', mode: 2, value: '20' },
            { key: 'system.tracos.resistencias.eletricidade.bonus', mode: 2, value: '20' },
            { key: 'system.tracos.resistencias.essencia.bonus', mode: 2, value: '20' },
            { key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: '20' },
            { key: 'system.tracos.resistencias.frio.bonus', mode: 2, value: '20' },
            { key: 'system.tracos.resistencias.luz.bonus', mode: 2, value: '20' },
            { key: 'system.tracos.resistencias.psiquico.bonus', mode: 2, value: '20' },
            { key: 'system.tracos.resistencias.trevas.bonus', mode: 2, value: '20' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'A Coroa da União Púrpura',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 0,
      espacos: 1,
      img: IM('coroa.webp'),
      page: 249,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Ermos Púrpuras'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único)</p><p>Esculpida por mãos mortais em um ritual na Clareira dos Mistérios, nos Ermos Púrpuras, com ossos de feras e tendões de guerreiros. Funciona apenas para o Rei das Tribos escolhido no ritual (ou desafiante que o mate em combate ritual):</p><ul><li>Concede a habilidade <em>Fúria</em> do bárbaro. Se já a possuir, reduz o custo em <strong>–1 PM</strong> e aumenta os bônus em <strong>+2</strong>.</li><li>Você se torna treinado em <strong>Diplomacia, Enganação e Intimidação</strong>.</li><li>Concede o poder <em>Comandar</em>; o bônus fornecido por ele aumenta em <strong>+2</strong>.</li><li>A atitude de todos os membros dos Ermos Púrpuras melhora uma categoria em relação a você.</li><li>Ação de movimento e <strong>2 PM</strong>: invoca <strong>2d6+1 capangas guerreiros púrpuras</strong> em alcance curto (Desl. 12m, Def 17, 1 PV, dano 1d8+5 perfuração; ação livre para mover, ação de movimento para causar dano; desaparecem ao morrer ou no fim da cena).</li><li>Trair ou abandonar os princípios da Coroa remove todos os benefícios e piora em uma categoria a atitude dos membros dos Ermos Púrpuras.</li></ul>',
      effects: [
        eff({
          name: 'A Coroa da União Púrpura — Fúria Melhorada (–1 PM, +2 bônus)',
          img: IM('coroa.webp'),
          disabled: true,
          origin: 'A Coroa da União Púrpura',
          description: 'Ative apenas para o Rei das Tribos se já possuir Fúria e estiver em fúria (–1 PM no custo e +2 nos bônus de ataque e dano corpo a corpo).',
          changes: [
            { key: 'system.modificadores.custoPM', mode: 2, value: '-1' },
            { key: 'system.modificadores.ataque.cac', mode: 2, value: '2' },
            { key: 'system.modificadores.dano.cac', mode: 2, value: '2' }
          ]
        })
      ]
    })
  ];
}

module.exports = function buildLiturgicosArtefatos() {
  return [
    ...buildLiturgicos(),
    ...buildArtefatos()
  ];
};
