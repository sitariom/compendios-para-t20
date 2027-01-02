#!/usr/bin/env node
/**
 * Artefatos Divinos & Arsenal dos Avatares (extraídos de statblocks de NPCs) — PUB-DEUSES-DE-ARTON
 * Fontes: Tormenta 20 — Deuses de Arton (JdA):
 *   - Capítulo 3: Avatares dos Deuses Maiores (livro pp. 148–227)
 *   - Capítulo 4: Abahddon, Lorde das Profundezas (p. 261) & Lamashtu, Rainha dos Massacres (p. 263)
 *
 * Sem duplicatas com `items-liturgicos-artefatos.js` (Holy Avenger e Rhumnam já estão lá)
 * nem com `items-equipamentos.js`.
 *
 * Total: 30 itens (13 em 'Artefatos Divinos' + 17 em 'Arsenal dos Avatares').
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
    if (Array.isArray(extraDice)) {
      for (const d of extraDice) dmg.parts.push([d.formula, d.tipo, '']);
    } else if (extraDice) {
      dmg.parts.push([extraDice.formula, extraDice.tipo, '']);
    }
  }
  return entry;
}

function buildArtefatosDivinos() {
  const folderPath = ['Artefatos Divinos'];
  return [
    // === ARSENAL (p. 159) — Holy Avenger já existe em items-liturgicos-artefatos.js ===
    makeArmorEntry({
      name: 'Armadura de Arsenal',
      isShield: false,
      tipo: 'pesada',
      defesa: 15,
      penalidade: -4,
      espacos: 4,
      preco: 0,
      img: IM('armadura-da-luz.webp'),
      page: 159,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Arsenal'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único) &nbsp;|&nbsp; <strong>Portador:</strong> Avatar de Arsenal</p><p>Esta é uma <strong>armadura completa de adamante guardiã invulnerável protetora</strong> (+15 Defesa total, –4 penalidade) capaz de assimilar até <strong>três itens mágicos vestidos</strong>. Itens armazenados dessa forma fornecem seus benefícios normalmente, não podem ser desarmados e não contam no limite de itens vestidos do personagem.</p>',
      extraEffects: [
        eff({
          name: 'Armadura de Arsenal (RD 5 Adamante, +2 Resistências Protetora)',
          img: IM('armadura-da-luz.webp'),
          disabled: false,
          origin: 'Armadura de Arsenal',
          description: 'Redução de dano 5 (adamante) e +2 em testes de resistência (protetora); invulnerável concede RD 5 adicional contra corte/impacto/perfuração.',
          changes: [
            { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5' },
            { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }
          ]
        })
      ]
    }),
    applyWeaponRollBonuses(makeWeaponEntry({
      name: 'Martelo dos Trovões',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 0,
      espacos: 1,
      img: IM('martelo-de-doherimm.webp'),
      page: 159,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Arsenal'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único) &nbsp;|&nbsp; <strong>Portador:</strong> Avatar de Arsenal</p><p>Esta poderosa arma é um <strong>martelo de guerra cruel pungente magnífico elétrico de arremesso</strong> (+6 em ataque, +5 em dano, +1d6 de eletricidade). Se acertar um ataque de arremesso com este martelo, além de causar dano você <strong>empurra o alvo 4,5m</strong> na direção oposta.</p>'
    }), {
      atkBonus: 6,
      dmgBonus: 5,
      extraDice: { formula: '1d6', tipo: 'eletricidade' }
    }),

    // === AZGHER (p. 163) ===
    applyWeaponRollBonuses(makeWeaponEntry({
      name: 'Labareda',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 15,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 0,
      espacos: 1,
      img: EQ('cimitarra.webp'),
      page: 163,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Azgher'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único) &nbsp;|&nbsp; <strong>Portador:</strong> Avatar de Azgher</p><p>A arma principal do Avatar de Azgher é uma <strong>cimitarra atroz precisa ameaçadora anticriatura (morto-vivo) magnífica</strong> (+4 em ataque, +4 em dano, dano base 1d8, crítico 15/×2) que causa <strong>+6d6 pontos de dano de fogo</strong> (e +2d8 adicionais e +2 no ataque contra mortos-vivos).</p>'
    }), {
      atkBonus: 4,
      dmgBonus: 4,
      extraDice: { formula: '6d6', tipo: 'fogo' }
    }),
    applyWeaponRollBonuses(makeWeaponEntry({
      name: 'Mensageiro do Deserto',
      empunhadura: 'duas',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      alcance: 'medio',
      proposito: 'disparo',
      proficiencia: 'simples',
      preco: 0,
      espacos: 2,
      img: IM('arco-poder.webp'),
      page: 163,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Azgher'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único) &nbsp;|&nbsp; <strong>Portador:</strong> Avatar de Azgher</p><p>Este <strong>arco curto magnífico veloz</strong> (+4 em ataque e dano) causa <strong>6d6 pontos de dano de fogo</strong> a todas as criaturas a até 6m do alvo.</p>'
    }), {
      atkBonus: 4,
      dmgBonus: 4,
      attackSkill: 'pont',
      extraDice: { formula: '6d6', tipo: 'fogo' }
    }),
    applyWeaponRollBonuses(makeWeaponEntry({
      name: 'Raio de Sol',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 0,
      espacos: 1,
      img: EQ('lanca.webp'),
      page: 163,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Azgher'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único) &nbsp;|&nbsp; <strong>Portador:</strong> Avatar de Azgher</p><p>Uma <strong>lança de arremesso energética magnífica</strong> (+4 em ataque e dano; ignora bônus de armadura, escudo e RD) que causa <strong>+2d12 pontos de dano de luz</strong> e deixa o alvo <em>ofuscado</em>.</p>'
    }), {
      atkBonus: 4,
      dmgBonus: 4,
      extraDice: { formula: '2d12', tipo: 'luz' }
    }),

    // === HYNINN (p. 167) ===
    applyWeaponRollBonuses(makeWeaponEntry({
      name: 'Falso Amigo',
      empunhadura: 'leve',
      dano: '1d4',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 0,
      espacos: 1,
      img: IM('punhal-traicoeiro.webp'),
      page: 167,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Hyninn'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único) &nbsp;|&nbsp; <strong>Portador:</strong> Avatar de Hyninn</p><p>A arma preferida de Hyninn, <em>Falso Amigo</em> é uma <strong>adaga formidável assassina de arremesso</strong> (+2 em ataque e dano). Você recebe a habilidade <em>Assassinar</em>, do ladino, mas só pode usá-la com esta arma. Se já a possui, em vez disso o custo para usá-la com esta arma diminui em <strong>–1 PM</strong>. Além disso, enquanto estiver empunhando esta arma, você pode fazer um <strong>ataque furtivo adicional por rodada</strong>.</p>'
    }), {
      atkBonus: 2,
      dmgBonus: 2
    }),

    // === LIN-WU (p. 183) ===
    applyWeaponRollBonuses(makeWeaponEntry({
      name: 'Kaminari',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 0,
      espacos: 1,
      img: EQ('katana.webp'),
      page: 183,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Lin-Wu'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único) &nbsp;|&nbsp; <strong>Portador:</strong> Avatar de Lin-Wu</p><p>A espada do Deus da Honra é uma <strong>katana precisa pungente trovejante veloz</strong> (+2 em ataque, crítico 18/×2). Apenas devotos de Lin-Wu ou criaturas que obedeçam a algum código de conduta (como <em>Código de Honra</em> ou similares) podem utilizar esta espada; nas mãos de qualquer outra pessoa, ela se torna uma katana sem habilidades que impõe –2 em testes de ataque e rolagens de dano.</p><p>Enquanto empunhar <em>Kaminari</em>, você pode gastar uma ação completa e <strong>5 PM</strong> para atacar todas as criaturas em um <strong>cone de 30m</strong>. Você faz um único ataque e compara o resultado com a Defesa de todas as criaturas na área, aplicando uma única rolagem de dano em cada inimigo atingido. Caso o ataque seja um acerto crítico, pode gastar 5 PM para usar essa habilidade uma segunda vez. Se uma criatura chegar a 0 PV ou menos por um golpe desta arma, ela é fulminada por eletricidade e completamente destruída.</p>'
    }), {
      atkBonus: 2
    }),

    // === MARAH (p. 187) ===
    makeGearEntry({
      name: 'Véu do Desejo',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 0,
      espacos: 1,
      img: IM('manto-do-fascinio.webp'),
      page: 187,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Marah'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único) &nbsp;|&nbsp; <strong>Portador:</strong> Avatar de Marah</p><p>Este manto branco de tecido leve concede <strong>+5 em Atuação</strong>, <strong>+5 em testes de resistência</strong>, <strong>+5 na CD</strong> para resistir a suas habilidades e fornece <strong>redução de dano 10</strong>.</p>',
      effects: [
        eff({
          name: 'Véu do Desejo (+5 Atuação/Res/CD, RD 10)',
          img: IM('manto-do-fascinio.webp'),
          disabled: false,
          origin: 'Véu do Desejo',
          description: '+5 em Atuação, testes de resistência e CD de habilidades; RD 10.',
          changes: [
            { key: 'system.pericias.atua.outros', mode: 2, value: '5' },
            { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '5' },
            { key: 'system.attributes.cd', mode: 2, value: '5' },
            { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '10' }
          ]
        })
      ]
    }),

    // === OCEANO (p. 199) ===
    applyWeaponRollBonuses(makeWeaponEntry({
      name: 'Dente do Leviatã',
      empunhadura: 'uma',
      dano: '1d12',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 0,
      espacos: 1,
      img: EQ('tridente.webp'),
      page: 199,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Oceano'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único) &nbsp;|&nbsp; <strong>Portador:</strong> Avatar do Oceano</p><p>Este <strong>tridente aumentado atroz equilibrado pungente de arremesso trovejante veloz</strong> (+2 em ataque, dano base 1d12) é feito de uma única presa de uma criatura marinha desconhecida. Decorado com símbolos oceânicos, esta poderosa arma <strong>ignora 30 pontos da redução de dano</strong> de seus alvos. Além disso, quando faz um acerto crítico, seu dano <strong>aumenta dois passos</strong> (antes de ser multiplicado). Se empunhar o <em>Dente do Leviatã</em> em alto mar, você pode lançar as magias <em>Controlar Água</em> (apenas para água salgada), <em>Controlar o Clima</em> e <em>Fúria do Panteão</em> (atributo-chave Sabedoria).</p>'
    }), {
      atkBonus: 2
    }),

    // === SSZZAAS (p. 203) ===
    applyWeaponRollBonuses(makeWeaponEntry({
      name: 'Inoculadora',
      empunhadura: 'leve',
      dano: '1d4',
      tipoDano: 'perfuracao',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 0,
      espacos: 1,
      img: IM('punhal-traicoeiro.webp'),
      page: 203,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Sszzaas'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único) &nbsp;|&nbsp; <strong>Portador:</strong> Avatar de Sszzaas</p><p>O Avatar de Sszzaas geralmente empunha a <em>Inoculadora</em>, a arma mágica do próprio Sszzaas. Esta arma de lâmina completamente negra é uma <strong>adaga precisa assassina magnífica venenosa</strong> (+4 em ataque e dano, crítico 18/×2). A lâmina está sempre carregada com uma dose de qualquer veneno conhecido pelo portador, que pode trocá-lo por outro conhecido com uma ação de movimento.</p>'
    }), {
      atkBonus: 4,
      dmgBonus: 4
    }),

    // === TANNA-TOH (p. 207) ===
    makeGearEntry({
      name: 'Robe Professoral',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 0,
      espacos: 1,
      img: IM('robe-do-arquimago.webp'),
      page: 207,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Tanna-Toh'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único) &nbsp;|&nbsp; <strong>Portador:</strong> Avatar de Tanna-Toh</p><p>Este robe de aparência comum e desgastada fornece <strong>+10 na Defesa</strong>, <strong>+5 em testes de resistência</strong> e <strong>redução de dano 10</strong>.</p>',
      effects: [
        eff({
          name: 'Robe Professoral (+10 Def, +5 Res, RD 10)',
          img: IM('robe-do-arquimago.webp'),
          disabled: false,
          origin: 'Robe Professoral',
          description: '+10 na Defesa, +5 em testes de resistência e RD 10.',
          changes: [
            { key: 'system.attributes.defesa.outros', mode: 2, value: '10' },
            { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '5' },
            { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '10' }
          ]
        })
      ]
    }),

    // === VALKARIA (p. 223) ===
    applyWeaponRollBonuses(makeWeaponEntry({
      name: 'Exploradora',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 16,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 0,
      espacos: 1,
      img: IM('lamina-da-luz.webp'),
      page: 223,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Valkaria'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único) &nbsp;|&nbsp; <strong>Portador:</strong> Avatar de Valkaria</p><p>A espada empregada pelo Avatar de Valkaria é uma arma poderosa que, assim como a própria deusa, desafia os limites do possível. Ela é uma <strong>espada longa ameaçadora defensora lancinante magnífica precisa veloz</strong> (+4 em ataque e dano, +2 na Defesa, crítico 16/×2). Apenas nas mãos do Avatar de Valkaria, esta arma causa dano dobrado.</p>',
      effects: [
        eff({
          name: 'Exploradora — Defensora (+2 Defesa)',
          img: IM('lamina-da-luz.webp'),
          disabled: false,
          origin: 'Exploradora',
          description: 'Concede +2 na Defesa pelo encanto defensora.',
          changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '2' }]
        })
      ]
    }), {
      atkBonus: 4,
      dmgBonus: 4
    }),

    // === WYNNA (p. 227) ===
    makeWeaponEntry({
      name: 'Belo Presente (Adaga)',
      empunhadura: 'leve',
      dano: '1d4',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 0,
      espacos: 1,
      img: EQ('adaga.webp'),
      page: 227,
      folderPath,
      tags: ['Deuses de Arton', 'Artefato Divino', 'Wynna'],
      description: '<p><strong>Categoria:</strong> Artefato Divino (Único) &nbsp;|&nbsp; <strong>Portador:</strong> Avatar de Wynna</p><p>A adaga empregada pelo Avatar de Wynna é mais um símbolo — e um poderoso amplificador mágico — do que uma arma. Ela conta como um <strong>orbe cristalino</strong> e uma <strong>varinha arcana</strong> (+1 na CD de magias arcanas), e permite que você <strong>sustente até três magias ao mesmo tempo</strong>. Além disso, armazena <strong>20 PM</strong> (totalmente recuperados ao amanhecer) que podem ser usados apenas para sustentar habilidades mágicas.</p>',
      effects: [
        eff({
          name: 'Belo Presente — Varinha Arcana (+1 CD arcana)',
          img: EQ('adaga.webp'),
          disabled: true,
          origin: 'Belo Presente',
          description: 'Ative ao lançar magias arcanas (+1 na CD, como varinha arcana).',
          changes: [{ key: 'system.attributes.cd', mode: 2, value: '1' }]
        })
      ]
    })
  ];
}

function buildArsenalAvatares() {
  const folderPath = ['Arsenal dos Avatares'];
  return [
    // === AVATAR DE KHALMYR (p. 175) — Rhumnam já existe em items-liturgicos-artefatos.js ===
    makeArmorEntry({
      name: 'Baluarte Anão',
      isShield: true,
      tipo: 'escudo',
      defesa: 4,
      penalidade: 0,
      espacos: 1,
      preco: 0,
      img: IM('escudo-do-leao.webp'),
      page: 175,
      folderPath,
      tags: ['Deuses de Arton', 'Arsenal dos Avatares', 'Khalmyr'],
      description: '<p><strong>Portador:</strong> Avatar de Khalmyr</p><p>Um escudo impenetrável de origem anã utilizado pelo Deus da Justiça (+4 na Defesa, sem penalidade de armadura).</p>'
    }),
    makeWeaponEntry({
      name: 'Montante Mágica (Khalmyr)',
      empunhadura: 'duas',
      dano: '2d6',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 0,
      espacos: 2,
      img: EQ('montante.webp'),
      page: 175,
      folderPath,
      tags: ['Deuses de Arton', 'Arsenal dos Avatares', 'Khalmyr'],
      description: '<p><strong>Portador:</strong> Avatar de Khalmyr</p><p>Nem sempre o avatar do Deus da Justiça decide usar sua arma mais poderosa, o artefato <em>Rhumnam</em> (p. 248), guardando-a apenas para os julgamentos mais severos. Em outras ocasiões, porta esta montante mágica colossal.</p>'
    }),

    // === AVATAR DE NIMB (p. 195) ===
    makeGearEntry({
      name: 'Grampeador que Atira Arco-íris',
      type: 'equipamento',
      tipo: 'geral',
      preco: 0,
      espacos: 0,
      img: GE('engrenagens.webp'),
      page: 195,
      folderPath,
      tags: ['Deuses de Arton', 'Arsenal dos Avatares', 'Nimb'],
      description: '<p><strong>Portador:</strong> Avatar de Nimb</p><p>Um dos itens imprevisíveis trazidos pelo Avatar de Nimb — segundo o livro, <em>“três itens ao seu redor, cada um com três encantos à escolha dele ou com o efeito de um acessório mágico que talvez exista em algum lugar do livro, ou não”</em>. Não tem utilidade óbvia além de ser incrivelmente estiloso e unir folhas com luz concentrada de arco-íris.</p>'
    }),
    makeGearEntry({
      name: 'Caneca de Café Infinita',
      type: 'equipamento',
      tipo: 'geral',
      preco: 0,
      espacos: 0,
      img: GE('caneca.webp'),
      page: 195,
      folderPath,
      tags: ['Deuses de Arton', 'Arsenal dos Avatares', 'Nimb'],
      description: '<p><strong>Portador:</strong> Avatar de Nimb</p><p>Um dos três itens aleatórios do Avatar de Nimb. Não importa o quanto você beba, ela sempre contém café pelando e amargo no fundo.</p>'
    }),
    makeGearEntry({
      name: 'O Famoso Queijo',
      type: 'equipamento',
      tipo: 'geral',
      preco: 0,
      espacos: 0,
      img: ICONS.racao,
      page: 195,
      folderPath,
      tags: ['Deuses de Arton', 'Arsenal dos Avatares', 'Nimb'],
      description: '<p><strong>Portador:</strong> Avatar de Nimb</p><p>Um pedaço de queijo. É só um queijo. Ou talvez seja uma arma de destruição em massa. Ninguém sabe — mas o Avatar de Nimb sempre tem um queijo.</p>'
    }),
    makeGearEntry({
      name: 'Teclado Mágico Desplugado',
      type: 'equipamento',
      tipo: 'geral',
      preco: 0,
      espacos: 1,
      img: GE('alaude-elfico.webp'),
      page: 195,
      folderPath,
      tags: ['Deuses de Arton', 'Arsenal dos Avatares', 'Nimb'],
      description: '<p><strong>Portador:</strong> Avatar de Nimb</p><p>Um dos três itens aleatórios do Avatar de Nimb. Ele digita palavras no ar que se transformam em borboletas de luz.</p>'
    }),

    // === AVATAR DE TANNA-TOH (p. 207) ===
    applyWeaponRollBonuses(makeWeaponEntry({
      name: 'Cajado do Poder (Tanna-Toh)',
      empunhadura: 'duas',
      dano: '1d6',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 0,
      espacos: 2,
      img: IM('cajado-do-poder.webp'),
      page: 207,
      folderPath,
      tags: ['Deuses de Arton', 'Arsenal dos Avatares', 'Tanna-Toh'],
      description: '<p><strong>Portador:</strong> Avatar de Tanna-Toh</p><p>O Avatar de Tanna-Toh não costuma portar armas, com exceção deste cajado do poder que utiliza mais para apoiar-se na caminhada do que para atacar. Como um <em>cajado do poder</em> padrão, é uma arma mágica magnífica (+4 em ataque e dano) que concede +2 na Defesa e em testes de resistência.</p>',
      effects: [
        eff({
          name: 'Cajado do Poder (+2 Defesa e Resistências)',
          img: IM('cajado-do-poder.webp'),
          disabled: false,
          origin: 'Cajado do Poder (Tanna-Toh)',
          description: '+2 na Defesa e em testes de resistência (Fortitude, Reflexos e Vontade).',
          changes: [
            { key: 'system.attributes.defesa.outros', mode: 2, value: '2' },
            { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }
          ]
        })
      ]
    }), {
      atkBonus: 4,
      dmgBonus: 4
    }),

    // === AVATAR DE THWOR (p. 215) ===
    applyWeaponRollBonuses(makeWeaponEntry({
      name: 'Machado de Guerra Magnífico (Thwor)',
      empunhadura: 'duas',
      dano: '4d10',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 0,
      espacos: 4,
      img: EQ('machado-de-guerra.webp'),
      page: 215,
      folderPath,
      tags: ['Deuses de Arton', 'Arsenal dos Avatares', 'Thwor'],
      description: '<p><strong>Portador:</strong> Avatar de Thwor</p><p>Um <strong>machado de guerra magnífico gigante atroz de adamante</strong> (+4 em ataque e dano, dano base 4d10, crítico ×3) forjado em puro adamante e portado pelo próprio Ayrrak. No statblock do Avatar, causa <strong>+2d8 pontos de dano</strong> contra criaturas não duyshidakk.</p>'
    }), {
      atkBonus: 4,
      dmgBonus: 4,
      extraDice: { formula: '2d8', tipo: 'corte' }
    }),

    // === AVATAR DE THYATIS (p. 219) ===
    makeGearEntry({
      name: 'Pena Flamejante',
      type: 'consumivel',
      tipo: 'geral',
      preco: 0,
      espacos: 0,
      img: deityIcon('Thyatis'),
      page: 219,
      folderPath,
      tags: ['Deuses de Arton', 'Arsenal dos Avatares', 'Thyatis'],
      description: '<p><strong>Origem:</strong> Avatar de Thyatis</p><p>Se o portador desta pena morrer, ela é automaticamente consumida e ele é <strong>ressuscitado após 1d6 rodadas</strong>. Em raras ocasiões, o Avatar de Thyatis presenteia um aliado com uma dessas penas.</p>'
    }),

    // === AVATAR DE VALKARIA (p. 223) ===
    makeArmorEntry({
      name: 'Trajes Mágicos da Deusa',
      isShield: false,
      tipo: 'pesada',
      defesa: 10,
      penalidade: 0,
      espacos: 1,
      preco: 0,
      img: ICONS.armaduraLuz,
      page: 223,
      folderPath,
      tags: ['Deuses de Arton', 'Arsenal dos Avatares', 'Valkaria'],
      description: '<p><strong>Portador:</strong> Avatar de Valkaria</p><p>O Avatar de Valkaria veste trajes mágicos com as mesmas propriedades de uma <strong>cota de malha fortificada guardiã</strong> (+10 Defesa total; 25% de chance de ignorar dano extra de acertos críticos e ataques furtivos) que <strong>não reduz seu deslocamento</strong> e <strong>não tem penalidade de armadura</strong>.</p>'
    }),

    // === ABAHDDON, LORDE DAS PROFUNDEZAS (p. 261) ===
    applyWeaponRollBonuses(makeWeaponEntry({
      name: 'Kazidhaan',
      empunhadura: 'duas',
      dano: '3d6',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 0,
      espacos: 2,
      img: EQ('montante.webp'),
      page: 261,
      folderPath,
      tags: ['Deuses de Arton', 'Arsenal dos Avatares', 'Abissal', 'Abahddon'],
      description: '<p><strong>Portador:</strong> Abahddon, Lorde das Profundezas</p><p>A arma do Lorde das Profundezas é uma <strong>montante atroz pungente magnífica profana</strong> (+6 em ataque, +4 em dano, dano base 3d6, +2d8 contra devotos de energia positiva e criaturas bondosas), conhecida pelos abissais também como “Eliminadora”.</p><p>Se uma criatura tiver seus pontos de vida reduzidos a 0 ou menos por um ataque de <em>Kazidhaan</em> feito por um abissal, uma <strong>marca permanente</strong> (como uma tatuagem) é inscrita em sua pele. Enquanto tiver essa marca, o abissal que a derrotou pode dar-lhe comandos telepáticos (exceto ordens claramente suicidas) de qualquer lugar no mesmo Plano; a criatura resiste por 1 dia com Vontade (CD Car; 51 para Abahddon). A marca só pode ser removida em um ritual de purificação realizado por pelo menos três clérigos com acesso a magias de 4º círculo ao custo de T$ 1.000.</p>'
    }), {
      atkBonus: 6,
      dmgBonus: 4,
      extraDice: { formula: '2d8', tipo: 'trevas' }
    }),

    // === LAMASHTU, RAINHA DOS MASSACRES (p. 263) ===
    applyWeaponRollBonuses(makeWeaponEntry({
      name: 'Cimitarra Energética',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'corte',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 0,
      espacos: 1,
      img: EQ('cimitarra.webp'),
      page: 263,
      folderPath,
      tags: ['Deuses de Arton', 'Arsenal dos Avatares', 'Abissal', 'Lamashtu'],
      description: '<p><strong>Portador:</strong> Lamashtu, Rainha dos Massacres</p><p>Uma das seis armas encantadas empunhadas por Lamashtu. Trata-se de uma <strong>cimitarra energética</strong>: sua lâmina se transforma em energia pura, concedendo <strong>+4 em testes de ataque</strong> e ignorando bônus de Defesa de armaduras e escudos (e bônus mundanos de redução de dano).</p>'
    }), {
      atkBonus: 4
    }),
    makeWeaponEntry({
      name: 'Espada Bastarda Sanguinária',
      empunhadura: 'uma',
      dano: '1d10',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 0,
      espacos: 1,
      img: EQ('espada-bastarda.webp'),
      page: 263,
      folderPath,
      tags: ['Deuses de Arton', 'Arsenal dos Avatares', 'Abissal', 'Lamashtu'],
      description: '<p><strong>Portador:</strong> Lamashtu, Rainha dos Massacres</p><p>Uma das seis armas encantadas empunhadas por Lamashtu. Trata-se de uma <strong>espada bastarda sanguinária</strong>: o dano que causa gera ferimentos que deixam a vítima <em>sangrando</em> (cumulativo).</p>'
    }),
    applyWeaponRollBonuses(makeWeaponEntry({
      name: 'Espada Longa Anticriatura',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 0,
      espacos: 1,
      img: EQ('espada-longa.webp'),
      page: 263,
      folderPath,
      tags: ['Deuses de Arton', 'Arsenal dos Avatares', 'Abissal', 'Lamashtu'],
      description: '<p><strong>Portador:</strong> Lamashtu, Rainha dos Massacres</p><p>Uma das seis armas encantadas empunhadas por Lamashtu. Trata-se de uma <strong>espada longa anticriatura</strong>: contra o tipo de criatura escolhido na forja, concede <strong>+2 em testes de ataque</strong> e causa <strong>+4d8 pontos de dano</strong>.</p>'
    }), {
      atkBonus: 2,
      extraDice: { formula: '4d8', tipo: 'corte' }
    }),
    applyWeaponRollBonuses(makeWeaponEntry({
      name: 'Mangual Magnífico',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 0,
      espacos: 1,
      img: EQ('mangual.webp'),
      page: 263,
      folderPath,
      tags: ['Deuses de Arton', 'Arsenal dos Avatares', 'Abissal', 'Lamashtu'],
      description: '<p><strong>Portador:</strong> Lamashtu, Rainha dos Massacres</p><p>Uma das seis armas encantadas empunhadas por Lamashtu. Trata-se de um <strong>mangual magnífico</strong> (+4 em testes de ataque e rolagens de dano).</p>'
    }), {
      atkBonus: 4,
      dmgBonus: 4
    }),
    makeWeaponEntry({
      name: 'Martelo de Guerra Lancinante',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 0,
      espacos: 1,
      img: EQ('martelo-de-guerra.webp'),
      page: 263,
      folderPath,
      tags: ['Deuses de Arton', 'Arsenal dos Avatares', 'Abissal', 'Lamashtu'],
      description: '<p><strong>Portador:</strong> Lamashtu, Rainha dos Massacres</p><p>Uma das seis armas encantadas empunhadas por Lamashtu. Trata-se de um <strong>martelo de guerra lancinante</strong>: quando faz um acerto crítico, além dos dados de dano, multiplica também os bônus numéricos de dano.</p>'
    }),
    makeWeaponEntry({
      name: 'Tridente Venenoso',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 0,
      espacos: 1,
      img: EQ('tridente.webp'),
      page: 263,
      folderPath,
      tags: ['Deuses de Arton', 'Arsenal dos Avatares', 'Abissal', 'Lamashtu'],
      description: '<p><strong>Portador:</strong> Lamashtu, Rainha dos Massacres</p><p>Uma das seis armas encantadas empunhadas por Lamashtu. Trata-se de um <strong>tridente venenoso</strong>: ao acertar um ataque, libera veneno sobre o alvo (1d12 de perda de vida por veneno).</p>'
    })
  ];
}

module.exports = function buildArtefatosAtores() {
  return [
    ...buildArtefatosDivinos(),
    ...buildArsenalAvatares()
  ];
};
