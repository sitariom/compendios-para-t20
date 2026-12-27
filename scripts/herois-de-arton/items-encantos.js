#!/usr/bin/env node
/**
 * Novos Encantos Mágicos — PUB-HEROIS-DE-ARTON
 * Tormenta 20 — Heróis de Arton (JdA), Capítulo 3 (PDF pp. 258–264; livro pp. 256–262).
 *
 * Categorias exportadas (76 encantos):
 *   - Armas (livro pp. 256–257 / PDF pp. 258–259) — 22 encantos
 *   - Armaduras & Escudos (livro pp. 258–259 / PDF pp. 260–261) — 20 encantos
 *   - Esotéricos (livro pp. 260–261 / PDF pp. 262–263) — 26 encantos
 *   - Acessórios (livro p. 262 / PDF p. 264) — 8 encantos
 *
 * Convenções v3.2.1:
 *   - name: "Encanto: <Nome>" (evita colisões com itens/efeitos homônimos)
 *   - type: 'equipamento', tipo: 'geral', preco: 0, espacos: 0
 *   - tags: ['Encanto', 'Item Mágico', '<Categoria>']
 *   - folderPath: ['Itens Mágicos', 'Encantos', '<Categoria>']
 *   - page = pdfPage - 2 (página do livro)
 *   - ActiveEffects em `type: 'base'`, `disabled: true` (modificadores situacionais/ativáveis)
 *     usando exclusivamente chaves oficiais do tormenta20 1.5.015 (Gate D9)
 */

const {
  FONTE_LABEL,
  makeGearEntry,
  buildActiveEffect
} = require('./helpers');

const IM = 'systems/tormenta20/icons/itens/itens-magicos/';
const GE = 'systems/tormenta20/icons/itens/gerais/';
const MG = 'systems/tormenta20/icons/magias/';

const REGRA_ENCANTOS_HTML =
  '<p><small><strong>Regra de Encantos (Tormenta20, p. 334, Tabela 8-7):</strong> ' +
  '1 encanto +T$ 18.000 (CD +10, 1 PM) &nbsp;|&nbsp; ' +
  '2 encantos +T$ 36.000 (CD +15, 2 PM) &nbsp;|&nbsp; ' +
  '3 encantos +T$ 72.000 (CD +20, 3 PM). Bônus por encantos não se acumulam.</small></p>';

function eff(name, img, description, changes) {
  return buildActiveEffect({
    name,
    img,
    transfer: true,
    disabled: true,
    description,
    origin: name,
    changes: changes.map((c) => ({
      key: c.key,
      mode: c.mode ?? 2,
      value: String(c.value),
      priority: c.priority ?? 20
    }))
  });
}

function makeEncanto({
  name,
  categoria,
  page,
  img,
  tipoItem = '',
  prereq = '',
  restricao = '',
  incompativel = '',
  description,
  effects = []
}) {
  const fullName = `Encanto: ${name}`;
  const metaParts = [`<strong>Categoria:</strong> Encanto para ${categoria}`];
  if (tipoItem) metaParts.push(`<strong>Aplicável a:</strong> ${tipoItem}`);
  metaParts.push(`<strong>Fonte:</strong> ${FONTE_LABEL}, p. ${page}`);
  const headerHtml = `<p>${metaParts.join(' &nbsp;|&nbsp; ')}</p>`;

  const body = description.startsWith('<p>') ? description : `<p>${description}</p>`;
  const extras = [];
  if (prereq) extras.push(`<p><strong>Pré-requisito:</strong> ${prereq}.</p>`);
  if (restricao) extras.push(`<p><strong>Restrição:</strong> ${restricao}.</p>`);
  if (incompativel) extras.push(`<p><strong>Incompatibilidade:</strong> ${incompativel}.</p>`);

  const entry = makeGearEntry({
    name: fullName,
    type: 'equipamento',
    tipo: 'geral',
    preco: 0,
    espacos: 0,
    qtd: 1,
    img,
    description: `${headerHtml}${body}${extras.join('')}${REGRA_ENCANTOS_HTML}`,
    page,
    tags: ['Encanto', 'Item Mágico', categoria],
    folderPath: ['Itens Mágicos', 'Encantos', categoria],
    effects
  });
  entry.item.system.chatFlavor = '';
  entry.item.effects = effects.map((e) => e._id);
  return entry;
}

function buildEncantosArmas() {
  const categoria = 'Armas';
  return [
    makeEncanto({
      name: 'Alvorada',
      categoria,
      page: 256,
      img: `${MG}raio-solar.webp`,
      description:
        'A arma brilha como o sol matinal. Ela causa +1d8 de dano de luz contra mortos-vivos e criaturas com sensibilidade a luz. Uma vez por rodada, quando ataca, você pode gastar 2 PM para cegar uma criatura em alcance curto por 1 rodada (apenas uma vez por cena por criatura, Fort CD For ou Des evita).'
    }),
    makeEncanto({
      name: 'Anátema',
      categoria,
      page: 256,
      img: `${MG}dissipar-magia.webp`,
      description:
        'A arma enfraquece a magia do adversário. Quando uma criatura é atingida, a CD para resistir às habilidades mágicas dela diminui em –2 por 1 rodada.',
      effects: [
        eff(
          'Anátema (–2 CD mágica no alvo)',
          `${MG}dissipar-magia.webp`,
          'Aplique na criatura atingida por 1 rodada (–2 na CD das habilidades mágicas dela).',
          [{ key: 'system.attributes.cd', value: '-2' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Brumosa',
      categoria,
      page: 256,
      img: `${MG}nevoa.webp`,
      description:
        'A arma é envolta em névoa mágica que desorienta os oponentes. Toda vez que você acerta um ataque com a arma, recebe camuflagem leve por 1 rodada.'
    }),
    makeEncanto({
      name: 'Cantante',
      categoria,
      page: 256,
      img: `${GE}alaude-elfico.webp`,
      description:
        'A arma canta, ou entoa música. Você recebe +2 em Atuação enquanto a empunha. Você pode gastar 1 PM para que você e seus aliados em alcance curto recebam +1 em testes de ataque por 1 rodada (cumulativo com outros bônus de itens).',
      effects: [
        eff(
          'Encanto: Cantante (+2 Atuação)',
          `${GE}alaude-elfico.webp`,
          'Fornece +2 em Atuação enquanto empunhar a arma.',
          [{ key: 'system.pericias.atua.outros', value: '2' }]
        ),
        eff(
          'Encanto: Cantante (+1 Ataque — 1 PM, 1 rodada)',
          `${GE}alaude-elfico.webp`,
          'Ao gastar 1 PM, você e aliados em alcance curto recebem +1 em testes de ataque por 1 rodada (cumulativo com outros bônus de itens).',
          [{ key: 'system.modificadores.ataque.geral', value: '1' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Ciclônica',
      categoria,
      page: 256,
      img: `${MG}sopro-das-uivantes.webp`,
      description:
        'A arma cria fortes correntes de ar ao redor do portador. Você recebe +2 em testes contra manobras. Além disso, uma vez por rodada, pode gastar 1 PM para criar uma rajada de vento em um cone de 9m que empurra todas as criaturas 3m na direção oposta (Fort CD For ou Des evita).',
      effects: [
        eff(
          'Encanto: Ciclônica (+2 vs. Manobras)',
          `${MG}sopro-das-uivantes.webp`,
          'Fornece +2 em testes contra manobras.',
          [{ key: 'system.pericias.luta.outros', value: '2' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Crescente',
      categoria,
      page: 256,
      img: `${MG}alterar-tamanho.webp`,
      restricao: 'Apenas armas de combate corpo a corpo',
      description:
        'Você pode gastar 2 PM para fazer a arma aumentar de tamanho até o fim de seu turno. O dano dela aumenta em um passo e o alcance aumenta em +1,5m. Este encanto só pode ser aplicado a armas de combate corpo a corpo.',
      effects: [
        eff(
          'Crescente (+1 passo de dano e +1,5m alcance, 2 PM)',
          `${MG}alterar-tamanho.webp`,
          'Situacional (2 PM até o fim do turno): aumenta o dano da arma corpo a corpo em 1 passo e seu alcance em +1,5m.',
          []
        )
      ]
    }),
    makeEncanto({
      name: 'Cristalina',
      categoria,
      page: 256,
      img: `${GE}orbe-cristalina.webp`,
      description:
        'A arma é feita de cristal, brilhando com cores prismáticas. Causa +1d6 de dano de luz. Uma vez por rodada, quando ataca, você pode gastar 1 PM. Se fizer isso e acertar o ataque, a criatura atingida fica ofuscada por 1 rodada.'
    }),
    makeEncanto({
      name: 'Cronal',
      categoria,
      page: 256,
      img: `${MG}controlar-tempo.webp`,
      prereq: 'formidável',
      description:
        'Quando ataca, você pode gastar 3 PM para prever o futuro. Se fizer isso, você rola dois dados e usa o melhor resultado, e no próximo ataque que você sofrer até seu próximo turno, o atacante rola dois dados e usa o pior resultado.'
    }),
    makeEncanto({
      name: 'Cuidadora',
      categoria,
      page: 256,
      img: `${IM}espada-baronial.webp`,
      description:
        'Esta arma acumula a energia de ataques falhos para protegê-lo. Quando você erra um ataque, recebe +2 na Defesa por 1 rodada. Uma vez por rodada, quando sofre dano, você pode gastar 2 PM para receber RD 10 contra esse dano.',
      effects: [
        eff(
          'Encanto: Cuidadora (+2 Defesa ao errar)',
          `${IM}espada-baronial.webp`,
          'Quando você erra um ataque, recebe +2 na Defesa por 1 rodada.',
          [{ key: 'system.attributes.defesa.outros', value: '2' }]
        ),
        eff(
          'Encanto: Cuidadora (RD 10 — 2 PM, 1 ataque)',
          `${IM}espada-baronial.webp`,
          'Uma vez por rodada, quando sofre dano, gaste 2 PM para receber RD 10 contra esse dano.',
          [{ key: 'system.tracos.resistencias.dano.bonus', value: '10' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Espreitadora',
      categoria,
      page: 256,
      img: `${MG}invisibilidade.webp`,
      description:
        'A arma pode assumir uma estrutura translúcida, quase invisível. Quando ataca, você pode gastar 2 PM para deixar o oponente desprevenido (apenas uma vez por cena por criatura; Von CD For ou Des evita).'
    }),
    makeEncanto({
      name: 'Frenética',
      categoria,
      page: 256,
      img: `${MG}furia-do-panteao.webp`,
      description:
        'A arma se alimenta de seu espírito de luta. Sempre que acerta um ataque em um inimigo, você pode gastar 1 PM para receber +1 em testes de ataque e dano com ela até o fim da cena. Esse efeito é cumulativo até um máximo de +5.',
      effects: [
        eff(
          'Encanto: Frenética (+1 Ataque e Dano por carga, máx +5)',
          `${MG}furia-do-panteao.webp`,
          'Ao acertar um ataque, gaste 1 PM para receber +1 em ataque e dano com a arma até o fim da cena (cumulativo até +5).',
          [
            { key: 'system.modificadores.ataque.geral', value: '1' },
            { key: 'system.modificadores.dano.geral', value: '1' }
          ]
        )
      ]
    }),
    makeEncanto({
      name: 'Gárgula',
      categoria,
      page: 256,
      img: `${IM}estatueta-animista.webp`,
      description:
        'A arma é ornamentada com figuras de gárgulas que ganham vida temporariamente. Você pode gastar 2 PM para convocar uma pequena gárgula que atua como um parceiro combatente iniciante até o fim da cena.'
    }),
    makeEncanto({
      name: 'Horrenda',
      categoria,
      page: 256,
      img: `${IM}maca-do-terror.webp`,
      description:
        'A arma exala uma aura de medo. Você recebe +2 em Intimidação e o custo de suas habilidades de medo diminui em –1 PM.',
      effects: [
        eff(
          'Encanto: Horrenda (+2 Intimidação)',
          `${IM}maca-do-terror.webp`,
          'Fornece +2 em Intimidação.',
          [{ key: 'system.pericias.inti.outros', value: '2' }]
        ),
        eff(
          'Encanto: Horrenda (–1 PM em Habilidades de Medo)',
          `${IM}maca-do-terror.webp`,
          'O custo de suas habilidades de medo diminui em –1 PM.',
          [{ key: 'system.modificadores.custoPM', value: '-1' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Infestada',
      categoria,
      page: 256,
      img: `${MG}enxame-de-pestes.webp`,
      description:
        'A arma é habitada por insetos mágicos. Sempre que você acerta um ataque em um inimigo, pode gastar 2 PM para liberar um enxame sobre ele — o alvo perde 2d6 pontos de vida por veneno e fica enjoado por 1d4 rodadas (Fort CD For ou Des evita a condição).'
    }),
    makeEncanto({
      name: 'Manáfaga',
      categoria,
      page: 256,
      img: `${MG}deflagracao-de-mana.webp`,
      prereq: 'formidável',
      description:
        'A arma suga energia mágica do alvo. Quando você acerta um ataque com a arma em um inimigo, ele deve fazer um teste de Vontade (CD For ou Des). Se ele falhar, você recebe 1 PM temporário e ele perde 1d4 PM.',
      effects: [
        eff(
          'Encanto: Manáfaga (+1 PM temporário)',
          `${MG}deflagracao-de-mana.webp`,
          'Quando o alvo falha no teste de Vontade (CD For ou Des), você recebe 1 PM temporário.',
          [{ key: 'system.attributes.pm.temp', value: '1' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Indignada',
      categoria,
      page: 256,
      img: `${MG}perdicao.webp`,
      description:
        'Sempre que você erra um ataque, a arma emite um grunhido irritado que o incomoda e concede um bônus de +2 no próximo teste de ataque que você fizer até o fim da cena (cumulativo com outros bônus de itens).',
      effects: [
        eff(
          'Encanto: Indignada (+2 no próximo ataque)',
          `${MG}perdicao.webp`,
          'Ao errar um ataque, concede +2 no próximo teste de ataque até o fim da cena (cumulativo com outros bônus de itens).',
          [{ key: 'system.modificadores.ataque.geral', value: '2' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Rebote',
      categoria,
      page: 256,
      img: `${MG}seta-infalivel.webp`,
      description:
        'Sempre que você erra um ataque em um inimigo, a arma ganha uma carga de energia (até um máximo de 3 cargas). Quando você acerta um ataque, a arma gasta todas as cargas de energia — para cada carga gasta, ela causa +1d6 pontos de dano.'
    }),
    makeEncanto({
      name: 'Reflexiva',
      categoria,
      page: 257,
      img: `${IM}espelho-da-oposicao.webp`,
      prereq: 'cristalina',
      description:
        'A arma tem uma superfície brilhante. Uma vez por rodada, quando é alvo de uma magia, você pode gastar uma quantidade de PM igual ao círculo da magia para refleti-la de volta ao conjurador. As características da magia (efeitos, CD...) se mantêm, mas você toma qualquer decisão exigida por ela.'
    }),
    makeEncanto({
      name: 'Ressonante',
      categoria,
      page: 257,
      img: `${MG}despedacar.webp`,
      description:
        'A arma vibra com uma frequência harmônica. Quando você acerta um ataque, pode gastar 2 PM para emitir uma onda de choque em outra criatura em alcance curto. Compare o resultado desse ataque com a Defesa da criatura. Se for suficiente para acertar a criatura, ela sofre uma quantidade de dano psíquico igual à metade do dano causado pelo ataque.'
    }),
    makeEncanto({
      name: 'Sepulcral',
      categoria,
      page: 257,
      img: `${MG}toque-da-morte.webp`,
      prereq: 'tumular',
      description:
        'A arma emana energia negativa. Quando gasta PM para ativar o efeito de tumular, se você acertar o ataque, a criatura não pode recuperar pontos de vida por 1d4 rodadas.'
    }),
    makeEncanto({
      name: 'Sombria',
      categoria,
      page: 257,
      img: `${MG}escuridao.webp`,
      description:
        'A arma é envolta em trevas que obscurecem sua presença. Você recebe +2 em testes de Furtividade enquanto empunha esta arma (cumulativo com outros bônus de itens) e pode lançar a magia <em>Escuridão</em> (se já puder lançar essa magia, seu custo diminui em –1 PM).',
      effects: [
        eff(
          'Encanto: Sombria (+2 Furtividade)',
          `${MG}escuridao.webp`,
          'Fornece +2 em Furtividade enquanto empunhar a arma (cumulativo com outros bônus de itens).',
          [{ key: 'system.pericias.furt.outros', value: '2' }]
        ),
        eff(
          'Encanto: Sombria (–1 PM em Escuridão)',
          `${MG}escuridao.webp`,
          'Se já puder lançar Escuridão, o custo dessa magia diminui em –1 PM.',
          [{ key: 'system.modificadores.custoPM', value: '-1' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Vampírica',
      categoria,
      page: 257,
      img: `${MG}toque-vampirico.webp`,
      description:
        'Quando ataca com esta arma, você pode gastar 1 PM. Se fizer isso, ela causa +2d6 pontos de dano de trevas e você recupera vida igual ao dano de trevas que esse efeito causar.'
    })
  ];
}

function buildEncantosArmaduras() {
  const categoria = 'Armaduras & Escudos';
  return [
    makeEncanto({
      name: 'Abissal',
      categoria,
      page: 258,
      img: `${IM}carapaca-demoniaca.webp`,
      description:
        'O item possui gravuras de demônios e tentáculos. Você recebe redução de ácido e fogo 10 e, uma vez por rodada, pode gastar 1 PM para causar 2d6 pontos de dano de ácido ou fogo a uma criatura adjacente.',
      effects: [
        eff(
          'Encanto: Abissal (Redução de Ácido e Fogo 10)',
          `${IM}carapaca-demoniaca.webp`,
          'Fornece redução de ácido 10 e redução de fogo 10.',
          [
            { key: 'system.tracos.resistencias.acido.bonus', value: '10' },
            { key: 'system.tracos.resistencias.fogo.bonus', value: '10' }
          ]
        )
      ]
    }),
    makeEncanto({
      name: 'Ancorada',
      categoria,
      page: 258,
      img: `${IM}manto-da-aranha.webp`,
      description:
        'Esta armadura permite que você se fixe em superfícies. Você recebe +5 em testes de Atletismo para escalar e pode gastar 1 PM para receber deslocamento de escalada 12m com duração sustentada.',
      effects: [
        eff(
          'Encanto: Ancorada (+5 Atletismo para escalar)',
          `${IM}manto-da-aranha.webp`,
          'Fornece +5 em testes de Atletismo para escalar (ative apenas ao escalar).',
          [{ key: 'system.pericias.atle.outros', value: '5' }]
        ),
        eff(
          'Encanto: Ancorada (Escalada 12m — 1 PM, sustentada)',
          `${IM}manto-da-aranha.webp`,
          'Gaste 1 PM para receber deslocamento de escalada 12m com duração sustentada.',
          [{ key: 'system.attributes.movement.climb.base', mode: 5, value: '12' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Anulador',
      categoria,
      page: 258,
      img: `${MG}campo-antimagia.webp`,
      prereq: 'abascanto',
      description:
        'Uma vez por rodada, quando é alvo de uma magia, você pode gastar 3 PM por círculo da magia para anulá-la.'
    }),
    makeEncanto({
      name: 'Arbóreo',
      categoria,
      page: 258,
      img: `${MG}controlar-plantas.webp`,
      description:
        'Você recebe resistência a magia divina +5. Além disso, pode lançar a magia <em>Controlar Plantas</em> (CD Sab). Caso já conheça essa magia, o custo para lançá-la diminui em –1 PM.',
      effects: [
        eff(
          'Encanto: Arbóreo (+5 Resistência vs. Magia Divina)',
          `${MG}controlar-plantas.webp`,
          'Fornece resistência a magia divina +5 (ative contra magias divinas).',
          [{ key: 'system.modificadores.pericias.resistencia', value: '5' }]
        ),
        eff(
          'Encanto: Arbóreo (–1 PM em Controlar Plantas)',
          `${MG}controlar-plantas.webp`,
          'Se já conhecer Controlar Plantas, reduz o custo em –1 PM.',
          [{ key: 'system.modificadores.custoPM', value: '-1' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Astuto',
      categoria,
      page: 258,
      img: `${MG}visao-da-verdade.webp`,
      description:
        'Você recebe +5 em Intuição e Percepção. Uma vez por rodada, pode gastar 3 PM para detectar automaticamente a presença e a localização de todas as criaturas escondidas ou invisíveis em alcance curto.',
      effects: [
        eff(
          'Encanto: Astuto (+5 Intuição e Percepção)',
          `${MG}visao-da-verdade.webp`,
          'Fornece +5 em Intuição e Percepção.',
          [
            { key: 'system.pericias.intu.outros', value: '5' },
            { key: 'system.pericias.perc.outros', value: '5' }
          ]
        )
      ]
    }),
    makeEncanto({
      name: 'Densa',
      categoria,
      page: 258,
      img: `${MG}controlar-gravidade.webp`,
      description:
        'A armadura gera uma aura de peso e lentidão. Isso reduz o deslocamento de inimigos em alcance curto em –3m. Uma vez por rodada, você pode gastar uma ação de movimento e 2 PM para deixar todos os inimigos em alcance curto abalados e lentos por 1d4 rodadas (CD For ou Des evita).',
      effects: [
        eff(
          'Densa (–3m deslocamento em inimigos)',
          `${MG}controlar-gravidade.webp`,
          'Aplique em inimigos em alcance curto (reduz deslocamento em –3m).',
          [{ key: 'system.attributes.movement.walk.bonus', value: '-3' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Égide',
      categoria,
      page: 258,
      img: `${IM}escudo-do-conjurador.webp`,
      description:
        'O bônus na Defesa do item contra ataques à distância aumenta em +5. Além disso, uma vez por cena, quando sofre dano de um ataque à distância, você pode gastar 3 PM para ignorar esse dano.',
      effects: [
        eff(
          'Encanto: Égide (+5 Defesa vs. ataques à distância)',
          `${IM}escudo-do-conjurador.webp`,
          'Aumenta o bônus na Defesa do item em +5 contra ataques à distância (situacional).',
          [{ key: 'system.attributes.defesa.outros', value: '5' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Enraizada',
      categoria,
      page: 258,
      img: `${MG}viagem-arborea.webp`,
      description:
        'A armadura estende filamentos nododos que o mantêm firme no chão. Você recebe +5 em testes para resistir às manobras derrubar e empurrar. Quando faz um teste de resistência contra outro tipo de efeito de movimento, você pode gastar 2 PM para receber +5 no teste.',
      effects: [
        eff(
          'Encanto: Enraizada (+5 vs. Derrubar/Empurrar e Movimento)',
          `${MG}viagem-arborea.webp`,
          'Fornece +5 para resistir a derrubar/empurrar (ou contra efeitos de movimento ao gastar 2 PM).',
          [{ key: 'system.modificadores.pericias.resistencia', value: '5' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Esmérico',
      categoria,
      page: 258,
      img: `${GE}gemas-preciosas.webp`,
      description:
        'O item é decorado com esmeraldas encantadas. Você recebe redução de ácido 10 e resistência a veneno +5. Além disso, você pode gastar 1 PM para criar um campo de energia esverdeada com duração sustentada que estende essa proteção para todos os aliados em alcance curto.',
      effects: [
        eff(
          'Encanto: Esmérico (Redução de Ácido 10)',
          `${GE}gemas-preciosas.webp`,
          'Fornece redução de ácido 10.',
          [{ key: 'system.tracos.resistencias.acido.bonus', value: '10' }]
        ),
        eff(
          'Encanto: Esmérico (+5 Resistência vs. Veneno)',
          `${GE}gemas-preciosas.webp`,
          'Fornece resistência a veneno +5 (ative contra venenos).',
          [{ key: 'system.modificadores.pericias.resistencia', value: '5' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Estígio',
      categoria,
      page: 258,
      img: `${MG}vitalidade-fantasma.webp`,
      prereq: 'abençoado',
      description:
        'Uma vez por cena, se for reduzido a 0 PV ou menos, você pode gastar 5 PM para, em vez disso, ser reduzido a 1 PV.'
    }),
    makeEncanto({
      name: 'Etéreo',
      categoria,
      page: 259,
      img: `${MG}forma-eterea.webp`,
      description:
        'Uma vez por cena você pode gastar 3 PM para se tornar incorpóreo por 1 rodada. Nessa forma, você ignora ataques e efeitos não mágicos e pode atravessar paredes e objetos sólidos, mas não manipulá-los (você tem Força nula). Se terminar sua rodada dentro de um objeto sólido, você é expelido para o espaço vazio mais próximo e perde 1d12 PV para cada 1,5m pelo qual for expelido.'
    }),
    makeEncanto({
      name: 'Geomântico',
      categoria,
      page: 259,
      img: `${MG}controlar-terra.webp`,
      description:
        'Você recebe redução de dano 10/impacto e fortificação 25%. Além disso, você pode lançar a magia <em>Controlar Terra</em> (CD Car). Caso já conheça essa magia, o custo para lançá-la diminui em –1 PM.',
      effects: [
        eff(
          'Encanto: Geomântico (RD 10/impacto — ativar exceto impacto)',
          `${MG}controlar-terra.webp`,
          'Fornece RD 10/impacto (ative apenas contra dano que não seja de impacto) e fortificação 25%.',
          [{ key: 'system.tracos.resistencias.dano.bonus', value: '10' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Ligeira',
      categoria,
      page: 259,
      img: `${IM}botas-velozes.webp`,
      description:
        'A armadura pode ser vestida ou removida com uma ação livre (acompanhada ou não de coreografia e música tema).'
    }),
    makeEncanto({
      name: 'Luminescente',
      categoria,
      page: 259,
      img: `${MG}luz.webp`,
      description:
        'Você pode lançar <em>Luz</em> e usar seus aprimoramentos como se tivesse acesso aos mesmos círculos de magia que um clérigo de seu nível (CD Car). Caso já conheça essa magia, o custo para lançá-la diminui em –1 PM. Além disso, quando você lança essa magia, além de seus efeitos normais, criaturas com sensibilidade a luz devem passar em um teste de Vontade ou ficam cegas por 1 rodada (apenas uma vez por cena).',
      effects: [
        eff(
          'Encanto: Luminescente (–1 PM em Luz)',
          `${MG}luz.webp`,
          'Se já conhecer a magia Luz, seu custo diminui em –1 PM.',
          [{ key: 'system.modificadores.custoPM', value: '-1' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Prístino',
      categoria,
      page: 259,
      img: `${MG}purificacao.webp`,
      description:
        'Você recebe resistência a necromancia e veneno +5. Além disso, pode gastar 2 PM para remover uma condição entre doente, enjoado ou envenenado de uma criatura adjacente.',
      effects: [
        eff(
          'Encanto: Prístino (+5 vs. Necromancia e Veneno)',
          `${MG}purificacao.webp`,
          'Fornece resistência a necromancia e veneno +5 (ative contra esses efeitos).',
          [{ key: 'system.modificadores.pericias.resistencia', value: '5' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Purificador',
      categoria,
      page: 259,
      img: `${MG}sopro-da-salvacao.webp`,
      description:
        'Você recebe resistência a medo e mental +5 e pode gastar 2 PM para permitir que um aliado em alcance curto repita um teste de resistência contra um desses efeitos que o esteja afetando. Se ele passar, cancela o efeito. Você só pode usar essa habilidade uma vez por efeito.',
      effects: [
        eff(
          'Encanto: Purificador (+5 vs. Medo e Mental)',
          `${MG}sopro-da-salvacao.webp`,
          'Fornece resistência a medo e efeitos mentais +5 (ative contra esses efeitos).',
          [{ key: 'system.modificadores.pericias.resistencia', value: '5' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Reanimador',
      categoria,
      page: 259,
      img: `${MG}curar-ferimentos.webp`,
      description:
        'O item possui um brilho pulsante que emana calor reconfortante. Você pode lançar <em>Curar Ferimentos</em> (CD Sab). Caso já conheça essa magia, o custo para lançá-la diminui em –1 PM.',
      effects: [
        eff(
          'Encanto: Reanimador (–1 PM em Curar Ferimentos)',
          `${MG}curar-ferimentos.webp`,
          'Se já conhecer Curar Ferimentos, seu custo diminui em –1 PM.',
          [{ key: 'system.modificadores.custoPM', value: '-1' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Replicante',
      categoria,
      page: 259,
      img: `${IM}escudo-espinhoso.webp`,
      description:
        'O item possui pontas afiadas. Quando é atingido por um ataque corpo a corpo, você pode gastar 1 PM para causar 2d6 pontos de dano do mesmo tipo sofrido ao atacante e reduzir essa mesma quantidade do dano sofrido.'
    }),
    makeEncanto({
      name: 'Resiliente',
      categoria,
      page: 259,
      img: `${MG}pele-de-pedra.webp`,
      description:
        'Você recebe resistência a atordoamento, paralisia e petrificação +5. Além disso, pode gastar 1 PM para repetir um teste de resistência contra uma dessas condições que o esteja afetando. Se você passar, cancela o efeito. Você só pode usar essa habilidade uma vez por efeito.',
      effects: [
        eff(
          'Encanto: Resiliente (+5 vs. Atordoamento, Paralisia e Petrificação)',
          `${MG}pele-de-pedra.webp`,
          'Fornece resistência +5 contra atordoamento, paralisia e petrificação (ative contra esses efeitos).',
          [{ key: 'system.modificadores.pericias.resistencia', value: '5' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Vórtice',
      categoria,
      page: 259,
      img: `${MG}controlar-agua.webp`,
      description:
        'Você pode gastar 1 PM para criar um redemoinho que puxa uma criatura em alcance curto até um ponto adjacente a você (Fort CD For evita).'
    })
  ];
}

function buildEncantosEsotericos() {
  const categoria = 'Esotéricos';
  return [
    makeEncanto({
      name: 'Abafador',
      categoria,
      page: 260,
      img: `${MG}silencio.webp`,
      description:
        'O esotérico ergue uma barreira permeável ao redor do alvo da magia, diminuindo as capacidades dele. Se uma criatura falhar num teste de resistência contra uma magia sua, a CD das habilidades dela diminui em –2 por uma rodada.',
      effects: [
        eff(
          'Abafador (–2 CD de habilidades no alvo)',
          `${MG}silencio.webp`,
          'Aplique por 1 rodada na criatura que falhou na resistência (–2 na CD das habilidades dela).',
          [{ key: 'system.attributes.cd', value: '-2' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Bélico',
      categoria,
      page: 260,
      img: `${GE}varinha-arcana.webp`,
      description:
        'O esotérico se parece com uma arma. Por exemplo, se for uma varinha, pode ser comprido e pontiagudo como uma espada curta. Quando lança uma magia de dano, você causa +1d10 pontos de dano de essência.'
    }),
    makeEncanto({
      name: 'Caridoso',
      categoria,
      page: 260,
      img: `${MG}bencao.webp`,
      description:
        'O esotérico emana uma sensação de conforto e união. Quando você lança uma magia em um aliado e gasta pelo menos 1 PM, recebe 1 PM temporário para gastar em aprimoramentos na próxima magia que lançar nessa cena. Esse PM não conta no limite de gasto de pontos de mana.',
      effects: [
        eff(
          'Encanto: Caridoso (+1 PM temporário)',
          `${MG}bencao.webp`,
          'Ao lançar magia em um aliado gastando ao menos 1 PM, recebe 1 PM temporário para aprimoramentos na próxima magia.',
          [{ key: 'system.attributes.pm.temp', value: '1' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Chocante',
      categoria,
      page: 260,
      img: `${MG}toque-chocante.webp`,
      description:
        'O esotérico é adornado com topázios e emite o som de estalos elétricos. Suas magias que causam dano de eletricidade causam um dado extra de dano do mesmo tipo e deixam o alvo ofuscado por 1 rodada.'
    }),
    makeEncanto({
      name: 'Clemente',
      categoria,
      page: 260,
      img: `${IM}cajado-da-vida.webp`,
      description:
        'O esotérico vibra com energia positiva, como se estivesse ansioso para salvar vidas. Suas magias de cura curam um dado extra do mesmo tipo.'
    }),
    makeEncanto({
      name: 'Contido',
      categoria,
      page: 260,
      img: `${MG}tranquilidade.webp`,
      description:
        'O esotérico suaviza efeitos destrutivos. Por exemplo, uma labareda infernal pode virar uma lufada de ar abafado que, em vez de carbonizar seu alvo, irá apenas fazê-lo desmaiar. Quando lança uma magia de dano, você pode gastar +1 PM para que ela cause dano não letal.'
    }),
    makeEncanto({
      name: 'Embusteiro',
      categoria,
      page: 260,
      img: `${MG}disfarce-ilusorio.webp`,
      description:
        'O esotérico tem a aparência de um item mundano de tamanho equivalente — um cajado arcano pode parecer uma vassoura, enquanto uma varinha pode parecer um cachimbo. Ele permite que você use o poder <em>Magia Discreta</em> (Tormenta20, p. 131). Se você já o possui, em vez disso o custo para usá-lo diminui em –1 PM e você pode somar seu Carisma na CD do teste de Misticismo para perceber que você lançou uma magia.',
      effects: [
        eff(
          'Encanto: Embusteiro (–1 PM em Magia Discreta)',
          `${MG}disfarce-ilusorio.webp`,
          'Se já possuir Magia Discreta, o custo para usá-la diminui em –1 PM.',
          [{ key: 'system.modificadores.custoPM', value: '-1' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Emergencial',
      categoria,
      page: 260,
      img: `${MG}segunda-chance.webp`,
      description:
        'O esotérico está sempre vibrando, ansioso para agir. Se estiver empunhando este esotérico, uma vez por rodada, quando você ou um aliado em alcance curto sofre dano, você pode gastar 4 PM para lançar uma magia de cura na vítima desse dano como uma reação. Apenas magias com execução de ação de movimento, padrão ou completa podem ser lançadas dessa forma.'
    }),
    makeEncanto({
      name: 'Encadeado',
      categoria,
      page: 260,
      img: `${MG}relampago.webp`,
      description:
        'O esotérico impulsiona a energia mágica de seus feitiços, fazendo-a saltar para outros alvos. Uma vez por cena, quando você reduz os PV de um inimigo a 0 ou menos com uma magia, você pode causar metade do dano da magia a outro inimigo dentro do alcance original dela. O inimigo tem direito ao mesmo teste de resistência original e não sofre qualquer outro efeito da magia, apenas o dano.'
    }),
    makeEncanto({
      name: 'Escultor',
      categoria,
      page: 260,
      img: `${MG}transmutar-objetos.webp`,
      description:
        'O esotérico está sempre vertendo um pouco de argila. Quando você lança uma magia com efeito de cone ou linha, pode gastar 1 PM para mudar a área dessa magia de cone para linha ou vice-versa. O comprimento de um cone que se torna linha dobra e o de uma linha que se torna cone é reduzido a um terço (arredonde para baixo, como o normal; por exemplo, 9m se era 30m).'
    }),
    makeEncanto({
      name: 'Frugal',
      categoria,
      page: 261,
      img: `${MG}engenho-de-mana.webp`,
      description:
        'O esotérico pode inibir seu poder, enfraquecendo suas magias, mas poupando suas energias no processo. Quando você lança uma magia que exige um teste de resistência e afeta um ou mais inimigos, pode diminuir a CD da magia em –2. Se fizer isso, o custo da magia também é diminuído em –2 PM.',
      effects: [
        eff(
          'Encanto: Frugal (–2 CD / –2 PM)',
          `${MG}engenho-de-mana.webp`,
          'Ao lançar uma magia que exige teste de resistência e afeta um ou mais inimigos, diminui a CD em –2 e o custo em –2 PM.',
          [
            { key: 'system.attributes.cd', value: '-2' },
            { key: 'system.modificadores.custoPM', value: '-2' }
          ]
        )
      ]
    }),
    makeEncanto({
      name: 'Glacial',
      categoria,
      page: 261,
      img: `${MG}raio-polar.webp`,
      description:
        'O esotérico é adornado com safiras e frio ao toque. Suas magias que causam dano de frio causam um dado extra de dano do mesmo tipo e deixam os alvos vulneráveis por 1 rodada.'
    }),
    makeEncanto({
      name: 'Imperioso',
      categoria,
      page: 261,
      img: `${MG}mao-poderosa.webp`,
      description:
        'O esotérico impõe sua vontade sobre suas criações. Quando você lança uma magia que exige que você gaste ações para comandar o efeito dela, como <em>Conjurar Monstro</em> ou <em>Mão Poderosa de Talude</em>, a ação que você gasta para emitir esse comando diminui em uma categoria (de ação completa para padrão, de padrão para movimento, de movimento para livre). Se a ação for reduzida para livre, você pode emitir apenas um comando como ação livre por rodada; os demais gastam ações de movimento.'
    }),
    makeEncanto({
      name: 'Implacável',
      categoria,
      page: 261,
      img: `${MG}talho-invisivel.webp`,
      prereq: 'outro encanto',
      description:
        'Quando você lança uma magia, pode gastar +2 PM para afetar um alvo contra o qual você não tenha linha de efeito. Você deve estar vendo o alvo ou tê-lo visto em seu último turno, e ele ainda precisa estar no alcance.'
    }),
    makeEncanto({
      name: 'Incriminador',
      categoria,
      page: 261,
      img: `${MG}criar-ilusao.webp`,
      description:
        'O esotérico é imbuído com energias enganadoras. Uma vez por cena, quando você lança uma magia, pode gastar 3 PM para criar uma ilusão que mostra a magia sendo lançada por outra criatura a sua escolha em alcance médio. Criaturas que identificarem a magia (veja Misticismo, em Tormenta20, p. 121) têm direito a um teste de Vontade (CD da magia) para desacreditar.'
    }),
    makeEncanto({
      name: 'Inflamável',
      categoria,
      page: 261,
      img: `${MG}bola-de-fogo.webp`,
      description:
        'O esotérico é adornado com rubis e quente ao toque. Suas magias que causam dano de fogo causam um dado extra de dano do mesmo tipo e deixam o alvo em chamas (se já fizerem isso, o dano causado por essa condição aumenta em +1d6).',
      effects: [
        eff(
          'Inflamável (+1d6 fogo em magias/chamas)',
          `${MG}bola-de-fogo.webp`,
          'Situacional: ative em magias de dano de fogo (+1 dado extra de dano de fogo e deixa em chamas, ou +1d6 na condição em chamas).',
          [{ key: 'system.modificadores.dano.mag', value: '1d6' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Inquisidor',
      categoria,
      page: 261,
      img: `${GE}simbolo-sagrado.webp`,
      description:
        'O esotérico é marcado com o símbolo sagrado de um deus maior. Quando você lança uma magia divina contra uma criatura que não seja devota dessa divindade, a CD da magia aumenta em +1. Se possuir a habilidade de classe Devoto Fiel dessa divindade, em vez disso a CD aumenta em +2.',
      effects: [
        eff(
          'Encanto: Inquisidor (+1 CD — magia divina vs. não devoto)',
          `${GE}simbolo-sagrado.webp`,
          'Aumenta a CD de suas magias divinas em +1 contra criaturas não devotas da divindade do esotérico.',
          [{ key: 'system.attributes.cd', value: '1' }]
        ),
        eff(
          'Encanto: Inquisidor (+2 CD — Devoto Fiel vs. não devoto)',
          `${GE}simbolo-sagrado.webp`,
          'Com a habilidade de classe Devoto Fiel dessa divindade, aumenta a CD de suas magias divinas em +2 contra não devotos.',
          [{ key: 'system.attributes.cd', value: '2' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Insistente',
      categoria,
      page: 261,
      img: `${MG}flecha-acida.webp`,
      description:
        'O esotérico emite um pulsar constante e ritmado. Quando você lança uma magia que causa dano por mais de uma rodada (como <em>Flecha Ácida</em>), os efeitos que normalmente só se aplicariam quando a magia é lançada (como Arcano de Batalha) se aplicam também à segunda rodada.'
    }),
    makeEncanto({
      name: 'Khalmyrita',
      categoria,
      page: 261,
      img: `${MG}circulo-da-justica.webp`,
      incompativel: 'Um esotérico khalmyrita não pode ser nímbico',
      description:
        'O esotérico está imbuído com a presença estável da Ordem. Quando lança uma magia com efeito variável, em vez de rolar os dados você pode escolher um valor igual à média da rolagem.'
    }),
    makeEncanto({
      name: 'Majestoso',
      categoria,
      page: 261,
      img: `${IM}coroa.webp`,
      prereq: 'outro encanto',
      description:
        'O esotérico possui um ornamento chamativo, como uma grande gema na ponta. A CD para resistir a suas magias arcanas aumenta em +1. Se você tiver a habilidade de classe Magias, em vez disso aumenta em +2.',
      effects: [
        eff(
          'Encanto: Majestoso (+1 CD — magias arcanas)',
          `${IM}coroa.webp`,
          'Aumenta a CD para resistir às suas magias arcanas em +1.',
          [{ key: 'system.attributes.cd', value: '1' }]
        ),
        eff(
          'Encanto: Majestoso (+2 CD — magias arcanas c/ Magias)',
          `${IM}coroa.webp`,
          'Se possuir a habilidade de classe Magias, aumenta a CD para resistir às suas magias arcanas em +2.',
          [{ key: 'system.attributes.cd', value: '2' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Nímbico',
      categoria,
      page: 261,
      img: `${MG}explosao-caleidoscopica.webp`,
      incompativel: 'Um esotérico nímbico não pode ser khalmyrita',
      description:
        'O esotérico está imbuído com o poder delirante do Caos. Quando lança uma magia com efeito variável, você pode rolar novamente qualquer número de dados da rolagem original (limitado pelos seus PM atuais). Contudo, a cada resultado par numa dessas rolagens adicionais, você perde 1 PM.'
    }),
    makeEncanto({
      name: 'Pulverizante',
      categoria,
      page: 261,
      img: `${MG}desintegrar.webp`,
      prereq: 'outro encanto',
      incompativel: 'Um esotérico pulverizante não pode ser contido',
      description:
        'O esotérico foi feito para a destruição, uma ferramenta de morte que não admite segundas chances ou arrependimento. Quando lança uma magia que reduz os PV de uma criatura a 0 ou menos, você pode gastar 2 PM para que a criatura seja desintegrada, restando apenas um fino pó. Qualquer equipamento que a criatura esteja carregando, vestindo ou empunhando também é desintegrado, exceto itens mágicos.'
    }),
    makeEncanto({
      name: 'Retaliador',
      categoria,
      page: 261,
      img: `${MG}campo-de-forca.webp`,
      description:
        'Quando você evitar dano de um inimigo (na forma de RD) com o efeito de uma de suas magias, a CD da sua próxima magia de dano lançada até o fim do seu próximo turno aumenta em +1 para cada 10 pontos de dano evitado.',
      effects: [
        eff(
          'Encanto: Retaliador (+1 CD por 10 dano evitado)',
          `${MG}campo-de-forca.webp`,
          'Aumenta a CD da próxima magia de dano em +1 para cada 10 pontos de dano evitado por RD mágica (ajuste o valor se necessário).',
          [{ key: 'system.attributes.cd', value: '1' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Sanguessuga',
      categoria,
      page: 261,
      img: `${MG}roubar-alma.webp`,
      description:
        'O esotérico possui entalhes de marfim pontiagudos, semelhantes a dentes caninos. Se você lançar uma magia e um ou mais inimigos falharem no teste de resistência contra ela, você recebe 10 PV temporários.',
      effects: [
        eff(
          'Encanto: Sanguessuga (+10 PV temporários)',
          `${MG}roubar-alma.webp`,
          'Quando um ou mais inimigos falham na resistência contra uma magia sua, você recebe 10 PV temporários.',
          [{ key: 'system.attributes.pv.temp', value: '10' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Traiçoeiro',
      categoria,
      page: 261,
      img: `${MG}ligacao-sombria.webp`,
      description:
        'O esotérico emite um sibilar baixo e constante. Se você lançar uma magia hostil e afetar um aliado, todas as criaturas afetadas pela magia (incluindo o aliado!) sofrem –2 em seus testes de resistência. O aliado não pode ter nenhum tipo de resistência ou imunidade contra o efeito da magia, nem se beneficiar dele de nenhuma forma, para este encanto funcionar — por exemplo, uma <em>Bola de Fogo</em> lançada contra um aliado com redução de fogo não ativa este efeito.'
    }),
    makeEncanto({
      name: 'Verdugo',
      categoria,
      page: 261,
      img: `${IM}cajado-da-destruicao.webp`,
      description:
        'O esotérico retira poder da morte de seus inimigos. Na primeira vez em cada cena que você reduz um inimigo a 0 PV ou menos com uma magia lançada com este esotérico, o dano causado por suas magias aumenta em +1 por dado até o fim da cena.',
      effects: [
        eff(
          'Verdugo (+1/dado dano mágico até fim da cena)',
          `${IM}cajado-da-destruicao.webp`,
          'Situacional: ative após reduzir um inimigo a 0 PV ou menos com magia (+1 por dado de dano mágico até o fim da cena).',
          []
        )
      ]
    })
  ];
}

function buildEncantosAcessorios() {
  const categoria = 'Acessórios';
  return [
    makeEncanto({
      name: 'Aconchegante',
      categoria,
      page: 262,
      tipoItem: 'Vestuário',
      img: `${GE}saco-de-dormir.webp`,
      description:
        'O vestuário torna o sono mais confortável, melhorando seu descanso em uma categoria.'
    }),
    makeEncanto({
      name: 'Ajudante',
      categoria,
      page: 262,
      tipoItem: 'Ferramenta',
      img: `${GE}instrumentos-de-oficio.webp`,
      description:
        'A ferramenta realiza movimentos por vontade própria, auxiliando-o. O bônus em uma perícia fornecido pela ferramenta aumenta em +2.',
      effects: [
        eff(
          'Ajudante (+2 perícia da ferramenta)',
          `${GE}instrumentos-de-oficio.webp`,
          'Ative ao realizar testes com a perícia beneficiada pela ferramenta (+2 adicional).',
          [{ key: 'system.modificadores.pericias.geral', value: '2' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Autoritário',
      categoria,
      page: 262,
      tipoItem: 'Vestuário',
      img: `${IM}couraca-do-comando.webp`,
      description:
        'O vestuário tem ornamentos volumosos no peitoral e nas ombreiras, tornando sua figura mais imponente. Fornece +2 em Intimidação (cumulativo com outros bônus do item) e aumenta a CD de seus efeitos de medo em +2.',
      effects: [
        eff(
          'Encanto: Autoritário (+2 Intimidação)',
          `${IM}couraca-do-comando.webp`,
          'Fornece +2 em Intimidação (cumulativo com outros bônus do item).',
          [{ key: 'system.pericias.inti.outros', value: '2' }]
        ),
        eff(
          'Encanto: Autoritário (+2 CD — efeitos de medo)',
          `${IM}couraca-do-comando.webp`,
          'Aumenta a CD de seus efeitos de medo em +2.',
          [{ key: 'system.attributes.cd', value: '2' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Compacto',
      categoria,
      page: 262,
      tipoItem: 'Equipamento',
      img: `${IM}mochila-carga.webp`,
      description:
        'Por meio de articulações engenhosas e bolsões planares, o equipamento não ocupa espaços.'
    }),
    makeEncanto({
      name: 'Imaculado',
      categoria,
      page: 262,
      tipoItem: 'Vestuário',
      img: `${GE}traje-da-corte.webp`,
      description:
        'O vestuário está sempre limpo e perfumado. Mesmo após emergir de um pântano ou esgoto, toda a imundície desaparece em 1 rodada. Fornece +2 em Diplomacia (cumulativo com outros bônus do item) e aumenta a CD de Aparência Inofensiva, Presença Aristocrática e efeitos similares em +2.',
      effects: [
        eff(
          'Encanto: Imaculado (+2 Diplomacia)',
          `${GE}traje-da-corte.webp`,
          'Fornece +2 em Diplomacia (cumulativo com outros bônus do item).',
          [{ key: 'system.pericias.dipl.outros', value: '2' }]
        ),
        eff(
          'Encanto: Imaculado (+2 CD — Aparência Inofensiva/Presença Aristocrática)',
          `${GE}traje-da-corte.webp`,
          'Aumenta a CD de Aparência Inofensiva, Presença Aristocrática e efeitos similares em +2.',
          [{ key: 'system.attributes.cd', value: '2' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Insinuante',
      categoria,
      page: 262,
      tipoItem: 'Vestuário',
      img: `${IM}manto-do-fascinio.webp`,
      description:
        'O vestuário realça suas curvas e músculos. Fornece +2 em Enganação (cumulativo com outros bônus do item) e aumenta a CD de seus efeitos mentais em +2.',
      effects: [
        eff(
          'Encanto: Insinuante (+2 Enganação)',
          `${IM}manto-do-fascinio.webp`,
          'Fornece +2 em Enganação (cumulativo com outros bônus do item).',
          [{ key: 'system.pericias.enga.outros', value: '2' }]
        ),
        eff(
          'Encanto: Insinuante (+2 CD — efeitos mentais)',
          `${IM}manto-do-fascinio.webp`,
          'Aumenta a CD de seus efeitos mentais em +2.',
          [{ key: 'system.attributes.cd', value: '2' }]
        )
      ]
    }),
    makeEncanto({
      name: 'Ligeiro',
      categoria,
      page: 262,
      tipoItem: 'Item geral',
      img: `${GE}capa-esvoacante.webp`,
      description:
        'O item pode ser vestido ou removido com uma ação livre (acompanhada ou não de pose e olhar fatal).'
    }),
    makeEncanto({
      name: 'Prontidão',
      categoria,
      page: 262,
      tipoItem: 'Item geral',
      img: `${IM}bainha-magica.webp`,
      description:
        'O item surge em suas mãos no instante em que precisa ser utilizado. Desde que ele esteja em alcance curto, você pode empunhá-lo ou guardá-lo como uma ação livre. Além disso, se executar uma reação em que poderia usar o item, você pode empunhá-lo como parte dessa ação.'
    })
  ];
}

function buildEncantos() {
  return [
    ...buildEncantosArmas(),
    ...buildEncantosArmaduras(),
    ...buildEncantosEsotericos(),
    ...buildEncantosAcessorios()
  ];
}

module.exports = () => buildEncantos();
