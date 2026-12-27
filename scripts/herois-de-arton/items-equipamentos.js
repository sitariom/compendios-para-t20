#!/usr/bin/env node
/**
 * Novos Equipamentos — PUB-HEROIS-DE-ARTON (Tormenta 20 — Heróis de Arton JdA)
 * Fonte: PDF pp. 218–245 (livro pp. 216–243).
 *
 * Categorias incluídas:
 * - Armas (39): Tabela 3-1 (pp. 218–219) + descrições (pp. 216–222)
 * - Munições (5): Tabela 3-2 (p. 223)
 * - Armaduras & Escudos (14): Tabela 3-3 (p. 224) + stats de escudos (p. 225)
 * - Itens Gerais:
 *   - Equipamento de Aventura (25)
 *   - Ferramentas — Gerais (6)
 *   - Ferramentas — Instrumentos Musicais (11)
 *   - Vestuário (24)
 *   - Esotéricos (4)
 *   - Alquímicos (17: 9 preparados, 4 catalisadores, 4 venenos) — type: 'consumivel'
 *   - Aparatos (15)
 *   - Alimentação (14: 3 pratos especiais, 11 bebidas) — type: 'consumivel'
 *   - Animais (6)
 *   - Serviços (22: 6 outros serviços + 16 mercenários)
 * - Novas Melhorias (12): Tabela 3-5 (p. 240)
 * - Capangas (6): pp. 240–241
 * - Veículos (5): pp. 241–243
 */

const {
  ICONS,
  safeIcon,
  makeWeaponEntry,
  makeArmorEntry,
  makeGearEntry,
  buildActiveEffect
} = require('./helpers');

const G = (rel) => safeIcon(`systems/tormenta20/icons/itens/gerais/${rel}`, ICONS.mochila);
const E = (rel) => safeIcon(`systems/tormenta20/icons/itens/equipamentos/${rel}`, ICONS.espadaLonga);
const CL = (rel) => safeIcon(`systems/tormenta20/icons/classes/${rel}`, ICONS.svgSkills);
const AM = (rel) => safeIcon(`systems/tormenta20/icons/ameacas/${rel}`, ICONS.svgSkills);
const MG = (rel) => safeIcon(`systems/tormenta20/icons/magias/${rel}`, ICONS.svgPotion);
const PE = (rel) => safeIcon(`systems/tormenta20/icons/poderes/classes/especialistas/${rel}`, ICONS.svgSkills);
const IM = (rel) => safeIcon(`systems/tormenta20/icons/itens/itens-magicos/${rel}`, ICONS.amuleto);

function eff({ name, img, changes, description, disabled = false, origin = '' }) {
  return buildActiveEffect({
    name,
    img: safeIcon(img, ICONS.svgSkills),
    transfer: true,
    disabled,
    description: description || name,
    origin,
    changes
  });
}

function shieldEntry(opts, { rd = 0, pv = 0 } = {}) {
  const entry = makeArmorEntry({ ...opts, isShield: true, tipo: 'escudo' });
  entry.item.system.rd = Number(rd);
  entry.item.system.pv = { value: Number(pv), min: 0, max: Number(pv) };
  return entry;
}

function buildArmas() {
  return [
    // === Armas Simples (2) ===
    makeWeaponEntry({
      name: 'Bastão Lúdico',
      empunhadura: 'leve',
      dano: '1d6',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'simples',
      preco: 5,
      espacos: 1,
      img: E('clava.webp'),
      page: 216,
      description: '<p>Os bastões usados em esportes aristocráticos vêm se tornando populares como armas elegantes, ainda que simples. Um bastão lúdico causa <strong>dano não letal</strong>. Além disso, se for proficiente com armas marciais, uma vez por rodada, quando é atingido por uma arma de arremesso, você pode fazer um teste de ataque com o bastão lúdico; se o resultado for maior que o do oponente, você evita o ataque.</p>'
    }),
    makeWeaponEntry({
      name: 'Besta de Mão',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'distancia',
      proficiencia: 'simples',
      preco: 30,
      espacos: 1,
      img: E('besta-leve.webp'),
      page: 216,
      description: '<p>Esta besta pequena e discreta é bastante popular entre assassinos. É uma arma <strong>surpreendente</strong> (uma vez por cena, se você sacá-la como ação livre e atacar no mesmo turno, o oponente fica desprevenido contra esse ataque) e recarregá-la é uma <strong>ação de movimento</strong>. Usa virotes como munição.</p>'
    }),

    // === Armas Marciais — Corpo a Corpo — Leves (5) ===
    makeWeaponEntry({
      name: 'Adaga Oposta',
      empunhadura: 'leve',
      dano: '1d4',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 12,
      espacos: 1,
      img: E('adaga.webp'),
      page: 216,
      description: '<p>Muito usada por espadachins como arma secundária, possui guarda elaborada para bloqueios. Quando usa uma habilidade que permite fazer um teste de ataque para evitar ou reduzir dano (como o poder <em>Aparar</em>), você recebe <strong>+2</strong> nesse teste.</p>',
      effects: [
        eff({
          name: 'Adaga Oposta (+2 em testes de ataque para Aparar/bloquear)',
          img: E('adaga.webp'),
          disabled: true,
          origin: 'Adaga Oposta',
          description: 'Ative ao usar Aparar ou habilidade similar de bloqueio.',
          changes: [{ key: 'system.modificadores.ataque.geral', mode: 2, value: '2' }]
        })
      ]
    }),
    makeWeaponEntry({
      name: 'Agulha de Ahlen',
      empunhadura: 'leve',
      dano: '1d4',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 10,
      espacos: 1,
      img: E('adaga.webp'),
      page: 216,
      description: '<p>Adaga de ponta fina e lâmina oca, capaz de armazenar uma dose de veneno de contato. Aplicar um veneno nesta arma segue as regras normais de venenos, mas o veneno permanece até você acertar um ataque (não acaba ao fim da cena) e a CD para resistir a ele aumenta em <strong>+2</strong>.</p>',
      effects: [
        eff({
          name: 'Agulha de Ahlen (+2 CD veneno)',
          img: E('adaga.webp'),
          disabled: true,
          origin: 'Agulha de Ahlen',
          description: 'Ative ao calcular a CD do veneno de contato armazenado na Agulha de Ahlen (+2 na CD).',
          changes: [{ key: 'system.attributes.cd', mode: 2, value: '2' }]
        })
      ]
    }),
    makeWeaponEntry({
      name: 'Cinquedea',
      empunhadura: 'leve',
      dano: '1d4',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 18,
      espacos: 1,
      img: E('espada-curta.webp'),
      page: 217,
      description: '<p>Também conhecida como “adaga língua de vaca”, tem lâmina triangular feita apenas para estocar. Contra uma criatura <strong>desprevenida</strong> ou que você esteja <strong>flanqueando</strong>, a cinquedea causa um dado de dano extra do mesmo tipo.</p>'
    }),
    makeWeaponEntry({
      name: 'Dirk',
      empunhadura: 'leve',
      dano: '1d4',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 15,
      espacos: 1,
      img: E('adaga.webp'),
      page: 217,
      description: '<p>Punhal longo e delgado que faz parte da indumentária de nobres e oficiais. Ao atacar com um dirk, você pode atacar um oponente pelas costas, caído, desprevenido ou incapaz de lutar sem violar seu Código de Honra (<em>Tormenta20</em>, p. 53).</p>'
    }),
    makeWeaponEntry({
      name: 'Martelo Leve',
      empunhadura: 'leve',
      dano: '1d4',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 4,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 2,
      espacos: 1,
      img: E('machadinha.webp'),
      page: 221,
      description: '<p>Geralmente fabricado de uma única peça de metal, este martelo é muito apreciado por anões como arma secundária. Pode ser <strong>arremessado</strong> (alcance curto).</p>'
    }),

    // === Armas Marciais — Corpo a Corpo — Uma Mão (4) ===
    makeWeaponEntry({
      name: 'Espada Larga',
      empunhadura: 'uma',
      dano: '2d4',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 8,
      espacos: 1,
      img: E('espada-longa.webp'),
      page: 217,
      description: '<p>Esta arma usada por bárbaros e mercenários tem a lâmina menos afiada, mas mais larga e pesada, que a da espada longa.</p>'
    }),
    makeWeaponEntry({
      name: 'Espadim',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 300,
      espacos: 1,
      img: E('espada-longa.webp'),
      page: 217,
      description: '<p>Espada cerimonial usada entre nobres como símbolo de status marcial. Se for treinado em <strong>Nobreza</strong>, você recebe <strong>+1</strong> em testes de ataque e rolagens de dano com um espadim, cumulativo com outros efeitos de itens.</p>',
      effects: [
        eff({
          name: 'Espadim (treinado em Nobreza: +1 ataque e dano)',
          img: E('espada-longa.webp'),
          disabled: true,
          origin: 'Espadim',
          description: 'Ative se for treinado em Nobreza (+1 em testes de ataque e rolagens de dano).',
          changes: [
            { key: 'system.modificadores.ataque.geral', mode: 2, value: '1' },
            { key: 'system.modificadores.dano.geral', mode: 2, value: '1' }
          ]
        })
      ]
    }),
    makeWeaponEntry({
      name: 'Maça-Estrela',
      empunhadura: 'uma',
      dano: '2d4',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 20,
      espacos: 1,
      img: E('maca-de-guerra.webp'),
      page: 220,
      description: '<p>Uma maça com cravos. Por seu peso e pontas proeminentes, causa dano de <strong>impacto e perfuração</strong> ao mesmo tempo.</p>'
    }),
    makeWeaponEntry({
      name: 'Serrilheira',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 25,
      espacos: 1,
      img: E('cimitarra.webp'),
      page: 221,
      description: '<p>Facão de gume serrilhado e várias rebarbas. Sempre que acerta um ataque com resultado que ultrapassa a Defesa do alvo por <strong>5 ou mais</strong>, você deixa a vítima <em>vulnerável</em> por 1 rodada e <em>sangrando</em>. A aparência agressiva impõe <strong>–2 em Diplomacia e Enganação</strong>, cumulativo com outros efeitos de itens.</p>',
      effects: [
        eff({
          name: 'Serrilheira (-2 Diplomacia e Enganação)',
          img: E('cimitarra.webp'),
          disabled: true,
          origin: 'Serrilheira',
          description: 'Ative enquanto empunhar/ostentar a serrilheira.',
          changes: [
            { key: 'system.pericias.dipl.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.enga.outros', mode: 2, value: '-2' }
          ]
        })
      ]
    }),

    // === Armas Marciais — Corpo a Corpo — Duas Mãos (7) ===
    makeWeaponEntry({
      name: 'Bico de Corvo',
      empunhadura: 'duas',
      dano: '1d8',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 15,
      espacos: 2,
      img: E('alabarda.webp'),
      page: 216,
      description: '<p>Também chamada de “martelo sambur”, consiste em uma haste de 2m com ponta de lança, gancho e cabeça quadrada. Causa dano de <strong>impacto ou perfuração</strong>. É uma arma <strong>alongada</strong> e <strong>versátil</strong> (+2 em testes para derrubar e quebrar).</p>',
      effects: [
        eff({
          name: 'Bico de Corvo (+2 derrubar e quebrar)',
          img: E('alabarda.webp'),
          disabled: true,
          origin: 'Bico de Corvo',
          description: 'Ative em manobras para derrubar ou quebrar.',
          changes: [{ key: 'system.pericias.luta.outros', mode: 2, value: '2' }]
        })
      ]
    }),
    makeWeaponEntry({
      name: 'Desmontador',
      empunhadura: 'duas',
      dano: '0',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 20,
      espacos: 2,
      img: E('pique.webp'),
      page: 217,
      description: '<p>Haste longa com dois arcos metálicos com mola na ponta, usada para prender pescoços de inimigos e puxá-los de montarias. Não causa dano direto, mas pode ser usada para <strong>agarrar</strong>. É uma arma <strong>alongada</strong> e <strong>versátil</strong>, fornecendo <strong>+2 em testes para agarrar, derrubar e empurrar</strong>.</p>',
      effects: [
        eff({
          name: 'Desmontador (+2 agarrar, derrubar e empurrar)',
          img: E('pique.webp'),
          disabled: true,
          origin: 'Desmontador',
          description: 'Ative em manobras para agarrar, derrubar ou empurrar.',
          changes: [{ key: 'system.pericias.luta.outros', mode: 2, value: '2' }]
        })
      ]
    }),
    makeWeaponEntry({
      name: 'Espada de Execução',
      empunhadura: 'duas',
      dano: '2d6',
      tipoDano: 'corte',
      criticoMargem: 18,
      criticoMultiplicador: 4,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 75,
      espacos: 2,
      img: E('montante.webp'),
      page: 217,
      description: '<p>Espada pesada projetada para decapitar condenados. Você sofre <strong>–5 em testes de ataque</strong> com esta arma, a menos que gaste uma <strong>ação de movimento</strong> para prepará-la (eliminando essa penalidade no próximo ataque feito nesse turno).</p>',
      effects: [
        eff({
          name: 'Espada de Execução (sem preparar: –5 ataque)',
          img: E('montante.webp'),
          disabled: true,
          origin: 'Espada de Execução',
          description: 'Ative se atacar sem gastar ação de movimento para prepará-la.',
          changes: [{ key: 'system.modificadores.ataque.geral', mode: 2, value: '-5' }]
        })
      ]
    }),
    makeWeaponEntry({
      name: 'Lança de Justa',
      empunhadura: 'duas',
      dano: '1d8',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 3,
      espacos: 2,
      img: E('lanca-montada.webp'),
      page: 220,
      description: '<p>Funciona como uma lança montada (<em>Tormenta20</em>, p. 148), mas causa <strong>dano não letal</strong>. Se fizer uma investida montada com esta arma e acertar, você pode fazer a manobra <strong>derrubar</strong> como ação livre. Há 50% de chance de que a lança se quebre ao acertar o alvo.</p>'
    }),
    makeWeaponEntry({
      name: 'Malho',
      empunhadura: 'duas',
      dano: '1d10',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 8,
      espacos: 2,
      img: E('marreta.webp'),
      page: 220,
      description: '<p>Martelo de madeira dura e pesada para uso em construções. É uma arma <strong>versátil</strong>, fornecendo <strong>+2 em testes para derrubar ou empurrar</strong>. Por ser feito basicamente de madeira, pode ser fabricado de madeira Tollon.</p>',
      effects: [
        eff({
          name: 'Malho (+2 derrubar ou empurrar)',
          img: E('marreta.webp'),
          disabled: true,
          origin: 'Malho',
          description: 'Ative em manobras para derrubar ou empurrar.',
          changes: [{ key: 'system.pericias.luta.outros', mode: 2, value: '2' }]
        })
      ]
    }),
    makeWeaponEntry({
      name: 'Martelo Longo',
      empunhadura: 'duas',
      dano: '2d4',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 4,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 12,
      espacos: 2,
      img: E('martelo-de-guerra.webp'),
      page: 221,
      description: '<p>Haste de 2m combinando ponta afiada e cabeça densa. Causa dano de <strong>impacto ou perfuração</strong>. É uma arma <strong>alongada</strong>.</p>'
    }),
    makeWeaponEntry({
      name: 'Tan-Korak',
      empunhadura: 'duas',
      dano: '1d8',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'marcial',
      preco: 40,
      espacos: 2,
      img: E('bordao.webp'),
      page: 222,
      description: '<p>Bastão metálico de formato peculiar usado pela milícia de Gorendill. É uma arma <strong>versátil</strong>, fornecendo <strong>+2 em testes para derrubar ou desarmar</strong>, e pode causar dano <strong>letal ou não letal</strong>, à sua escolha.</p>',
      effects: [
        eff({
          name: 'Tan-Korak (+2 derrubar ou desarmar)',
          img: E('bordao.webp'),
          disabled: true,
          origin: 'Tan-Korak',
          description: 'Ative em manobras para derrubar ou desarmar.',
          changes: [{ key: 'system.pericias.luta.outros', mode: 2, value: '2' }]
        })
      ]
    }),

    // === Armas Marciais — Ataque à Distância — Uma Mão (1) ===
    makeWeaponEntry({
      name: 'Tai-Tai',
      empunhadura: 'uma',
      dano: '2d4',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'medio',
      proposito: 'distancia',
      proficiencia: 'marcial',
      preco: 60,
      espacos: 2,
      img: E('funda.webp'),
      page: 222,
      description: '<p>Catapulta em miniatura hynne presa ao antebraço para disparar pedras polidas (com pedras comuns o dano cai em um passo). Amarrar ou desamarrar exige uma ação completa; recarregar é uma ação de movimento. Você pode segurar objetos com essa mão, mas não disparar enquanto o faz. Com a habilidade <em>Arremessador</em>, o dano aumenta em um passo.</p>'
    }),

    // === Armas Marciais — Ataque à Distância — Duas Mãos (2) ===
    makeWeaponEntry({
      name: 'Arco Montado',
      empunhadura: 'duas',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      alcance: 'medio',
      proposito: 'distancia',
      proficiencia: 'marcial',
      preco: 45,
      espacos: 2,
      img: E('arco-curto.webp'),
      page: 216,
      description: '<p>Arco curto e resistente próprio para arqueiros montados. Você não sofre a penalidade em ataques à distância pelo balanço de sua montaria (<em>Tormenta20</em>, p. 262). Se já possuir uma habilidade que elimina essa penalidade, em vez disso recebe <strong>+2 nas rolagens de dano</strong> enquanto montado. Usa flechas.</p>',
      effects: [
        eff({
          name: 'Arco Montado (+2 dano montado)',
          img: E('arco-curto.webp'),
          disabled: true,
          origin: 'Arco Montado',
          description: 'Ative se já possuir habilidade que elimina a penalidade de tiro montado.',
          changes: [{ key: 'system.modificadores.dano.ad', mode: 2, value: '2' }]
        })
      ]
    }),
    makeWeaponEntry({
      name: 'Besta Dupla',
      empunhadura: 'duas',
      dano: '1d8',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      alcance: 'medio',
      proposito: 'distancia',
      proficiencia: 'marcial',
      preco: 125,
      espacos: 2,
      img: E('besta-pesada.webp'),
      page: 216,
      description: '<p>Dois arcos sobrepostos, cada um com um virote. Permite usar o poder <em>Disparo Rápido</em> (se já o possuir, usa sem penalidade nos testes de ataque). Recarregar uma besta dupla é uma <strong>ação completa</strong>. Usa virotes.</p>'
    }),

    // === Armas Exóticas — Corpo a Corpo — Leves (1) ===
    makeWeaponEntry({
      name: 'Kimbata',
      empunhadura: 'leve',
      dano: '1d4',
      tipoDano: 'corte',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 12,
      espacos: 1,
      img: E('foice.webp'),
      page: 219,
      description: '<p>Faca em formato de meia-lua com argola no cabo. É uma arma <strong>ocultável</strong> (+5 em Ladinagem para ocultar) e <strong>surpreendente</strong>. Quando ataca uma criatura desprevenida com esta arma, você pode usar <strong>Furtividade no lugar de Luta</strong> para o teste de ataque.</p>',
      effects: [
        eff({
          name: 'Kimbata (+5 Ladinagem para ocultar)',
          img: E('foice.webp'),
          disabled: true,
          origin: 'Kimbata',
          description: 'Ative em testes de Ladinagem para ocultar a arma.',
          changes: [{ key: 'system.pericias.ladi.outros', mode: 2, value: '5' }]
        })
      ]
    }),

    // === Armas Exóticas — Corpo a Corpo — Uma Mão (7) ===
    makeWeaponEntry({
      name: 'Clava-Grão',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 90,
      espacos: 1,
      img: E('clava.webp'),
      page: 217,
      description: '<p>Cultivada por druidas a partir de sementes místicas. Ao atacar, você pode aplicar sua <strong>Sabedoria</strong> às rolagens de dano (se já fizer isso por outra habilidade, recebe <strong>+2 nas rolagens de dano</strong>, cumulativo com outros efeitos de itens). Druidas podem usá-la como arma simples.</p>',
      effects: [
        eff({
          name: 'Clava-Grão (+2 dano se já aplica Sabedoria)',
          img: E('clava.webp'),
          disabled: true,
          origin: 'Clava-Grão',
          description: 'Ative se já aplicar Sabedoria no dano por outra habilidade.',
          changes: [{ key: 'system.modificadores.dano.cac', mode: 2, value: '2' }]
        })
      ]
    }),
    makeWeaponEntry({
      name: 'Espada Canora',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 50,
      espacos: 1,
      img: E('florete.webp'),
      page: 217,
      description: '<p>Possui frestas na lâmina que produzem um som gracioso quando brandida. Conta como um <strong>instrumento musical</strong> para bardos. É uma arma <strong>ágil</strong>.</p>'
    }),
    makeWeaponEntry({
      name: 'Espada-Gadanho',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'corte',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 40,
      espacos: 1,
      img: E('cimitarra.webp'),
      page: 217,
      description: '<p>Espada recurvada com fio invertido (afiada por dentro). É uma arma <strong>ágil</strong> e <strong>surpreendente</strong>.</p>'
    }),
    makeWeaponEntry({
      name: 'Khopesh',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 3,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 20,
      espacos: 1,
      img: E('alfange.webp'),
      page: 219,
      description: '<p>Antiga espada curva originária de Zarkhass e Nardmyr. É uma arma <strong>versátil</strong>, fornecendo <strong>+2 em testes para derrubar</strong>.</p>',
      effects: [
        eff({
          name: 'Khopesh (+2 derrubar)',
          img: E('alfange.webp'),
          disabled: true,
          origin: 'Khopesh',
          description: 'Ative em manobras para derrubar.',
          changes: [{ key: 'system.pericias.luta.outros', mode: 2, value: '2' }]
        })
      ]
    }),
    makeWeaponEntry({
      name: 'Lança de Falange',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      alcance: 'curto',
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 15,
      espacos: 1,
      img: E('lanca.webp'),
      page: 220,
      description: '<p>Lança de infantaria usada em formação fechada. É uma arma <strong>alongada</strong> e pode ser <strong>arremessada</strong> (alcance curto). Pode ser usada como uma arma <strong>marcial de duas mãos</strong>.</p>'
    }),
    (() => {
      const e = makeWeaponEntry({
        name: 'Machado de Haste',
        empunhadura: 'uma',
        dano: '1d8',
        tipoDano: 'corte',
        criticoMargem: 20,
        criticoMultiplicador: 3,
        proposito: 'corpo-a-corpo',
        proficiencia: 'exotica',
        preco: 40,
        espacos: 1,
        img: E('machado-de-batalha.webp'),
        page: 220,
        description: '<p>Desenvolvida pelos anões de Doherimm. É uma arma <strong>adaptável</strong> (1d8 em uma mão / 1d10 em duas mãos) e <strong>alongada</strong>. Pode ser usada como uma arma <strong>marcial de duas mãos</strong>.</p>'
      });
      if (e.item.system.rolls?.[1]) e.item.system.rolls[1].versatil = '1d10';
      return e;
    })(),
    makeWeaponEntry({
      name: 'Rapieira',
      empunhadura: 'uma',
      dano: '1d8',
      tipoDano: 'perfuracao',
      criticoMargem: 18,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 50,
      espacos: 1,
      img: E('florete.webp'),
      page: 221,
      description: '<p>Lâmina fina e alongada de um gume, muito precisa. É uma arma <strong>ágil</strong>.</p>'
    }),

    // === Armas Exóticas — Corpo a Corpo — Duas Mãos (2) ===
    makeWeaponEntry({
      name: 'Marrão',
      empunhadura: 'duas',
      dano: '4d4',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 50,
      espacos: 2,
      img: E('marreta.webp'),
      page: 221,
      description: '<p>Versão mais pesada da marreta de guerra, com cabeça de metal capaz de partir pedra, aço e ossos. É uma arma <strong>desbalanceada</strong>.</p>'
    }),
    makeWeaponEntry({
      name: 'Montante Cinético',
      empunhadura: 'duas',
      dano: '2d6',
      tipoDano: 'corte',
      criticoMargem: 19,
      criticoMultiplicador: 4,
      proposito: 'corpo-a-corpo',
      proficiencia: 'exotica',
      preco: 3000,
      espacos: 2,
      img: E('montante.webp'),
      page: 221,
      description: '<p>Contém minúsculas esferas de adamante untadas com óleo no interior da lâmina. Pode ser usado como arma <strong>marcial</strong>, mas nesse caso um resultado 1 ou 2 no teste de ataque erra e atinge a si mesmo, causando o dano do ataque.</p>'
    }),

    // === Armas Exóticas — Ataque à Distância — Uma Mão (2) ===
    makeWeaponEntry({
      name: 'Boleadeira',
      empunhadura: 'uma',
      dano: '1d4',
      tipoDano: 'impacto',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'distancia',
      proficiencia: 'exotica',
      preco: 12,
      espacos: 1,
      img: E('rede.webp'),
      page: 216,
      description: '<p>Arma de arremesso típica de Namalkah. Pode ser usada para executar uma manobra <strong>derrubar à distância</strong>.</p>'
    }),
    makeWeaponEntry({
      name: 'Chakram',
      empunhadura: 'uma',
      dano: '1d6',
      tipoDano: 'corte',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      alcance: 'curto',
      proposito: 'distancia',
      proficiencia: 'exotica',
      preco: 15,
      espacos: 1,
      img: E('azagaia.webp'),
      page: 217,
      description: '<p>Disco de metal afiado para arremesso. Sempre que acerta um ataque, você pode fazê-lo retornar à sua mão (pegar é uma reação) ou ricochetear em outro alvo com novo ataque à distância e penalidade cumulativa de <strong>–5</strong>, até recuperá-lo ou errar.</p>',
      effects: [
        eff({
          name: 'Chakram (Ricochete: –5 ataque)',
          img: E('azagaia.webp'),
          disabled: true,
          origin: 'Chakram',
          description: 'Ative ao fazer ataques de ricochete com o chakram (penalidade cumulativa de –5 por ricochete).',
          changes: [{ key: 'system.modificadores.ataque.ad', mode: 2, value: '-5' }]
        })
      ]
    }),

    // === Armas Exóticas — Ataque à Distância — Duas Mãos (3) ===
    makeWeaponEntry({
      name: 'Arco de Guerra',
      empunhadura: 'duas',
      dano: '1d12',
      tipoDano: 'perfuracao',
      criticoMargem: 20,
      criticoMultiplicador: 3,
      alcance: 'medio',
      proposito: 'distancia',
      proficiencia: 'exotica',
      preco: 200,
      espacos: 2,
      img: E('arco-longo.webp'),
      page: 216,
      description: '<p>Arco robusto de braços grossos. Como um arco longo, aplica sua <strong>Força</strong> às rolagens de dano e não pode ser usado montado. É uma arma <strong>desbalanceada</strong>. Usa flechas.</p>'
    }),
    makeWeaponEntry({
      name: 'Balestra',
      empunhadura: 'duas',
      dano: '1d12',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      alcance: 'medio',
      proposito: 'distancia',
      proficiencia: 'exotica',
      preco: 180,
      espacos: 2,
      img: E('besta-pesada.webp'),
      page: 216,
      description: '<p>Besta pesada com catracas reguláveis. Ao contrário de outras armas de disparo, aplica sua <strong>Força</strong> às rolagens de dano. Recarregar é uma <strong>ação padrão</strong>. Usa virotes.</p>'
    }),
    makeWeaponEntry({
      name: 'Besta de Repetição',
      empunhadura: 'duas',
      dano: '1d8',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 2,
      alcance: 'medio',
      proposito: 'distancia',
      proficiencia: 'exotica',
      preco: 250,
      espacos: 2,
      img: E('besta-pesada.webp'),
      page: 216,
      description: '<p>Possui caixa para até 10 virotes com recarga automática. Se proficiente, recarrega cada virote como <strong>ação livre</strong> (carregar a caixa leva 1 minuto) e pode gastar 5 virotes para disparar uma <em>saraivada</em>: atacar até 3 alvos adjacentes (um teste de ataque comparado à Defesa de cada) ou causar um dado de dano extra em um único alvo.</p>'
    }),

    // === Armas de Fogo (3) ===
    makeWeaponEntry({
      name: 'Garrucha',
      empunhadura: 'leve',
      dano: '2d4',
      tipoDano: 'perfuracao',
      criticoMargem: 19,
      criticoMultiplicador: 3,
      alcance: 'curto',
      proposito: 'distancia',
      proficiencia: 'fogo',
      preco: 250,
      espacos: 1,
      img: E('pistola.webp'),
      page: 219,
      description: '<p>Pequena arma de fogo do tamanho de uma mão espalmada. É <strong>ocultável</strong> (+5 em Ladinagem para ocultar) e <strong>surpreendente</strong>. Recarregá-la é uma <strong>ação padrão</strong>. Usa balas.</p>',
      effects: [
        eff({
          name: 'Garrucha (+5 Ladinagem para ocultar)',
          img: E('pistola.webp'),
          disabled: true,
          origin: 'Garrucha',
          description: 'Ative em testes de Ladinagem para ocultar a arma.',
          changes: [{ key: 'system.pericias.ladi.outros', mode: 2, value: '5' }]
        })
      ]
    }),
    makeWeaponEntry({
      name: 'Canhão Portátil',
      empunhadura: 'duas',
      dano: '4d10',
      tipoDano: 'impacto',
      criticoMargem: 19,
      criticoMultiplicador: 3,
      alcance: 'curto',
      proposito: 'distancia',
      proficiencia: 'fogo',
      preco: 3000,
      espacos: 2,
      img: E('mosquete.webp'),
      page: 217,
      description: '<p>Versão menor dos canhões navais. É uma arma <strong>desbalanceada</strong>. Se sua Força for menor que 4, sempre que ataca você é arrastado 3m para trás. Usa <strong>bolas de ferro</strong> como munição; recarregar é uma <strong>ação completa</strong>.</p>'
    }),
    makeWeaponEntry({
      name: 'Sifão Cáustico',
      empunhadura: 'duas',
      dano: '4d6',
      tipoDano: 'acido',
      criticoMargem: 20,
      criticoMultiplicador: 2,
      alcance: 'curto',
      proposito: 'distancia',
      proficiencia: 'fogo',
      preco: 600,
      espacos: 2,
      img: E('mosquete.webp'),
      page: 222,
      description: '<p>Cilindro metálico conectado a uma mochila reservatório. Dispersa ácido em um <strong>cone de 6m</strong> (alcance máximo): faça um ataque à distância e compare com a Defesa de cada criatura na área. Usa ácido como munição (reservatório comporta 2 doses, cada uma para 5 ataques; carregar exige ação completa). Bônus em dano com itens alquímicos aplicam-se aqui. Ocupa também o espaço de um <strong>item vestido</strong>.</p>'
    })
  ];
}

function buildMunicoes() {
  return [
    makeGearEntry({
      name: 'Bola de Ferro (1)',
      type: 'equipamento',
      tipo: 'municao',
      preco: 5,
      espacos: 0.5,
      qtd: 1,
      img: E('balas.webp'),
      page: 223,
      folderPath: ['Munições'],
      tags: ['Munição'],
      description: '<p>Esferas metálicas com pólvora usadas como munição de canhões portáteis. Diferente de outras munições, são vendidas individualmente.</p>'
    }),
    makeGearEntry({
      name: 'Flechas Assobiadoras (20)',
      type: 'equipamento',
      tipo: 'municao',
      preco: 20,
      espacos: 1,
      qtd: 20,
      img: E('flechas.webp'),
      page: 223,
      folderPath: ['Munições'],
      tags: ['Munição'],
      description: '<p>Simulam cantos de pássaros quando disparadas, permitindo comunicação rudimentar à distância. O som distrativo permite usá-las para fazer uma <strong>finta</strong> contra qualquer alvo dentro do alcance da arma (em vez de apenas alcance curto).</p>'
    }),
    makeGearEntry({
      name: 'Flechas de Caça (20)',
      type: 'equipamento',
      tipo: 'municao',
      preco: 10,
      espacos: 1,
      qtd: 20,
      img: E('flechas.webp'),
      page: 223,
      folderPath: ['Munições'],
      tags: ['Munição'],
      description: '<p>Flechas de cabeça chata e pesada criadas para atordoar presas pequenas. Causam <strong>dano de impacto não letal</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Flechas Pesadas (20)',
      type: 'equipamento',
      tipo: 'municao',
      preco: 10,
      espacos: 1,
      qtd: 20,
      img: E('flechas.webp'),
      page: 223,
      folderPath: ['Munições'],
      tags: ['Munição'],
      description: '<p>Flechas de ponta mais pesada e afiada. Você sofre <strong>–2 em testes de ataque</strong>, mas ignora <strong>5 pontos da RD</strong> dos alvos.</p>',
      effects: [
        eff({
          name: 'Flechas Pesadas (–2 ataque, ignora 5 RD)',
          img: E('flechas.webp'),
          disabled: true,
          origin: 'Flechas Pesadas (20)',
          description: 'Ative ao disparar flechas pesadas.',
          changes: [{ key: 'system.modificadores.ataque.ad', mode: 2, value: '-2' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Virotes Pesados (20)',
      type: 'equipamento',
      tipo: 'municao',
      preco: 20,
      espacos: 1,
      qtd: 20,
      img: E('virotes.webp'),
      page: 223,
      folderPath: ['Munições'],
      tags: ['Munição'],
      description: '<p>Virotes de ponta mais pesada e afiada. Você sofre <strong>–2 em testes de ataque</strong>, mas ignora <strong>5 pontos da RD</strong> dos alvos.</p>',
      effects: [
        eff({
          name: 'Virotes Pesados (–2 ataque, ignora 5 RD)',
          img: E('virotes.webp'),
          disabled: true,
          origin: 'Virotes Pesados (20)',
          description: 'Ative ao disparar virotes pesados.',
          changes: [{ key: 'system.modificadores.ataque.ad', mode: 2, value: '-2' }]
        })
      ]
    })
  ];
}

function buildArmadurasEscudos() {
  return [
    // === Armaduras Leves (5) ===
    makeArmorEntry({
      name: 'Armadura Sensual',
      tipo: 'leve',
      defesa: 1,
      penalidade: 0,
      espacos: 2,
      preco: 55,
      img: E('armadura-couro.webp'),
      page: 225,
      description: '<p>Feita de pedaços minúsculos de cota de malha, escamas ou tiras de metal. Permite usar o poder <em>Atraente</em> (se já o possuir, o bônus aumenta para <strong>+5</strong>). Em locais formais ou ruas conservadoras, o usuário pode ser barrado ou ter o bônus invertido em penalidade, a critério do mestre (nunca anulado em combate).</p>'
    }),
    makeArmorEntry({
      name: 'Armadura de Folhas',
      tipo: 'leve',
      defesa: 2,
      penalidade: 0,
      espacos: 2,
      preco: 75,
      img: E('gibao-peles.webp'),
      page: 223,
      description: '<p>Traje de tecido leve coberto por camadas de folhas tratadas com óleos naturais. Se for treinado em <strong>Sobrevivência</strong>, você recebe <strong>+2 PM</strong> (somente após 1 dia de uso), cumulativo com outros efeitos de itens.</p>',
      extraEffects: [
        eff({
          name: 'Armadura de Folhas (+2 PM, treinado em Sobrevivência)',
          img: E('gibao-peles.webp'),
          disabled: true,
          origin: 'Armadura de Folhas',
          description: 'Ative após 1 dia de uso se for treinado em Sobrevivência.',
          changes: [{ key: 'system.attributes.pm.bonus.total', mode: 2, value: '2' }]
        })
      ]
    }),
    makeArmorEntry({
      name: 'Armadura de Engenhoqueiro Goblin',
      tipo: 'leve',
      defesa: 3,
      penalidade: 2,
      espacos: 2,
      preco: 85,
      img: E('couro-batido.webp'),
      page: 223,
      description: '<p>Recoberta de ganchos, bolsos e tiras. Você pode levar até 2 espaços em itens guardados na armadura fora da sua carga normal, e mais até 8 espaços (total 10), mas sua penalidade de armadura aumenta em –1 por espaço extra (indo até –10). Não aplica penalidade em testes para ativar engenhocas. Não pode ter sua penalidade reduzida por quaisquer efeitos e impõe <strong>–5 em Furtividade</strong>.</p>',
      extraEffects: [
        eff({
          name: 'Armadura de Engenhoqueiro Goblin (-5 Furtividade)',
          img: E('couro-batido.webp'),
          disabled: false,
          origin: 'Armadura de Engenhoqueiro Goblin',
          description: 'Penalidade adicional de –5 em testes de Furtividade.',
          changes: [{ key: 'system.pericias.furt.outros', mode: 2, value: '-5' }]
        })
      ]
    }),
    makeArmorEntry({
      name: 'Cota de Moedas',
      tipo: 'leve',
      defesa: 4,
      penalidade: 3,
      espacos: 2,
      preco: 350,
      img: E('brunea.webp'),
      page: 226,
      description: '<p>Malha formada por tibares entrelaçados. Você recebe <strong>+2 em Diplomacia</strong> (cumulativo com melhorias da armadura). O mestre pode inverter o bônus para –2 contra pessoas que desprezam ostentação.</p>',
      extraEffects: [
        eff({
          name: 'Cota de Moedas (+2 Diplomacia)',
          img: E('brunea.webp'),
          disabled: false,
          origin: 'Cota de Moedas',
          description: 'Concede +2 em Diplomacia (pode virar –2 contra quem despreza ostentação).',
          changes: [{ key: 'system.pericias.dipl.outros', mode: 2, value: '2' }]
        })
      ]
    }),
    makeArmorEntry({
      name: 'Colete Fora da Lei',
      tipo: 'leve',
      defesa: 5,
      penalidade: 5,
      espacos: 2,
      preco: 750,
      img: E('couraca.webp'),
      page: 226,
      description: '<p>Colete metálico arredondado com ranhuras que redirecionam projéteis. Contra <strong>armas de disparo</strong>, seu bônus na Defesa aumenta em <strong>+2</strong>.</p>',
      extraEffects: [
        eff({
          name: 'Colete Fora da Lei (+2 Defesa vs armas de disparo)',
          img: E('couraca.webp'),
          disabled: true,
          origin: 'Colete Fora da Lei',
          description: 'Ative contra ataques de armas de disparo.',
          changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '2' }]
        })
      ]
    }),

    // === Armaduras Pesadas (5) ===
    makeArmorEntry({
      name: 'Brigantina',
      tipo: 'pesada',
      defesa: 6,
      penalidade: 0,
      espacos: 5,
      preco: 75,
      img: E('cota-malha.webp'),
      page: 225,
      description: '<p>Vestimenta de couro com pequenas placas metálicas rebitadas. Contra <strong>armas de perfuração</strong>, o bônus na Defesa da brigantina diminui em <strong>–2</strong>.</p>',
      extraEffects: [
        eff({
          name: 'Brigantina (–2 Defesa vs. perfuração)',
          img: E('cota-malha.webp'),
          disabled: true,
          origin: 'Brigantina',
          description: 'Ative contra ataques de armas de perfuração.',
          changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '-2' }]
        })
      ]
    }),
    makeArmorEntry({
      name: 'Armadura de Chumbo',
      tipo: 'pesada',
      defesa: 7,
      penalidade: 5,
      espacos: 5,
      preco: 750,
      img: E('loriga-segmentada.webp'),
      page: 223,
      description: '<p>Extremamente pesada e desajeitada. Fornece <strong>redução de dano 2/mundano</strong> e <strong>resistência a magia +2</strong>, cumulativo com outros efeitos de itens.</p>',
      extraEffects: [
        eff({
          name: 'Armadura de Chumbo (RD 2/mundano)',
          img: E('loriga-segmentada.webp'),
          disabled: false,
          origin: 'Armadura de Chumbo',
          description: 'Redução de dano 2/mundano.',
          changes: [{ key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '2' }]
        }),
        eff({
          name: 'Armadura de Chumbo (+2 Resistências vs Magia)',
          img: E('loriga-segmentada.webp'),
          disabled: true,
          origin: 'Armadura de Chumbo',
          description: 'Ative em testes de resistência contra efeitos mágicos.',
          changes: [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }]
        })
      ]
    }),
    makeArmorEntry({
      name: 'Armadura de Justa',
      tipo: 'pesada',
      defesa: 9,
      penalidade: 5,
      espacos: 5,
      preco: 1200,
      img: E('meia-armadura.webp'),
      page: 223,
      description: '<p>Meia armadura feita para justas. Fornece <strong>+5 em testes para resistir a ser derrubado enquanto montado</strong> (cumulativo com outros efeitos de itens) e, contra armas de perfuração, seu bônus na Defesa aumenta em <strong>+2</strong>. Se não estiver montado, sua penalidade de armadura aumenta em 2.</p>',
      extraEffects: [
        eff({
          name: 'Armadura de Justa (+2 Defesa vs Perfuração)',
          img: E('meia-armadura.webp'),
          disabled: true,
          origin: 'Armadura de Justa',
          description: 'Ative contra ataques de perfuração.',
          changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '2' }]
        }),
        eff({
          name: 'Armadura de Justa (a pé: –2 PDA adicional)',
          img: E('meia-armadura.webp'),
          disabled: true,
          origin: 'Armadura de Justa',
          description: 'Ative quando não estiver montado (penalidade de armadura aumenta em –2).',
          changes: [
            { key: 'system.pericias.acro.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.furt.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.ladi.outros', mode: 2, value: '-2' }
          ]
        })
      ]
    }),
    makeArmorEntry({
      name: 'Armadura de Hussardo Alado',
      tipo: 'pesada',
      defesa: 10,
      penalidade: 6,
      espacos: 5,
      preco: 4500,
      img: E('armadura-completa.webp'),
      page: 223,
      description: '<p>Armadura completa com duas hastes cobertas de penas que parecem asas. Ao fazer uma <strong>investida montada</strong>, você pode fazer um teste de <strong>Intimidação</strong> para assustar o alvo da investida (uma vez por cena por oponente).</p>'
    }),
    makeArmorEntry({
      name: 'Armadura de Pedra',
      tipo: 'pesada',
      defesa: 12,
      penalidade: 5,
      espacos: 5,
      preco: 5500,
      img: E('armadura-completa.webp'),
      page: 224,
      description: '<p>Armadura completa projetada pela Guilda dos Armeiros de Doherimm. Fornece <strong>redução de dano 2</strong> (cumulativo com outros efeitos de itens). Contudo, seu deslocamento é reduzido <strong>pela metade</strong> (em vez de em 3m). Não pode receber a melhoria <em>material especial</em>.</p>',
      extraEffects: [
        eff({
          name: 'Armadura de Pedra (RD 2)',
          img: E('armadura-completa.webp'),
          disabled: false,
          origin: 'Armadura de Pedra',
          description: 'Redução de dano 2.',
          changes: [{ key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '2' }]
        }),
        eff({
          name: 'Armadura de Pedra (deslocamento pela metade)',
          img: E('armadura-completa.webp'),
          disabled: false,
          origin: 'Armadura de Pedra',
          description: 'Reduz seu deslocamento pela metade (em vez de em –3m).',
          changes: [{ key: 'system.attributes.movement.walk.base', mode: 1, value: '0.5' }]
        })
      ]
    }),

    // === Escudos (4) ===
    shieldEntry({
      name: 'Broquel',
      defesa: 0,
      penalidade: 1,
      espacos: 0.5,
      preco: 25,
      img: E('escudo-leve.webp'),
      page: 225,
      description: '<p>Escudo pequeno que protege mão e pulso (impede o uso dessa mão). <strong>Não fornece bônus passivo na Defesa.</strong> Uma vez por rodada, quando atingido por um ataque, você pode fazer um teste de ataque corpo a corpo: para cada 10 pontos no resultado, reduz o dano sofrido em 2 pontos. Pode atacar como escudo leve. <strong>RD 5, PV 10.</strong></p>'
    }, { rd: 5, pv: 10 }),
    shieldEntry({
      name: 'Escudo de Vime',
      defesa: 2,
      penalidade: 2,
      espacos: 2,
      preco: 15,
      img: E('escudo-leve.webp'),
      page: 226,
      description: '<p>Grande, leve e de trama aberta. Deve ser empunhado com as <strong>duas mãos</strong> e não pode ser usado montado ou para atacar. Além do bônus na Defesa, fornece <strong>camuflagem leve</strong>. Em seu turno, pode escolher um aliado adjacente para compartilhar o bônus na Defesa e a camuflagem. Caso você ou o aliado sofram um acerto crítico, o escudo é destruído. <strong>RD 2, PV 20.</strong></p>'
    }, { rd: 2, pv: 20 }),
    shieldEntry({
      name: 'Escudo Torre',
      defesa: 2,
      penalidade: 4,
      espacos: 2,
      preco: 45,
      img: E('escudo-pesado.webp'),
      page: 226,
      description: '<p>Escudo grande e retangular de madeira reforçada. Não pode ser usado para atacar nem montado. Você pode gastar uma ação de movimento para fixá-lo no chão como uma barreira que fornece <strong>cobertura leve</strong> (recolocar exige outra ação de movimento). <strong>RD 10, PV 30.</strong></p>'
    }, { rd: 10, pv: 30 }),
    shieldEntry({
      name: 'Sagna',
      defesa: 2,
      penalidade: 3,
      espacos: 2,
      preco: 20,
      img: E('escudo-pesado.webp'),
      page: 226,
      description: '<p>Escudo de madeira criado por devotos de Oceano, também usado para deslizar nas ondas. Enquanto o usa assim, a penalidade de armadura dele e da armadura não se aplica em natação; ao passar no teste, você avança seu deslocamento normal (ou +3m se já possuir deslocamento de natação). Ataca como escudo pesado. <strong>RD 5, PV 10.</strong></p>'
    }, { rd: 5, pv: 10 })
  ];
}

function buildEquipamentoAventura() {
  const fp = ['Itens Gerais', 'Equipamento de Aventura'];
  return [
    makeGearEntry({
      name: 'Ábaco',
      preco: 45, espacos: 1, page: 227, folderPath: fp, img: PE('comerciante.webp'),
      description: '<p>Requer treinamento em Conhecimento. Se fizer um teste de Ofício para sustento, recebe <strong>TO</strong> em vez de T$. Se possuir <em>Poder Monetário</em>, o limite diário de TO aumenta em +2.</p>'
    }),
    makeGearEntry({
      name: 'Ampulheta',
      preco: 45, espacos: 1, page: 227, folderPath: fp, img: G('po-de-cristal.webp'),
      description: '<p>Mede o tempo (geralmente 1 hora). Quando escolhe 10 em um teste de <strong>Ofício (alquimista)</strong>, considera o resultado do d20 como <strong>12 automático</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Aparelho de Chá',
      preco: 30, espacos: 1, page: 227, folderPath: fp, img: G('caneca.webp'),
      description: '<p>Uma vez por cena, você recebe <strong>+1d4</strong> em um teste de Diplomacia ou Enganação feito com alguém que esteja tomando chá com você.</p>',
      effects: [
        eff({
          name: 'Aparelho de Chá (+1d4 Dipl/Enga)',
          img: G('caneca.webp'),
          disabled: true,
          origin: 'Aparelho de Chá',
          description: 'Situacional (1×/cena): +1d4 em Diplomacia ou Enganação com alguém tomando chá com você.',
          changes: [
            { key: 'system.pericias.dipl.outros', mode: 2, value: '1d4' },
            { key: 'system.pericias.enga.outros', mode: 2, value: '1d4' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Astrolábio',
      preco: 90, espacos: 1, page: 227, folderPath: fp, img: MG('localizacao.webp'),
      description: '<p>Avançado instrumento de navegação estelar. Você pode usar <strong>Conhecimento</strong> no lugar de Sobrevivência para orientar-se.</p>'
    }),
    makeGearEntry({
      name: 'Armação para Mochila',
      preco: 50, espacos: 0, page: 227, folderPath: fp, img: G('mochila-de-aventureiro.webp'),
      description: '<p>Estrutura metálica acoplada à mochila de aventureiro, aumentando a capacidade de carga dela para <strong>6 espaços</strong> (em vez de 2). A ação necessária para sacar itens aumenta em um passo.</p>',
      effects: [
        eff({
          name: 'Armação para Mochila (+4 carga extra com mochila de aventureiro)',
          img: G('mochila-de-aventureiro.webp'),
          disabled: true,
          origin: 'Armação para Mochila',
          description: 'Ative quando combinada com uma mochila de aventureiro (total +6 espaços).',
          changes: [{ key: 'system.attributes.carga.bonus', mode: 2, value: '4' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Asas do Texugo',
      preco: 200, espacos: 2, page: 227, folderPath: fp, img: G('balao-goblin.webp'),
      description: '<p>Mochila kobold com asas retráteis. Gastar ação de movimento estende as asas (aumentando seu espaço em 1 categoria). Faça Atletismo para saltar (CD 15; +5 de ponto elevado): se passar, recebe deslocamento de <strong>voo 12m</strong> por 1 rodada (+1 rodada para cada 5 acima da CD), planando depois como <em>Queda Suave</em>. Enquanto voa fica vulnerável e em condição ruim para lançar magias (ignora se treinado em Pilotagem).</p>',
      effects: [
        eff({
          name: 'Asas do Texugo (Voo 12m)',
          img: G('balao-goblin.webp'),
          disabled: true,
          origin: 'Asas do Texugo',
          description: 'Ative ao passar no teste de Atletismo para saltar.',
          changes: [{ key: 'system.attributes.movement.fly.base', mode: 5, value: '12' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Bainha Adornada',
      preco: 100, espacos: 1, page: 227, folderPath: fp, img: G('joia-familia.webp'),
      description: '<p>Permite usar armas como parte de um <em>traje da corte</em> (<em>Tormenta20</em>, p. 159), participando de bailes e encontros nobres armado sem chamar atenção.</p>'
    }),
    makeGearEntry({
      name: 'Bússola',
      preco: 45, espacos: 1, page: 227, folderPath: fp, img: MG('mapear.webp'),
      description: '<p>Quando faz um teste de <strong>Sobrevivência para orientar-se</strong>, você rola dois dados e usa o melhor resultado.</p>'
    }),
    makeGearEntry({
      name: 'Cinto de Utilidades',
      preco: 50, espacos: 1, page: 227, folderPath: fp, img: G('bandoleira-de-pocoes.webp'),
      description: '<p>Enquanto estiver vestindo um cinto de utilidades, você pode sacar e guardar <strong>engenhocas</strong> como uma <strong>ação livre</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Condecoração Militar',
      preco: 0, espacos: 1, page: 227, folderPath: fp, img: G('medalhao-de-prata.webp'),
      description: '<p>Não pode ser comprada, apenas conquistada. Se estiver ostentando sua condecoração, no início de cada combate você recebe <strong>PV temporários</strong> (cumulativos com outros bônus de itens e outras condecorações) iguais a <strong>3× o patamar</strong> em que foi conquistada.</p>'
    }),
    makeGearEntry({
      name: 'Dente Falso',
      preco: 300, espacos: 0, page: 227, folderPath: fp, img: G('dente-de-dragao.webp'),
      description: '<p>Permite carregar um preparado alquímico consumível ou uma poção sem ocupar espaços e ingeri-lo como <strong>ação de movimento</strong> (quebrando e perdendo o dente falso). Máximo 1 instalado por boca.</p>'
    }),
    makeGearEntry({
      name: 'Diagrama Anatômico',
      preco: 75, espacos: 1, page: 230, folderPath: fp, img: G('livro-formulas.webp'),
      description: '<p>Quando usa <em>Ataque Furtivo</em>, você recebe <strong>+1 na margem de ameaça</strong>.</p>',
      effects: [
        eff({
          name: 'Diagrama Anatômico (+1 margem em Ataque Furtivo)',
          img: G('livro-formulas.webp'),
          disabled: true,
          origin: 'Diagrama Anatômico',
          description: 'Ative ao usar Ataque Furtivo (+1 na margem de ameaça).',
          flags: { tormenta20: { onuse: true } },
          changes: [{ key: 'criticoM', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Espelho Refletor',
      preco: 45, espacos: 1, page: 230, folderPath: fp, img: G('espelho.webp'),
      description: '<p>Uma vez por cena, gaste uma ação de movimento para fazer um teste de <strong>Ladinagem oposto a Reflexos</strong> de uma criatura em alcance curto. Se vencer, ela fica <em>desprevenida</em> contra seu próximo ataque até o fim do seu próximo turno.</p>'
    }),
    makeGearEntry({
      name: 'Estetoscópio',
      preco: 60, espacos: 1, page: 230, folderPath: fp, img: G('maleta-de-medicamentos.webp'),
      description: '<p>Gaste uma ação padrão para fazer um teste de <strong>Investigação</strong> para ajudar a si mesmo e aplicar o bônus a um teste de Cura, ou de Ladinagem (abrir fechadura ou sabotar), até o fim do seu próximo turno.</p>'
    }),
    makeGearEntry({
      name: 'Estrepes (bolsa para 3m)',
      preco: 5, espacos: 1, page: 230, folderPath: fp, img: G('espinho.webp'),
      description: '<p>Gaste uma ação padrão para cobrir um quadrado de até 3m de lado adjacente. Criaturas que pisem na área sofrem <strong>1d4 pontos de dano de perfuração</strong> e ficam <em>lentas</em> até o fim do próximo turno delas.</p>'
    }),
    makeGearEntry({
      name: 'Favor da Pessoa Amada',
      preco: 0, espacos: 1, page: 230, folderPath: fp, img: G('item-admirador.webp'),
      description: '<p>Não pode ser comprado nem fabricado, apenas conquistado por interpretação. Fornece <strong>+2 PM</strong>, cumulativo com bônus de outros itens. Deixa de funcionar se houver desavença ou decepção.</p>',
      effects: [
        eff({
          name: 'Favor da Pessoa Amada (+2 PM)',
          img: G('item-admirador.webp'),
          disabled: false,
          origin: 'Favor da Pessoa Amada',
          description: 'Concede +2 PM enquanto mantido e o vínculo permanecer intacto.',
          changes: [{ key: 'system.attributes.pm.bonus.total', mode: 2, value: '2' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Lampião de Foco',
      preco: 15, espacos: 1, page: 230, folderPath: fp, img: G('lampiao.webp'),
      description: '<p>Funciona como um lampião, mas com cobertura e pequenos espelhos que concentram a luz em um <strong>cone de 24m</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Leque',
      preco: 3, espacos: 1, page: 230, folderPath: fp, img: G('veste-de-seda.webp'),
      description: '<p>Uma vez por cena, ao fazer um teste de <strong>Vontade</strong>, você pode se abanar para usar seu <strong>Carisma</strong> em vez de Sabedoria.</p>'
    }),
    makeGearEntry({
      name: 'Livro de Métodos Anti-Nimb',
      preco: 100, espacos: 1, page: 230, folderPath: fp, img: G('colecao-de-livros.webp'),
      description: '<p>Gaste 1 minuto e 1 PM consultando o livro para substituir testes de <strong>Jogatina</strong> por testes de <strong>Conhecimento</strong> até o fim da cena (ser flagrado pode gerar retaliação em cassinos e tavernas).</p>'
    }),
    makeGearEntry({
      name: 'Lupa',
      preco: 30, espacos: 1, page: 230, folderPath: fp, img: G('luneta.webp'),
      description: '<p>Ao fazer um teste de <strong>Investigação para procurar</strong> usando uma lupa, você rola dois dados e usa o melhor resultado.</p>'
    }),
    makeGearEntry({
      name: 'Mapa',
      preco: 30, espacos: 1, page: 230, folderPath: fp, img: G('equipamento-de-viagem.webp'),
      description: '<p>Mapa de uma região específica. Fornece <strong>+5 em testes de Sobrevivência</strong> para orientar-se nessa região.</p>',
      effects: [
        eff({
          name: 'Mapa (+5 Sobrevivência para orientar-se)',
          img: G('equipamento-de-viagem.webp'),
          disabled: true,
          origin: 'Mapa',
          description: 'Ative ao orientar-se na região mapeada.',
          changes: [{ key: 'system.pericias.sobr.outros', mode: 2, value: '5' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Mecanismo de Mola',
      preco: 25, espacos: 1, page: 230, folderPath: fp, img: IM('bainha-magica.webp'),
      description: '<p>Preso ao antebraço. Comporta uma arma leve <em>ocultável</em>. Ao ativar, saca a arma como <strong>ação livre</strong> e ela recebe a qualidade <strong>surpreendente</strong> para esse ataque.</p>'
    }),
    makeGearEntry({
      name: 'Mochila Discreta',
      preco: 20, espacos: 0, page: 230, folderPath: fp, img: G('mochila.webp'),
      description: '<p>Possui compartimento oculto para 1 espaço em itens (que contam na carga), fornecendo <strong>+5 em Ladinagem</strong> para ocultá-los (cumulativo com bônus do próprio item). Deve ser vestida, mas não ocupa espaço de carga.</p>',
      effects: [
        eff({
          name: 'Mochila Discreta (+5 Ladinagem para ocultar)',
          img: G('mochila.webp'),
          disabled: true,
          origin: 'Mochila Discreta',
          description: 'Ative em testes de Ladinagem para ocultar itens no compartimento secreto.',
          changes: [{ key: 'system.pericias.ladi.outros', mode: 2, value: '5' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Prancheta',
      preco: 5, espacos: 1, page: 230, folderPath: fp, img: G('organizador-de-pergaminhos.webp'),
      description: '<p>Confere aparência imediata de autoridade. Você pode fazer testes de <strong>Nobreza para etiqueta</strong> mesmo sem ser treinado.</p>'
    }),
    makeGearEntry({
      name: 'Sinete',
      preco: 50, espacos: 1, page: 231, folderPath: fp, img: G('anel-sinete.webp'),
      description: '<p>Estojo com cera, papéis e carimbo pessoal. Reduz em <strong>–1 PM</strong> o custo das habilidades <em>Autoridade Feudal</em>, <em>Favor</em> e outras em que seu símbolo pessoal tenha peso.</p>',
      effects: [
        eff({
          name: 'Sinete (–1 PM Autoridade Feudal / Favor)',
          img: G('anel-sinete.webp'),
          disabled: true,
          origin: 'Sinete',
          description: 'Ative ao usar Autoridade Feudal, Favor ou habilidade equivalente em que seu sinete tenha peso.',
          changes: [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }]
        })
      ]
    })
  ];
}

function buildFerramentas() {
  const fpGerais = ['Itens Gerais', 'Ferramentas'];
  const fpInst = ['Itens Gerais', 'Instrumentos Musicais'];
  return [
    // === Ferramentas Gerais (6) ===
    makeGearEntry({
      name: 'Apito de Caça',
      tipo: 'ferramenta', preco: 6, espacos: 1, page: 231, folderPath: fpGerais, img: G('apito.webp'),
      description: '<p>Fornece <strong>+1 em Adestramento</strong> e permite usar <em>manejar animal</em> com um parceiro não inteligente (Int –4 ou –5) como ação livre uma vez por rodada.</p>',
      effects: [
        eff({
          name: 'Apito de Caça (+1 Adestramento)',
          img: G('apito.webp'),
          disabled: false,
          origin: 'Apito de Caça',
          changes: [{ key: 'system.pericias.ades.outros', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Baralho Marcado',
      tipo: 'ferramenta', preco: 15, espacos: 1, page: 231, folderPath: fpGerais, img: G('bolas-malabarista.webp'),
      description: '<p>Você recebe <strong>+2 em testes de Jogatina com cartas</strong>. Se rolar 1 natural, é descoberto.</p>',
      effects: [
        eff({
          name: 'Baralho Marcado (+2 Jogatina com cartas)',
          img: G('bolas-malabarista.webp'),
          disabled: true,
          origin: 'Baralho Marcado',
          description: 'Ative em testes de Jogatina com cartas.',
          changes: [{ key: 'system.pericias.joga.outros', mode: 2, value: '2' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Espelho Cirúrgico',
      tipo: 'ferramenta', preco: 12, espacos: 1, page: 231, folderPath: fpGerais, img: G('espelho.webp'),
      description: '<p>Se estiver usando um espelho cirúrgico, você não sofre a penalidade de <strong>–5 em testes de Cura em si mesmo</strong>.</p>',
      effects: [
        eff({
          name: 'Espelho Cirúrgico (+5 Cura em si mesmo)',
          img: G('espelho.webp'),
          disabled: true,
          origin: 'Espelho Cirúrgico',
          description: 'Ative apenas ao fazer testes de Cura em si mesmo (anula a penalidade padrão de –5).',
          changes: [{ key: 'system.pericias.cura.outros', mode: 2, value: '5' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Estandarte',
      tipo: 'ferramenta', preco: 15, espacos: 1, page: 231, folderPath: fpGerais, img: G('insignia-do-exercito.webp'),
      description: '<p>Empunhado com uma mão. Enquanto estiver empunhando um estandarte, seus <strong>capangas recebem +1 na Defesa e em rolagens de dano</strong>.</p>',
      effects: [
        eff({
          name: 'Estandarte (+1 Def e +1 Dano p/ capangas)',
          img: G('insignia-do-exercito.webp'),
          disabled: true,
          origin: 'Estandarte',
          description: 'Aplique nos seus capangas enquanto você empunhar o estandarte (+1 Defesa e +1 dano).',
          changes: [
            { key: 'system.attributes.defesa.outros', mode: 2, value: '1' },
            { key: 'system.modificadores.dano.geral', mode: 2, value: '1' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Estandarte Portátil',
      tipo: 'ferramenta', preco: 20, espacos: 1, page: 231, folderPath: fpGerais, img: G('insignia-milicia.webp'),
      description: '<p>Igual ao estandarte, mas usado nas costas ou preso à sela. Nas costas, impõe <strong>penalidade de armadura de –2</strong>; na montaria, conta como item vestido dela.</p>',
      effects: [
        eff({
          name: 'Estandarte Portátil (nas costas: -2 PDA)',
          img: G('insignia-milicia.webp'),
          disabled: true,
          origin: 'Estandarte Portátil',
          description: 'Ative quando preso às costas.',
          changes: [
            { key: 'system.pericias.acro.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.furt.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.ladi.outros', mode: 2, value: '-2' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Molde Pré-Fabricado',
      tipo: 'ferramenta', preco: 500, espacos: 1, page: 231, folderPath: fpGerais, img: G('instrumentos-de-oficio.webp'),
      description: '<p>Existe um molde para cada escola de magias. Diminui o tempo de fabricação de uma engenhoca que simule uma magia da respectiva escola para <strong>três dias</strong>.</p>'
    }),

    // === Instrumentos Musicais (11) ===
    makeGearEntry({
      name: 'Clarim Deheoni',
      tipo: 'ferramenta', preco: 150, espacos: 1, page: 231, folderPath: fpInst, img: G('instrumento-musical.webp'),
      description: '<p>Criaturas à sua escolha sob efeito de sua <em>Inspiração</em> recebem <strong>+1 em testes de resistência</strong>.</p>',
      effects: [
        eff({
          name: 'Clarim Deheoni (Inspiração: +1 Resistências)',
          img: G('instrumento-musical.webp'),
          disabled: true,
          origin: 'Clarim Deheoni',
          description: 'Ative em criaturas sob efeito de sua Inspiração.',
          changes: [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Cítara Heptatônica',
      tipo: 'ferramenta', preco: 250, espacos: 1, page: 231, folderPath: fpInst, img: G('alaude-elfico.webp'),
      description: '<p>Criaturas à sua escolha sob efeito de sua <em>Inspiração</em> recebem <strong>+2 na CD</strong> da primeira habilidade mágica que usarem.</p>',
      effects: [
        eff({
          name: 'Cítara Heptatônica (Inspiração: +2 CD)',
          img: G('alaude-elfico.webp'),
          disabled: true,
          origin: 'Cítara Heptatônica',
          description: 'Ative na primeira habilidade mágica sob efeito de sua Inspiração.',
          changes: [{ key: 'system.attributes.cd', mode: 2, value: '2' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Cornamusa de Doherimm',
      tipo: 'ferramenta', preco: 750, espacos: 2, page: 231, folderPath: fpInst, img: G('instrumento-musical-exotico.webp'),
      description: '<p>Vestida (exige pelo menos uma mão livre para tocar). Enquanto vestida, reduz o custo de sua <em>Inspiração</em> em <strong>–1 PM</strong>, mas você sofre <strong>–2 na Defesa</strong>.</p>',
      effects: [
        eff({
          name: 'Cornamusa de Doherimm (-2 Defesa)',
          img: G('instrumento-musical-exotico.webp'),
          disabled: true,
          origin: 'Cornamusa de Doherimm',
          description: 'Ative enquanto estiver vestindo a cornamusa.',
          changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '-2' }]
        }),
        eff({
          name: 'Cornamusa de Doherimm (–1 PM em Inspiração)',
          img: G('instrumento-musical-exotico.webp'),
          disabled: true,
          origin: 'Cornamusa de Doherimm',
          description: 'Ative ao usar Inspiração enquanto estiver vestindo a cornamusa.',
          changes: [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Flauta Sar-Allan',
      tipo: 'ferramenta', preco: 150, espacos: 1, page: 231, folderPath: fpInst, img: G('flauta-mistica.webp'),
      description: '<p>Concede <strong>+5 no teste de Atuação</strong> para usar uma Música de bardo, mas apenas contra criaturas reptilianas (cobras, nagahs, medusas, trogs etc.).</p>',
      effects: [
        eff({
          name: 'Flauta Sar-Allan (+5 Atuação vs reptilianos)',
          img: G('flauta-mistica.webp'),
          disabled: true,
          origin: 'Flauta Sar-Allan',
          description: 'Ative ao usar Música de bardo contra criaturas reptilianas.',
          changes: [{ key: 'system.pericias.atua.outros', mode: 2, value: '5' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Gaita de Foles',
      tipo: 'ferramenta', preco: 500, espacos: 1, page: 231, folderPath: fpInst, img: G('instrumento-musical-exotico.webp'),
      description: '<p>Ao usar <em>Inspiração</em>, faça um teste de <strong>Atuação (CD 20 + PM gastos)</strong>. Se passar, o bônus aumenta em <strong>+1</strong>. Se falhar, a habilidade não tem efeito, mas os PM são gastos.</p>',
      effects: [
        eff({
          name: 'Gaita de Foles (+1 Inspiração)',
          img: G('instrumento-musical-exotico.webp'),
          disabled: true,
          origin: 'Gaita de Foles',
          description: 'Situacional: após passar em Atuação (CD 20 + PM gastos), o bônus de Inspiração aumenta em +1.',
          changes: [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Lira de Casco de Tartaruga',
      tipo: 'ferramenta', preco: 300, espacos: 1, page: 231, folderPath: fpInst, img: G('alaude-elfico.webp'),
      description: '<p>Suas Músicas e magias de bardo de cura recuperam <strong>+1 PV por dado de cura</strong>.</p>',
      effects: [
        eff({
          name: 'Lira de Casco de Tartaruga (+1 PV/dado em cura)',
          img: G('alaude-elfico.webp'),
          disabled: true,
          origin: 'Lira de Casco de Tartaruga',
          description: 'Situacional: some +1 PV por dado ao usar Músicas ou magias de bardo de cura.',
          changes: []
        })
      ]
    }),
    makeGearEntry({
      name: 'Marionetes',
      tipo: 'ferramenta', preco: 90, espacos: 1, page: 231, folderPath: fpInst, img: G('bolas-malabarista.webp'),
      description: '<p>Você recebe <strong>+2</strong> no teste oposto de Atuação para usar <em>Música: Balada Fascinante</em> e <em>Fascinar em Massa</em>, e na CD de <em>Manipular</em> e <em>Manipular em Massa</em>.</p>',
      effects: [
        eff({
          name: 'Marionetes (+2 Atuação em Balada/Fascinar)',
          img: G('bolas-malabarista.webp'),
          disabled: true,
          origin: 'Marionetes',
          description: 'Ative ao usar Balada Fascinante ou Fascinar em Massa.',
          changes: [{ key: 'system.pericias.atua.outros', mode: 2, value: '2' }]
        }),
        eff({
          name: 'Marionetes (+2 CD em Manipular)',
          img: G('bolas-malabarista.webp'),
          disabled: true,
          origin: 'Marionetes',
          description: 'Ative ao usar Manipular ou Manipular em Massa.',
          changes: [{ key: 'system.attributes.cd', mode: 2, value: '2' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Pandeiro das Estradas',
      tipo: 'ferramenta', preco: 200, espacos: 1, page: 231, folderPath: fpInst, img: G('tambor-das-profundezas.webp'),
      description: '<p>Você pode gastar uma <strong>ação de movimento</strong> (em vez de padrão) para manter a concentração em uma Música de bardo que exija isso.</p>'
    }),
    makeGearEntry({
      name: 'Tamborete Marcial',
      tipo: 'ferramenta', preco: 80, espacos: 1, page: 232, folderPath: fpInst, img: G('tambor-das-profundezas.webp'),
      description: '<p>Criaturas à sua escolha sob efeito de sua <em>Inspiração</em> recebem <strong>+3m em deslocamento</strong>.</p>',
      effects: [
        eff({
          name: 'Tamborete Marcial (Inspiração: +3m deslocamento)',
          img: G('tambor-das-profundezas.webp'),
          disabled: true,
          origin: 'Tamborete Marcial',
          description: 'Ative em criaturas sob efeito de sua Inspiração.',
          changes: [{ key: 'system.attributes.movement.walk.bonus', mode: 2, value: '3' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Trombeta Tapistana',
      tipo: 'ferramenta', preco: 300, espacos: 1, page: 232, folderPath: fpInst, img: G('instrumento-musical.webp'),
      description: '<p>Quando você usa <em>Inspiração</em>, cada criatura à sua escolha sob efeito recebe uma <strong>ação de movimento extra</strong> em seu próximo turno.</p>'
    }),
    makeGearEntry({
      name: 'Violino Soprano',
      tipo: 'ferramenta', preco: 300, espacos: 1, page: 232, folderPath: fpInst, img: G('alaude-elfico.webp'),
      description: '<p>Cada criatura à sua escolha sob efeito de sua <em>Inspiração</em> recebe <strong>+1d4</strong> em seu próximo teste de perícia (exceto testes de ataque).</p>',
      effects: [
        eff({
          name: 'Violino Soprano (+1d4 próximo teste de perícia)',
          img: G('alaude-elfico.webp'),
          disabled: true,
          origin: 'Violino Soprano',
          description: 'Situacional: +1d4 no próximo teste de perícia (exceto ataques) de criatura sob Inspiração.',
          changes: [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '1d4' }]
        })
      ]
    })
  ];
}

function buildVestuario() {
  const fp = ['Itens Gerais', 'Vestuário'];
  return [
    makeGearEntry({
      name: 'Avental de Forja',
      tipo: 'vestuario', preco: 75, espacos: 1, page: 232, folderPath: fp, img: G('avental.webp'),
      description: '<p>Se estiver usando um avental de forja, você pode perder <strong>1d6 PV</strong> para receber <strong>+1 em um teste de Ofício</strong> (cumulativo com outros itens).</p>',
      effects: [
        eff({
          name: 'Avental de Forja (+1 Ofício, –1d6 PV)',
          img: G('avental.webp'),
          disabled: true,
          origin: 'Avental de Forja',
          description: 'Situacional: perca 1d6 PV para receber +1 em um teste de Ofício.',
          changes: [{ key: 'system.pericias.ofic.bonus', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Camisolão',
      tipo: 'vestuario', preco: 12, espacos: 1, page: 232, folderPath: fp, img: G('veste-de-seda.webp'),
      description: '<p>Dormir com um camisolão e nenhum outro item vestido transforma condições de descanso <em>confortáveis</em> em <em>luxuosas</em>.</p>'
    }),
    makeGearEntry({
      name: 'Capa com Dragonas',
      tipo: 'vestuario', preco: 50, espacos: 1, page: 232, folderPath: fp, img: G('manto-cerimonial.webp'),
      description: '<p>Enquanto estiver vestindo esta capa, sua armadura conta como um <strong>traje da corte</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Casaca de Apetrechos',
      tipo: 'vestuario', preco: 75, espacos: 0, page: 232, folderPath: fp, img: G('casaco-longo.webp'),
      description: '<p>Aumenta sua capacidade de carga em <strong>4 espaços</strong> (ela própria não gasta espaço). Impõe <strong>penalidade de armadura –2</strong> e não pode ser usada com armadura.</p>',
      effects: [
        eff({
          name: 'Casaca de Apetrechos (+4 carga, -2 PDA)',
          img: G('casaco-longo.webp'),
          disabled: true,
          origin: 'Casaca de Apetrechos',
          description: 'Ative quando vestida sem armadura.',
          changes: [
            { key: 'system.attributes.carga.bonus', mode: 2, value: '4' },
            { key: 'system.pericias.acro.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.furt.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.ladi.outros', mode: 2, value: '-2' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Chapéu Emplumado',
      tipo: 'vestuario', preco: 50, espacos: 1, page: 232, folderPath: fp, img: G('chapeu-arcano.webp'),
      description: '<p>Na primeira rodada de um combate, você pode gastar uma ação de movimento para saudar seus inimigos e receber <strong>1 PM temporário</strong> até o fim da cena.</p>'
    }),
    makeGearEntry({
      name: 'Elmo Leve',
      tipo: 'vestuario', preco: 15, espacos: 1, page: 232, folderPath: fp, img: G('enfeite-de-elmo.webp'),
      description: '<p>Fornece <strong>fortificação 25%</strong>, mas impõe <strong>–2 em Iniciativa e Percepção</strong> (anulado se proficiente com armaduras pesadas).</p>',
      effects: [
        eff({
          name: 'Elmo Leve (sem prof. pesada: -2 Iniciativa e Percepção)',
          img: G('enfeite-de-elmo.webp'),
          disabled: true,
          origin: 'Elmo Leve',
          description: 'Ative se não possuir proficiência com armaduras pesadas.',
          changes: [
            { key: 'system.pericias.inic.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.perc.outros', mode: 2, value: '-2' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Elmo Pesado',
      tipo: 'vestuario', preco: 200, espacos: 1, page: 232, folderPath: fp, img: G('enfeite-de-elmo.webp'),
      description: '<p>Fornece <strong>fortificação 50%</strong>, mas impõe <strong>–5 em Iniciativa e Percepção</strong> (reduzido para –2 se proficiente com armaduras pesadas).</p>',
      effects: [
        eff({
          name: 'Elmo Pesado (sem prof. pesada: -5 Iniciativa e Percepção)',
          img: G('enfeite-de-elmo.webp'),
          disabled: true,
          origin: 'Elmo Pesado',
          description: 'Ative se não possuir proficiência com armaduras pesadas (com proficiência, use –2).',
          changes: [
            { key: 'system.pericias.inic.outros', mode: 2, value: '-5' },
            { key: 'system.pericias.perc.outros', mode: 2, value: '-5' }
          ]
        }),
        eff({
          name: 'Elmo Pesado (com prof. pesada: -2 Iniciativa e Percepção)',
          img: G('enfeite-de-elmo.webp'),
          disabled: true,
          origin: 'Elmo Pesado',
          description: 'Ative se possuir proficiência com armaduras pesadas.',
          changes: [
            { key: 'system.pericias.inic.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.perc.outros', mode: 2, value: '-2' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Jaqueta de Couro',
      tipo: 'vestuario', preco: 15, espacos: 1, page: 232, folderPath: fp, img: G('traje-de-viajante.webp'),
      description: '<p>Você recebe <strong>+1 em testes de Investigação para interrogar</strong> e gasta apenas metade do dinheiro (arredondado para cima) neles.</p>',
      effects: [
        eff({
          name: 'Jaqueta de Couro (+1 Investigação para interrogar)',
          img: G('traje-de-viajante.webp'),
          disabled: true,
          origin: 'Jaqueta de Couro',
          description: 'Ative em testes de Investigação para interrogar.',
          changes: [{ key: 'system.pericias.inve.outros', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Luva de Falcoaria',
      tipo: 'vestuario', preco: 15, espacos: 1, page: 232, folderPath: fp, img: G('luva-de-pelica.webp'),
      description: '<p>Concede <strong>+2 em testes de Adestramento</strong> com pássaros e criaturas semelhantes (a critério do mestre).</p>',
      effects: [
        eff({
          name: 'Luva de Falcoaria (+2 Adestramento com aves)',
          img: G('luva-de-pelica.webp'),
          disabled: true,
          origin: 'Luva de Falcoaria',
          description: 'Ative em testes de Adestramento com aves.',
          changes: [{ key: 'system.pericias.ades.outros', mode: 2, value: '2' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Luva Magnética',
      tipo: 'vestuario', preco: 20, espacos: 1, page: 232, folderPath: fp, img: G('luva-de-ferro.webp'),
      description: '<p>A vítima de um teste de Ladinagem para punga sofre <strong>–5 no teste de Percepção</strong> para notar que foi vítima disso.</p>',
      effects: [
        eff({
          name: 'Luva Magnética (–5 Percepção na vítima)',
          img: G('luva-de-ferro.webp'),
          disabled: true,
          origin: 'Luva Magnética',
          description: 'Aplique na vítima de punga para impor –5 no teste de Percepção.',
          changes: [{ key: 'system.pericias.perc.outros', mode: 2, value: '-5' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Máscara Bucal',
      tipo: 'vestuario', preco: 3, espacos: 1, page: 232, folderPath: fp, img: G('bandana.webp'),
      description: '<p>Qualquer pessoa que veja um personagem usando uma máscara bucal deve passar em <strong>Percepção (CD 25)</strong> para ser capaz de descrevê-lo mais tarde.</p>'
    }),
    makeGearEntry({
      name: 'Máscara Completa',
      tipo: 'vestuario', preco: 15, espacos: 1, page: 232, folderPath: fp, img: G('estojo-de-disfarces.webp'),
      description: '<p>Escolha uma perícia baseada em Carisma de acordo com a forma da máscara. Concede <strong>+1 em testes dessa perícia</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Máscara de Baile',
      tipo: 'vestuario', preco: 25, espacos: 1, page: 233, folderPath: fp, img: G('traje-artista.webp'),
      description: '<p>Uma vez por cena, em um baile ou festa apropriada, você pode colocar ou trocar a máscara para <strong>repetir um teste de Diplomacia ou Enganação</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Máscara de Soldador',
      tipo: 'vestuario', preco: 50, espacos: 1, page: 233, folderPath: fp, img: G('luva-de-ferro.webp'),
      description: '<p>Quando faz um teste de Ofício, você pode fazer um teste de <strong>Percepção</strong> para ajudar a si mesmo e aplicar o bônus a esse teste.</p>'
    }),
    makeGearEntry({
      name: 'Monóculo',
      tipo: 'vestuario', preco: 50, espacos: 1, page: 233, folderPath: fp, img: IM('gema-da-luminosidade.webp'),
      description: '<p>Quando você usa a habilidade <em>Orgulho</em> em um teste de Vontade, o bônus fornecido por ela aumenta em <strong>+2</strong>.</p>',
      effects: [
        eff({
          name: 'Monóculo (Orgulho em Vontade: +2)',
          img: IM('gema-da-luminosidade.webp'),
          disabled: true,
          origin: 'Monóculo',
          description: 'Ative ao usar Orgulho em um teste de Vontade.',
          changes: [{ key: 'system.pericias.vont.outros', mode: 2, value: '2' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Óculos de Aeronauta',
      tipo: 'vestuario', preco: 15, espacos: 1, page: 233, folderPath: fp, img: IM('elmo-teletransporte.webp'),
      description: '<p>Fornece <strong>+1 em Pilotagem</strong> (cumulativo com outros bônus de itens). Usar apenas por estilo pode piorar a atitude de aeronautas em uma categoria.</p>',
      effects: [
        eff({
          name: 'Óculos de Aeronauta (+1 Pilotagem)',
          img: IM('elmo-teletransporte.webp'),
          disabled: true,
          origin: 'Óculos de Aeronauta',
          description: 'Ative enquanto vestir os óculos de aeronauta.',
          changes: [{ key: 'system.pericias.pilo.outros', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Palmar',
      tipo: 'vestuario', preco: 12, espacos: 1, page: 233, folderPath: fp, img: G('luva-de-pelica.webp'),
      description: '<p>Impede empunhar objetos com as mãos. Ao passar em um teste de <strong>Atletismo para natação</strong>, você avança seu deslocamento inteiro (em vez de metade).</p>'
    }),
    makeGearEntry({
      name: 'Peruca',
      tipo: 'vestuario', preco: 20, espacos: 1, page: 233, folderPath: fp, img: G('camisa-bufante.webp'),
      description: '<p>Permite que um personagem com Carisma menor que 0 seja considerado como tendo <strong>Carisma 0</strong> para perícias baseadas em Carisma (exceto Adestramento) durante uma cena. Manutenção exige 1 hora e T$ 10.</p>'
    }),
    makeGearEntry({
      name: 'Rondel',
      tipo: 'vestuario', preco: 150, espacos: 1, page: 233, folderPath: fp, img: G('tabardo.webp'),
      description: '<p>Discos de aço rebitados na armadura. Aumentam o bônus na Defesa da armadura em <strong>+1</strong> (cumulativo com outros itens), mas impõem <strong>–2 em testes de ataque</strong> (anulado com proficiência em armaduras pesadas).</p>',
      effects: [
        eff({
          name: 'Rondel (+1 Defesa)',
          img: G('tabardo.webp'),
          disabled: true,
          origin: 'Rondel',
          description: 'Ative enquanto vestir o rondel sobre sua armadura.',
          changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '1' }]
        }),
        eff({
          name: 'Rondel (sem prof. pesada: -2 ataque)',
          img: G('tabardo.webp'),
          disabled: true,
          origin: 'Rondel',
          description: 'Ative se não possuir proficiência com armaduras pesadas.',
          changes: [{ key: 'system.modificadores.ataque.geral', mode: 2, value: '-2' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Roupão Elegante',
      tipo: 'vestuario', preco: 150, espacos: 1, page: 233, folderPath: fp, img: G('traje-da-corte.webp'),
      description: '<p>Você recebe <strong>+5 em testes de Diplomacia</strong> dentro de uma de suas estruturas (base, negócio ou domínio). Não funciona se estiver vestindo armadura ou item que dê bônus em perícias de For, Des ou Con.</p>',
      effects: [
        eff({
          name: 'Roupão Elegante (+5 Diplomacia em sua estrutura)',
          img: G('traje-da-corte.webp'),
          disabled: true,
          origin: 'Roupão Elegante',
          description: 'Ative dentro de sua base, negócio ou domínio sem armadura.',
          changes: [{ key: 'system.pericias.dipl.outros', mode: 2, value: '5' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Rufo',
      tipo: 'vestuario', preco: 25, espacos: 1, page: 233, folderPath: fp, img: G('manto-cerimonial.webp'),
      description: '<p>Usado em conjunto com um <em>traje da corte</em>, o traje passa a fornecer <strong>+1 em Diplomacia</strong> (cumulativo com bônus do próprio traje).</p>',
      effects: [
        eff({
          name: 'Rufo (+1 Diplomacia com traje da corte)',
          img: G('manto-cerimonial.webp'),
          disabled: true,
          origin: 'Rufo',
          description: 'Ative quando combinado com traje da corte.',
          changes: [{ key: 'system.pericias.dipl.outros', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Sapatos Confortáveis',
      tipo: 'vestuario', preco: 6, espacos: 1, page: 233, folderPath: fp, img: G('botas-reforcadas.webp'),
      description: '<p>Você ignora o primeiro teste de <strong>Fortitude para marcha forçada</strong> (<em>Tormenta20</em>, p. 270) e situações semelhantes a critério do mestre.</p>'
    }),
    makeGearEntry({
      name: 'Sapatos de Salto Alto',
      tipo: 'vestuario', preco: 18, espacos: 1, page: 233, folderPath: fp, img: G('sapatos-de-camurca.webp'),
      description: '<p>Seu deslocamento é reduzido em <strong>–1,5m</strong> e você falha automaticamente em testes de Fortitude para marcha forçada. Uma vez por cena, gaste uma ação completa caminhando na frente de uma criatura para usar o poder <em>Atraente</em> contra ela pelo resto da cena (se já tiver, o bônus sobe para <strong>+5</strong>).</p>',
      effects: [
        eff({
          name: 'Sapatos de Salto Alto (-1,5m deslocamento)',
          img: G('sapatos-de-camurca.webp'),
          disabled: true,
          origin: 'Sapatos de Salto Alto',
          description: 'Ative enquanto vestir os sapatos de salto alto.',
          changes: [{ key: 'system.attributes.movement.walk.base', mode: 2, value: '-1.5' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Veste Acolchoada',
      tipo: 'vestuario', preco: 60, espacos: 1, page: 233, folderPath: fp, img: E('armadura-acolchoada.webp'),
      description: '<p>Usada sob uma armadura, aumenta sua penalidade de armadura em <strong>–2</strong>, mas reduz o <strong>multiplicador de crítico</strong> de qualquer ataque sofrido em –1 (mínimo x2).</p>',
      effects: [
        eff({
          name: 'Veste Acolchoada (-2 PDA sob armadura)',
          img: E('armadura-acolchoada.webp'),
          disabled: true,
          origin: 'Veste Acolchoada',
          description: 'Ative quando vestida sob uma armadura.',
          changes: [
            { key: 'system.pericias.acro.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.furt.outros', mode: 2, value: '-2' },
            { key: 'system.pericias.ladi.outros', mode: 2, value: '-2' }
          ]
        })
      ]
    })
  ];
}

function buildEsotericos() {
  const fp = ['Itens Gerais', 'Esotéricos'];
  return [
    makeGearEntry({
      name: 'Compasso Místico',
      tipo: 'esoterico', preco: 600, espacos: 1, page: 234, folderPath: fp, img: G('orbe-cristalina.webp'),
      description: '<p>Quando lança uma magia com efeito em área, você pode <strong>excluir um alvo</strong> da área afetada.</p>'
    }),
    makeGearEntry({
      name: 'Flauta Convocadora',
      tipo: 'esoterico', preco: 300, espacos: 1, page: 234, folderPath: fp, img: G('flauta-mistica.webp'),
      description: '<p>Quando lança uma magia que conjura capangas, você conjura <strong>um capanga adicional</strong> do mesmo tipo.</p>'
    }),
    makeGearEntry({
      name: 'Mandala Onírica',
      tipo: 'esoterico', preco: 300, espacos: 1, page: 234, folderPath: fp, img: G('seixo-de-ambar.webp'),
      description: '<p>Quando ao menos um inimigo falha no teste de Vontade de uma de suas magias, você recebe <strong>1 PM temporário</strong> (limitado pelo total de PM gasto na magia).</p>',
      effects: [
        eff({
          name: 'Mandala Onírica (+1 PM temporário)',
          img: G('seixo-de-ambar.webp'),
          disabled: true,
          origin: 'Mandala Onírica',
          description: 'Ative quando um inimigo falhar na Vontade de uma de suas magias.',
          changes: [{ key: 'system.attributes.pm.temp', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Varinha Armamentista',
      tipo: 'esoterico', preco: 600, espacos: 1, page: 234, folderPath: fp, img: G('varinha-arcana.webp'),
      description: '<p>Aumenta o bônus de dano fornecido pelo poder <em>Arcano de Batalha</em> em <strong>+2</strong>.</p>',
      effects: [
        eff({
          name: 'Varinha Armamentista (+2 dano em Arcano de Batalha)',
          img: G('varinha-arcana.webp'),
          disabled: true,
          origin: 'Varinha Armamentista',
          description: 'Ative quando aplicar Arcano de Batalha ao dano de uma magia.',
          changes: [{ key: 'system.modificadores.dano.mag', mode: 2, value: '2' }]
        })
      ]
    })
  ];
}

function buildAlquimicos() {
  const fpPrep = ['Alquímicos', 'Preparados'];
  const fpCat = ['Alquímicos', 'Catalisadores'];
  const fpVen = ['Alquímicos', 'Venenos'];
  return [
    // === Preparados (9) ===
    makeGearEntry({
      name: 'Ácido Concentrado',
      type: 'consumivel', tipo: 'alchemy', preco: 60, espacos: 0.5, page: 234, folderPath: fpPrep, img: G('acido.webp'),
      tags: ['Alquímico', 'Preparado'],
      description: '<p>Como ácido, mas o alvo sofre <strong>4d8 pontos de dano de ácido</strong> e fica <em>vulnerável</em> até o fim da cena (Reflexos CD Des reduz à metade e evita a condição).</p>'
    }),
    makeGearEntry({
      name: 'Analgésico',
      type: 'consumivel', tipo: 'alchemy', preco: 60, espacos: 0.5, page: 234, folderPath: fpPrep, img: G('balsamo-restaurador.webp'),
      tags: ['Alquímico', 'Preparado'],
      description: '<p>Ação padrão. Role <strong>2d4</strong>: esse é o máximo de PM que você poderá gastar com essa dose. Até o fim da cena (ou atingir esse máximo), sempre que sofrer dano você pode gastar <strong>1 PM</strong> para reduzir esse dano em <strong>5</strong>.</p>',
      effects: [
        eff({
          name: 'Analgésico (RD 5 — 1 PM por uso)',
          img: G('balsamo-restaurador.webp'),
          disabled: true,
          origin: 'Analgésico',
          description: 'Ative ao gastar 1 PM para reduzir dano em 5 (até o limite de 2d4 PM).',
          changes: [{ key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Estalinho Gury',
      type: 'consumivel', tipo: 'alchemy', preco: 30, espacos: 0.5, page: 234, folderPath: fpPrep, img: G('bomba.webp'),
      tags: ['Alquímico', 'Preparado'],
      description: '<p>Empunhado, ação padrão para arremessar em alcance curto. Criaturas a até 3m sofrem <strong>4d6 pontos de dano de impacto</strong> e ficam <em>surdas</em> (Fortitude CD Des reduz à metade e evita a condição).</p>'
    }),
    makeGearEntry({
      name: 'Extrato de Gelo Eterno',
      type: 'consumivel', tipo: 'alchemy', preco: 60, espacos: 0.5, page: 234, folderPath: fpPrep, img: G('gelo-eterno.webp'),
      tags: ['Alquímico', 'Preparado'],
      description: '<p>Ação padrão contra uma criatura em alcance curto. Ela sofre <strong>2d12 pontos de dano de frio</strong> e fica <em>lenta</em> por 1 rodada (Reflexos CD Des reduz à metade e evita a condição).</p>'
    }),
    makeGearEntry({
      name: 'Extrato de Oxxdon',
      type: 'consumivel', tipo: 'alchemy', preco: 180, espacos: 0.5, page: 234, folderPath: fpPrep, img: G('acido.webp'),
      tags: ['Alquímico', 'Preparado'],
      description: '<p>Ação padrão, arremesse em um quadrado de 1,5m em alcance curto. Objetos metálicos não mágicos na área são destruídos e criaturas de metal ficam <em>fatigadas</em> (mesmo imunes). Fortitude CD Des evita por item/criatura. Remover a fadiga exige 1 hora, T$ 50 e Ofício (artesão) CD 20.</p>'
    }),
    makeGearEntry({
      name: 'Frasco Abissal',
      type: 'consumivel', tipo: 'alchemy', preco: 300, espacos: 0.5, page: 234, folderPath: fpPrep, img: G('fogo-alquimico.webp'),
      tags: ['Alquímico', 'Preparado'],
      description: '<p>Proibido no Reinado. Ação padrão, alcance curto. Criaturas a até 3m sofrem <strong>6d6 pontos de dano de fogo</strong> e ficam <em>em chamas</em> (Reflexos CD Des reduz à metade e evita). As chamas causam <strong>2d6 de fogo/rodada</strong> e exigem ação completa + Reflexos CD 20 ou imersão em água para apagar.</p>'
    }),
    makeGearEntry({
      name: 'Pó de Cinza',
      type: 'consumivel', tipo: 'alchemy', preco: 5, espacos: 0.5, page: 234, folderPath: fpPrep, img: G('po-de-giz.webp'),
      tags: ['Alquímico', 'Preparado'],
      description: '<p>Lubrificante para mecanismos. Gastar uma dose fornece <strong>+5 em um teste de Ladinagem</strong> para abrir fechaduras ou sabotar (cumulativo com outros itens).</p>',
      effects: [
        eff({
          name: 'Pó de Cinza (+5 Ladinagem — abrir/sabotar)',
          img: G('po-de-giz.webp'),
          disabled: true,
          origin: 'Pó de Cinza',
          description: 'Ative ao gastar uma dose em teste de Ladinagem para abrir fechaduras ou sabotar.',
          changes: [{ key: 'system.pericias.ladi.outros', mode: 2, value: '5' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Pó do Aparecimento',
      type: 'consumivel', tipo: 'alchemy', preco: 30, espacos: 0.5, page: 234, folderPath: fpPrep, img: G('bolsa-de-po.webp'),
      tags: ['Alquímico', 'Preparado'],
      description: '<p>Ação padrão, ponto em alcance curto. Criaturas invisíveis a até 3m deixam de estar invisíveis e passam a ter apenas <em>camuflagem leve</em>. Remover o pó leva 1 minuto.</p>'
    }),
    makeGearEntry({
      name: 'Visco Persistente',
      type: 'consumivel', tipo: 'alchemy', preco: 25, espacos: 0.5, page: 234, folderPath: fpPrep, img: G('oleo.webp'),
      tags: ['Alquímico', 'Preparado'],
      description: '<p>Ação padrão, criatura em alcance curto. Ela sofre <strong>4d4 pontos de dano de ácido</strong> e fica <em>enredada</em> (Fortitude CD Des reduz à metade e evita). Soltar-se exige ação padrão e Atletismo contra a CD do visco.</p>'
    }),

    // === Catalisadores (4) ===
    makeGearEntry({
      name: 'Cristal Reflexivo',
      type: 'consumivel', tipo: 'alchemy', preco: 30, espacos: 0.5, page: 234, folderPath: fpCat, img: G('po-de-cristal.webp'),
      tags: ['Alquímico', 'Catalisador'],
      description: '<p>Quando lança uma magia de <em>adivinhação</em>, você recebe <strong>+1 na Defesa</strong> pela duração da magia.</p>',
      effects: [
        eff({
          name: 'Cristal Reflexivo (+1 Defesa — magia de adivinhação)',
          img: G('po-de-cristal.webp'),
          disabled: true,
          origin: 'Cristal Reflexivo',
          description: 'Ative pela duração de uma magia de adivinhação lançada com este catalisador.',
          changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Essência Fantasmal',
      type: 'consumivel', tipo: 'alchemy', preco: 30, espacos: 0.5, page: 235, folderPath: fpCat, img: G('essencia-mana.webp'),
      tags: ['Alquímico', 'Catalisador'],
      description: '<p>A magia ignora <strong>5 pontos da RD</strong> de todas as criaturas afetadas.</p>'
    }),
    makeGearEntry({
      name: 'Noz Saltadora',
      type: 'consumivel', tipo: 'alchemy', preco: 90, espacos: 0.5, page: 235, folderPath: fpCat, img: G('dedo-de-ente.webp'),
      tags: ['Alquímico', 'Catalisador'],
      description: '<p>Após lançar a magia, você pode se teletransportar para qualquer espaço desocupado em <strong>4,5m</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Presa de Hyninn',
      type: 'consumivel', tipo: 'alchemy', preco: 45, espacos: 0.5, page: 235, folderPath: fpCat, img: G('dente-de-dragao.webp'),
      tags: ['Alquímico', 'Catalisador'],
      description: '<p>Você recebe <strong>25% de chance de ignorar ataques e efeitos</strong> (incluindo de área) por 1 rodada.</p>'
    }),

    // === Venenos (4) ===
    makeGearEntry({
      name: 'Bolor Hemorrágico',
      type: 'consumivel', tipo: 'alchemy', preco: 60, espacos: 0.5, page: 235, folderPath: fpVen, img: G('musgo-purpura.webp'),
      tags: ['Alquímico', 'Veneno'],
      description: '<p><strong>Contato:</strong> vítima fica <em>sangrando</em> e a CD para remover essa condição aumenta em +5 (se passar: fica sangrando).</p>',
      effects: [
        eff({
          name: 'Bolor Hemorrágico (Sangrando, CD +5)',
          img: G('musgo-purpura.webp'),
          disabled: true,
          origin: 'Bolor Hemorrágico',
          description: 'Aplique na vítima: fica sangrando e a CD para estancar aumenta em +5.',
          changes: []
        })
      ]
    }),
    makeGearEntry({
      name: 'Fumaça Onírica',
      type: 'consumivel', tipo: 'alchemy', preco: 150, espacos: 0.5, page: 235, folderPath: fpVen, img: G('bomba-fumaca.webp'),
      tags: ['Alquímico', 'Veneno'],
      description: '<p><strong>Inalação (Vontade):</strong> vítima fica <em>fascinada</em> por 3 rodadas, apenas uma vez por cena (se passar: ofuscada por 1 rodada).</p>'
    }),
    makeGearEntry({
      name: 'Gás Moroso',
      type: 'consumivel', tipo: 'alchemy', preco: 60, espacos: 0.5, page: 235, folderPath: fpVen, img: G('bomba-fumaca.webp'),
      tags: ['Alquímico', 'Veneno'],
      description: '<p><strong>Inalação:</strong> vítima fica <em>vulnerável</em> (se passar: vulnerável por 1 rodada).</p>'
    }),
    makeGearEntry({
      name: 'Seiva Necrótica',
      type: 'consumivel', tipo: 'alchemy', preco: 120, espacos: 0.5, page: 235, folderPath: fpVen, img: G('veneno.webp'),
      tags: ['Alquímico', 'Veneno'],
      description: '<p><strong>Contato:</strong> perde <strong>2d6 PV por rodada durante 3 rodadas</strong> (se passar: perde 2d6 PV). PV perdidos só podem ser recuperados com efeitos mágicos de luz.</p>'
    })
  ];
}

function buildAparatos() {
  const fp = ['Itens Gerais', 'Aparatos'];
  const nota = ' <em>(Acoplado a uma engenhoca não ocupa espaço; não acoplado ocupa 1 espaço. Cada engenhoca aceita até 2 aparatos: +2 CD com um, +5 CD com dois. Fabricação: Ofício engenhoqueiro CD 20.)</em>';
  return [
    makeGearEntry({
      name: 'Captador de Luz', preco: 450, espacos: 1, page: 235, folderPath: fp, img: G('lampiao.webp'), tags: ['Aparato'],
      description: `<p>Toda cura de luz fornecida pela engenhoca aumenta em <strong>+1 por dado</strong>. Funciona apenas com engenhocas de cura de luz.${nota}</p>`,
      effects: [
        eff({
          name: 'Captador de Luz (+1/dado cura de luz)',
          img: G('lampiao.webp'),
          disabled: true,
          origin: 'Captador de Luz',
          description: 'Situacional: engenhocas de cura de luz curam +1 PV por dado.',
          changes: []
        })
      ]
    }),
    makeGearEntry({
      name: 'Comutador', preco: 300, espacos: 1, page: 235, folderPath: fp, img: PE('engenhoca.webp'), tags: ['Aparato'],
      description: `<p>Diminui o custo total dos aprimoramentos da engenhoca em <strong>–1 PM</strong>.${nota}</p>`,
      effects: [
        eff({
          name: 'Comutador (–1 PM nos aprimoramentos da engenhoca)',
          img: PE('engenhoca.webp'),
          disabled: true,
          origin: 'Comutador',
          description: 'Ative ao pagar aprimoramentos de uma engenhoca com comutador.',
          changes: [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Conversor-Alimentador', preco: 300, espacos: 1, page: 235, folderPath: fp, img: G('essencia-mana.webp'), tags: ['Aparato'],
      description: `<p>Comporta 3 doses de essência de mana (ou preparados que forneçam PM). Ao ativar a engenhoca, pode gastar um desses preparados para pagar aprimoramentos e sustentação.${nota}</p>`
    }),
    makeGearEntry({
      name: 'Engenho de Automação', preco: 600, espacos: 1, page: 235, folderPath: fp, img: PE('prototipo.webp'), tags: ['Aparato'],
      description: `<p><strong>Pré-requisito:</strong> conversor-alimentador. Uma engenhoca sustentada acoplada não conta no seu limite de magias sustentadas simultâneas (máximo 1 adicional por vez).${nota}</p>`
    }),
    makeGearEntry({
      name: 'Espera para Melhorias', preco: 150, espacos: 1, page: 235, folderPath: fp, img: PE('fabricar-item-superior.webp'), tags: ['Aparato'],
      description: `<p>Permite instalar melhorias de outros itens na engenhoca seguindo as regras e custos normais (múltiplas esperas permitidas, efeitos iguais não acumulam).${nota}</p>`
    }),
    makeGearEntry({
      name: 'Estabilizador', preco: 900, espacos: 1, page: 235, folderPath: fp, img: PE('obra-prima.webp'), tags: ['Aparato'],
      description: `<p>Aumenta a <strong>CD para resistir</strong> ao efeito da engenhoca em <strong>+2</strong>.${nota}</p>`,
      effects: [
        eff({
          name: 'Estabilizador (+2 CD da engenhoca)',
          img: PE('obra-prima.webp'),
          disabled: true,
          origin: 'Estabilizador',
          description: 'Ative ao aplicar a CD da engenhoca equipada com estabilizador.',
          changes: [{ key: 'system.attributes.cd', mode: 2, value: '2' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Estimulador de Sobrecarga', preco: 750, espacos: 1, page: 235, folderPath: fp, img: G('fogo-alquimico.webp'), tags: ['Aparato'],
      description: `<p>Aumenta o dano provocado pela engenhoca em <strong>+1 dado</strong>. Apenas em engenhocas que causam dano.${nota}</p>`,
      effects: [
        eff({
          name: 'Estimulador de Sobrecarga (+1 dado de dano)',
          img: G('fogo-alquimico.webp'),
          disabled: true,
          origin: 'Estimulador de Sobrecarga',
          description: 'Situacional: aumenta em +1 dado o dano provocado por engenhocas de dano.',
          changes: []
        })
      ]
    }),
    makeGearEntry({
      name: 'Gatilho de Corda', preco: 1500, espacos: 1, page: 235, folderPath: fp, img: G('corda.webp'), tags: ['Aparato'],
      description: `<p>Apenas para engenhocas de ação padrão: permite ativar com <strong>ação de movimento</strong>. Depois exige <strong>ação completa</strong> para dar corda antes de ativar novamente.${nota}</p>`
    }),
    makeGearEntry({
      name: 'Giroscópio', preco: 450, espacos: 1, page: 236, folderPath: fp, img: G('engrenagens.webp'), tags: ['Aparato'],
      description: `<p>Você não aplica sua penalidade de armadura <em>por armadura</em> nos testes de ativação da engenhoca.${nota}</p>`
    }),
    makeGearEntry({
      name: 'Ligação de Convergência', preco: 300, espacos: 1, page: 236, folderPath: fp, img: G('algemas.webp'), tags: ['Aparato'],
      description: `<p>Acoplado a duas engenhocas, que contam como uma só para o limite mantido. Ativar uma impede ativar a outra na mesma cena (em cenas seguintes, ativa a outra e dissipa efeito anterior ainda ativo).${nota}</p>`
    }),
    makeGearEntry({
      name: 'Remontagem de Portabilidade', preco: 300, espacos: 1, page: 236, folderPath: fp, img: G('mochila-de-aventureiro.webp'), tags: ['Aparato'],
      description: `<p>Une a engenhoca a um item de vestuário: não ocupa espaço nem conta no limite de itens vestidos (fica visivelmente acoplada). Limite de 1 engenhoca assim por vez.${nota}</p>`
    }),
    makeGearEntry({
      name: 'Sequenciador de Ativação', preco: 600, espacos: 1, page: 236, folderPath: fp, img: PE('engenhosidade.webp'), tags: ['Aparato'],
      description: `<p>Acoplado a três engenhocas. Uma vez por cena, gaste uma <strong>ação completa</strong> para ativar: no início de cada um dos seus próximos turnos, uma das três é ativada como <strong>ação livre</strong> em ordem predefinida (falha encerra a sequência).${nota}</p>`
    }),
    makeGearEntry({
      name: 'Sistema de Refrigeração', preco: 900, espacos: 1, page: 236, folderPath: fp, img: G('gelo-eterno.webp'), tags: ['Aparato'],
      description: `<p>Uma vez por dia, gaste uma <strong>ação completa e 1 PM</strong> para resfriar a engenhoca, reduzindo sua CD de ativação em <strong>–5</strong>.${nota}</p>`
    }),
    makeGearEntry({
      name: 'Supressor de Segurança', preco: 300, espacos: 1, page: 236, folderPath: fp, img: E('escudo-leve.webp'), tags: ['Aparato'],
      description: `<p>Uma vez por cena, a engenhoca <strong>não enguiça</strong> em uma falha no teste de ativação (não ativa, mas a CD não sobe).${nota}</p>`
    }),
    makeGearEntry({
      name: 'Transformador Místico', preco: 600, espacos: 1, page: 236, folderPath: fp, img: G('orbe-cristalina.webp'), tags: ['Aparato'],
      description: `<p>Permite acoplar um item <strong>esotérico</strong> à engenhoca (1 hora para acoplar/remover), aplicando seus benefícios sem precisar empunhá-lo.${nota}</p>`
    })
  ];
}

function buildAlimentacao() {
  const fpPratos = ['Alimentação', 'Pratos Especiais'];
  const fpBeb = ['Alimentação', 'Bebidas'];
  return [
    // === Pratos Especiais (3) ===
    makeGearEntry({
      name: 'Baga Celeste Cozida',
      type: 'consumivel', tipo: 'food', preco: 15, espacos: 0, page: 236, folderPath: fpPratos, img: G('gorro-de-ervas.webp'),
      tags: ['Alimentação', 'Prato Especial'],
      description: '<p>Todo dano de queda que você sofre é reduzido em <strong>–1d6</strong>.</p>',
      effects: [
        eff({
          name: 'Baga Celeste Cozida (–1d6 dano de queda)',
          img: G('gorro-de-ervas.webp'),
          disabled: true,
          origin: 'Baga Celeste Cozida',
          description: 'Situacional: reduz qualquer dano de queda sofrido em 1d6.',
          changes: []
        })
      ]
    }),
    makeGearEntry({
      name: 'Cozido de Pimenta',
      type: 'consumivel', tipo: 'food', preco: 10, espacos: 0, page: 236, folderPath: fpPratos, img: G('sopa-peixe.webp'),
      tags: ['Alimentação', 'Prato Especial'],
      description: '<p>Fornece <strong>+1 em Fortitude</strong> (cumulativo com bônus de outros itens).</p>',
      effects: [
        eff({
          name: 'Cozido de Pimenta (+1 Fortitude)',
          img: G('sopa-peixe.webp'),
          disabled: true,
          origin: 'Cozido de Pimenta',
          description: 'Ative enquanto estiver sob o efeito do cozido de pimenta.',
          changes: [{ key: 'system.pericias.fort.outros', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Manjar de Sombras',
      type: 'consumivel', tipo: 'food', preco: 20, espacos: 0, page: 236, folderPath: fpPratos, img: G('refeicao-comum.webp'),
      tags: ['Alimentação', 'Prato Especial'],
      description: '<p>Você ignora os próximos <strong>10 pontos de dano de trevas</strong> que sofrer.</p>'
    }),

    // === Bebidas (11) ===
    makeGearEntry({
      name: 'Baba de Troll',
      type: 'consumivel', tipo: 'food', preco: 30, espacos: 0.5, page: 236, folderPath: fpBeb, img: G('odre.webp'),
      tags: ['Alimentação', 'Bebida'],
      description: '<p>Bebida não alcoólica (não exige Fortitude). Fornece <strong>+1d4 em um teste</strong> à sua escolha até o fim do dia.</p>',
      effects: [
        eff({
          name: 'Baba de Troll (+1d4 em um teste)',
          img: G('odre.webp'),
          disabled: true,
          origin: 'Baba de Troll',
          description: 'Situacional (até o fim do dia): +1d4 em um teste à sua escolha.',
          changes: [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '1d4' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Barba Queimada',
      type: 'consumivel', tipo: 'food', preco: 45, espacos: 0.5, page: 236, folderPath: fpBeb, img: G('caneca.webp'),
      tags: ['Alimentação', 'Bebida'],
      description: '<p>Cerveja anã forte. Fornece <strong>redução de dano 2</strong> por 1 dia. <strong>CD 20</strong> (Fortitude).</p>',
      effects: [
        eff({
          name: 'Barba Queimada (RD 2)',
          img: G('caneca.webp'),
          disabled: true,
          origin: 'Barba Queimada',
          description: 'Ative após consumir (dura 1 dia).',
          changes: [{ key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '2' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Cerveja Deheoni',
      type: 'consumivel', tipo: 'food', preco: 15, espacos: 0.5, page: 236, folderPath: fpBeb, img: G('caneca.webp'),
      tags: ['Alimentação', 'Bebida'],
      description: '<p>Fornece <strong>+1 em testes de resistência</strong> por 1 dia. <strong>CD 15</strong> (Fortitude).</p>',
      effects: [
        eff({
          name: 'Cerveja Deheoni (+1 Resistências)',
          img: G('caneca.webp'),
          disabled: true,
          origin: 'Cerveja Deheoni',
          description: 'Ative após consumir (dura 1 dia).',
          changes: [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Dilínio',
      type: 'consumivel', tipo: 'food', preco: 600, espacos: 0.5, page: 237, folderPath: fpBeb, img: G('gorad-quente.webp'),
      tags: ['Alimentação', 'Bebida'],
      description: '<p>Seu <strong>limite de gasto de PM aumenta em +1</strong> por 1 dia. <strong>CD 20</strong> (Fortitude). Não pode ser fabricado.</p>',
      effects: [
        eff({
          name: 'Dilínio (+1 limite de gasto de PM)',
          img: G('gorad-quente.webp'),
          disabled: true,
          origin: 'Dilínio',
          description: 'Situacional (1 dia; CD 20 Fortitude): limite de gasto de PM aumenta em +1.',
          changes: []
        })
      ]
    }),
    makeGearEntry({
      name: 'Grogue Negro',
      type: 'consumivel', tipo: 'food', preco: 15, espacos: 0.5, page: 237, folderPath: fpBeb, img: G('bebida-comum.webp'),
      tags: ['Alimentação', 'Bebida'],
      description: '<p>Quando você usa <em>Audácia</em>, o bônus aumenta em <strong>+1</strong> por 1 dia. <strong>CD 15</strong> (Fortitude).</p>',
      effects: [
        eff({
          name: 'Grogue Negro (+1 em Audácia)',
          img: G('bebida-comum.webp'),
          disabled: true,
          origin: 'Grogue Negro',
          description: 'Situacional (1 dia; CD 15 Fortitude): +1 adicional ao usar Audácia.',
          changes: [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Grogue Rubro',
      type: 'consumivel', tipo: 'food', preco: 45, espacos: 0.5, page: 237, folderPath: fpBeb, img: G('fogo-alquimico.webp'),
      tags: ['Alimentação', 'Bebida'],
      description: '<p>Você pode usar <em>Audácia</em> para <strong>testes de ataque</strong> por 1 dia. <strong>CD 20</strong> (Fortitude).</p>'
    }),
    makeGearEntry({
      name: 'Hidromel Uivante',
      type: 'consumivel', tipo: 'food', preco: 21, espacos: 0.5, page: 237, folderPath: fpBeb, img: G('caneca.webp'),
      tags: ['Alimentação', 'Bebida'],
      description: '<p>Fornece <strong>+2 em rolagens de dano corpo a corpo</strong> por 1 dia. <strong>CD 20</strong> (Fortitude).</p>',
      effects: [
        eff({
          name: 'Hidromel Uivante (+2 dano corpo a corpo)',
          img: G('caneca.webp'),
          disabled: true,
          origin: 'Hidromel Uivante',
          description: 'Ative após consumir (dura 1 dia).',
          changes: [{ key: 'system.modificadores.dano.cac', mode: 2, value: '2' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Licor Feérico',
      type: 'consumivel', tipo: 'food', preco: 450, espacos: 0.5, page: 237, folderPath: fpBeb, img: G('elixir-do-amor.webp'),
      tags: ['Alimentação', 'Bebida'],
      description: '<p>Escolha uma habilidade. O custo para ativar essa habilidade diminui em <strong>–1 PM</strong> por 1 dia. <strong>CD 25</strong> (Fortitude).</p>',
      effects: [
        eff({
          name: 'Licor Feérico (–1 PM em habilidade escolhida)',
          img: G('elixir-do-amor.webp'),
          disabled: true,
          origin: 'Licor Feérico',
          description: 'Ative ao usar a habilidade escolhida (dura 1 dia).',
          changes: [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Sidra Ahleniense',
      type: 'consumivel', tipo: 'food', preco: 45, espacos: 0.5, page: 237, folderPath: fpBeb, img: IM('pocao.webp'),
      tags: ['Alimentação', 'Bebida'],
      description: '<p>Fornece <strong>+2 em testes de perícias originalmente baseadas em Carisma</strong> por 1 dia. <strong>CD 15</strong> (Fortitude).</p>',
      effects: [
        eff({
          name: 'Sidra Ahleniense (+2 perícias de Carisma)',
          img: IM('pocao.webp'),
          disabled: true,
          origin: 'Sidra Ahleniense',
          description: 'Ative após consumir (dura 1 dia): +2 em Adestramento, Atuação, Diplomacia, Enganação, Intimidação e Jogatina.',
          changes: [
            { key: 'system.pericias.ades.outros', mode: 2, value: '2' },
            { key: 'system.pericias.atua.outros', mode: 2, value: '2' },
            { key: 'system.pericias.dipl.outros', mode: 2, value: '2' },
            { key: 'system.pericias.enga.outros', mode: 2, value: '2' },
            { key: 'system.pericias.inti.outros', mode: 2, value: '2' },
            { key: 'system.pericias.joga.outros', mode: 2, value: '2' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Vinho Pruss',
      type: 'consumivel', tipo: 'food', preco: 60, espacos: 0.5, page: 237, folderPath: fpBeb, img: IM('pocao-oleo.webp'),
      tags: ['Alimentação', 'Bebida'],
      description: '<p>Fornece <strong>3 PM temporários</strong> por 1 dia. <strong>CD 15</strong> (Fortitude).</p>',
      effects: [
        eff({
          name: 'Vinho Pruss (+3 PM temporários)',
          img: IM('pocao-oleo.webp'),
          disabled: true,
          origin: 'Vinho Pruss',
          description: 'Ative após consumir (dura 1 dia).',
          changes: [{ key: 'system.attributes.pm.temp', mode: 2, value: '3' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Vinho Élfico',
      type: 'consumivel', tipo: 'food', preco: 90, espacos: 0.5, page: 237, folderPath: fpBeb, img: G('agua-benta.webp'),
      tags: ['Alimentação', 'Bebida'],
      description: '<p>Fornece <strong>+1 na CD para resistir a suas habilidades</strong> por 1 dia. <strong>CD 20</strong> (Fortitude).</p>',
      effects: [
        eff({
          name: 'Vinho Élfico (+1 CD de habilidades)',
          img: G('agua-benta.webp'),
          disabled: true,
          origin: 'Vinho Élfico',
          description: 'Ative após consumir (dura 1 dia).',
          changes: [{ key: 'system.attributes.cd', mode: 2, value: '1' }]
        })
      ]
    })
  ];
}

function buildAnimais() {
  const fp = ['Itens Gerais', 'Animais'];
  return [
    makeGearEntry({
      name: 'Armadura de Montaria Leve',
      tipo: 'animal', preco: 600, espacos: 2, page: 237, folderPath: fp, img: G('sela.webp'),
      description: '<p>Deve ser vestida pela montaria. Aumenta um bônus numérico fornecido por ela em <strong>+1</strong> (se fixo) ou em <strong>um passo</strong> (se rolado).</p>',
      effects: [
        eff({
          name: 'Armadura de Montaria Leve (+1 bônus da montaria)',
          img: G('sela.webp'),
          disabled: true,
          origin: 'Armadura de Montaria Leve',
          description: 'Situacional: aumenta um bônus numérico fixo da montaria em +1 (ou em um passo, se rolado).',
          changes: []
        })
      ]
    }),
    makeGearEntry({
      name: 'Armadura de Montaria Pesada',
      tipo: 'animal', preco: 3000, espacos: 5, page: 238, folderPath: fp, img: G('sela.webp'),
      description: '<p>Como a armadura leve, mas aumenta o bônus em <strong>+2</strong> ou em <strong>dois passos</strong>. Reduz o deslocamento da montaria em <strong>–3m</strong>. Montarias voadoras não podem usar armaduras pesadas.</p>',
      effects: [
        eff({
          name: 'Armadura de Montaria Pesada (–3m deslocamento)',
          img: G('sela.webp'),
          disabled: true,
          origin: 'Armadura de Montaria Pesada',
          description: 'Ative na montaria que estiver vestindo esta armadura.',
          changes: [{ key: 'system.attributes.movement.walk.bonus', mode: 2, value: '-3' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Arreios Namalkahnianos',
      tipo: 'animal', preco: 50, espacos: 1, page: 237, folderPath: fp, img: IM('ferraduras-da-velocidade.webp'),
      description: '<p>Contam como item vestido do animal de tração e aumentam o deslocamento de um veículo puxado em <strong>+3m</strong>.</p>',
      effects: [
        eff({
          name: 'Arreios Namalkahnianos (+3m deslocamento do veículo)',
          img: IM('ferraduras-da-velocidade.webp'),
          disabled: true,
          origin: 'Arreios Namalkahnianos',
          description: 'Ative quando puxando um veículo.',
          changes: [{ key: 'system.attributes.movement.walk.bonus', mode: 2, value: '3' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Caparazão',
      tipo: 'animal', preco: 75, espacos: 1, page: 238, folderPath: fp, img: G('tabardo.webp'),
      description: '<p>Uma montaria vestindo um caparazão fornece <strong>+1 em Diplomacia e Intimidação</strong> (além de seus benefícios usuais).</p>',
      effects: [
        eff({
          name: 'Caparazão (+1 Diplomacia e Intimidação)',
          img: G('tabardo.webp'),
          disabled: true,
          origin: 'Caparazão',
          description: 'Ative quando sua montaria estiver vestindo um caparazão.',
          changes: [
            { key: 'system.pericias.dipl.outros', mode: 2, value: '1' },
            { key: 'system.pericias.inti.outros', mode: 2, value: '1' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Estribos',
      tipo: 'animal', preco: 60, espacos: 1, page: 238, folderPath: fp, img: G('sela.webp'),
      description: '<p>Deve ser vestido pela montaria. Ao fazer uma <strong>investida montada</strong>, você causa <strong>+1d8 pontos de dano</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Ornamento',
      tipo: 'animal', preco: 50, espacos: 1, page: 238, folderPath: fp, img: G('enfeite-de-elmo.webp'),
      description: '<p>Uma vez por cena, montado e treinado em Cavalgar, você pode se exibir com sua montaria para receber <strong>+1d4 em um teste de perícia baseada em Carisma</strong>.</p>'
    })
  ];
}

function buildServicos() {
  const fpOut = ['Serviços', 'Outros Serviços'];
  const fpMerc = ['Serviços', 'Mercenários'];
  const merc = (name, desc, preco, img = G('parceiros.webp')) => makeGearEntry({
    name,
    tipo: 'servico',
    preco,
    espacos: 0,
    page: 238,
    folderPath: fpMerc,
    img,
    tags: ['Serviço', 'Mercenário'],
    description: `<p>${desc}</p><p><em>Contratação por uma cena (aventura inteira pelo triplo do preço, a critério do mestre). Conta no limite de parceiros.</em></p>`
  });

  return [
    // === Outros Serviços (6) ===
    makeGearEntry({
      name: 'Banho Quente', tipo: 'servico', preco: 10, espacos: 0, page: 239, folderPath: fpOut, img: G('balsamo-restaurador.webp'), tags: ['Serviço'],
      description: '<p>Você recebe <strong>+1d6 em seu próximo teste de resistência</strong> feito até o fim do próximo dia (cumulativo com bônus de outros itens).</p>',
      effects: [
        eff({
          name: 'Banho Quente (+1d6 próxima resistência)',
          img: G('balsamo-restaurador.webp'),
          disabled: true,
          origin: 'Banho Quente',
          description: 'Situacional: +1d6 no próximo teste de resistência até o fim do próximo dia.',
          changes: [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '1d6' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Bigode Encerado', tipo: 'servico', preco: 20, espacos: 0, page: 239, folderPath: fpOut, img: G('cosmetico.webp'), tags: ['Serviço'],
      description: '<p>Dura 1 dia. A primeira criatura inteligente (Int –3 ou maior) que usar um efeito que exija teste de Vontade contra você em uma cena deve passar em <strong>Vontade (CD Car)</strong> ou perde sua ação (uma vez por cena). Ofício (barbeiro) faz em 1h por T$ 2.</p>'
    }),
    makeGearEntry({
      name: 'Instrução Marcial', tipo: 'servico', preco: 300, espacos: 0, page: 239, folderPath: fpOut, img: G('insignia-do-exercito.webp'), tags: ['Serviço'],
      description: '<p>Role <strong>1d4</strong> para ganhar essa quantidade em d4 de auxílio. Até o fim da aventura, pode gastar 1d4 e somar a um <strong>teste de ataque</strong> (cumulativo com outros itens).</p>'
    }),
    makeGearEntry({
      name: 'Maquiagem Profissional', tipo: 'servico', preco: 30, espacos: 0, page: 239, folderPath: fpOut, img: G('estojo-de-disfarces.webp'), tags: ['Serviço'],
      description: '<p>Dura 1 dia. No seu primeiro teste de <strong>Diplomacia para mudar atitude</strong> em cada cena, role dois dados e use o melhor.</p>'
    }),
    makeGearEntry({
      name: 'Ópera', tipo: 'servico', preco: 200, espacos: 0, page: 239, folderPath: fpOut, img: G('traje-artista.webp'), tags: ['Serviço'],
      description: '<p>Se você for treinado em <strong>Atuação ou Conhecimento</strong>, seu total de PM aumenta em <strong>+1d4</strong> até o fim da aventura.</p>',
      effects: [
        eff({
          name: 'Ópera (+1d4 PM até o fim da aventura)',
          img: G('traje-artista.webp'),
          disabled: true,
          origin: 'Ópera',
          description: 'Situacional (treinado em Atuação ou Conhecimento): role 1d4 e some ao total de PM até o fim da aventura.',
          changes: []
        })
      ]
    }),
    makeGearEntry({
      name: 'Sarau Informativo', tipo: 'servico', preco: 150, espacos: 0, page: 239, folderPath: fpOut, img: G('colecao-de-livros.webp'), tags: ['Serviço'],
      description: '<p>Role <strong>1d4</strong> para ganhar essa quantidade em d4 de auxílio. Até o fim da aventura, pode gastar 1d4 e somar a um teste de <strong>Conhecimento ou Nobreza</strong> (cumulativo com outros itens).</p>'
    }),

    // === Mercenários (16) ===
    merc('Alquimista de Batalha', 'Artesão especializado em preparados alquímicos. <strong>Destruidor veterano.</strong>', 150, AM('goblin-engenhoqueiro.png')),
    merc('Aprendiz de Guilda', 'Auxiliar treinado em ofício. <strong>Ajudante (Conhecimento e Ofício) iniciante.</strong>', 30, CL('inventor.webp')),
    merc('Aprendiz de Mago', 'Estudioso das artes arcanas. <strong>Magivocador iniciante.</strong>', 30, CL('arcanista.webp')),
    merc('Arauto', 'Servo treinado para anunciá-lo solenemente. <strong>Ajudante (Diplomacia, Intuição e Nobreza) veterano.</strong>', 150, CL('nobre.webp')),
    merc('Arqueiros', 'Grupamento de arqueiros (requer treinamento em Guerra). <strong>Unidade de arqueiros veterana (capangas).</strong>', 300, E('arco-longo.webp')),
    merc('Besteiro', 'Combatente especializado em armas de disparo. <strong>Atirador iniciante.</strong>', 30, E('besta-pesada.webp')),
    merc('Bando de Aldeões', 'Grupo de camponeses com armas improvisadas (requer treinamento em Guerra). <strong>Turba de camponeses iniciante (capangas).</strong>', 90, AM('bandido.png')),
    merc('Batedor', 'Guia atento acostumado com os ermos. <strong>Vigilante veterano.</strong>', 150, CL('cacador.webp')),
    merc('Bibliotecário Místico', 'Entusiasta de magia com tomos e pergaminhos. <strong>Adepto veterano.</strong>', 150, G('grimorio.webp')),
    merc('Conselheiro', 'Estudioso de diversos assuntos. <strong>Ajudante (Conhecimento, Misticismo e Nobreza) veterano.</strong>', 150, G('tomo-hermetico.webp')),
    merc('Guarda-Costas', 'Mercenário focado em proteção. <strong>Guardião iniciante.</strong>', 30, AM('guarda-de-cidade.png')),
    merc('Herbalista', 'Conhecedor de ervas e unguentos. <strong>Médico iniciante.</strong>', 30, CL('druida.webp')),
    merc('Homem de Armas', 'Soldado treinado em combate corpo a corpo. <strong>Fortão iniciante.</strong>', 30, CL('guerreiro.webp')),
    merc('Irregulares', 'Soldados irregulares (requer treinamento em Guerra). <strong>Pelotão de infantaria veterano (capangas).</strong>', 300, AM('falange.png')),
    merc('Matador', 'Assassino de aluguel, discreto e letal. <strong>Assassino veterano.</strong>', 150, CL('ladino.webp')),
    merc('Sombra', 'Especialista em discrição e segredos. <strong>Ajudante (Enganação, Furtividade e Investigação) veterano.</strong>', 150, AM('sombra-dos-goblinoides.png'))
  ];
}

function buildMelhorias() {
  const fp = ['Melhorias'];
  const mel = (name, page, img, description, effects = []) => makeGearEntry({
    name,
    type: 'equipamento',
    tipo: 'geral',
    preco: 0,
    espacos: 0,
    page,
    folderPath: fp,
    img,
    tags: ['Melhoria'],
    description,
    effects
  });

  return [
    mel('Balístico', 239, E('escudo-pesado.webp'), '<p><strong>Categoria:</strong> Escudos. <strong>Pré-requisito:</strong> reforçado. Comporta 2 balas (recarregar: ação completa). Ao atacar com o escudo, pode gastar 1 bala para causar <strong>+2d6 de dano</strong>.</p>'),
    mel('Brasonado', 239, G('anel-sinete.webp'), '<p><strong>Categoria:</strong> Ferramentas e vestuário (não pode ser discreto). No primeiro teste de Diplomacia para mudar atitude na cena, pode substituí-lo por outra perícia beneficiada pelo item (com quem admira ostentação).</p>'),
    mel('Deslumbrante', 239, G('joia-familia.webp'), '<p><strong>Categoria:</strong> Armaduras e vestuários (também listado como aplicável a qualquer categoria na Tabela 3-5). <strong>Pré-requisito:</strong> banhado a ouro ou cravejado de gemas. A <strong>CD para resistir às suas habilidades baseadas em Carisma</strong> aumenta em <strong>+1</strong>.</p>', [
      eff({
        name: 'Melhoria Deslumbrante (+1 CD de habilidades de Carisma)',
        img: G('joia-familia.webp'),
        disabled: true,
        origin: 'Deslumbrante',
        description: 'Ative ao usar habilidades baseadas em Carisma.',
        changes: [{ key: 'system.attributes.cd', mode: 2, value: '1' }]
      })
    ]),
    mel('Farpada', 239, E('espada-longa.webp'), '<p><strong>Categoria:</strong> Armas de corte ou perfuração. <strong>Pré-requisito:</strong> cruel. Acertos críticos deixam a vítima <em>sangrando</em> e impõem <strong>–5 em Constituição</strong> para remover essa condição até o fim da cena.</p>', [
      eff({
        name: 'Melhoria Farpada (Crítico: sangrando e –5 Con)',
        img: E('espada-longa.webp'),
        disabled: true,
        origin: 'Farpada',
        description: 'Aplique no alvo após acerto crítico: deixa sangrando e impõe –5 em testes de Constituição para estancar.',
        changes: [],
        statuses: ['sangrando']
      })
    ]),
    mel('Fósforo', 239, E('flechas.webp'), '<p><strong>Categoria:</strong> Munições. O dano da munição diminui em um passo, mas atingir o alvo o deixa <em>ofuscado</em> por 1 rodada.</p>'),
    mel('Guarda', 239, E('florete.webp'), '<p><strong>Categoria:</strong> Armas corpo a corpo. Fornece <strong>+1 na Defesa e em testes contra manobras</strong>.</p>', [
      eff({
        name: 'Melhoria Guarda (+1 Defesa)',
        img: E('florete.webp'),
        disabled: true,
        origin: 'Guarda',
        description: 'Ative ao empunhar arma corpo a corpo com a melhoria Guarda.',
        changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '1' }]
      })
    ]),
    mel('Incendiária', 239, G('fogo-alquimico.webp'), '<p><strong>Categoria:</strong> Munições. Causa <strong>+1 ponto de dano de fogo</strong> e, se acertar por 5 ou mais, deixa o alvo <em>em chamas</em>.</p>'),
    mel('Injetora', 240, G('balsamo-restaurador.webp'), '<p><strong>Categoria:</strong> Armaduras e escudos (armaduras). Comporta 1 dose de preparado ou poção (carregar: ação completa). Gastar <strong>ação de movimento</strong> aciona o mecanismo para ingeri-la.</p>'),
    mel('Potencializador', 240, G('orbe-cristalina.webp'), '<p><strong>Categoria:</strong> Esotéricos. <strong>Pré-requisito:</strong> canalizador. O máximo de PM que você pode gastar em magias aumenta em <strong>+2</strong>.</p>', [
      eff({
        name: 'Melhoria Potencializador (+2 limite de PM em magias)',
        img: G('orbe-cristalina.webp'),
        disabled: true,
        origin: 'Potencializador',
        description: 'Situacional: aumenta em +2 o limite máximo de PM que você pode gastar em magias.',
        changes: []
      })
    ]),
    mel('Pressurizada', 240, E('martelo-de-guerra.webp'), '<p><strong>Categoria:</strong> Armas corpo a corpo de impacto e armas de fogo. Gaste uma <strong>ação completa</strong> para pressurizar; no próximo ataque, recebe <strong>+2 em ataque e dano</strong>.</p>', [
      eff({
        name: 'Melhoria Pressurizada (+2 ataque e dano)',
        img: E('martelo-de-guerra.webp'),
        disabled: true,
        origin: 'Pressurizada',
        description: 'Ative no ataque realizado com a arma pressurizada.',
        changes: [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' },
          { key: 'system.modificadores.dano.geral', mode: 2, value: '2' }
        ]
      })
    ]),
    mel('Prudente', 240, E('armadura-completa.webp'), '<p><strong>Categoria:</strong> Armaduras. Com a regra opcional <em>Falhas Críticas</em> (p. 300), uma vez por dia pode rolar duas vezes na Tabela 4-6 e escolher o resultado preferido.</p>'),
    mel('Usado', 240, G('traje-de-viajante.webp'), '<p><strong>Categoria:</strong> Ferramentas e vestuário (adquirido apenas de segunda mão). Uma vez por dia, pode rolar novamente um <strong>1 natural</strong> em um teste de perícia com o item.</p>')
  ];
}

function buildCapangas() {
  const fp = ['Capangas'];
  const cap = (name, desc, img = G('parceiros.webp'), effects = []) => makeGearEntry({
    name,
    type: 'equipamento',
    tipo: 'geral',
    preco: 0,
    espacos: 0,
    page: 241,
    folderPath: fp,
    img,
    tags: ['Capanga'],
    description: `${desc}<p><em>Regras de capangas (pp. 240–241): posicionar = ação completa (alcance curto); mover = ação de movimento; dano automático adjacente = ação padrão (1×/rodada). Têm 1 PV, falham em testes opostos e contam como 1 parceiro.</em></p>`,
    effects
  });

  return [
    cap('Bando Duyshidakk', '<p><strong>Iniciante:</strong> 5 duyshidakk (desl. 9m, Def 15, dano 1d6+1 corte cada).<br><strong>Veterano:</strong> 6 duyshidakk infantes.<br><strong>Mestre:</strong> 7 duyshidakk, dano 2d4+2 corte.</p>', AM('hobgoblin-soldado.png')),
    cap('Esqueletos Animados', '<p><strong>Iniciante:</strong> 4 esqueletos (desl. 9m, Def 18, dano 1d6+1 corte cada).<br><strong>Veterano:</strong> 5 esqueletos, RD corte, frio e perfuração 5.<br><strong>Mestre:</strong> 6 esqueletos, dano 1d8+2 corte.</p>', AM('esqueleto.png')),
    cap('Pelotão de Infantaria', '<p><strong>Iniciante:</strong> 4 infantes (desl. 9m, Def 16, dano 2d4+1 corte cada).<br><strong>Veterano:</strong> 5 infantes.<br><strong>Mestre:</strong> 6 infantes, Def 18.</p>', AM('sargento-da-guarda.png')),
    cap('Tripulação', '<p><strong>Iniciante:</strong> 4 tripulantes (desl. 9m, Def 14, dano 1d6 corte cada; <strong>+1 Pilotagem</strong>).<br><strong>Veterano:</strong> 5 tripulantes; <strong>+2 Pilotagem</strong>.<br><strong>Mestre:</strong> 6 tripulantes, dano 1d8; <strong>+5 Pilotagem</strong>.</p>', CL('bucaneiro.webp'), [
      eff({
        name: 'Tripulação Iniciante (+1 Pilotagem)',
        img: G('veleiro.webp'),
        disabled: true,
        origin: 'Tripulação',
        description: 'Ative quando contar com uma Tripulação Iniciante.',
        changes: [{ key: 'system.pericias.pilo.outros', mode: 2, value: '1' }]
      }),
      eff({
        name: 'Tripulação Veterana (+2 Pilotagem)',
        img: G('veleiro.webp'),
        disabled: true,
        origin: 'Tripulação',
        description: 'Ative quando contar com uma Tripulação Veterana.',
        changes: [{ key: 'system.pericias.pilo.outros', mode: 2, value: '2' }]
      }),
      eff({
        name: 'Tripulação Mestre (+5 Pilotagem)',
        img: G('veleiro.webp'),
        disabled: true,
        origin: 'Tripulação',
        description: 'Ative quando contar com uma Tripulação Mestre.',
        changes: [{ key: 'system.pericias.pilo.outros', mode: 2, value: '5' }]
      })
    ]),
    cap('Turba de Camponeses', '<p><strong>Iniciante:</strong> 6 camponeses (desl. 9m, Def 10, dano 1d6 perfuração cada).<br><strong>Veterano:</strong> 8 camponeses.<br><strong>Mestre:</strong> 10 camponeses, dano 1d6+1 perfuração.</p>', AM('recruta-supremacista.png')),
    cap('Unidade de Arqueiros', '<p>Podem causar dano a inimigos em <strong>alcance curto</strong> sem cobertura.<br><strong>Iniciante:</strong> 4 arqueiros (desl. 9m, Def 14, dano 1d6 perfuração cada).<br><strong>Veterano:</strong> 5 arqueiros.<br><strong>Mestre:</strong> 6 arqueiros, dano 1d8 perfuração.</p>', E('arco-curto.webp'))
  ];
}

function buildVeiculos() {
  const fp = ['Veículos'];
  const veic = (name, preco, img, description) => makeGearEntry({
    name,
    type: 'equipamento',
    tipo: 'geral',
    preco,
    espacos: 0,
    page: 243,
    folderPath: fp,
    img,
    tags: ['Veículo'],
    description
  });

  return [
    veic('Barcaça', 3000, G('canoa.webp'), '<p>Pequeno navio de um mastro e remos. <strong>Tamanho:</strong> Enorme | <strong>Deslocamento:</strong> natação 6m | <strong>Defesa:</strong> 10 + Des do piloto | <strong>PV:</strong> 120 | <strong>RD:</strong> 5 | <strong>Tripulação:</strong> piloto + 10 | <strong>Carga:</strong> 15 criaturas Médias ou 300 espaços.</p>'),
    veic('Biga de Guerra', 250, G('carroca.webp'), '<p>Pequena carroça blindada puxada por 2 cavalos. Permite investidas como montado e elimina penalidade de arremesso em movimento. <strong>Tamanho:</strong> Grande | <strong>Deslocamento:</strong> 12m | <strong>Defesa:</strong> 12 + Des do piloto | <strong>PV:</strong> 75 | <strong>RD:</strong> 5 | <strong>Cobertura:</strong> leve | <strong>Carga:</strong> 2 criaturas Médias ou 40 espaços.</p>'),
    veic('Dirigível Goblin', 1200, G('balao-goblin.webp'), '<p>Bolsas de ar quente amarradas a gôndola alongada (segue regras de queda e reparos do balão goblin). <strong>Tamanho:</strong> Enorme | <strong>Deslocamento:</strong> voo 12m | <strong>Defesa:</strong> 5 + Des do piloto | <strong>PV:</strong> 180 | <strong>Carga:</strong> 16 criaturas Médias ou 320 espaços.</p>'),
    veic('Jangada', 60, G('canoa.webp'), '<p>Barco típico de pescadores. <strong>Tamanho:</strong> Grande | <strong>Deslocamento:</strong> natação 9m | <strong>Defesa:</strong> 6 + Des do piloto | <strong>PV:</strong> 50 | <strong>RD:</strong> 5 | <strong>Tripulação:</strong> piloto + 1 | <strong>Carga:</strong> 4 criaturas Médias ou 80 espaços.</p>'),
    veic('Veleiro', 10000, G('veleiro.webp'), '<p>Navio de três mastros. <strong>Tamanho:</strong> Colossal | <strong>Deslocamento:</strong> natação 12m | <strong>PV:</strong> 220 | <strong>RD:</strong> 5 | <strong>Tripulação:</strong> piloto + navegador + capitão + 30 | <strong>Carga:</strong> 60 criaturas Médias ou 1.200 espaços.</p>')
  ];
}

module.exports = function buildEquipamentos() {
  return [
    ...buildArmas(),
    ...buildMunicoes(),
    ...buildArmadurasEscudos(),
    ...buildEquipamentoAventura(),
    ...buildFerramentas(),
    ...buildVestuario(),
    ...buildEsotericos(),
    ...buildAlquimicos(),
    ...buildAparatos(),
    ...buildAlimentacao(),
    ...buildAnimais(),
    ...buildServicos(),
    ...buildMelhorias(),
    ...buildCapangas(),
    ...buildVeiculos()
  ];
};
