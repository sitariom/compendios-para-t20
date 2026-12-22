#!/usr/bin/env node
/**
 * Piloto v3.0.0 — Fúlgor dos Deuses, Edição 25: Campeões e Condenados (RT20-025)
 * Fonte: RT20-25.pdf (Revista Tormenta 20 #25)
 *
 * Autorado integralmente a partir da leitura direta do PDF:
 *  - 9 Atores (7 NPCs + 2 Perigos Complexos ND 5) com 100% dos ataques, equipamentos,
 *    poderes atômicos, magias individuais (sem CD na magia!) e ActiveEffects canônicos.
 *  - 16 Itens standalone (armas/armaduras aprimoradas com ActiveEffects, consumíveis, tesouros, poder).
 *  - 1 Tabela de Rolagem (Encontros Aleatórios 1d6, p. 7).
 *  - 1 Diário estruturado com as cenas da aventura.
 *  - 1 Macro rastreadora do Mestre com wrapper `async try/catch`.
 */

const {
  buildNpcActor,
  buildHazardActor,
  buildWeaponAttack,
  buildSpecialPower,
  buildSpellItem,
  buildWeaponItem,
  buildArmorItem,
  buildItem,
  buildActiveEffect,
  buildCanonicalBiography
} = require('../create-entry');
const { buildAndWriteMaterial } = require('../lib/v3-pack-writer');
const { buildRt20025Journal } = require('./journals/rt20-025-journal');

const ICONS = {
  arcoLongo: 'systems/tormenta20/icons/itens/equipamentos/arco-longo.webp',
  espadaCurta: 'systems/tormenta20/icons/itens/equipamentos/espada-curta.webp',
  maca: 'systems/tormenta20/icons/itens/equipamentos/maca.webp',
  couroBatido: 'systems/tormenta20/icons/itens/equipamentos/couro-batido.webp',
  meiaArmadura: 'systems/tormenta20/icons/itens/equipamentos/meia-armadura.webp',
  cota: 'systems/tormenta20/icons/itens/equipamentos/brunea.webp',
  escudoLeve: 'systems/tormenta20/icons/itens/equipamentos/escudo-leve.webp',
  escudoPesado: 'systems/tormenta20/icons/itens/equipamentos/escudo-pesado.webp',
  flechas: 'systems/tormenta20/icons/itens/equipamentos/flechas.webp',
  cetro: 'systems/tormenta20/icons/itens/gerais/cetro-elemental.webp',
  bagaFogo: 'systems/tormenta20/icons/itens/gerais/baga-de-fogo.webp',
  essencia: 'systems/tormenta20/icons/itens/gerais/essencia-mana.webp',
  pocao: 'systems/tormenta20/icons/itens/itens-magicos/pocao-oleo.webp',
  simbolo: 'systems/tormenta20/icons/itens/gerais/simbolo-sagrado.webp',
  gema: 'systems/tormenta20/icons/itens/itens-magicos/gema-elemental.webp',
  ferramenta: 'systems/tormenta20/icons/itens/gerais/ferramenta-pesada.webp',
  durao: 'systems/tormenta20/icons/poderes/classes/combatentes/durao.webp',
  ataqueEsp: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp',
  ataqueExt: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-extra.webp',
  marca: 'systems/tormenta20/icons/poderes/classes/especialistas/marca-presa.webp',
  esquiva: 'systems/tormenta20/icons/poderes/classes/especialistas/esquiva-sagaz.webp',
  combate: 'systems/tormenta20/icons/poderes/combate.webp',
  sopro: 'systems/tormenta20/icons/poderes/ameacas/sopro-gas.webp',
  imunidade: 'systems/tormenta20/icons/poderes/ameacas/imunidade-magia.webp',
  derrubar: 'systems/tormenta20/icons/poderes/ameacas/derrubar.webp',
  fogo: 'systems/tormenta20/icons/magias/bola-de-fogo.webp',
  raio: 'systems/tormenta20/icons/magias/barragem-elemental.webp',
  escudoMag: 'systems/tormenta20/icons/poderes/classes/combatentes/bencao-justica-egide.webp',
  cura: 'systems/tormenta20/icons/poderes/concedidos-vida.webp'
};

const T = (rel) => `modules/compendios-para-t20/assets/tokens/${rel}`;

function npcEquip(name, tipo, { qtd = 1, esp = 1, preco = 0, def = 0, pen = 0, maxAtr = 0, img, desc = '', slotType = 'body' } = {}) {
  return buildItem({
    name,
    type: 'equipamento',
    img,
    description: desc || `<p>${name}.</p>`,
    system: {
      tipo,
      qtd,
      espacos: esp,
      preco,
      equipado: false,
      equipado2: { slot: 0, type: slotType },
      armadura: { value: def, penalidade: pen, maxAtr }
    }
  });
}

function buildSpec() {
  const actors = [
    // 1. Golem de Tharun-Kel (ND 1, Grande 2x2)
    buildNpcActor({
      name: 'Golem de Tharun-Kel',
      nd: '1',
      papel: 'padrao',
      tipoMonstro: 'con',
      tamanho: 'gra',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Metade.',
      rd: '5',
      resistenciasTexto: 'redução de dano 5, imunidade a eletricidade',
      resistencias: { rdGeral: 5, imunidadesDano: ['eletricidade'], idiomas: [] },
      tokenTexture: T('2mtt/irongolem.png'),
      img: T('2mtt/irongolem.png'),
      atributos: { for: 3, des: 1, con: 3, int: -5, sab: 0, car: -5 },
      attributes: { pv: { value: 40, max: 40 }, pm: { value: 0, max: 0 }, defesa: { value: 15 } },
      pericias: { luta: 10, inic: 3, perc: 2, fort: 11, refl: 5, vont: 0 },
      biography: buildCanonicalBiography({
        nome: 'Golem de Tharun-Kel',
        citacao: 'Clank… bzzzt!',
        citacaoAutor: 'Golem de Tharun-Kel',
        observador: 'Moldados em metal bruto e animados por descargas erráticas de energia, são estátuas vivas de bronze e prata que despertam quando o poder elemental flui pelas ruínas.',
        observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
        descricao: 'é um vestígio de civilizações monstruosas anteriores aos elfos, anões e humanos de Arton. Erguidos em bronze oxidado e prata para vigiar os corredores profundos de Tharun-Kel, esses sentinelas permanecem imóveis por séculos até que o fluxo elemental da tempestade os reanime em clarões azulados. Sem mente nem piedade, obedecem mecanicamente a ordens esquecidas — até que intrusos astutos estudem suas runas enfraquecidas ou desativem o mecanismo ancestral.',
        fonte: 'Fúlgor dos Deuses #25, p. 25'
      }),
      items: [
        buildWeaponAttack({
          name: 'Pancada',
          img: ICONS.combate,
          proposito: 'corpo-a-corpo',
          empunhadura: 'uma',
          ataque: 10,
          skill: 'luta',
          dano: '2d8',
          bonusDano: 4,
          tipoDano: 'impacto',
          extraDano: [{ formula: '1d6', tipo: 'eletricidade' }],
          flavorPhrase: 'CLANG—BZZZT!',
          flavorAction: 'O punho colossal de bronze oxidado desce como um trovão engarrafado, saltando arcos azulados no impacto.',
          description: '<p><strong>Corpo a Corpo:</strong> Pancada +10 (2d8+4 impacto, mais 1d6 eletricidade).</p>'
        }),
        buildSpecialPower({
          name: 'Núcleo Relampejante',
          img: ICONS.raio,
          execucao: 'passive',
          flavorPhrase: 'VRZZZZZ — *recarregando!*',
          flavorAction: 'Em vez de avariar o construto, o relâmpago percorre suas placas metálicas e solda as rachaduras do bronze.',
          description: '<p>Se o golem fosse sofrer dano de eletricidade, em vez disso ele cura PV em quantidade igual ao dano que sofreria.</p>'
        }),
        buildSpecialPower({
          name: 'Runa Motora',
          img: ICONS.ferramenta,
          execucao: 'passive',
          flavorPhrase: 'CLIK—kzzzt… *silêncio.*',
          flavorAction: 'Um golpe preciso na junção rúnica interrompe temporariamente a circulação energética que anima o colosso.',
          description: '<p>Um personagem pode fazer um ataque contra um ponto nervoso específico de circulação energética do golem com uma penalidade de –5, não causando dano, mas deixando-o paralisado por 1 rodada.</p>'
        })
      ]
    }),

    // 2. Ceret'th (ND 5, Enorme 3x3)
    buildNpcActor({
      name: "Ceret'th",
      nd: '5',
      cd: 22,
      papel: 'solo',
      tipoMonstro: 'esp',
      raca: 'Elemental',
      tamanho: 'eno',
      deslocamento: '0m (0q)',
      sentidos: 'percepção às cegas',
      tesouro: 'Nenhum.',
      resistenciasTexto: 'imunidade a acertos críticos, atordoamento, caído, cansaço, efeitos de metabolismo, eletricidade e paralisia, vulnerabilidade a ácido',
      resistencias: {
        imunidadesDano: ['eletricidade'],
        vulnerabilidadesDano: ['acido'],
        ic: ['atordoado', 'caido', 'fatigado', 'paralisado'],
        icCustom: 'acertos críticos, efeitos de metabolismo',
        idiomas: []
      },
      tokenTexture: T('2mtt/stormelemental.png'),
      img: T('2mtt/stormelemental.png'),
      atributos: { for: 5, des: 3, con: 3, int: -4, sab: 0, car: -2 },
      attributes: { pv: { value: 200, max: 200 }, pm: { value: 0, max: 0 }, defesa: { value: 24 } },
      pericias: { luta: 17, inic: 5, perc: 4, fort: 17, refl: 5, vont: 11 },
      biography: buildCanonicalBiography({
        nome: "Ceret'th",
        citacao: 'Vrooooom—crack!',
        citacaoAutor: "Ceret'th",
        observador: 'Surge como um redemoinho denso e ciclônico, fendido por relâmpagos azulados que traçam rostos e gritos presos em sua fúria ancestral.',
        observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
        descricao: 'é um resquício primordial de eras em que os céus ainda guerreavam contra a terra, aprisionado — ou enraizado por razões insondáveis — no salão mais fundo de Tharun-Kel. Sem inteligência compreensível nem piedade, toda a masmorra e suas proles funcionam como extensão de seus sentidos. Em seu âmago pulsa o coração faiscante: uma gema de tempestade cristalizada cobiçada pela Igreja de Arsenal para forjar uma arma sagrada contra o Fullgor.',
        fonte: 'Fúlgor dos Deuses #25, pp. 25–26'
      }),
      items: [
        buildWeaponAttack({
          name: 'Lufada Lacerante',
          img: ICONS.sopro,
          proposito: 'corpo-a-corpo',
          empunhadura: 'uma',
          ataque: 17,
          skill: 'luta',
          dano: '2d6',
          bonusDano: 0,
          tipoDano: 'corte',
          ataques: 2,
          criticoM: 19,
          criticoX: 2,
          flavorPhrase: 'FWWWOOOOSH—SHHHRIIK!',
          flavorAction: 'Lâminas invisíveis de vento pressurizado giram em dois cortes ciclônicos capazes de fatiar pedra e aço.',
          description: '<p><strong>Corpo a Corpo:</strong> Lufada lacerante x2 +17 (2d6 corte, 19).</p>'
        }),
        buildSpecialPower({
          name: 'Corpo Tempestuoso',
          img: ICONS.imunidade,
          execucao: 'passive',
          flavorPhrase: 'Vrooooom…',
          flavorAction: 'A forma etérea e furiosa atravessa frestas e espaços ocupados, ignorando aço comum que não seja metálico ou mágico.',
          description: '<p>O Ceret’th pode atravessar qualquer fresta por onde o ar passaria, pode entrar em espaços ocupados por outras criaturas e só pode ser afetado por armas metálicas e efeitos mágicos.</p>'
        }),
        buildSpecialPower({
          name: 'Relâmpago Selvagem',
          img: ICONS.raio,
          execucao: 'free',
          alcance: 'medium',
          cd: 20,
          resistencia: 'Reflexos reduz à metade',
          flavorPhrase: 'KRACK—THOOM!',
          flavorAction: 'Um arco elétrico brutal salta do olho da tempestade diretamente contra o alvo mais carregado de metal.',
          description: '<p>Uma vez por rodada, causa 2d8 pontos de dano de eletricidade em uma criatura em alcance médio (Ref CD 20; CD 22 para criaturas empunhando ou vestindo armaduras ou armas metálicas; reduz à metade).</p>',
          rolls: [{ name: 'Dano de Eletricidade', type: 'dano', parts: [['2d8', 'eletricidade', '']] }]
        }),
        buildSpecialPower({
          name: 'Retribuição Raivosa',
          img: ICONS.ataqueEsp,
          execucao: 'reaction',
          flavorPhrase: 'RAAAAOOM!',
          flavorAction: 'Ao sentir seu núcleo ameaçado, o redemoinho reage com um açoite instantâneo de ventania.',
          description: '<p>Quando o coração reluzente sofre um ataque, o Ceret’th pode fazer um ataque contra um inimigo dentro de seu alcance natural.</p>'
        }),
        buildSpecialPower({
          name: 'Turbilhão Bravio',
          img: ICONS.derrubar,
          execucao: 'passive',
          alcance: 'medium',
          cd: 22,
          resistencia: 'Fortitude evita',
          flavorPhrase: 'HWOOOOOOOOOOOSH!',
          flavorAction: 'Uma onda ciclônica irrompe do salão, lançando guerreiros e detritos contra as paredes de pedra.',
          description: '<p>No início de cada turno, criaturas Grandes ou menores em alcance médio ficam caídas e são empurradas 1d6 x 1,5m na direção oposta (Fort CD 22 evita; voadoras sofrem –5). Uma criatura empurrada sofre 1d6 de dano de impacto para cada 1,5m arrastada.</p>',
          rolls: [{ name: 'Dano por 1,5m', type: 'dano', parts: [['1d6', 'impacto', '']] }]
        }),
        buildSpecialPower({
          name: 'Vendaval Vivo',
          img: ICONS.sopro,
          execucao: 'passive',
          flavorPhrase: '*Uivo incessante ecoando nas ruínas*',
          flavorAction: 'A mera presença de Ceret’th dobra o clima ao redor em um vendaval impossível de acalmar.',
          description: '<p>O clima em uma esfera de 90m ao redor do Ceret’th é de ventos fortes e, numa esfera de 30m, é de vendaval. Estes climas não podem ser alterados.</p>'
        }),
        buildSpecialPower({
          name: 'Coração Reluzente',
          img: ICONS.gema,
          execucao: 'move',
          flavorPhrase: '*HUMMMM—pulsar incandescente*',
          flavorAction: 'Entre relâmpagos ensurdecedores, a gema primordial brilha como um sol azulado no centro do turbilhão.',
          description: '<p>Uma criatura adjacente pode gastar uma ação de movimento e fazer um teste de Atletismo (CD 20) para aproximar-se de seu núcleo. Se acertar um ataque contra o coração, causa o dobro do dano.</p>'
        })
      ]
    }),

    // 3. Proles de Ceret'th (ND 4, Grande 2x2, Voo 12m)
    buildNpcActor({
      name: "Proles de Ceret'th",
      nd: '4',
      cd: 18,
      papel: 'padrao',
      tipoMonstro: 'esp',
      raca: 'Elemental',
      tamanho: 'gra',
      deslocamento: '0m (0q), voo 12m (8q)',
      sentidos: 'percepção às cegas',
      tesouro: 'Nenhum.',
      resistenciasTexto: 'imunidade a acertos críticos, atordoamento, caído, cansaço, efeitos de metabolismo, eletricidade e paralisia, vulnerabilidade a ácido',
      resistencias: {
        imunidadesDano: ['eletricidade'],
        vulnerabilidadesDano: ['acido'],
        ic: ['atordoado', 'caido', 'fatigado', 'paralisado'],
        icCustom: 'acertos críticos, efeitos de metabolismo',
        idiomas: []
      },
      tokenTexture: T('2mtt/airelemental2.png'),
      img: T('2mtt/airelemental2.png'),
      atributos: { for: 3, des: 5, con: 1, int: -5, sab: 0, car: -2 },
      attributes: { pv: { value: 45, max: 45 }, pm: { value: 0, max: 0 }, defesa: { value: 18 } },
      pericias: { luta: 16, inic: 9, perc: 2, fort: 10, refl: 15, vont: 5 },
      biography: buildCanonicalBiography({
        nome: "Proles de Ceret'th",
        citacao: 'Zzzt—fwoosh!',
        citacaoAutor: "Proles de Ceret'th",
        observador: 'As proles de Ceret’th podem atravessar qualquer fresta por onde o ar passaria, podem entrar em espaços ocupados por outras criaturas e só podem ser afetadas por armas metálicas e efeitos mágicos.',
        observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
        descricao: 'são fragmentos menores nascidos da mesma fúria ciclônica de Ceret’th, vagando como uma matilha errática de redemoinhos translúcidos sobre as muralhas desabadas de Tharun-Kel. Atraídas por metal e barulho, circulam os invasores como lobos de ar e poeira, servindo simultaneamente de sentinelas e olhos distantes para a criatura primordial nas profundezas.',
        fonte: 'Fúlgor dos Deuses #25, p. 26'
      }),
      items: [
        buildWeaponAttack({
          name: 'Lufada Lacerante (Bando)',
          img: ICONS.sopro,
          proposito: 'corpo-a-corpo',
          empunhadura: 'uma',
          ataque: 16,
          skill: 'luta',
          dano: '2d6',
          bonusDano: 0,
          tipoDano: 'corte',
          ataques: 2,
          criticoM: 19,
          criticoX: 2,
          flavorPhrase: 'ZZZT—FWOOOOOSH!',
          flavorAction: 'O bando de pequenos ciclones fecha cerco em silvos agudos, cortando o ar com detritos e vento.',
          description: '<p><strong>Corpo a Corpo:</strong> [Bando] Lufada lacerante x2 +16 (2d6 corte, 19).</p>'
        }),
        buildSpecialPower({
          name: 'Corpo Tempestuoso',
          img: ICONS.imunidade,
          execucao: 'passive',
          flavorPhrase: '*Chiado elétrico entre pedras*',
          flavorAction: 'Poeira e ar se desfazem e se recompõem instantaneamente através das frestas das ruínas.',
          description: '<p>Atravessam qualquer fresta por onde o ar passaria, entram em espaços ocupados por outras criaturas e só podem ser afetadas por armas metálicas e efeitos mágicos.</p>'
        }),
        buildSpecialPower({
          name: 'Relâmpago Selvagem',
          img: ICONS.raio,
          execucao: 'free',
          alcance: 'short',
          cd: 18,
          resistencia: 'Reflexos reduz à metade',
          flavorPhrase: 'CRACK—ZAP!',
          flavorAction: 'Faíscas azuis saltam simultaneamente entre até dois intrusos próximos.',
          description: '<p>Uma vez por rodada, as proles causam 2d8 pontos de dano de eletricidade em até duas criaturas em alcance curto (Ref CD 18; CD 20 contra metal; reduz à metade).</p>',
          rolls: [{ name: 'Dano de Eletricidade', type: 'dano', parts: [['2d8', 'eletricidade', '']] }]
        }),
        buildSpecialPower({
          name: 'Núcleos Reluzentes',
          img: ICONS.gema,
          execucao: 'passive',
          flavorPhrase: '*Zumbido agudo no olho do redemoinho*',
          flavorAction: 'No centro de cada pequeno furacão, um ponto de luz mais denso pulsa vulnerável a um golpe certeiro.',
          description: '<p>Uma criatura pode realizar um ataque corpo a corpo com penalidade de –5 para atingir seus núcleos, causando o dobro do dano.</p>'
        })
      ]
    }),

    // 4. Irina Volensk, a Centelha Furiosa (ND 2, Maga 5º nível, CD 18, PM 30)
    buildNpcActor({
      name: 'Irina Volensk',
      nd: '2',
      cd: 18,
      papel: 'padrao',
      tipoMonstro: 'hum',
      raca: 'Humano',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: '',
      tesouro: 'Metade.',
      equipamento: 'Baga-de-fogo x5, cetro elemental (fogo), essência de mana x5.',
      resistenciasTexto: 'imunidade a medo',
      resistencias: { ic: ['amedrontado', 'apavorado'], idiomas: ['comum'] },
      tokenTexture: T('2mtt/humanwizard2.png'),
      img: T('2mtt/humanwizard2.png'),
      atributos: { for: -2, des: 2, con: 1, int: 6, sab: 2, car: 2 },
      attributes: { pv: { value: 47, max: 47 }, pm: { value: 30, max: 30 }, defesa: { value: 19 }, conjuracao: 'int' },
      pericias: { inic: 5, perc: 5, fort: 6, refl: 7, vont: 7 },
      biography: buildCanonicalBiography({
        nome: 'Irina Volensk',
        citacao: 'Só o poder desmedido pode enfrentar o Fullgor.',
        citacaoAutor: 'Irina Volensk',
        observador: 'Irina Volensk, a Centelha Furiosa, é uma maga humana, ex-estudiosa das tradições arcanas de Valkaria, devota de Arsenal.',
        observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
        descricao: '— a Centelha Furiosa — abandonou a cautela acadêmica das torres arcanas de Valkaria por acreditar que o conhecimento só tem valor quando transformado em arma decisiva. Devota fervorosa de Arsenal e artilharia arcana do grupo rival Os Pretendentes ao Martelo, despreza truques covardes e prefere o clarão aberto que incinera tudo à sua frente — ainda que se mostre igualmente convicta e orgulhosa sob acusação injusta.',
        fonte: 'Fúlgor dos Deuses #25, p. 26'
      }),
      items: [
        buildSpecialPower({
          name: 'Magia Acelerada',
          img: ICONS.raio,
          execucao: 'free',
          custo: 4,
          flavorPhrase: 'Rápido demais para vocês acompanharem!',
          flavorAction: 'As runas ao redor das mãos de Irina giram em fração de segundo, antecipando o próximo feitiço.',
          description: '<p>Uma vez por rodada, quando lança uma magia com execução de ação completa ou menor, Irina muda a execução dela para livre (+4 PM).</p>'
        }),
        buildSpellItem({
          name: 'Campo de Força',
          img: ICONS.escudoMag,
          circulo: 2,
          tipo: 'arc',
          escola: 'abj',
          execucao: 'reaction',
          custo: 4,
          alcance: 'self',
          duracao: 'inst',
          flavorPhrase: 'Acha mesmo que vai me tocar com isso?!',
          flavorAction: 'Um domo translúcido de energia escarlate explode ao redor de Irina no instante do impacto.',
          description: '<p>Quando sofre dano, Irina recebe redução de dano 30 contra este dano.</p>'
        }),
        buildSpellItem({
          name: 'Explosão de Chamas',
          img: ICONS.fogo,
          circulo: 1,
          tipo: 'arc',
          escola: 'evo',
          execucao: 'action',
          custo: 1,
          alcance: 'short',
          area: 'Cone de 6m',
          duracao: 'inst',
          flavorPhrase: 'Virem cinzas diante do fogo de Arsenal!',
          flavorAction: 'Um leque ensurdecedor de chamas abertas varre o chão à frente de Irina.',
          resistencia: { pericia: '', atributo: 'int', bonus: 0, txt: 'Reflexos reduz à metade' },
          rolls: [{ name: 'Dano de Fogo', type: 'dano', parts: [['4d6', 'fogo', '']] }],
          description: '<p>Criaturas num cone de 6m sofrem 4d6 pontos de dano de fogo (Reflexos reduz à metade).</p>'
        }),
        buildSpellItem({
          name: 'Toque Chocante',
          img: ICONS.raio,
          circulo: 1,
          tipo: 'arc',
          escola: 'evo',
          execucao: 'action',
          custo: 5,
          alcance: 'self',
          area: 'Esfera de 6m',
          duracao: 'inst',
          flavorPhrase: 'KRACK—Afastem-se ou fritem!',
          flavorAction: 'Irina crava as mãos carregadas no ar, liberando uma tempestade elétrica em círculo ao seu redor.',
          resistencia: { pericia: '', atributo: 'int', bonus: 0, txt: 'Fortitude reduz à metade' },
          rolls: [{ name: 'Dano de Eletricidade', type: 'dano', parts: [['4d8+4', 'eletricidade', '']] }],
          description: '<p>Irina dispara raios que atingem todas as criaturas em uma esfera de 6m ao seu redor, causando 4d8+4 pontos de dano de eletricidade (Fortitude reduz à metade).</p>'
        }),
        npcEquip('Cetro Elemental (Fogo)', 'esoterico', { esp: 1, preco: 750, img: ICONS.cetro, desc: '<p>Esotérico elemental de fogo (equipamento da ameaça).</p>' }),
        buildItem({ name: 'Baga-de-Fogo', type: 'consumivel', img: ICONS.bagaFogo, description: '<p>Item alquímico inflamável (x5).</p>', system: { tipo: 'alchemy', qtd: 5, espacos: 0.5, preco: 30, equipado: false } }),
        buildItem({ name: 'Essência de Mana', type: 'consumivel', img: ICONS.essencia, description: '<p>Recupera 1d4 PM (x5).</p>', system: { tipo: 'alchemy', qtd: 5, espacos: 0.5, preco: 50, equipado: false } })
      ]
    }),

    // 5. Kaellarem, o Falcão de Lamnor (ND 2)
    buildNpcActor({
      name: 'Kaellarem',
      nd: '2',
      papel: 'padrao',
      tipoMonstro: 'hum',
      raca: 'Elfo',
      tamanho: 'med',
      deslocamento: '12m (8q)',
      sentidos: 'visão na penumbra',
      tesouro: 'Metade.',
      equipamento: 'Arco longo pungente, couro batido reforçado, flechas x20, poção de Curar Ferimentos (2d8+2 PV) x2.',
      resistenciasTexto: 'imunidade a medo',
      resistencias: { ic: ['amedrontado', 'apavorado'], idiomas: ['comum', 'elfico'] },
      tokenTexture: T('2mtt/elfrogue7.png'),
      img: T('2mtt/elfrogue7.png'),
      atributos: { for: 2, des: 6, con: -1, int: 1, sab: 3, car: 0 },
      attributes: { pv: { value: 49, max: 49 }, pm: { value: 0, max: 0 }, defesa: { value: 21 } },
      pericias: { pont: 12, inic: 9, perc: 6, fort: 4, refl: 11, vont: 8 },
      biography: buildCanonicalBiography({
        nome: 'Kaellarem',
        citacao: 'Não importa quantas vezes se cai, e sim quantas se levanta.',
        citacaoAutor: 'Kaellarem',
        observador: 'Kaellarem, o Falcão de Lamnor, é um arqueiro élfico lendário. Abateu dragões menores nas montanhas de Lamnor. Empunha um arco feito de ossos e tendões monstruosos.',
        observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
        descricao: '— o Falcão de Lamnor — carrega nos olhos a dor e o orgulho ferido da saudosa Lenórienn. Caçador lendário que abateu dragões menores nas montanhas de Lamnor, vê na fé severa de Arsenal a última chance de reerguer a honra élfica através da força e da superação. Frio e observador durante a caçada, só perde a calma quando alguém insulta sua terra ou questiona sua honra como atirador.',
        fonte: 'Fúlgor dos Deuses #25, pp. 26–27'
      }),
      items: [
        buildWeaponAttack({
          name: 'Arco Longo Pungente',
          img: ICONS.arcoLongo,
          proposito: 'disparo',
          empunhadura: 'duas',
          alcance: 'medium',
          ataque: 12,
          skill: 'pont',
          dano: '1d8',
          bonusDano: 9,
          tipoDano: 'perfuracao',
          criticoM: 20,
          criticoX: 3,
          flavorPhrase: 'Respira… solta. *TWANG!*',
          flavorAction: 'A flecha de aljava comum corta o vendaval em trajetória impecável, mirando direto no ponto vital.',
          description: '<p><strong>À Distância:</strong> Arco longo pungente +12 (1d8+9, x3, alcance médio).</p>'
        }),
        buildSpecialPower({
          name: 'Disparo Preciso',
          img: ICONS.ataqueExt,
          execucao: 'passive',
          flavorPhrase: 'Não importa quem está na frente — eu só enxergo o alvo.',
          flavorAction: 'Kaellarem acompanha a dança do combate corpo a corpo com paciência cirúrgica, disparando sem hesitar.',
          description: '<p>Kaellarem pode fazer ataques à distância contra oponentes envolvidos em combate corpo a corpo sem sofrer a penalidade de –5 no teste de ataque.</p>'
        }),
        buildSpecialPower({
          name: 'Evasão',
          img: ICONS.esquiva,
          execucao: 'passive',
          flavorPhrase: 'Lento demais para um filho de Lamnor.',
          flavorAction: 'Com um giro felino entre pedras e fumaça, o elfo sai completamente ileso da área de impacto.',
          description: '<p>Quando sofre um efeito que permite um teste de Reflexos para reduzir o dano à metade, Kaellarem não sofre dano algum se passar.</p>'
        }),
        buildSpecialPower({
          name: 'Marca da Presa',
          img: ICONS.marca,
          execucao: 'move',
          alcance: 'short',
          duracao: 'scene',
          flavorPhrase: 'Achei a sua brecha. Não sai vivo daqui.',
          flavorAction: 'Os olhos élficos semicerram, analisando cada falha na guarda do oponente antes de puxar a próxima flecha.',
          description: '<p>Kaellarem analisa uma criatura em alcance curto. Até o fim da cena, ele recebe +1d8 em rolagens de dano contra essa criatura.</p>',
          rolls: [{ name: 'Dano Extra', type: 'dano', parts: [['1d8', 'perfuracao', '']] }],
          effects: [buildActiveEffect({
            name: 'Marca da Presa (+1d8 dano)',
            img: ICONS.marca,
            transfer: true,
            disabled: true,
            description: '+1d8 em rolagens de dano contra o alvo marcado até o fim da cena.',
            origin: 'Marca da Presa',
            changes: [{ key: 'system.modificadores.dano.geral', mode: 2, value: '1d8' }]
          })]
        }),
        npcEquip('Couro Batido Reforçado', 'leve', { def: 4, pen: -2, maxAtr: 4, esp: 1, preco: 335, img: ICONS.couroBatido, desc: '<p>Armadura leve reforçada (+4 Defesa, –2 penalidade).</p>' }),
        buildItem({ name: 'Flechas', type: 'consumivel', img: ICONS.flechas, description: '<p>Munição para arco (x20).</p>', system: { tipo: 'ammo', qtd: 20, espacos: 1, preco: 1, equipado: false } }),
        buildItem({ name: 'Poção de Curar Ferimentos (2d8+2 PV)', type: 'consumivel', img: ICONS.pocao, description: '<p>Recupera 2d8+2 PV (x2).</p>', system: { tipo: 'potion', qtd: 2, espacos: 0.5, preco: 30, equipado: false } })
      ]
    }),

    // 6. Thorgan Punho de Bronze (ND 2)
    buildNpcActor({
      name: 'Thorgan Punho de Bronze',
      nd: '2',
      papel: 'padrao',
      tipoMonstro: 'hum',
      raca: 'Anão',
      tamanho: 'med',
      deslocamento: '6m (4q)',
      sentidos: 'visão no escuro',
      tesouro: 'Metade.',
      equipamento: 'Meia armadura reforçada, escudo pesado espinhoso, espada curta cruel, poção de Curar Ferimentos (2d8+2 PV) x2.',
      resistenciasTexto: 'imunidade a medo',
      resistencias: { ic: ['amedrontado', 'apavorado'], idiomas: ['comum', 'anao'] },
      tokenTexture: T('2mtt/dwarffighter2.png'),
      img: T('2mtt/dwarffighter2.png'),
      atributos: { for: 4, des: 0, con: 5, int: -1, sab: 1, car: 1 },
      attributes: { pv: { value: 70, max: 70 }, pm: { value: 0, max: 0 }, defesa: { value: 28 } },
      pericias: { luta: 10, inic: 3, perc: 4, fort: 10, refl: 5, vont: 6 },
      biography: buildCanonicalBiography({
        nome: 'Thorgan Punho de Bronze',
        citacao: 'Cada batalha é o torneio final!',
        citacaoAutor: 'Thorgan Punho de Bronze',
        observador: 'Thorgan Punho de Bronze é um ex-gladiador anão, campeão das arenas, orgulhoso e violento.',
        observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
        descricao: 'forjou sua lenda no sangue e na areia das arenas antes de jurar lealdade ao Deus da Guerra. Orgulhoso, barulhento e implacável na linha de frente dos Pretendentes ao Martelo, trata cada embate como a grande final de um torneio — batendo a espada no escudo como tambor de guerra para provocar o inimigo e manter os companheiros atrás de sua muralha de bronze.',
        fonte: 'Fúlgor dos Deuses #25, pp. 26–27'
      }),
      items: [
        buildWeaponAttack({
          name: 'Espada Curta Cruel',
          img: ICONS.espadaCurta,
          proposito: 'corpo-a-corpo',
          empunhadura: 'leve',
          ataque: 10,
          skill: 'luta',
          dano: '1d6',
          bonusDano: 5,
          tipoDano: 'perfuracao',
          criticoM: 19,
          criticoX: 2,
          flavorPhrase: 'Prova o aço do campeão, nanico!',
          flavorAction: 'Thorgan investe por trás do escudo, estocando curto e cruel no vão da armadura rival.',
          description: '<p><strong>Corpo a Corpo:</strong> Espada curta cruel +10 (1d6+5, 19).</p>'
        }),
        buildWeaponAttack({
          name: 'Escudo Pesado',
          img: ICONS.escudoPesado,
          proposito: 'corpo-a-corpo',
          empunhadura: 'uma',
          ataque: 10,
          skill: 'luta',
          dano: '1d8',
          bonusDano: 4,
          tipoDano: 'impacto',
          flavorPhrase: 'BONG! Quem disse que escudo não mata?!',
          flavorAction: 'O anão gira todo o peso do corpo, arremessando a borda espinhosa do escudo contra o rosto do adversário.',
          description: '<p><strong>Corpo a Corpo:</strong> Escudo pesado espinhoso +10 (1d8+4, impacto).</p>'
        }),
        buildSpecialPower({
          name: 'Durão',
          img: ICONS.durao,
          execucao: 'reaction',
          flavorPhrase: 'Só isso?! Já levei pior na arena!',
          flavorAction: 'Trincando os dentes, Thorgan absorve o golpe brutal sem dar um único passo para trás.',
          description: '<p>Uma vez por rodada, quando sofre dano, Thorgan reduz esse dano à metade.</p>'
        }),
        buildSpecialPower({
          name: 'Pancada Estonteante',
          img: ICONS.derrubar,
          execucao: 'free',
          flavorPhrase: 'Toma isso e tenta ficar de pé!',
          flavorAction: 'O impacto do escudo deixa o inimigo atordoado e de guarda aberta por um instante decisivo.',
          description: '<p>Uma criatura atingida pelo ataque de escudo pesado de Thorgan fica desprevenida por 1 rodada.</p>'
        }),
        npcEquip('Meia Armadura Reforçada', 'pesada', { def: 8, pen: -5, maxAtr: 1, esp: 3, preco: 900, img: ICONS.meiaArmadura, desc: '<p>Armadura pesada reforçada (+8 Defesa, –5 penalidade).</p>' }),
        npcEquip('Escudo Pesado Espinhoso', 'escudo', { def: 2, pen: -2, maxAtr: 0, esp: 2, preco: 315, img: ICONS.escudoPesado, slotType: 'hand', desc: '<p>Escudo pesado com espinhos (+2 Defesa, –2 penalidade).</p>' }),
        buildItem({ name: 'Poção de Curar Ferimentos (2d8+2 PV)', type: 'consumivel', img: ICONS.pocao, description: '<p>Recupera 2d8+2 PV (x2).</p>', system: { tipo: 'potion', qtd: 2, espacos: 0.5, preco: 30, equipado: false } })
      ]
    }),

    // 7. Selisse, a Voz de Ferro (ND 2, Clériga 5º nível, CD 18, PM 25, RD 5)
    buildNpcActor({
      name: 'Selisse, a Voz de Ferro',
      nd: '2',
      cd: 18,
      papel: 'padrao',
      tipoMonstro: 'con',
      tamanho: 'med',
      deslocamento: '6m (4q)',
      sentidos: '',
      tesouro: 'Metade.',
      equipamento: 'Cota de malha reforçada, escudo leve, essência de mana x3, maça aumentada maciça, símbolo sagrado.',
      rd: '5',
      resistenciasTexto: 'imunidade a medo, redução de dano 5',
      resistencias: { rdGeral: 5, ic: ['amedrontado', 'apavorado'], idiomas: ['comum'] },
      tokenTexture: T('2mtt/warforgedsoldier.png'),
      img: T('2mtt/warforgedsoldier.png'),
      atributos: { for: 3, des: -1, con: 4, int: 0, sab: 5, car: 1 },
      attributes: { pv: { value: 51, max: 51 }, pm: { value: 25, max: 25 }, defesa: { value: 24 }, conjuracao: 'sab' },
      pericias: { luta: 10, inic: 2, perc: 8, fort: 9, refl: 4, vont: 10 },
      biography: buildCanonicalBiography({
        nome: 'Selisse, a Voz de Ferro',
        citacao: 'Quem carrega a marca de Arsenal não choraminga desvantagens.',
        citacaoAutor: 'Selisse, a Voz de Ferro',
        observador: 'Selisse, a Voz de Ferro, é uma clériga golem forjada para o combate, entoa preces que soam como guerra.',
        observadorAutor: 'Grunk Ferroforja, Goblin Escriba',
        descricao: 'é uma clériga golem forjada especificamente para a guerra e líder inquestionável d’Os Pretendentes ao Martelo. Guiada por augúrios e vidências do próprio Arsenal, entoa preces com voz metálica que soam como marchas de batalha. Enxerga misericórdia como fraqueza e disciplina como a mais alta das virtudes — mas ainda assim é fiel ao código honesto de força e combate aberto que o Deus da Guerra exige.',
        fonte: 'Fúlgor dos Deuses #25, pp. 26–27'
      }),
      items: [
        buildWeaponAttack({
          name: 'Maça Aumentada Maciça',
          img: ICONS.maca,
          proposito: 'corpo-a-corpo',
          empunhadura: 'uma',
          ataque: 10,
          skill: 'luta',
          dano: '1d10',
          bonusDano: 3,
          tipoDano: 'impacto',
          criticoM: 20,
          criticoX: 3,
          flavorPhrase: 'Que a sentença de ferro seja cumprida!',
          flavorAction: 'A pesada maça de guerra desce num arco impecável, ressoando como um sino de batalha ao atingir.',
          description: '<p><strong>Corpo a Corpo:</strong> Maça aumentada maciça +10 (1d10+3, x3, impacto).</p>'
        }),
        buildSpecialPower({
          name: 'Prece de Combate',
          img: ICONS.cura,
          execucao: 'free',
          custo: 2,
          flavorPhrase: 'Arsenal não espera quem reza ajoelhado!',
          flavorAction: 'Selisse recita o verso litúrgico sem interromper o avanço de seu escudo.',
          description: '<p>Quando lança uma magia divina com tempo de conjuração de uma ação padrão em si mesma, Selisse pode lançá-la como uma ação de movimento (+2 PM).</p>'
        }),
        buildSpellItem({
          name: 'Curar Ferimentos',
          img: ICONS.cura,
          circulo: 1,
          tipo: 'div',
          escola: 'evo',
          execucao: 'action',
          custo: 5,
          alcance: 'short',
          duracao: 'inst',
          flavorPhrase: 'Levante-se! A guerra ainda não terminou!',
          flavorAction: 'Uma luz púrpura e quente envolve o aliado, fechando feridas em estalos metálicos de energia divina.',
          rolls: [{ name: 'Cura', type: 'cura', parts: [['4d8+4', 'curapv', '']] }],
          description: '<p>Uma criatura em alcance curto cura 4d8+4 PV.</p>'
        }),
        buildSpellItem({
          name: 'Bênção',
          img: ICONS.ataqueEsp,
          circulo: 1,
          tipo: 'div',
          escola: 'enc',
          execucao: 'action',
          custo: 3,
          alcance: 'short',
          duracao: 'scene',
          flavorPhrase: 'Pelo Martelo dos Trovões — ergam suas armas!',
          flavorAction: 'O timbre metálico da clériga reverbera pelo salão, endurecendo a vontade e a mira de seus aliados.',
          description: '<p>Aliados em alcance curto recebem +2 em testes de ataque e rolagens de dano até o fim da cena.</p>',
          effects: [buildActiveEffect({
            name: 'Bênção (+2 ataque / +2 dano)',
            img: ICONS.ataqueEsp,
            transfer: false,
            description: '+2 em testes de ataque e rolagens de dano até o fim da cena.',
            origin: 'Bênção',
            changes: [
              { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' },
              { key: 'system.modificadores.dano.geral', mode: 2, value: '2' }
            ]
          })]
        }),
        buildSpellItem({
          name: 'Escudo da Fé',
          img: ICONS.escudoMag,
          circulo: 1,
          tipo: 'div',
          escola: 'abj',
          execucao: 'reaction',
          custo: 3,
          alcance: 'short',
          duracao: 'round',
          flavorPhrase: 'Não cairá sob meu olhar!',
          flavorAction: 'Um selo reluzente de guerra se materializa no ar, desviando parte da força do ataque.',
          description: '<p>Quando uma criatura em alcance curto sofre um ataque, ela recebe +3 na Defesa por 1 turno.</p>',
          effects: [buildActiveEffect({
            name: 'Escudo da Fé (+3 Defesa)',
            img: ICONS.escudoMag,
            transfer: false,
            description: '+3 na Defesa por 1 turno.',
            origin: 'Escudo da Fé',
            changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '3' }]
          })]
        }),
        buildSpellItem({
          name: 'Soco de Arsenal',
          img: ICONS.combate,
          circulo: 2,
          tipo: 'div',
          escola: 'evo',
          execucao: 'action',
          custo: 5,
          alcance: 'medium',
          duracao: 'inst',
          flavorPhrase: 'Sintam o punho do Deus da Guerra! *BOOOOM!*',
          flavorAction: 'Um punho invisível de pura força divina estoura no ar, arremessando o oponente para trás.',
          resistencia: { pericia: '', atributo: 'sab', bonus: 0, txt: 'Fortitude reduz à metade e evita o empurrão' },
          rolls: [{ name: 'Dano de Impacto', type: 'dano', parts: [['5d6+3', 'impacto', '']] }],
          description: '<p>Uma criatura em alcance médio sofre 5d6+3 pontos de dano de impacto e é empurrada 3m na direção oposta (Fortitude reduz à metade e evita o empurrão).</p>'
        }),
        npcEquip('Cota de Malha Reforçada', 'pesada', { def: 7, pen: -3, maxAtr: 2, esp: 4, preco: 450, img: ICONS.cota, desc: '<p>Armadura pesada reforçada (+7 Defesa, –3 penalidade).</p>' }),
        npcEquip('Escudo Leve', 'escudo', { def: 1, pen: -1, maxAtr: 0, esp: 1, preco: 5, img: ICONS.escudoLeve, slotType: 'hand', desc: '<p>Escudo leve (+1 Defesa, –1 penalidade).</p>' }),
        npcEquip('Símbolo Sagrado', 'acessorio', { esp: 0.5, preco: 5, img: ICONS.simbolo, desc: '<p>Símbolo sagrado de Arsenal.</p>' }),
        buildItem({ name: 'Essência de Mana', type: 'consumivel', img: ICONS.essencia, description: '<p>Recupera 1d4 PM (x3).</p>', system: { tipo: 'alchemy', qtd: 3, espacos: 0.5, preco: 50, equipado: false } })
      ]
    }),

    // 8. A Porta dos Ventos (Perigo Complexo ND 5)
    buildHazardActor({
      name: 'A Porta dos Ventos',
      nd: '5',
      img: T('2mtt/ogregatekeeper1.png'),
      tokenTexture: T('2mtt/ogregatekeeper1.png'),
      goal: 'Abrir o portal ciclópico de Tharun-Kel, alinhando painéis e canais de vento para que o sopro correto atravesse a muralha. Fonte: Fúlgor dos Deuses #25, p. 12.',
      effects: 'O grupo deve acumular 4 sucessos antes de 3 falhas. Falhas: 1ª (2d6 impacto), 2ª (+5 em todas as CDs seguintes), 3ª (4d6 eletricidade, Ref CD 20 reduz metade, perigo reinicia).',
      actions: '<ul><li>Atletismo ou Luta CD 20</li><li>Atuação CD 22</li><li>Conhecimento CD 20</li><li>Investigação ou Ladinagem CD 22</li><li>Misticismo CD 22</li><li>Ofício (artesão ou engenheiro) CD 20</li><li>Percepção CD 22</li><li>Religião CD 20</li><li>Vontade CD 20</li></ul>'
    }),

    // 9. Uma Peleja Muito Esperada (Perigo Complexo ND 5)
    buildHazardActor({
      name: 'Uma Peleja Muito Esperada',
      nd: '5',
      img: T('2mtt/heavycrownsguard1.png'),
      tokenTexture: T('2mtt/heavycrownsguard1.png'),
      goal: 'Derrotar o grupo rival (Os Pretendentes ao Martelo) de forma narrativa. Fonte: Fúlgor dos Deuses #25, pp. 18–19.',
      effects: 'O grupo deve acumular 4 sucessos antes de 4 falhas. Cada falha derruba 1 PJ (0 PV, inconsciente); cada sucesso derruba 1 rival (0 PV, inconsciente).',
      actions: '<ul><li>Enganação CD 22</li><li>Guerra CD 20</li><li>Iniciativa CD 25</li><li>Intimidação CD 25</li><li>Luta CD 25</li><li>Misticismo CD 25</li><li>Percepção CD 20</li><li>Pontaria CD 25</li><li>Reflexos CD 25</li><li>Religião CD 20</li></ul>'
    })
  ];

  // 16 Itens standalone completos com ActiveEffects
  const items = [
    {
      item: buildWeaponItem({
        name: 'Arco Longo Pungente',
        img: ICONS.arcoLongo,
        proposito: 'disparo',
        empunhadura: 'duas',
        alcance: 'medium',
        dano: '1d8',
        tipoDano: 'perfuracao',
        criticoM: 20,
        criticoX: 3,
        preco: 1300,
        espacos: 2,
        melhorias: ['pungente'],
        description: '<p>Arco longo aprimorado (<strong>Pungente</strong>): fornece +2 em testes de ataque. Equipamento de Kaellarem. <em>Fonte: Fúlgor dos Deuses #25, p. 27.</em></p>'
      }),
      effects: [buildActiveEffect({
        name: 'Melhoria: Pungente (+2 ataque)',
        img: ICONS.arcoLongo,
        transfer: true,
        description: '+2 em testes de ataque.',
        origin: 'Arco Longo Pungente',
        changes: [{ key: 'system.modificadores.ataque.geral', mode: 2, value: '2' }]
      })]
    },
    {
      item: buildWeaponItem({
        name: 'Espada Curta Cruel',
        img: ICONS.espadaCurta,
        proposito: 'corpo-a-corpo',
        empunhadura: 'leve',
        dano: '1d6',
        tipoDano: 'perfuracao',
        criticoM: 19,
        criticoX: 2,
        preco: 310,
        espacos: 1,
        melhorias: ['cruel'],
        description: '<p>Espada curta aprimorada (<strong>Cruel</strong>): fornece +1 em rolagens de dano. Equipamento de Thorgan. <em>Fonte: Fúlgor dos Deuses #25, p. 27.</em></p>'
      }),
      effects: [buildActiveEffect({
        name: 'Melhoria: Cruel (+1 dano)',
        img: ICONS.espadaCurta,
        transfer: true,
        description: '+1 em rolagens de dano.',
        origin: 'Espada Curta Cruel',
        changes: [{ key: 'system.modificadores.dano.geral', mode: 2, value: '1' }]
      })]
    },
    {
      item: buildWeaponItem({
        name: 'Maça Aumentada Maciça',
        img: ICONS.maca,
        proposito: 'corpo-a-corpo',
        empunhadura: 'uma',
        dano: '1d10',
        tipoDano: 'impacto',
        criticoM: 20,
        criticoX: 3,
        preco: 312,
        espacos: 2,
        melhorias: ['macica'],
        description: '<p>Maça aumentada (dano 1d10) e maciça (multiplicador de crítico x3). Equipamento de Selisse. <em>Fonte: Fúlgor dos Deuses #25, p. 27.</em></p>'
      }),
      effects: []
    },
    {
      item: buildArmorItem({
        name: 'Couro Batido Reforçado',
        img: ICONS.couroBatido,
        tipo: 'leve',
        defesa: 4,
        penalidade: -2,
        maxAtr: 4,
        preco: 335,
        espacos: 1,
        description: '<p>Armadura leve reforçada (+4 Defesa, –2 penalidade). <em>Fonte: Fúlgor dos Deuses #25, p. 27.</em></p>'
      }),
      effects: [buildActiveEffect({
        name: 'Armadura: Couro Batido Reforçado (+4 Def / -2 PDA)',
        img: ICONS.couroBatido,
        transfer: true,
        description: 'Defesa +4 e penalidade de armadura -2.',
        origin: 'Couro Batido Reforçado',
        changes: [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '4' },
          { key: 'system.pericias.acro.outros', mode: 2, value: '-2' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '-2' },
          { key: 'system.pericias.ladi.outros', mode: 2, value: '-2' }
        ]
      })]
    },
    {
      item: buildArmorItem({
        name: 'Meia Armadura Reforçada',
        img: ICONS.meiaArmadura,
        tipo: 'pesada',
        defesa: 8,
        penalidade: -5,
        maxAtr: 1,
        preco: 900,
        espacos: 3,
        description: '<p>Armadura pesada reforçada (+8 Defesa, –5 penalidade). <em>Fonte: Fúlgor dos Deuses #25, p. 27.</em></p>'
      }),
      effects: [buildActiveEffect({
        name: 'Armadura: Meia Armadura Reforçada (+8 Def / -5 PDA)',
        img: ICONS.meiaArmadura,
        transfer: true,
        description: 'Defesa +8 e penalidade de armadura -5.',
        origin: 'Meia Armadura Reforçada',
        changes: [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '8' },
          { key: 'system.pericias.acro.outros', mode: 2, value: '-5' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '-5' },
          { key: 'system.pericias.ladi.outros', mode: 2, value: '-5' }
        ]
      })]
    },
    {
      item: buildArmorItem({
        name: 'Cota de Malha Reforçada',
        img: ICONS.cota,
        tipo: 'pesada',
        defesa: 7,
        penalidade: -3,
        maxAtr: 2,
        preco: 450,
        espacos: 4,
        description: '<p>Armadura pesada reforçada (+7 Defesa, –3 penalidade). <em>Fonte: Fúlgor dos Deuses #25, p. 27.</em></p>'
      }),
      effects: [buildActiveEffect({
        name: 'Armadura: Cota de Malha Reforçada (+7 Def / -3 PDA)',
        img: ICONS.cota,
        transfer: true,
        description: 'Defesa +7 e penalidade de armadura -3.',
        origin: 'Cota de Malha Reforçada',
        changes: [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '7' },
          { key: 'system.pericias.acro.outros', mode: 2, value: '-3' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '-3' },
          { key: 'system.pericias.ladi.outros', mode: 2, value: '-3' }
        ]
      })]
    },
    {
      item: buildArmorItem({
        name: 'Escudo Pesado Espinhoso',
        img: ICONS.escudoPesado,
        tipo: 'escudo',
        defesa: 2,
        penalidade: -2,
        maxAtr: 0,
        preco: 315,
        espacos: 2,
        description: '<p>Escudo pesado (+2 Defesa, –2 penalidade) equipado com espinhos. <em>Fonte: Fúlgor dos Deuses #25, p. 27.</em></p>'
      }),
      effects: [buildActiveEffect({
        name: 'Escudo Pesado (+2 Def / -2 PDA)',
        img: ICONS.escudoPesado,
        transfer: true,
        description: 'Defesa +2 e penalidade -2.',
        origin: 'Escudo Pesado Espinhoso',
        changes: [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' },
          { key: 'system.pericias.acro.outros', mode: 2, value: '-2' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '-2' },
          { key: 'system.pericias.ladi.outros', mode: 2, value: '-2' }
        ]
      })]
    },
    {
      item: buildArmorItem({
        name: 'Escudo Leve',
        img: ICONS.escudoLeve,
        tipo: 'escudo',
        defesa: 1,
        penalidade: -1,
        maxAtr: 0,
        preco: 5,
        espacos: 1,
        description: '<p>Escudo leve (+1 Defesa, –1 penalidade). <em>Fonte: Fúlgor dos Deuses #25, p. 27.</em></p>'
      }),
      effects: [buildActiveEffect({
        name: 'Escudo Leve (+1 Def / -1 PDA)',
        img: ICONS.escudoLeve,
        transfer: true,
        description: 'Defesa +1 e penalidade -1.',
        origin: 'Escudo Leve',
        changes: [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '1' },
          { key: 'system.pericias.acro.outros', mode: 2, value: '-1' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '-1' },
          { key: 'system.pericias.ladi.outros', mode: 2, value: '-1' }
        ]
      })]
    },
    {
      item: buildItem({
        name: 'Cetro Elemental (Fogo)',
        type: 'equipamento',
        img: ICONS.cetro,
        description: '<p>Esotérico elemental de fogo: aumenta o dano de magias de fogo em +1 dado do mesmo tipo (equipamento de Irina Volensk). <em>Fonte: Fúlgor dos Deuses #25, p. 26.</em></p>',
        system: { tipo: 'esoterico', qtd: 1, espacos: 1, preco: 750, equipado: false }
      }),
      effects: [buildActiveEffect({
        name: 'Cetro Elemental (Fogo)',
        img: ICONS.cetro,
        transfer: true,
        description: 'Amplifica dano de magias de fogo (+1d6).',
        origin: 'Cetro Elemental (Fogo)',
        changes: [{ key: 'system.modificadores.dano.mag', mode: 2, value: '1d6' }]
      })]
    },
    {
      item: buildItem({
        name: 'Baga-de-Fogo',
        type: 'consumivel',
        img: ICONS.bagaFogo,
        description: '<p>Catalisador/alquímico inflamável usado por Irina Volensk. <em>Fonte: Fúlgor dos Deuses #25, p. 26.</em></p>',
        system: { tipo: 'alchemy', qtd: 1, espacos: 0.5, preco: 30 }
      }),
      effects: []
    },
    {
      item: buildItem({
        name: 'Essência de Mana',
        type: 'consumivel',
        img: ICONS.essencia,
        description: '<p>Recupera <strong>1d4 PM</strong>. <em>Fonte: Fúlgor dos Deuses #25, pp. 26–27.</em></p>',
        system: { tipo: 'alchemy', qtd: 1, espacos: 0.5, preco: 50, rolls: [{ name: 'Recuperar PM', type: 'formula', parts: [['1d4', '', '']] }] }
      }),
      effects: []
    },
    {
      item: buildItem({
        name: 'Poção de Curar Ferimentos (2d8+2 PV)',
        type: 'consumivel',
        img: ICONS.pocao,
        description: '<p>Recupera <strong>2d8+2 PV</strong>. <em>Fonte: Fúlgor dos Deuses #25, p. 27.</em></p>',
        system: { tipo: 'potion', qtd: 1, espacos: 0.5, preco: 30, rolls: [{ name: 'Cura', type: 'cura', parts: [['2d8+2', 'curapv', '']] }] }
      }),
      effects: []
    },
    {
      item: buildItem({
        name: 'Flechas',
        type: 'consumivel',
        img: ICONS.flechas,
        description: '<p>Munição para arco longo (x20). <em>Fonte: Fúlgor dos Deuses #25, p. 27.</em></p>',
        system: { tipo: 'ammo', qtd: 20, espacos: 1, preco: 1 }
      }),
      effects: []
    },
    {
      item: buildItem({
        name: 'Símbolo Sagrado (Arsenal)',
        type: 'equipamento',
        img: ICONS.simbolo,
        description: '<p>Símbolo sagrado de Arsenal, Deus da Guerra. <em>Fonte: Fúlgor dos Deuses #25, p. 27.</em></p>',
        system: { tipo: 'acessorio', qtd: 1, espacos: 0.5, preco: 5 }
      }),
      effects: []
    },
    {
      item: buildItem({
        name: "Coração Reluzente de Ceret'th",
        type: 'tesouro',
        img: ICONS.gema,
        description: '<p>Gema de energia pura — fragmento cristalizado de tempestade deixado para trás após a derrota de Ceret’th. <em>Fonte: Fúlgor dos Deuses #25, pp. 15, 25.</em></p>',
        system: { qtd: 1, espacos: 1, preco: 0 }
      }),
      effects: []
    },
    {
      item: buildSpecialPower({
        name: 'Marca de Arsenal (Aprimorada)',
        img: ICONS.ataqueEsp,
        tipo: 'concedido',
        execucao: 'passive',
        description: '<p>Versão aprimorada da Marca de Arsenal concedida ao grupo que executa os rivais (+5 em vez de +2). <em>Fonte: Fúlgor dos Deuses #25, p. 21.</em></p>'
      }),
      effects: [buildActiveEffect({
        name: 'Marca de Arsenal Aprimorada (+5)',
        img: ICONS.ataqueEsp,
        transfer: true,
        description: 'Bônus aprimorado de +5 da Marca de Arsenal.',
        origin: 'Marca de Arsenal (Aprimorada)',
        changes: [{ key: 'system.modificadores.ataque.geral', mode: 2, value: '5' }]
      })]
    }
  ];

  const tables = [
    {
      name: 'Encontros Aleatórios (1d6) — Fúlgor dos Deuses #25',
      formula: '1d6',
      img: ICONS.sopro,
      description: 'Encontros durante a jornada Rastros de Vento até Tharun-Kel (p. 7).',
      results: [
        { range: [1, 1], text: 'Pista Confusa (Investigação ou Sobrevivência CD 24; falha –5 no próximo teste)' },
        { range: [2, 2], text: 'Chuva de Faíscas (Fortitude ou Reflexos CD 20 metal / CD 12 demais; falha 2d6 eletricidade)' },
        { range: [3, 3], text: 'Garganta dos Uivos' },
        { range: [4, 4], text: 'Harpias das Fendas (1d4 harpias)' },
        { range: [5, 5], text: 'Ventos Ventanistas' },
        { range: [6, 6], text: 'Armadilhas de Caçador' }
      ]
    }
  ];

  const journals = buildRt20025Journal();

  const macros = [
    {
      name: 'Campeões e Condenados — Rastreador & Testes (Edição 25)',
      type: 'script',
      img: ICONS.ferramenta,
      command: `(async () => {
  try {
    if (!game?.ready || !ui?.notifications) return;
    const FLAG_KEY = "fullgor25Campeoes";
    const state = foundry.utils.mergeObject(
      { rajadasFalhas: 0, rivaisSucessos: 0, rivaisFalhas: 0 },
      game.user.getFlag("world", FLAG_KEY) || {}
    );
    const save = async (next, msg) => {
      await game.user.setFlag("world", FLAG_KEY, next);
      if (msg) await ChatMessage.create({ content: msg });
    };
    const packTab = game.packs.get("compendios-para-t20.rt20-025-tabelas");
    const tables = packTab ? await packTab.getIndex() : [];
    new Dialog({
      title: "Fúlgor #25 — Campeões e Condenados",
      content: \`<form style="display:flex;flex-direction:column;gap:6px;">
        <p><b>Rajadas de Vento:</b> falhas <b>\${state.rajadasFalhas}</b> (2d6 impacto)</p>
        <p><b>Peleja contra Rivais:</b> Sucessos <b>\${state.rivaisSucessos}/4</b> | Falhas <b>\${state.rivaisFalhas}/4</b></p>
      </form>\`,
      buttons: {
        vento: {
          label: "Falha Vento (2d6)",
          callback: async () => {
            const roll = await (new Roll("2d6")).evaluate();
            await roll.toMessage({ flavor: "Rajadas de Vento — Dano de Impacto" });
            await save({ ...state, rajadasFalhas: state.rajadasFalhas + 1 });
          }
        },
        ok: { label: "Rival +1 Sucesso", callback: () => save({ ...state, rivaisSucessos: state.rivaisSucessos + 1 }, "<p><strong>RT20-025:</strong> +1 sucesso na peleja!</p>") },
        err: { label: "Rival +1 Falha", callback: () => save({ ...state, rivaisFalhas: state.rivaisFalhas + 1 }, "<p><strong>RT20-025:</strong> +1 falha na peleja!</p>") },
        tab: {
          label: "Rolar Encontros (1d6)",
          callback: async () => {
            if (!tables.size) return ui.notifications.warn("Pack rt20-025-tabelas vazio.");
            const doc = await packTab.getDocument(tables.contents[0]._id);
            await doc?.draw({ displayChat: true });
          }
        },
        reset: { label: "Zerar", callback: () => save({ rajadasFalhas: 0, rivaisSucessos: 0, rivaisFalhas: 0 }) }
      },
      default: "ok"
    }).render(true);
  } catch (err) {
    console.error("[compendios-para-t20] Erro macro RT20-025:", err);
    ui.notifications?.error("Erro na macro RT20-025: " + (err?.message || err));
  }
})();
`
    }
  ];

  return {
    id: 'RT20-025',
    titulo: 'Fúlgor dos Deuses — Edição 25: Campeões e Condenados',
    tituloCurto: 'RT20-025',
    packPrefix: 'rt20-025',
    basePath: 'packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-25',
    folderRaiz: 'Revista Tormenta 20',
    folderCampanha: 'Fúlgor dos Deuses',
    folderNome: 'Edição 25',
    actors,
    items,
    tables,
    journals,
    macros,
    requireFullJournalLinks: true,
    requireImmersiveFlavor: true
  };
}

if (require.main === module) {
  const apply = process.argv.includes('--apply');
  buildAndWriteMaterial(buildSpec(), { apply })
    .then((res) => console.log(JSON.stringify(res, null, 2)))
    .catch((err) => {
      console.error('❌', err.message);
      process.exit(1);
    });
}

module.exports = { buildSpec };
