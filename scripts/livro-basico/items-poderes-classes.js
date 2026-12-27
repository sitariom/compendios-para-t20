#!/usr/bin/env node
/**
 * Habilidades e Poderes de Classe declarativos v3.1.1 — Tormenta 20: Livro Básico (JdA)
 * Capítulo 1: Classes (pp. 36–84; PDF pp. 42–90)
 *
 * Cobre 100% das 14 classes:
 *  arcanista, barbaro, bardo, bucaneiro, cacador, cavaleiro, clerigo,
 *  druida, guerreiro, inventor, ladino, lutador, nobre, paladino.
 *
 * Exporta `buildPoderesClasses()` (também como `module.exports`) retornando
 * entradas `{ item, effects }` com `type: 'poder'`, `system.tipo: 'classe'`,
 * `system.subtipo: '<classeSlug>'`, `system.chatFlavor: ''`.
 */

const { makePowerEntry, buildActiveEffect, ICONS } = require('./helpers');

const CLASS_DEFAULT_ICON = {
  arcanista: 'systems/tormenta20/icons/poderes/classes/conjuradores/magias-a.webp',
  barbaro: 'systems/tormenta20/icons/poderes/classes/combatentes/furia.webp',
  bardo: 'systems/tormenta20/icons/poderes/classes/especialistas/inspiracao.webp',
  bucaneiro: 'systems/tormenta20/icons/poderes/classes/especialistas/audacia.webp',
  cacador: 'systems/tormenta20/icons/poderes/classes/especialistas/marca-presa.webp',
  cavaleiro: 'systems/tormenta20/icons/poderes/classes/combatentes/baluarte.webp',
  clerigo: 'systems/tormenta20/icons/poderes/classes/conjuradores/devoto-c.webp',
  druida: 'systems/tormenta20/icons/poderes/classes/conjuradores/devoto-d.webp',
  guerreiro: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp',
  inventor: 'systems/tormenta20/icons/poderes/classes/especialistas/engenhosidade.webp',
  ladino: 'systems/tormenta20/icons/poderes/classes/especialistas/ataque-furtivo.webp',
  lutador: 'systems/tormenta20/icons/poderes/classes/combatentes/briga.webp',
  nobre: 'systems/tormenta20/icons/poderes/classes/especialistas/orgulho.webp',
  paladino: 'systems/tormenta20/icons/poderes/classes/combatentes/golpe-divino.webp'
};

const CLS_ICO = {
  // Combatentes
  abencoado: 'systems/tormenta20/icons/poderes/classes/combatentes/abencoado.webp',
  ataqueEspecial: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp',
  ataqueExtra: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-extra.webp',
  auraSagrada: 'systems/tormenta20/icons/poderes/classes/combatentes/aura-sagrada.webp',
  autoconfiancaComb: 'systems/tormenta20/icons/poderes/classes/combatentes/autoconfianca.webp',
  baluarte: 'systems/tormenta20/icons/poderes/classes/combatentes/baluarte.webp',
  bencaoEgide: 'systems/tormenta20/icons/poderes/classes/combatentes/bencao-justica-egide.webp',
  bencaoMontaria: 'systems/tormenta20/icons/poderes/classes/combatentes/bencao-justica-montaria.webp',
  bravuraFinal: 'systems/tormenta20/icons/poderes/classes/combatentes/bravura-final.webp',
  briga: 'systems/tormenta20/icons/poderes/classes/combatentes/briga.webp',
  bastiao: 'systems/tormenta20/icons/poderes/classes/combatentes/caminho-cavaleiro-bastiao.webp',
  montariaCav: 'systems/tormenta20/icons/poderes/classes/combatentes/caminho-cavaleiro-montaria.webp',
  campeao: 'systems/tormenta20/icons/poderes/classes/combatentes/campeao.webp',
  cascaGrossa: 'systems/tormenta20/icons/poderes/classes/combatentes/casca-grossa.webp',
  codigoHeroi: 'systems/tormenta20/icons/poderes/classes/combatentes/codigo-heroi.webp',
  codigoHonra: 'systems/tormenta20/icons/poderes/classes/combatentes/codigo-honra.webp',
  curaPelasMaos: 'systems/tormenta20/icons/poderes/classes/combatentes/cura-pelas-maos.webp',
  donoRua: 'systems/tormenta20/icons/poderes/classes/combatentes/dono-rua.webp',
  duelo: 'systems/tormenta20/icons/poderes/classes/combatentes/duelo.webp',
  durao: 'systems/tormenta20/icons/poderes/classes/combatentes/durao.webp',
  furiaTitanica: 'systems/tormenta20/icons/poderes/classes/combatentes/furia-titanica.webp',
  furia: 'systems/tormenta20/icons/poderes/classes/combatentes/furia.webp',
  golpeCruel: 'systems/tormenta20/icons/poderes/classes/combatentes/golpe-cruel.webp',
  golpeDivino: 'systems/tormenta20/icons/poderes/classes/combatentes/golpe-divino.webp',
  golpeRelampago: 'systems/tormenta20/icons/poderes/classes/combatentes/golpe-relampago.webp',
  golpeViolento: 'systems/tormenta20/icons/poderes/classes/combatentes/golpe-violento.webp',
  instintoSelvagem: 'systems/tormenta20/icons/poderes/classes/combatentes/instinto-selvagem.webp',
  rd: 'systems/tormenta20/icons/poderes/classes/combatentes/resistencia-dano.webp',
  resoluto: 'systems/tormenta20/icons/poderes/classes/combatentes/resoluto.webp',
  vingadorSagrado: 'systems/tormenta20/icons/poderes/classes/combatentes/vingador-sagrado.webp',
  // Conjuradores
  altaArcana: 'systems/tormenta20/icons/poderes/classes/conjuradores/alta-arcana.webp',
  bruxo: 'systems/tormenta20/icons/poderes/classes/conjuradores/caminho-arcanista-bruxo.webp',
  feiticeiro: 'systems/tormenta20/icons/poderes/classes/conjuradores/caminho-arcanista-feiticeiro.webp',
  mago: 'systems/tormenta20/icons/poderes/classes/conjuradores/caminho-arcanista-mago.webp',
  caminhosErmos: 'systems/tormenta20/icons/poderes/classes/conjuradores/caminhos-ermos.webp',
  devotoC: 'systems/tormenta20/icons/poderes/classes/conjuradores/devoto-c.webp',
  devotoD: 'systems/tormenta20/icons/poderes/classes/conjuradores/devoto-d.webp',
  empatiaSelvagem: 'systems/tormenta20/icons/poderes/classes/conjuradores/empatia-selvagem.webp',
  forcaNatureza: 'systems/tormenta20/icons/poderes/classes/conjuradores/forca-natureza.webp',
  linhagemDrac: 'systems/tormenta20/icons/poderes/classes/conjuradores/linhagem-draconica.webp',
  linhagemFeer: 'systems/tormenta20/icons/poderes/classes/conjuradores/linhagem-feerica.webp',
  linhagemRubra: 'systems/tormenta20/icons/poderes/classes/conjuradores/linhagem-rubra.webp',
  magiasA: 'systems/tormenta20/icons/poderes/classes/conjuradores/magias-a.webp',
  magiasC: 'systems/tormenta20/icons/poderes/classes/conjuradores/magias-c.webp',
  magiasD: 'systems/tormenta20/icons/poderes/classes/conjuradores/magias-d.webp',
  maoDivindade: 'systems/tormenta20/icons/poderes/classes/conjuradores/mao-divindade.webp',
  // Especialistas
  artistaCompleto: 'systems/tormenta20/icons/poderes/classes/especialistas/artista-completo.webp',
  ataqueFurtivo: 'systems/tormenta20/icons/poderes/classes/especialistas/ataque-furtivo.webp',
  audacia: 'systems/tormenta20/icons/poderes/classes/especialistas/audacia.webp',
  autoconfiancaEsp: 'systems/tormenta20/icons/poderes/classes/especialistas/autoconfianca.webp',
  caminhoExplorador: 'systems/tormenta20/icons/poderes/classes/especialistas/caminho-explorador.webp',
  comerciante: 'systems/tormenta20/icons/poderes/classes/especialistas/comerciante.webp',
  ecletico: 'systems/tormenta20/icons/poderes/classes/especialistas/ecletico.webp',
  encontrarFraqueza: 'systems/tormenta20/icons/poderes/classes/especialistas/encontrar-fraqueza.webp',
  engenhoca: 'systems/tormenta20/icons/poderes/classes/especialistas/engenhoca.webp',
  engenhosidade: 'systems/tormenta20/icons/poderes/classes/especialistas/engenhosidade.webp',
  especialista: 'systems/tormenta20/icons/poderes/classes/especialistas/especialista.webp',
  espolio: 'systems/tormenta20/icons/poderes/classes/especialistas/espolio.webp',
  esquivaSagaz: 'systems/tormenta20/icons/poderes/classes/especialistas/esquiva-sagaz.webp',
  esquivaSobrenatural: 'systems/tormenta20/icons/poderes/classes/especialistas/esquiva-sobrenatural.webp',
  evasaoAprimorada: 'systems/tormenta20/icons/poderes/classes/especialistas/evasao-aprimorada.webp',
  evasao: 'systems/tormenta20/icons/poderes/classes/especialistas/evasao.webp',
  explorador: 'systems/tormenta20/icons/poderes/classes/especialistas/explorador.webp',
  fabricarItemMagico: 'systems/tormenta20/icons/poderes/classes/especialistas/fabricar-item-magico.webp',
  fabricarItemSuperior: 'systems/tormenta20/icons/poderes/classes/especialistas/fabricar-item-superior.webp',
  gritarOrdens: 'systems/tormenta20/icons/poderes/classes/especialistas/gritar-ordens.webp',
  insolencia: 'systems/tormenta20/icons/poderes/classes/especialistas/insolencia.webp',
  inspiracao: 'systems/tormenta20/icons/poderes/classes/especialistas/inspiracao.webp',
  magiasB: 'systems/tormenta20/icons/poderes/classes/especialistas/magias-b.webp',
  marcaPresa: 'systems/tormenta20/icons/poderes/classes/especialistas/marca-presa.webp',
  mestreCacador: 'systems/tormenta20/icons/poderes/classes/especialistas/mestre-cacador.webp',
  obraPrima: 'systems/tormenta20/icons/poderes/classes/especialistas/obra-prima.webp',
  olhoDragao: 'systems/tormenta20/icons/poderes/classes/especialistas/olho-do-dragao.webp',
  olhosCostas: 'systems/tormenta20/icons/poderes/classes/especialistas/olhos-costas.webp',
  orgulho: 'systems/tormenta20/icons/poderes/classes/especialistas/orgulho.webp',
  panache: 'systems/tormenta20/icons/poderes/classes/especialistas/panache.webp',
  pessoaCerta: 'systems/tormenta20/icons/poderes/classes/especialistas/pessoa-certa-para-trabalho.webp',
  prototipo: 'systems/tormenta20/icons/poderes/classes/especialistas/prototipo.webp',
  rastreador: 'systems/tormenta20/icons/poderes/classes/especialistas/rastreador.webp',
  realeza: 'systems/tormenta20/icons/poderes/classes/especialistas/realeza.webp',
  riqueza: 'systems/tormenta20/icons/poderes/classes/especialistas/riqueza.webp',
  sorteLouco: 'systems/tormenta20/icons/poderes/classes/especialistas/sorte-louco.webp'
};

function fx(name, img, description, changes, disabled = false) {
  return buildActiveEffect({
    name,
    img,
    transfer: true,
    disabled,
    description,
    origin: name,
    changes
  });
}

function fxOn(name, img, description, changes) {
  return fx(name, img, description, changes, false);
}

function fxOff(name, img, description, changes) {
  return fx(name, img, description, changes, true);
}

function clsPower(subtipo, name, {
  page,
  execucao = 'passive',
  custo = 0,
  description,
  requisitos = '',
  magico = false,
  img = null,
  effects = []
}) {
  const chosenImg = img || CLASS_DEFAULT_ICON[subtipo] || ICONS.ataqueEsp;
  const htmlDesc = description.startsWith('<p>') ? description : `<p>${description}</p>`;
  const finalDesc = magico ? `${htmlDesc}<p><em>Efeito mágico.</em></p>` : htmlDesc;
  const normEffects = effects.map((ef) => (ef.img ? ef : { ...ef, img: chosenImg }));
  return makePowerEntry({
    name,
    tipo: 'classe',
    subtipo,
    execucao,
    custo,
    description: finalDesc,
    requisitos,
    img: chosenImg,
    page,
    effects: normEffects
  });
}

function aumentoDeAtributo(subtipo, label, page, img) {
  return clsPower(subtipo, `Aumento de Atributo (${label})`, {
    page,
    img,
    description: 'Você recebe +1 em um atributo. Você pode escolher este poder várias vezes, mas apenas uma vez por patamar para um mesmo atributo.',
    effects: [
      fxOff(`Aumento de Atributo (${label}) (+1)`, img || CLASS_DEFAULT_ICON[subtipo], 'Ajuste o atributo escolhido (+1). Por padrão aplica em Força.', [
        { key: 'system.atributos.for.bonus', mode: 2, value: '1' }
      ])
    ]
  });
}

function buildArcanista() {
  const s = 'arcanista';
  const def = CLS_ICO.magiasA;
  return [
    // Habilidades de Classe
    clsPower(s, 'Caminho do Arcanista', {
      page: 37,
      img: CLS_ICO.mago,
      description: 'A magia é um poder incrível, capaz de alterar a realidade. Esse poder tem fontes distintas e cada uma opera conforme suas próprias regras. Escolha entre Bruxo, Feiticeiro ou Mago. Uma vez feita, essa escolha não pode ser mudada.'
    }),
    clsPower(s, 'Caminho do Arcanista: Bruxo', {
      page: 37,
      img: CLS_ICO.bruxo,
      description: 'Você lança magias através de um foco — uma varinha, cajado, chapéu... Para lançar uma magia, você precisa empunhar o foco com uma mão (e gesticular com a outra) ou fazer um teste de Misticismo (CD 20 + o custo em PM da magia; se falhar, a magia não funciona, mas você gasta os PM mesmo assim). O foco tem RD 10 e PV iguais à metade dos seus, independentemente de seu material ou forma. Se for danificado, é totalmente restaurado na próxima vez que você recuperar seus PM por descanso. Se for destruído (reduzido a 0 PV), você fica atordoado por uma rodada. Você pode recuperar um foco destruído ou perdido com uma semana de trabalho e T$ 100. Seu atributo-chave para magias é Inteligência.'
    }),
    clsPower(s, 'Caminho do Arcanista: Feiticeiro', {
      page: 37,
      img: CLS_ICO.feiticeiro,
      description: 'Você lança magias através de um poder inato que corre em seu sangue. Escolha uma linhagem como origem de seus poderes (Dracônica, Feérica ou Rubra). Você recebe a herança básica da linhagem escolhida. Você não depende de nenhum item ou estudo, mas sua capacidade de aprender magias é limitada — você aprende uma magia nova a cada nível ímpar (3º, 5º, 7º etc.), em vez de a cada nível. Seu atributo-chave para magias é Carisma.'
    }),
    clsPower(s, 'Caminho do Arcanista: Mago', {
      page: 37,
      img: CLS_ICO.mago,
      description: 'Você lança magias através de estudo e memorização de fórmulas arcanas. Você só pode lançar magias memorizadas; suas outras magias não podem ser lançadas, mesmo que você tenha pontos de mana para tal. Para memorizar magias, você precisa estudar seu grimório por uma hora. Quando faz isso, escolhe metade das magias que conhece (por exemplo, se conhece 7 magias, escolhe 3). Essas serão suas magias memorizadas. Você pode memorizar magias uma vez por dia. Caso não possa estudar (por não ter tempo, por ter perdido o grimório...), não poderá trocar suas magias memorizadas. Um grimório tem as mesmas estatísticas de um foco e pode ser recuperado da mesma forma. Você começa com uma magia adicional (para um total de 4) e, sempre que ganha acesso a um novo círculo de magias, aprende uma magia adicional daquele círculo. Seu atributo-chave para magias é Inteligência.'
    }),
    clsPower(s, 'Magias (Arcanista)', {
      page: 37,
      img: def,
      description: 'Você pode lançar magias arcanas de 1º círculo. A cada quatro níveis, pode lançar magias de um círculo maior (2º círculo no 5º nível, 3º círculo no 9º nível e assim por diante). Você começa com três magias de 1º círculo. A cada nível, aprende uma magia de qualquer círculo que possa lançar. Seu atributo-chave para lançar magias é definido pelo seu Caminho e você soma seu atributo-chave no seu total de PM.'
    }),
    clsPower(s, 'Alta Arcana', {
      page: 39,
      img: CLS_ICO.altaArcana,
      description: 'No 20º nível, seu domínio das artes arcanas é total. O custo em PM de suas magias arcanas é reduzido à metade (após aplicar aprimoramentos e quaisquer outros efeitos que reduzam custo).'
    }),
    // Linhagens Sobrenaturais
    clsPower(s, 'Linhagem Dracônica — Básica', {
      page: 39,
      img: CLS_ICO.linhagemDrac,
      description: 'Um de seus antepassados foi um majestoso dragão. Escolha um tipo de dano entre ácido, eletricidade, fogo ou frio. Você soma seu Carisma em seus pontos de vida iniciais e recebe redução de dano 5 ao tipo escolhido.',
      effects: [
        fxOn('Linhagem Dracônica — Básica (+Car PV iniciais, RD 5)', CLS_ICO.linhagemDrac, 'Soma Carisma nos PV iniciais. Ajuste o tipo de dano elemental da RD 5 conforme sua escolha (padrão: fogo).', [
          { key: 'system.attributes.pv.bonus.total', mode: 2, value: '@car' },
          { key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Linhagem Dracônica — Aprimorada', {
      page: 39,
      img: CLS_ICO.linhagemDrac,
      requisitos: 'Feiticeiro (Linhagem Dracônica), Herança Aprimorada.',
      description: 'Suas magias do tipo escolhido custam –1 PM e causam +1 ponto de dano por dado.'
    }),
    clsPower(s, 'Linhagem Dracônica — Superior', {
      page: 39,
      img: CLS_ICO.linhagemDrac,
      requisitos: 'Feiticeiro (Linhagem Dracônica), Herança Superior.',
      description: 'Você passa a somar o dobro do seu Carisma em seus pontos de vida iniciais e se torna imune a dano do tipo escolhido. Além disso, sempre que reduz um ou mais inimigos a 0 PV ou menos com uma magia do tipo escolhido, você recebe uma quantidade de PM temporários igual ao círculo da magia.',
      effects: [
        fxOn('Linhagem Dracônica — Superior (+Car PV adicional)', CLS_ICO.linhagemDrac, 'Passa a somar o dobro do Carisma nos PV iniciais (adiciona +1x Car sobre a Básica) e concede imunidade ao elemento escolhido.', [
          { key: 'system.attributes.pv.bonus.total', mode: 2, value: '@car' }
        ])
      ]
    }),
    clsPower(s, 'Linhagem Feérica — Básica', {
      page: 39,
      img: CLS_ICO.linhagemFeer,
      description: 'Seu sangue foi tocado pelas fadas. Você se torna treinado em Enganação e aprende uma magia de 1º círculo de encantamento ou ilusão, arcana ou divina, a sua escolha.'
    }),
    clsPower(s, 'Linhagem Feérica — Aprimorada', {
      page: 39,
      img: CLS_ICO.linhagemFeer,
      requisitos: 'Feiticeiro (Linhagem Feérica), Herança Aprimorada.',
      description: 'A CD para resistir a suas magias de encantamento e ilusão aumenta em +2 e suas magias dessas escolas custam –1 PM.',
      effects: [
        fxOff('Linhagem Feérica — Aprimorada (+2 CD Encant./Ilusão)', CLS_ICO.linhagemFeer, 'Ative ao calcular a CD de magias de encantamento ou ilusão.', [
          { key: 'system.attributes.cd', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Linhagem Feérica — Superior', {
      page: 39,
      img: CLS_ICO.linhagemFeer,
      requisitos: 'Feiticeiro (Linhagem Feérica), Herança Superior.',
      description: 'Você recebe +2 em Carisma. Se uma criatura passar no teste de resistência contra uma magia de encantamento ou ilusão lançada por você, você fica alquebrado até o final da cena.',
      effects: [
        fxOn('Linhagem Feérica — Superior (+2 Car)', CLS_ICO.linhagemFeer, 'Concede +2 em Carisma.', [
          { key: 'system.atributos.car.bonus', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Linhagem Rubra — Básica', {
      page: 39,
      img: CLS_ICO.linhagemRubra,
      description: 'Seu sangue foi corrompido pela Tormenta. Você recebe um poder da Tormenta. Além disso, pode perder outro atributo em vez de Carisma por poderes da Tormenta.'
    }),
    clsPower(s, 'Linhagem Rubra — Aprimorada', {
      page: 39,
      img: CLS_ICO.linhagemRubra,
      requisitos: 'Feiticeiro (Linhagem Rubra), Herança Aprimorada.',
      description: 'Escolha uma magia para cada poder da Tormenta que você possui. Essas magias custam –1 PM. Sempre que recebe um novo poder da Tormenta, você pode escolher uma nova magia. Esta herança conta como um poder da Tormenta (exceto para perda de Carisma).'
    }),
    clsPower(s, 'Linhagem Rubra — Superior', {
      page: 39,
      img: CLS_ICO.linhagemRubra,
      requisitos: 'Feiticeiro (Linhagem Rubra), Herança Superior.',
      description: 'Você recebe +4 PM para cada poder da Tormenta que tiver. Esta herança conta como um poder da Tormenta (exceto para perda de Carisma).'
    }),
    // Poderes de Arcanista (21)
    clsPower(s, 'Arcano de Batalha', {
      page: 38,
      img: def,
      description: 'Quando lança uma magia, você soma seu atributo-chave na rolagem de dano.',
      effects: [
        fxOff('Arcano de Batalha (+atributo-chave dano mágico)', def, 'Ative ao causar dano com magia; soma seu atributo-chave (Int para Bruxo/Mago, Car para Feiticeiro).', [
          { key: 'system.modificadores.dano.mag', mode: 2, value: '@int' }
        ])
      ]
    }),
    aumentoDeAtributo(s, 'Arcanista', 38, def),
    clsPower(s, 'Caldeirão do Bruxo', {
      page: 38,
      img: CLS_ICO.bruxo,
      requisitos: 'Bruxo, treinado em Ofício (alquimista).',
      description: 'Você pode criar poções, como se tivesse o poder geral Preparar Poção. Se tiver ambos, pode criar poções de até 5º círculo.'
    }),
    clsPower(s, 'Conhecimento Mágico (Arcanista)', {
      page: 38,
      img: def,
      description: 'Você aprende duas magias de qualquer círculo que possa lançar. Você pode escolher este poder quantas vezes quiser.'
    }),
    clsPower(s, 'Contramágica Aprimorada', {
      page: 38,
      img: def,
      execucao: 'reaction',
      requisitos: 'Dissipar Magia.',
      description: 'Uma vez por rodada, você pode fazer uma contramágica como uma reação.'
    }),
    clsPower(s, 'Envolto em Mistério', {
      page: 38,
      img: def,
      description: 'Sua aparência e postura assombrosas o permitem manipular e assustar pessoas ignorantes ou supersticiosas. O mestre define o que exatamente você pode fazer e quem se encaixa nessa descrição. Como regra geral, você recebe +5 em Enganação e Intimidação contra pessoas não treinadas em Conhecimento ou Misticismo.',
      effects: [
        fxOff('Envolto em Mistério (+5 Eng/Intim)', def, 'Ative contra pessoas não treinadas em Conhecimento ou Misticismo.', [
          { key: 'system.pericias.enga.outros', mode: 2, value: '5' },
          { key: 'system.pericias.inti.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Escriba Arcano', {
      page: 38,
      img: CLS_ICO.mago,
      requisitos: 'Mago, treinado em Ofício (escriba).',
      description: 'Você pode aprender magias copiando os textos de pergaminhos e grimórios de outros magos. Aprender uma magia dessa forma exige um dia de trabalho e T$ 250 em matérias-primas por PM necessário para lançar a magia. Assim, aprender uma magia de 3º círculo (6 PM) exige 6 dias de trabalho e o gasto de T$ 1.500.'
    }),
    clsPower(s, 'Especialista em Escola', {
      page: 38,
      img: def,
      requisitos: 'Bruxo ou Mago.',
      description: 'Escolha uma escola de magia. A CD para resistir a suas magias dessa escola aumenta em +2.',
      effects: [
        fxOff('Especialista em Escola (+2 CD)', def, 'Ative ao calcular a CD de magias da escola escolhida.', [
          { key: 'system.attributes.cd', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Familiar', {
      page: 38,
      img: def,
      description: 'Você possui um animal de estimação mágico. Em termos de jogo, é um parceiro especial com o qual você pode se comunicar telepaticamente em alcance longo. Ele obedece a suas ordens, mas ainda está limitado ao que uma criatura de sua espécie pode fazer. Se ele morrer, você fica atordoado por uma rodada. Você pode invocar um novo familiar com um ritual que exige um dia e T$ 100 em ingredientes.'
    }),
    clsPower(s, 'Fluxo de Mana', {
      page: 38,
      img: def,
      requisitos: '10º nível de arcanista.',
      description: 'Você pode manter dois efeitos sustentados ativos simultaneamente com apenas uma ação livre, pagando o custo de cada efeito separadamente.'
    }),
    clsPower(s, 'Foco Vital', {
      page: 38,
      img: CLS_ICO.bruxo,
      requisitos: 'Bruxo.',
      magico: true,
      description: 'Se você estiver segurando seu foco e sofrer dano que o levaria a 0 PV ou menos, você fica com 1 PV e o foco perde PV igual ao valor excedente ou até ser destruído (se o foco for destruído, você sofre o dano excedente).'
    }),
    clsPower(s, 'Fortalecimento Arcano', {
      page: 38,
      img: def,
      requisitos: '5º nível de arcanista.',
      description: 'A CD para resistir a suas magias aumenta em +1. Se você puder lançar magias de 4º círculo, em vez disso ela aumenta em +2.',
      effects: [
        fxOn('Fortalecimento Arcano (+1 CD)', def, 'Aumenta a CD das magias em +1 (ajuste para +2 se puder lançar 4º círculo).', [
          { key: 'system.attributes.cd', mode: 2, value: '1' }
        ])
      ]
    }),
    clsPower(s, 'Herança Aprimorada', {
      page: 38,
      img: CLS_ICO.feiticeiro,
      requisitos: 'Feiticeiro, 6º nível de arcanista.',
      description: 'Você recebe a herança aprimorada de sua linhagem sobrenatural.'
    }),
    clsPower(s, 'Herança Superior', {
      page: 38,
      img: CLS_ICO.feiticeiro,
      requisitos: 'Herança Aprimorada, 11º nível de arcanista.',
      description: 'Você recebe a herança superior de sua linhagem sobrenatural.'
    }),
    clsPower(s, 'Magia Pungente', {
      page: 38,
      img: def,
      execucao: 'free',
      custo: 1,
      description: 'Quando lança uma magia, você pode pagar 1 PM para aumentar em +2 a CD para resistir a ela.',
      effects: [
        fxOff('Magia Pungente (+2 CD)', def, 'Ative ao pagar 1 PM para aumentar a CD da magia em +2.', [
          { key: 'system.attributes.cd', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Mestre em Escola', {
      page: 38,
      img: def,
      requisitos: 'Especialista em Escola com a escola escolhida, 8º nível de arcanista.',
      description: 'Escolha uma escola de magia. O custo para lançar magias dessa escola diminui em –1 PM.'
    }),
    clsPower(s, 'Poder Mágico', {
      page: 38,
      img: def,
      description: 'Você recebe +1 ponto de mana por nível de arcanista. Quando sobe de nível, os PM que recebe por este poder aumentam de acordo. Por exemplo, se escolher este poder no 4º nível, recebe 4 PM. Quando subir para o 5º nível, recebe +1 PM e assim por diante.',
      effects: [
        fxOn('Poder Mágico (+1 PM/nível)', def, 'Soma o nível de arcanista ao total de PM.', [
          { key: 'system.attributes.pm.bonus.total', mode: 2, value: '@niveis.arcanista' }
        ])
      ]
    }),
    clsPower(s, 'Raio Arcano', {
      page: 39,
      img: def,
      execucao: 'action',
      magico: true,
      description: 'Você pode gastar uma ação padrão para causar 1d8 pontos de dano de essência num alvo em alcance curto. Esse dano aumenta em +1d8 para cada círculo de magia acima do 1º que você puder lançar. O alvo pode fazer um teste de Reflexos (CD atributo-chave) para reduzir o dano à metade. O raio arcano conta como uma magia para efeitos de habilidades e itens que beneficiem suas magias.'
    }),
    clsPower(s, 'Raio Elemental', {
      page: 39,
      img: def,
      execucao: 'free',
      custo: 1,
      requisitos: 'Raio Arcano.',
      magico: true,
      description: 'Quando usa Raio Arcano, você pode pagar 1 PM para que ele cause dano de ácido, eletricidade, fogo, frio ou trevas, a sua escolha. Se o alvo falhar no teste de Reflexos, sofre uma condição, de acordo com o tipo de dano. Ácido: vulnerável por 1 rodada. Eletricidade: ofuscado por 1 rodada. Fogo: fica em chamas. Frio: lento por 1 rodada. Trevas: não pode curar PV por 1 rodada.'
    }),
    clsPower(s, 'Raio Poderoso', {
      page: 39,
      img: def,
      requisitos: 'Raio Arcano.',
      magico: true,
      description: 'Os dados de dano do seu Raio Arcano aumentam para d12 e o alcance dele aumenta para médio.'
    }),
    clsPower(s, 'Tinta do Mago', {
      page: 39,
      img: CLS_ICO.mago,
      requisitos: 'Mago, treinado em Ofício (escriba).',
      description: 'Você pode criar pergaminhos, como se tivesse o poder Escrever Pergaminho. Se tiver ambos, seu custo para criar pergaminhos é reduzido à metade.'
    })
  ];
}

function buildBarbaro() {
  const s = 'barbaro';
  const def = CLS_ICO.furia;
  return [
    // Habilidades de Classe
    clsPower(s, 'Fúria', {
      page: 41,
      img: CLS_ICO.furia,
      execucao: 'free',
      custo: 2,
      description: 'Você pode gastar 2 PM para invocar uma fúria selvagem. Você recebe +2 em testes de ataque e rolagens de dano corpo a corpo, mas não pode fazer nenhuma ação que exija calma e concentração (como usar a perícia Furtividade ou lançar magias). A cada cinco níveis, pode gastar +1 PM para aumentar os bônus em +1. A Fúria termina se, ao fim da rodada, você não tiver atacado nem sido alvo de um efeito (ataque, habilidade, magia...) hostil.',
      effects: [
        fxOff('Fúria (+2 ataque/dano corpo a corpo)', CLS_ICO.furia, 'Ative em Fúria (bônus base +2; aumente manualmente conforme PM extras gastos e Fúria Titânica).', [
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '2' },
          { key: 'system.modificadores.dano.cac', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Instinto Selvagem', {
      page: 42,
      img: CLS_ICO.instintoSelvagem,
      description: 'No 3º nível, você recebe +1 em rolagens de dano, Percepção e Reflexos. A cada seis níveis, esse bônus aumenta em +1.',
      effects: [
        fxOn('Instinto Selvagem (+1 dano, Percepção e Reflexos)', CLS_ICO.instintoSelvagem, 'Escala em +1 a cada seis níveis após o 3º (+2 no 9º, +3 no 15º).', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '1' },
          { key: 'system.pericias.perc.outros', mode: 2, value: '1' },
          { key: 'system.pericias.refl.outros', mode: 2, value: '1' }
        ])
      ]
    }),
    clsPower(s, 'Redução de Dano', {
      page: 42,
      img: CLS_ICO.rd,
      description: 'A partir do 5º nível, graças a seu vigor e força de vontade, você ignora parte de seus ferimentos. Você recebe redução de dano 2 (todo dano que sofre é reduzido em 2). A cada três níveis, sua RD aumenta em 2, até um máximo de RD 10 no 17º nível.',
      effects: [
        fxOn('Redução de Dano 2', CLS_ICO.rd, 'RD 2 no 5º nível, aumentando em +2 a cada 3 níveis (4 no 8º, 6 no 11º, 8 no 14º, 10 no 17º).', [
          { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Fúria Titânica', {
      page: 42,
      img: CLS_ICO.furiaTitanica,
      description: 'No 20º nível, o bônus que você recebe nos testes de ataque e rolagens de dano quando usa Fúria é dobrado. Por exemplo, se gastar 5 PM, em vez de um bônus de +5, recebe um bônus de +10.'
    }),
    // Poderes de Bárbaro (20)
    clsPower(s, 'Alma de Bronze', {
      page: 41,
      img: def,
      description: 'Quando entra em fúria, você recebe uma quantidade de pontos de vida temporários igual a seu nível + sua Força.'
    }),
    aumentoDeAtributo(s, 'Bárbaro', 41, def),
    clsPower(s, 'Brado Assustador', {
      page: 41,
      img: def,
      execucao: 'move',
      custo: 1,
      requisitos: 'Treinado em Intimidação.',
      description: 'Você pode gastar uma ação de movimento e 1 PM para soltar um berro feroz. Todos os inimigos em alcance curto ficam vulneráveis até o fim da cena. Medo.'
    }),
    clsPower(s, 'Crítico Brutal', {
      page: 41,
      img: def,
      requisitos: '6º nível de bárbaro.',
      description: 'Seu multiplicador de crítico com armas corpo a corpo e de arremesso aumenta em +1. Por exemplo, seu multiplicador com um machado de batalha (normalmente x3) será x4.'
    }),
    clsPower(s, 'Destruidor (Bárbaro)', {
      page: 41,
      img: def,
      requisitos: 'For 1.',
      description: 'Quando causa dano com uma arma corpo a corpo de duas mãos, você pode rolar novamente qualquer resultado 1 ou 2 das rolagens de dano da arma.'
    }),
    clsPower(s, 'Espírito Inquebrável', {
      page: 41,
      img: def,
      requisitos: 'Alma de Bronze.',
      description: 'Enquanto está em fúria, você não fica inconsciente por estar com 0 PV ou menos (você ainda morre se chegar em um valor negativo igual à metade de seus pontos de vida máximos).'
    }),
    clsPower(s, 'Esquiva Sobrenatural (Bárbaro)', {
      page: 42,
      img: CLS_ICO.esquivaSobrenatural,
      description: 'Seus instintos são tão apurados que você consegue reagir ao perigo antes que seus sentidos o percebam. Você nunca fica surpreendido.'
    }),
    clsPower(s, 'Força Indomável', {
      page: 42,
      img: def,
      execucao: 'free',
      custo: 1,
      description: 'Quando faz um teste de Força ou Atletismo, você pode gastar 1 PM para somar seu nível nele. Você pode usar esta habilidade depois de rolar o dado, mas deve usá-la antes de o mestre dizer se você passou ou não.'
    }),
    clsPower(s, 'Frenesi', {
      page: 42,
      img: def,
      execucao: 'free',
      custo: 2,
      description: 'Uma vez por rodada, se estiver em fúria e usar a ação agredir para fazer um ataque corpo a corpo ou com uma arma de arremesso, você pode gastar 2 PM para fazer um ataque adicional.'
    }),
    clsPower(s, 'Fúria da Savana', {
      page: 42,
      img: def,
      description: 'Seu deslocamento aumenta em +3m. Quando usa Fúria, você aplica o bônus em ataque e dano também a armas de arremesso.',
      effects: [
        fxOn('Fúria da Savana (+3m deslocamento)', def, 'Aumenta o deslocamento em +3m e aplica Fúria a armas de arremesso.', [
          { key: 'system.attributes.movement.walk.bonus', mode: 2, value: '3' }
        ])
      ]
    }),
    clsPower(s, 'Fúria Raivosa', {
      page: 42,
      img: def,
      execucao: 'free',
      custo: 1,
      description: 'Se sua Fúria for terminar por você não ter atacado nem sido alvo de um efeito hostil, você pode pagar 1 PM para continuar em fúria nesta rodada. Se você atacar ou for atacado na rodada seguinte, sua fúria continua normalmente.'
    }),
    clsPower(s, 'Golpe Poderoso', {
      page: 42,
      img: def,
      execucao: 'free',
      custo: 1,
      description: 'Ao acertar um ataque corpo a corpo ou com uma arma de arremesso, você pode gastar 1 PM para causar um dado extra de dano do mesmo tipo (por exemplo, com um montante, causa +1d6, para um dano total de 3d6; com um machado de guerra, causa +1d12, para um dano total de 2d12).'
    }),
    clsPower(s, 'Ímpeto (Bárbaro)', {
      page: 42,
      img: def,
      execucao: 'free',
      custo: 1,
      description: 'Você pode gastar 1 PM para aumentar seu deslocamento em +6m por uma rodada.',
      effects: [
        fxOff('Ímpeto (+6m deslocamento)', def, 'Ative por 1 rodada ao gastar 1 PM.', [
          { key: 'system.attributes.movement.walk.bonus', mode: 2, value: '6' }
        ])
      ]
    }),
    clsPower(s, 'Investida Imprudente', {
      page: 42,
      img: def,
      description: 'Quando faz uma investida, você pode aumentar sua penalidade na Defesa pela investida para –5 para receber um bônus de +1d12 na rolagem de dano deste ataque.',
      effects: [
        fxOff('Investida Imprudente (-5 Defesa)', def, 'Penalidade extra de -3 na Defesa (total -5 com investida) em troca de +1d12 de dano.', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '-5' }
        ])
      ]
    }),
    clsPower(s, 'Pele de Aço', {
      page: 42,
      img: CLS_ICO.rd,
      requisitos: 'Pele de Ferro, 8º nível de bárbaro.',
      description: 'O bônus de Pele de Ferro aumenta para +8.',
      effects: [
        fxOff('Pele de Aço (+4 Defesa adicional)', CLS_ICO.rd, 'Ative sem armadura pesada (substitui o bônus de +4 de Pele de Ferro para total +8).', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '4' }
        ])
      ]
    }),
    clsPower(s, 'Pele de Ferro', {
      page: 42,
      img: CLS_ICO.rd,
      description: 'Você recebe +4 na Defesa, mas apenas se não estiver usando armadura pesada.',
      effects: [
        fxOff('Pele de Ferro (+4 Defesa)', CLS_ICO.rd, 'Ative se não estiver usando armadura pesada.', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '4' }
        ])
      ]
    }),
    clsPower(s, 'Sangue dos Inimigos', {
      page: 42,
      img: def,
      description: 'Enquanto está em fúria, quando faz um acerto crítico ou reduz um inimigo a 0 PV, você recebe um bônus cumulativo de +1 em testes de ataque e rolagens de dano, limitado pelo seu nível, até o fim da cena.',
      effects: [
        fxOff('Sangue dos Inimigos (+1 ataque/dano por acúmulo)', def, 'Ative durante Fúria; multiplique conforme acertos críticos ou inimigos reduzidos a 0 PV (máx. nível).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '1' },
          { key: 'system.modificadores.dano.geral', mode: 2, value: '1' }
        ])
      ]
    }),
    clsPower(s, 'Superstição', {
      page: 42,
      img: def,
      description: 'Você odeia magia, o que faz com que seja mais resistente a ela. Você recebe resistência a magia +5.',
      effects: [
        fxOn('Superstição (+5 resistência a magia)', def, 'Concede +5 em testes de resistência contra magia.', [
          { key: 'system.tracos.resistencias.magia.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Totem Espiritual', {
      page: 42,
      img: def,
      requisitos: 'Sab 1, 4º nível de bárbaro.',
      magico: true,
      description: 'Você soma sua Sabedoria no seu total de pontos de mana. Escolha um animal totêmico. Você aprende e pode lançar uma magia definida pelo animal escolhido (atributo-chave Sabedoria) e pode lançá-la mesmo em fúria.',
      effects: [
        fxOn('Totem Espiritual (+Sab PM)', def, 'Soma sua Sabedoria ao total de PM.', [
          { key: 'system.attributes.pm.bonus.total', mode: 2, value: '@sab' }
        ])
      ]
    }),
    clsPower(s, 'Vigor Primal', {
      page: 42,
      img: def,
      execucao: 'move',
      custo: 1,
      description: 'Você pode gastar uma ação de movimento e uma quantidade de PM limitada por sua Constituição. Para cada PM que gastar, você recupera 1d12 pontos de vida.'
    }),
    // Animais Totêmicos (8)
    clsPower(s, 'Totem Espiritual: Coruja', { page: 42, img: def, requisitos: 'Totem Espiritual.', magico: true, description: 'A sábia coruja guia seus discípulos. Você pode lançar Orientação.' }),
    clsPower(s, 'Totem Espiritual: Corvo', { page: 42, img: def, requisitos: 'Totem Espiritual.', magico: true, description: 'Um seguidor do corvo enxerga além do véu. Você pode lançar Visão Mística.' }),
    clsPower(s, 'Totem Espiritual: Falcão', { page: 42, img: def, requisitos: 'Totem Espiritual.', magico: true, description: 'Sempre atento, o falcão permite que você lance Detectar Ameaças.' }),
    clsPower(s, 'Totem Espiritual: Grifo', { page: 42, img: def, requisitos: 'Totem Espiritual.', magico: true, description: 'O mais veloz dos animais, o grifo permite que você lance Primor Atlético.' }),
    clsPower(s, 'Totem Espiritual: Lobo', { page: 42, img: def, requisitos: 'Totem Espiritual.', magico: true, description: 'O lobo é feroz e letal. Você pode lançar Concentração de Combate.' }),
    clsPower(s, 'Totem Espiritual: Raposa', { page: 42, img: def, requisitos: 'Totem Espiritual.', magico: true, description: 'A sagaz raposa nunca está onde se espera. Você pode lançar Imagem Espelhada.' }),
    clsPower(s, 'Totem Espiritual: Tartaruga', { page: 42, img: def, requisitos: 'Totem Espiritual.', magico: true, description: 'A tartaruga protege os seus. Você pode lançar Armadura Arcana.' }),
    clsPower(s, 'Totem Espiritual: Urso', { page: 42, img: def, requisitos: 'Totem Espiritual.', magico: true, description: 'O vigoroso urso permite que você lance Vitalidade Fantasma e possa usar seus aprimoramentos como se tivesse acesso aos mesmos círculos de magia que um druida de seu nível.' })
  ];
}

function buildBardo() {
  const s = 'bardo';
  const def = CLS_ICO.inspiracao;
  return [
    // Habilidades de Classe
    clsPower(s, 'Inspiração', {
      page: 44,
      img: CLS_ICO.inspiracao,
      execucao: 'action',
      custo: 2,
      description: 'Você pode gastar uma ação padrão e 2 PM para inspirar as pessoas com sua arte. Você e todos os seus aliados em alcance curto ganham +1 em testes de perícia até o fim da cena. A cada quatro níveis, pode gastar +2 PM para aumentar o bônus em +1.',
      effects: [
        fxOff('Inspiração (+1 perícias)', CLS_ICO.inspiracao, 'Ative sob efeito de Inspiração (+1 no 1º nível; ajuste conforme PM extras gastos a cada 4 níveis).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '1' }
        ])
      ]
    }),
    clsPower(s, 'Magias (Bardo)', {
      page: 44,
      img: CLS_ICO.magiasB,
      description: 'Escolha três escolas de magia. Uma vez feita, essa escolha não pode ser mudada. Você pode lançar magias arcanas de 1º círculo que pertençam a essas escolas. À medida que sobe de nível, pode lançar magias de círculos maiores (2º no 6º nível, 3º no 10º e 4º no 14º). Você começa com duas magias de 1º círculo. A cada nível par, aprende uma magia de qualquer círculo e escola que possa lançar. Você pode lançar essas magias vestindo armaduras leves sem precisar de testes de Misticismo. Seu atributo-chave é Carisma e você soma seu Carisma no seu total de PM.'
    }),
    clsPower(s, 'Eclético', {
      page: 45,
      img: CLS_ICO.ecletico,
      execucao: 'free',
      custo: 1,
      description: 'A partir do 2º nível, quando vai fazer um teste de perícia, você pode gastar 1 PM para receber os benefícios de ser treinado nessa perícia para este teste.'
    }),
    clsPower(s, 'Artista Completo', {
      page: 45,
      img: CLS_ICO.artistaCompleto,
      description: 'No 20º nível, você pode usar Inspiração como uma ação livre. Enquanto estiver sob efeito de sua Inspiração, suas habilidades de bardo (incluindo magias) têm seu custo em PM reduzido pela metade (após aplicar aprimoramentos e quaisquer outros efeitos que reduzam custo).'
    }),
    // Poderes de Bardo (20)
    clsPower(s, 'Arte Mágica', {
      page: 44,
      img: CLS_ICO.magiasB,
      description: 'Enquanto você estiver sob efeito de sua Inspiração, a CD para resistir a suas habilidades de bardo aumenta em +2.',
      effects: [
        fxOff('Arte Mágica (+2 CD)', CLS_ICO.magiasB, 'Ative enquanto estiver sob efeito de sua Inspiração.', [
          { key: 'system.attributes.cd', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Aumentar Repertório', {
      page: 44,
      img: CLS_ICO.magiasB,
      description: 'Você aprende duas magias de qualquer círculo que possa lançar. Elas devem pertencer às escolas que você sabe usar, mas podem ser arcanas ou divinas. Você pode escolher este poder quantas vezes quiser.'
    }),
    aumentoDeAtributo(s, 'Bardo', 44, def),
    clsPower(s, 'Dança das Lâminas', {
      page: 44,
      img: def,
      execucao: 'free',
      custo: 1,
      requisitos: 'Esgrima Mágica, 10º nível de bardo.',
      description: 'Quando você lança uma magia com execução de uma ação padrão, pode gastar 1 PM para fazer um ataque corpo a corpo como uma ação livre.'
    }),
    clsPower(s, 'Esgrima Mágica', {
      page: 44,
      img: def,
      description: 'Sua arte mescla esgrima e magia, transformando dança em golpes. Se estiver sob efeito de Inspiração, você pode substituir testes de Luta por testes de Atuação, mas apenas para ataques com armas corpo a corpo leves ou de uma mão.'
    }),
    clsPower(s, 'Estrelato', {
      page: 44,
      img: def,
      requisitos: '6º nível de bardo.',
      description: 'Suas apresentações o tornaram famoso, fazendo com que você seja reconhecido e bem tratado por aqueles que apreciam a arte. Por outro lado, pode ser difícil passar despercebido, especialmente em grandes cidades. Quando usa Atuação para impressionar uma plateia, o bônus recebido em perícias baseadas em Carisma aumenta para +5.',
      effects: [
        fxOff('Estrelato (+5 perícias de Carisma)', def, 'Ative após impressionar uma plateia com Atuação.', [
          { key: 'system.pericias.ades.outros', mode: 2, value: '5' },
          { key: 'system.pericias.atua.outros', mode: 2, value: '5' },
          { key: 'system.pericias.dipl.outros', mode: 2, value: '5' },
          { key: 'system.pericias.enga.outros', mode: 2, value: '5' },
          { key: 'system.pericias.inti.outros', mode: 2, value: '5' },
          { key: 'system.pericias.joga.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Fascinar em Massa', {
      page: 44,
      img: def,
      execucao: 'free',
      custo: 2,
      requisitos: 'Música: Balada Fascinante.',
      description: 'Quando usa Música: Balada Fascinante, você pode gastar +2 PM. Se fizer isso, afeta todas as criaturas a sua escolha no alcance da música (você faz um único teste de Atuação, oposto pelo teste de Vontade de cada criatura).'
    }),
    clsPower(s, 'Golpe Elemental', {
      page: 45,
      img: def,
      execucao: 'free',
      custo: 1,
      requisitos: 'Golpe Mágico.',
      magico: true,
      description: 'Enquanto estiver sob efeito de Inspiração, sempre que você acertar um ataque corpo a corpo, pode gastar 1 PM para causar 1d6 de dano extra de ácido, eletricidade, fogo ou frio, a sua escolha. Para cada quatro níveis que possuir, pode gastar +1 PM para aumentar o dano em +1d6.'
    }),
    clsPower(s, 'Golpe Mágico', {
      page: 45,
      img: def,
      requisitos: 'Esgrima Mágica.',
      magico: true,
      description: 'Enquanto estiver sob efeito de Inspiração, sempre que você acertar um ataque corpo a corpo em um inimigo, recebe 2 PM temporários cumulativos. Você pode ganhar um máximo de PM temporários por cena igual ao seu nível. Esses pontos temporários desaparecem no final da cena.'
    }),
    clsPower(s, 'Inspiração Marcial', {
      page: 45,
      img: CLS_ICO.inspiracao,
      description: 'Quando você usa Inspiração, você e seus aliados aplicam o bônus recebido em rolagens de dano (além de testes de perícia).',
      effects: [
        fxOff('Inspiração Marcial (+1 dano)', CLS_ICO.inspiracao, 'Ative sob efeito de Inspiração (ajuste conforme bônus de Inspiração).', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '1' }
        ])
      ]
    }),
    clsPower(s, 'Lendas e Histórias (Bardo)', {
      page: 45,
      img: def,
      execucao: 'free',
      custo: 1,
      requisitos: 'Int 1.',
      description: 'Você é um arquivo vivo de relatos, canções e folclore. Além de outros benefícios a critério do mestre, quando faz um teste de Conhecimento, Misticismo, Nobreza ou Religião para informação, identificar criaturas ou identificar itens mágicos, você pode gastar 1 PM para rolá-lo novamente.'
    }),
    clsPower(s, 'Manipular', {
      page: 45,
      img: def,
      execucao: 'free',
      custo: 1,
      requisitos: 'Música: Balada Fascinante.',
      description: 'Você pode gastar 1 PM para fazer uma criatura fascinada por você ficar enfeitiçada até o fim da cena (Von CD Car anula). Se a criatura passar, fica imune a este efeito por um dia. Usar esta habilidade não conta como ameaça à criatura fascinada.'
    }),
    clsPower(s, 'Manipular em Massa', {
      page: 45,
      img: def,
      execucao: 'free',
      custo: 2,
      requisitos: 'Fascinar em Massa, Manipular, 10º nível de bardo.',
      description: 'Quando usa Manipular, você pode gastar +2 PM. Se fizer isso, afeta todas as criaturas a sua escolha em alcance curto.'
    }),
    clsPower(s, 'Melodia Restauradora', {
      page: 45,
      img: def,
      execucao: 'free',
      custo: 2,
      requisitos: 'Música: Melodia Curativa.',
      description: 'Quando você usa Música: Melodia Curativa, pode gastar +2 PM. Se fizer isso, escolha uma das condições a seguir: abalado, alquebrado, apavorado, atordoado, cego, confuso, enfeitiçado, esmorecido, exausto, fatigado, frustrado, pasmo ou surdo. Você remove a condição escolhida das criaturas afetadas pela música.'
    }),
    clsPower(s, 'Mestre dos Sussurros', {
      page: 45,
      img: def,
      requisitos: 'Car 1, treinado em Enganação e Investigação.',
      description: 'Você é dissimulado, atento para rumores e ótimo em espalhar fofocas. Quando faz um teste de Investigação para interrogar ou um teste de Enganação para intriga, você rola dois dados e usa o melhor resultado. Além disso, pode fazer esses testes em ambientes sociais (taverna, festival, corte...) sem custo e em apenas um minuto.'
    }),
    clsPower(s, 'Música: Balada Fascinante', {
      page: 45,
      img: def,
      execucao: 'action',
      custo: 1,
      requisitos: 'Treinado em Atuação, empunhar instrumento musical.',
      description: 'Música de Bardo (alcance curto). Faça um teste de Atuação oposto pelo teste de Vontade de uma criatura no alcance. Se você passar, ela fica fascinada enquanto você se concentrar (uma ação padrão por rodada). Um alvo hostil ou envolvido em combate recebe +5 no teste de resistência e tem direito a um novo teste sempre que você se concentrar. Se a criatura passar, fica imune a este efeito por um dia.'
    }),
    clsPower(s, 'Música: Canção Assustadora', {
      page: 45,
      img: def,
      execucao: 'action',
      custo: 1,
      requisitos: 'Treinado em Atuação, empunhar instrumento musical.',
      description: 'Música de Bardo (alcance curto). Faça um teste de Atuação oposto pelo teste de Vontade de cada criatura a sua escolha dentro do alcance (você faz um único teste). Alvos que falhem ficam abalados até o fim da cena. Alvos que passem ficam imunes a este efeito por um dia.'
    }),
    clsPower(s, 'Música: Melodia Curativa', {
      page: 45,
      img: def,
      execucao: 'action',
      custo: 1,
      requisitos: 'Treinado em Atuação, empunhar instrumento musical.',
      description: 'Música de Bardo (alcance curto). Criaturas a sua escolha no alcance recuperam 1d6 PV. Quando usa esta habilidade, você pode gastar mais pontos de mana. Para cada PM extra, aumente a cura em +1d6 PV.'
    }),
    clsPower(s, 'Paródia', {
      page: 45,
      img: def,
      execucao: 'reaction',
      custo: 1,
      magico: true,
      description: 'Uma vez por rodada, quando vê outra criatura lançando uma magia em alcance médio, você pode pagar 1 PM e fazer um teste de Atuação (CD 15 + custo em PM da magia). Se passar, até o final de seu próximo turno você pode lançar essa magia.'
    }),
    clsPower(s, 'Prestidigitação', {
      page: 45,
      img: def,
      requisitos: '6º nível de bardo.',
      description: 'Quando faz uma ação padrão, você pode aproveitar seus gestos para lançar uma magia com execução de ação completa ou menor. Faça um teste de Atuação (CD 15 + custo em PM da magia). Se passar, você lança a magia como uma ação livre. Se falhar, a magia não funciona, mas você gasta os PM mesmo assim. Outros personagens só percebem que você lançou uma magia com um teste de Misticismo (CD 20).'
    })
  ];
}

function buildBucaneiro() {
  const s = 'bucaneiro';
  const def = CLS_ICO.audacia;
  return [
    // Habilidades de Classe
    clsPower(s, 'Audácia', {
      page: 47,
      img: CLS_ICO.audacia,
      execucao: 'free',
      custo: 2,
      description: 'Quando faz um teste de perícia, você pode gastar 2 PM para somar seu Carisma no teste. Você não pode usar esta habilidade em testes de ataque.',
      effects: [
        fxOff('Audácia (+Car em perícia)', CLS_ICO.audacia, 'Ative ao gastar 2 PM em um teste de perícia (exceto ataques).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '@car' }
        ])
      ]
    }),
    clsPower(s, 'Insolência', {
      page: 47,
      img: CLS_ICO.insolencia,
      description: 'Você soma seu Carisma na Defesa, limitado pelo seu nível. Esta habilidade exige liberdade de movimentos; você não pode usá-la se estiver de armadura pesada ou na condição imóvel.',
      effects: [
        fxOn('Insolência (+Car Defesa)', CLS_ICO.insolencia, 'Soma Carisma na Defesa (limitado pelo nível) sem armadura pesada nem imóvel.', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '@car' }
        ])
      ]
    }),
    clsPower(s, 'Evasão (Bucaneiro)', {
      page: 47,
      img: CLS_ICO.evasao,
      description: 'A partir do 2º nível, quando sofre um efeito que permite um teste de Reflexos para reduzir o dano à metade, você não sofre dano algum se passar. Você ainda sofre dano normal se falhar no teste de Reflexos. Esta habilidade exige liberdade de movimentos; você não pode usá-la se estiver de armadura pesada ou na condição imóvel.'
    }),
    clsPower(s, 'Esquiva Sagaz', {
      page: 48,
      img: CLS_ICO.esquivaSagaz,
      description: 'No 3º nível, você recebe +1 na Defesa e em Reflexos. Esse bônus aumenta em +1 a cada quatro níveis. Esta habilidade exige liberdade de movimentos; você não pode usá-la se estiver de armadura pesada ou na condição imóvel.',
      effects: [
        fxOn('Esquiva Sagaz (+1 Defesa/Reflexos)', CLS_ICO.esquivaSagaz, 'Concede +1 na Defesa e em Reflexos no 3º nível (+1 a cada 4 níveis). Exige liberdade de movimentos.', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '1' },
          { key: 'system.pericias.refl.outros', mode: 2, value: '1' }
        ])
      ]
    }),
    clsPower(s, 'Panache', {
      page: 48,
      img: CLS_ICO.panache,
      description: 'A partir do 5º nível, sempre que faz um acerto crítico em combate ou reduz um inimigo a 0 PV, você recupera 1 PM.'
    }),
    clsPower(s, 'Evasão Aprimorada (Bucaneiro)', {
      page: 48,
      img: CLS_ICO.evasaoAprimorada,
      description: 'A partir do 10º nível, quando sofre um efeito que permite um teste de Reflexos para reduzir o dano à metade, você não sofre dano algum se passar e sofre apenas metade do dano se falhar. Esta habilidade exige liberdade de movimentos; você não pode usá-la se estiver de armadura pesada ou na condição imóvel.'
    }),
    clsPower(s, 'Sorte de Nimb', {
      page: 48,
      img: CLS_ICO.sorteLouco,
      execucao: 'free',
      custo: 5,
      description: 'No 20º nível, você encara os piores desafios e ri na cara deles — pois sabe que tem a sorte ao seu lado. Quando faz um teste, você pode gastar 5 PM para rolá-lo novamente. Qualquer resultado 11 ou mais na segunda rolagem será considerado um 20 natural.'
    }),
    // Poderes de Bucaneiro (19)
    clsPower(s, 'Abusar dos Fracos', {
      page: 47,
      img: def,
      requisitos: 'Flagelo dos Mares.',
      description: 'Quando ataca uma criatura sob efeito de uma condição de medo, seu dano aumenta em um passo.'
    }),
    clsPower(s, 'Amigos no Porto', {
      page: 47,
      img: def,
      requisitos: 'Car 1, 6º nível de bucaneiro.',
      description: 'Quando chega em uma comunidade portuária, você pode fazer um teste de Carisma (CD 10). Se passar, encontra um amigo para o qual pode pedir um favor ou que pode ajudá-lo como parceiro veterano de um tipo a sua escolha por um dia.'
    }),
    clsPower(s, 'Aparar', {
      page: 47,
      img: def,
      execucao: 'reaction',
      custo: 1,
      requisitos: 'Esgrimista.',
      description: 'Uma vez por rodada, quando é atingido por um ataque, você pode gastar 1 PM para fazer um teste de ataque com bônus igual ao seu nível (além do normal). Se o resultado do seu teste for maior que o do oponente, você evita o ataque. Você só pode usar este poder se estiver usando uma arma corpo a corpo leve ou ágil.'
    }),
    clsPower(s, 'Apostador', {
      page: 47,
      img: def,
      requisitos: 'Treinado em Jogatina.',
      description: 'Você pode gastar um dia para encontrar e participar de uma mesa de wyrt ou outro jogo de azar. Escolha um valor e faça um teste de Jogatina contra a CD correspondente: T$ 100 (CD 15), T$ 200 (CD 20), T$ 400 (CD 25), T$ 800 (CD 30), T$ 1.600 (CD 35) e assim por diante. Se passar, você ganha o valor escolhido (ou um item ou favor equivalente, a critério do mestre). Se falhar, perde esse mesmo valor. A critério do mestre, o lugar onde você está pode limitar ou impossibilitar o uso deste poder.'
    }),
    clsPower(s, 'Ataque Acrobático', {
      page: 47,
      img: def,
      description: 'Quando se aproxima de um inimigo com um salto ou pirueta (usando Atletismo ou Acrobacia para se mover) e o ataca no mesmo turno, você recebe +2 nesse teste de ataque e na rolagem de dano.',
      effects: [
        fxOff('Ataque Acrobático (+2 ataque/dano)', def, 'Ative ao atacar após salto/pirueta com Atletismo ou Acrobacia.', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' },
          { key: 'system.modificadores.dano.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    aumentoDeAtributo(s, 'Bucaneiro', 47, def),
    clsPower(s, 'Aventureiro Ávido', {
      page: 47,
      img: def,
      execucao: 'free',
      custo: 5,
      description: 'Uma vez por rodada, você pode gastar 5 PM para realizar uma ação padrão ou de movimento adicional. Se possuir o poder Surto Heroico, em vez disso seu custo diminui em –2 PM.'
    }),
    clsPower(s, 'Bravata Audaz', {
      page: 48,
      img: def,
      description: 'Bravata (desafio real com ND igual ou maior que seu nível; só uma de cada tipo ativa por vez; falhar ou desistir faz perder todos os PM até o próximo dia). Você jura fazer uma façanha específica, como roubar o tesouro de Sckhar ou ganhar um beijo do príncipe e da princesa até o fim do baile. Se cumprir a bravata, seus PM aumentam em +2 por nível de bucaneiro até o fim da aventura.',
      effects: [
        fxOff('Bravata Audaz (+2 PM/nível)', def, 'Ative após cumprir a Bravata Audaz até o fim da aventura.', [
          { key: 'system.attributes.pm.bonus.total', mode: 2, value: '2 * @niveis.bucaneiro' }
        ])
      ]
    }),
    clsPower(s, 'Bravata Imprudente', {
      page: 48,
      img: def,
      description: 'Bravata (desafio real com ND igual ou maior que seu nível; só uma de cada tipo ativa por vez; falhar ou desistir faz perder todos os PM até o próximo dia). Na primeira rodada de um combate, você pode jurar derrotar seus inimigos com uma restrição a sua escolha, como lutar com uma mão nas costas, desprevenido ou cego. A restrição só é válida se prejudicá-lo. Você sofre a penalidade durante todo o combate, mas, se vencer, recebe +2 nos testes de ataque e na margem de ameaça até o fim da aventura.',
      effects: [
        fxOff('Bravata Imprudente (+2 ataque)', def, 'Ative após cumprir a Bravata Imprudente (+2 ataque e +2 margem de ameaça até o fim da aventura).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'En Garde', {
      page: 48,
      img: def,
      execucao: 'move',
      custo: 1,
      requisitos: 'Esgrimista.',
      description: 'Você pode gastar uma ação de movimento e 1 PM para assumir postura de luta. Até o fim da cena, se estiver usando uma arma corpo a corpo leve ou ágil, você recebe +2 na margem de ameaça com essas armas e +2 na Defesa.',
      effects: [
        fxOff('En Garde (+2 Defesa)', def, 'Ative em postura En Garde com arma leve ou ágil (+2 Defesa e +2 margem de ameaça).', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Esgrimista (Bucaneiro)', {
      page: 48,
      img: def,
      requisitos: 'Int 1.',
      description: 'Quando usa uma arma corpo a corpo leve ou ágil, você soma sua Inteligência nas rolagens de dano (limitado pelo seu nível).',
      effects: [
        fxOff('Esgrimista (+Int dano corpo a corpo)', def, 'Ative usando arma corpo a corpo leve ou ágil (limitado pelo nível).', [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '@int' }
        ])
      ]
    }),
    clsPower(s, 'Flagelo dos Mares', {
      page: 48,
      img: def,
      requisitos: 'Treinado em Intimidação.',
      description: 'Você aprende e pode lançar Amedrontar (atributo-chave Carisma). Esta não é uma habilidade mágica e provém de sua capacidade de incutir medo em seus inimigos.'
    }),
    clsPower(s, 'Folião', {
      page: 48,
      img: def,
      requisitos: 'Car 1.',
      description: 'Você sabe fazer amizades durante festas, de noitadas em tavernas a bailes na corte. Nesses locais, você recebe +2 em testes de perícias de Carisma e a atitude de todas as pessoas em relação a você melhora em uma categoria.',
      effects: [
        fxOff('Folião (+2 perícias de Carisma)', def, 'Ative em festas, tavernas e bailes.', [
          { key: 'system.pericias.ades.outros', mode: 2, value: '2' },
          { key: 'system.pericias.atua.outros', mode: 2, value: '2' },
          { key: 'system.pericias.dipl.outros', mode: 2, value: '2' },
          { key: 'system.pericias.enga.outros', mode: 2, value: '2' },
          { key: 'system.pericias.inti.outros', mode: 2, value: '2' },
          { key: 'system.pericias.joga.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Grudar o Cano', {
      page: 48,
      img: def,
      requisitos: 'Treinado em Luta, Pistoleiro.',
      description: 'Quando faz um ataque à distância com uma arma de fogo contra um oponente adjacente, você não sofre a penalidade de –5 no teste de ataque e aumenta seu dano em um passo.'
    }),
    clsPower(s, 'Pernas do Mar', {
      page: 48,
      img: def,
      description: 'Você recebe +2 em Acrobacia e Atletismo. Além disso, quando está se equilibrando ou escalando, você não fica desprevenido e seu deslocamento não é reduzido à metade.',
      effects: [
        fxOn('Pernas do Mar (+2 Acrobacia/Atletismo)', def, 'Concede +2 em Acrobacia e Atletismo.', [
          { key: 'system.pericias.acro.outros', mode: 2, value: '2' },
          { key: 'system.pericias.atle.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Pistoleiro', {
      page: 48,
      img: def,
      description: 'Você recebe proficiência com armas de fogo e +2 nas rolagens de dano com essas armas.',
      effects: [
        fxOff('Pistoleiro (+2 dano armas de fogo)', def, 'Ative ao atacar com armas de fogo.', [
          { key: 'system.modificadores.dano.ad', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Presença Paralisante', {
      page: 48,
      img: def,
      requisitos: 'Car 1, 4º nível de bucaneiro.',
      description: 'Você soma seu Carisma em Iniciativa e, se for o primeiro na iniciativa, ganha uma ação padrão extra na primeira rodada.',
      effects: [
        fxOn('Presença Paralisante (+Car Iniciativa)', def, 'Soma Carisma em Iniciativa.', [
          { key: 'system.pericias.inic.outros', mode: 2, value: '@car' }
        ])
      ]
    }),
    clsPower(s, 'Ripostar', {
      page: 48,
      img: def,
      execucao: 'reaction',
      custo: 1,
      requisitos: 'Aparar, 12º nível de bucaneiro.',
      description: 'Quando usa a habilidade Aparar e evita o ataque, você pode gastar 1 PM. Se fizer isso, pode fazer um ataque corpo a corpo imediato contra o inimigo que o atacou (se ele estiver em alcance).'
    }),
    clsPower(s, 'Touché', {
      page: 48,
      img: def,
      execucao: 'free',
      custo: 2,
      requisitos: 'Esgrimista, 10º nível de bucaneiro.',
      description: 'Quando se aproxima de um inimigo e o ataca com uma arma corpo a corpo leve ou ágil no mesmo turno, você pode gastar 2 PM para aumentar seu dano em um passo e receber +5 na margem de ameaça neste ataque.'
    })
  ];
}

function buildCacador() {
  const s = 'cacador';
  const def = CLS_ICO.marcaPresa;
  return [
    // Habilidades de Classe
    clsPower(s, 'Marca da Presa', {
      page: 50,
      img: CLS_ICO.marcaPresa,
      execucao: 'move',
      custo: 1,
      description: 'Você pode gastar uma ação de movimento e 1 PM para analisar uma criatura em alcance curto. Até o fim da cena, você recebe +1d4 nas rolagens de dano contra essa criatura. A cada quatro níveis, você pode gastar +1 PM para aumentar o bônus de dano (+1d8 no 5º, +1d12 no 9º, +2d8 no 13º, +2d10 no 17º).'
    }),
    clsPower(s, 'Rastreador', {
      page: 50,
      img: CLS_ICO.rastreador,
      description: 'Você recebe +2 em Sobrevivência. Além disso, pode se mover com seu deslocamento normal enquanto rastreia sem sofrer penalidades no teste de Sobrevivência.',
      effects: [
        fxOn('Rastreador (+2 Sobrevivência)', CLS_ICO.rastreador, 'Concede +2 em Sobrevivência.', [
          { key: 'system.pericias.sobr.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Explorador', {
      page: 51,
      img: CLS_ICO.explorador,
      description: 'No 3º nível, escolha um tipo de terreno entre aquático, ártico, colina, deserto, floresta, montanha, pântano, planície, subterrâneo ou urbano. A partir do 11º nível, você também pode escolher área de Tormenta. Quando estiver no tipo de terreno escolhido, você soma sua Sabedoria (mínimo +1) na Defesa e nos testes de Acrobacia, Atletismo, Furtividade, Percepção e Sobrevivência. A cada quatro níveis, escolha outro tipo de terreno para receber o bônus ou aumente o bônus em um tipo de terreno já escolhido em +2.',
      effects: [
        fxOff('Explorador (+Sab Defesa/perícias de terreno)', CLS_ICO.explorador, 'Ative quando estiver em um terreno escolhido (mínimo +1).', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '@sab' },
          { key: 'system.pericias.acro.outros', mode: 2, value: '@sab' },
          { key: 'system.pericias.atle.outros', mode: 2, value: '@sab' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '@sab' },
          { key: 'system.pericias.perc.outros', mode: 2, value: '@sab' },
          { key: 'system.pericias.sobr.outros', mode: 2, value: '@sab' }
        ])
      ]
    }),
    clsPower(s, 'Caminho do Explorador', {
      page: 51,
      img: CLS_ICO.caminhoExplorador,
      description: 'No 5º nível, você pode atravessar terrenos difíceis sem sofrer redução em seu deslocamento e a CD para rastrear você aumenta em +10. Esta habilidade só funciona em terrenos nos quais você tenha a habilidade Explorador.'
    }),
    clsPower(s, 'Mestre Caçador', {
      page: 51,
      img: CLS_ICO.mestreCacador,
      description: 'No 20º nível, você pode usar a habilidade Marca da Presa como uma ação livre. Além disso, quando usa a habilidade, pode pagar 5 PM para aumentar sua margem de ameaça contra a criatura em +2. Se você reduz uma criatura contra a qual usou Marca da Presa a 0 pontos de vida, recupera 5 PM.'
    }),
    // Poderes de Caçador (23)
    clsPower(s, 'Ambidestria (Caçador)', {
      page: 50,
      img: def,
      requisitos: 'Des 2.',
      description: 'Se estiver empunhando duas armas (e pelo menos uma delas for leve) e fizer a ação agredir, você pode fazer dois ataques, um com cada arma. Se fizer isso, sofre –2 em todos os testes de ataque até o seu próximo turno.',
      effects: [
        fxOff('Ambidestria (-2 ataque)', def, 'Ative ao atacar com duas armas.', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '-2' }
        ])
      ]
    }),
    clsPower(s, 'Armadilha: Arataca', {
      page: 50,
      img: def,
      execucao: 'full',
      custo: 3,
      description: 'Armadilha (ação completa, 3 PM, área de 3m de lado adjacente). A vítima sofre 2d6 pontos de dano de perfuração e fica agarrada. Uma criatura agarrada pode escapar com uma ação padrão e um teste de Força ou Acrobacia (CD Sab). Uma criatura que não o veja preparando pode encontrá-la com Investigação (CD Sab). É possível aplicar veneno.'
    }),
    clsPower(s, 'Armadilha: Espinhos', {
      page: 50,
      img: def,
      execucao: 'full',
      custo: 3,
      description: 'Armadilha (ação completa, 3 PM, área de 3m de lado adjacente). A vítima sofre 6d6 pontos de dano de perfuração. Um teste de Reflexos (CD Sab) reduz o dano à metade.'
    }),
    clsPower(s, 'Armadilha: Laço', {
      page: 50,
      img: def,
      execucao: 'full',
      custo: 3,
      description: 'Armadilha (ação completa, 3 PM, área de 3m de lado adjacente). A vítima deve fazer um teste de Reflexos (CD Sab). Se passar, fica caída. Se falhar, fica agarrada. Uma criatura agarrada pode se soltar com uma ação padrão e um teste de Força ou Acrobacia (CD Sab).'
    }),
    clsPower(s, 'Armadilha: Rede', {
      page: 50,
      img: def,
      execucao: 'full',
      custo: 3,
      description: 'Armadilha (ação completa, 3 PM, área de 3m de lado adjacente). Todas as criaturas na área ficam enredadas e não podem sair da área. Uma vítima pode se libertar com uma ação padrão e um teste de Força ou Acrobacia (CD 25). Além disso, a área ocupada pela rede é considerada terreno difícil. Nesta armadilha você escolhe quantas criaturas precisam estar na área para ativá-la.'
    }),
    clsPower(s, 'Armadilheiro', {
      page: 50,
      img: def,
      requisitos: 'Um poder de armadilha, 5º nível de caçador.',
      description: 'Você soma sua Sabedoria no dano e na CD de suas armadilhas (cumulativo).'
    }),
    clsPower(s, 'Arqueiro (Caçador)', {
      page: 50,
      img: def,
      requisitos: 'Sab 1.',
      description: 'Se estiver usando uma arma de ataque à distância, você soma sua Sabedoria nas rolagens de dano (limitado pelo seu nível).',
      effects: [
        fxOff('Arqueiro (+Sab dano à distância)', def, 'Ative usando armas de ataque à distância (limitado pelo nível).', [
          { key: 'system.modificadores.dano.ad', mode: 2, value: '@sab' }
        ])
      ]
    }),
    aumentoDeAtributo(s, 'Caçador', 50, def),
    clsPower(s, 'Bote', {
      page: 50,
      img: def,
      execucao: 'free',
      custo: 1,
      requisitos: 'Ambidestria, 6º nível de caçador.',
      description: 'Se estiver empunhando duas armas e fizer uma investida, você pode pagar 1 PM para fazer um ataque adicional com sua arma secundária.'
    }),
    clsPower(s, 'Camuflagem', {
      page: 50,
      img: def,
      execucao: 'free',
      custo: 2,
      requisitos: '6º nível de caçador.',
      description: 'Você pode gastar 2 PM para se esconder mesmo sem camuflagem ou cobertura disponível.'
    }),
    clsPower(s, 'Chuva de Lâminas', {
      page: 50,
      img: def,
      execucao: 'free',
      custo: 2,
      requisitos: 'Des 4, Ambidestria, 12º nível de caçador.',
      description: 'Uma vez por rodada, quando usa Ambidestria, você pode pagar 2 PM para fazer um ataque adicional com sua arma primária.'
    }),
    clsPower(s, 'Companheiro Animal (Caçador)', {
      page: 51,
      img: def,
      requisitos: 'Car 1, treinado em Adestramento.',
      description: 'Você recebe um companheiro animal (parceiro ajudante, assassino, atirador, combatente, fortão, guardião, perseguidor ou montaria iniciante; veterano no 7º nível, mestre no 15º). Se morrer, você fica atordoado por uma rodada e pode invocar outro após um dia de prece e meditação.'
    }),
    clsPower(s, 'Elo com a Natureza', {
      page: 51,
      img: def,
      requisitos: 'Sab 1, 3º nível de caçador.',
      magico: true,
      description: 'Você soma sua Sabedoria em seu total de pontos de mana e aprende e pode lançar Caminhos da Natureza (atributo-chave Sabedoria).',
      effects: [
        fxOn('Elo com a Natureza (+Sab PM)', def, 'Soma Sabedoria ao total de PM.', [
          { key: 'system.attributes.pm.bonus.total', mode: 2, value: '@sab' }
        ])
      ]
    }),
    clsPower(s, 'Emboscar (Caçador)', {
      page: 51,
      img: def,
      execucao: 'free',
      custo: 2,
      requisitos: 'Treinado em Furtividade.',
      description: 'Você pode gastar 2 PM para realizar uma ação padrão adicional em seu turno. Você só pode usar este poder na primeira rodada de um combate.'
    }),
    clsPower(s, 'Empatia Selvagem (Caçador)', {
      page: 51,
      img: CLS_ICO.empatiaSelvagem,
      description: 'Você pode se comunicar com animais por meio de linguagem corporal e vocalizações. Você pode usar Adestramento com animais para mudar atitude e persuasão.'
    }),
    clsPower(s, 'Ervas Curativas', {
      page: 51,
      img: def,
      execucao: 'full',
      custo: 1,
      description: 'Você pode gastar uma ação completa e uma quantidade de PM a sua escolha (limitado por sua Sabedoria) para aplicar ervas que curam ou desintoxicam em você ou num aliado adjacente. Para cada PM que gastar, cura 2d6 PV ou remove uma condição envenenado afetando o alvo.'
    }),
    clsPower(s, 'Escaramuça', {
      page: 51,
      img: def,
      requisitos: 'Des 2, 6º nível de caçador.',
      description: 'Quando se move 6m ou mais, você recebe +2 na Defesa e Reflexos e +1d8 nas rolagens de dano de ataques corpo a corpo e à distância em alcance curto até o início de seu próximo turno. Você não pode usar esta habilidade se estiver vestindo armadura pesada.',
      effects: [
        fxOff('Escaramuça (+2 Def/Ref)', def, 'Ative após mover-se 6m ou mais sem armadura pesada (+2 Defesa, +2 Reflexos e +1d8 dano).', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '2' },
          { key: 'system.pericias.refl.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Escaramuça Superior', {
      page: 51,
      img: def,
      requisitos: 'Escaramuça, 12º nível de caçador.',
      description: 'Quando usa Escaramuça, seus bônus aumentam para +5 na Defesa e Reflexos e +1d12 em rolagens de dano.',
      effects: [
        fxOff('Escaramuça Superior (+3 Def/Ref adicional)', def, 'Ative junto com Escaramuça para elevar os bônus de +2/+1d8 para +5/+1d12.', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '3' },
          { key: 'system.pericias.refl.outros', mode: 2, value: '3' }
        ])
      ]
    }),
    clsPower(s, 'Espreitar', {
      page: 51,
      img: def,
      description: 'Quando usa a habilidade Marca da Presa, você recebe um bônus de +1 em testes de perícia contra a criatura marcada. Esse bônus aumenta em +1 para cada PM adicional gasto na habilidade e também dobra com a habilidade Inimigo.',
      effects: [
        fxOff('Espreitar (+1 perícias vs presa)', def, 'Ative contra a criatura marcada (aumente +1 por PM adicional e dobre com Inimigo).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '1' }
        ])
      ]
    }),
    clsPower(s, 'Ímpeto (Caçador)', {
      page: 51,
      img: def,
      execucao: 'free',
      custo: 1,
      description: 'Você pode gastar 1 PM para aumentar seu deslocamento em +6m por uma rodada.',
      effects: [
        fxOff('Ímpeto (+6m deslocamento)', def, 'Ative por 1 rodada ao gastar 1 PM.', [
          { key: 'system.attributes.movement.walk.bonus', mode: 2, value: '6' }
        ])
      ]
    }),
    clsPower(s, 'Inimigo de (Criatura)', {
      page: 51,
      img: def,
      description: 'Escolha um tipo de criatura entre animal, construto, espírito, monstro ou morto-vivo, ou duas raças humanoides (por exemplo, orcs e gnolls, ou elfos e qareen). Quando você usa a habilidade Marca da Presa contra uma criatura do tipo ou da raça escolhida, dobra os dados de bônus no dano. O nome desta habilidade varia de acordo com o tipo de criatura escolhida. Você pode escolher este poder outras vezes para inimigos diferentes.'
    }),
    clsPower(s, 'Olho do Falcão', {
      page: 51,
      img: def,
      description: 'Você pode usar a habilidade Marca da Presa em criaturas em alcance longo.'
    }),
    clsPower(s, 'Ponto Fraco', {
      page: 51,
      img: def,
      description: 'Quando usa a habilidade Marca da Presa, seus ataques contra a criatura marcada recebem +2 na margem de ameaça. Esse bônus dobra com a habilidade Inimigo.'
    })
  ];
}

function buildCavaleiro() {
  const s = 'cavaleiro';
  const def = CLS_ICO.baluarte;
  return [
    // Habilidades de Classe
    clsPower(s, 'Código de Honra', {
      page: 53,
      img: CLS_ICO.codigoHonra,
      description: 'Cavaleiros distinguem-se de meros combatentes por seguir um código de conduta. Você não pode atacar um oponente pelas costas (em termos de jogo, não pode se beneficiar do bônus de flanquear), caído, desprevenido ou incapaz de lutar. Se violar o código, você perde todos os seus PM e só pode recuperá-los a partir do próximo dia.'
    }),
    clsPower(s, 'Baluarte', {
      page: 53,
      img: CLS_ICO.baluarte,
      execucao: 'reaction',
      custo: 1,
      description: 'Quando sofre um ataque ou faz um teste de resistência, você pode gastar 1 PM para receber +2 na Defesa e nos testes de resistência até o início do seu próximo turno. A cada quatro níveis, pode gastar +1 PM para aumentar o bônus em +2. A partir do 7º nível, pode gastar 2 PM adicionais para fornecer o mesmo bônus a todos os aliados adjacentes. A partir do 15º nível, pode gastar 5 PM adicionais para fornecer o mesmo bônus a todos os aliados em alcance curto.',
      effects: [
        fxOff('Baluarte (+2 Defesa/resistências)', CLS_ICO.baluarte, 'Ative ao usar Baluarte (ajuste em +2 a cada 4 níveis conforme PM extras gastos).', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '2' },
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Duelo', {
      page: 53,
      img: CLS_ICO.duelo,
      execucao: 'free',
      custo: 2,
      description: 'A partir do 2º nível, você pode gastar 2 PM para escolher um oponente em alcance curto e receber +2 em testes de ataque e rolagens de dano contra ele até o fim da cena. Se atacar outro oponente, o bônus termina. A cada cinco níveis, você pode gastar +1 PM para aumentar o bônus em +1.',
      effects: [
        fxOff('Duelo (+2 ataque/dano vs alvo)', CLS_ICO.duelo, 'Ative contra o oponente desafiado em Duelo (+1 a cada 5 níveis).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' },
          { key: 'system.modificadores.dano.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Caminho do Cavaleiro', {
      page: 55,
      img: CLS_ICO.bastiao,
      description: 'No 5º nível, escolha entre Bastião ou Montaria.'
    }),
    clsPower(s, 'Caminho do Cavaleiro: Bastião', {
      page: 55,
      img: CLS_ICO.bastiao,
      description: 'Se estiver usando armadura pesada, você recebe redução de dano 5 (cumulativa com a RD fornecida por Especialização em Armadura).',
      effects: [
        fxOff('Bastião (RD 5 armadura pesada)', CLS_ICO.bastiao, 'Ative usando armadura pesada.', [
          { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Caminho do Cavaleiro: Montaria', {
      page: 55,
      img: CLS_ICO.montariaCav,
      description: 'Você recebe um cavalo de guerra com o qual possui +5 em testes de Adestramento e Cavalgar. Ele fornece os benefícios de um parceiro veterano de seu tipo. No 11º nível, passa a fornecer os benefícios de um parceiro mestre. De acordo com o mestre, você pode receber outro tipo de montaria. Caso a montaria morra, você pode comprar outra pelo preço normal e treiná-la com uma semana de trabalho.',
      effects: [
        fxOff('Montaria (+5 Adestramento/Cavalgar)', CLS_ICO.montariaCav, 'Ative ao lidar com ou montar seu cavalo de guerra.', [
          { key: 'system.pericias.ades.outros', mode: 2, value: '5' },
          { key: 'system.pericias.cava.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Resoluto', {
      page: 55,
      img: CLS_ICO.resoluto,
      execucao: 'free',
      custo: 1,
      description: 'A partir do 11º nível, você pode gastar 1 PM para refazer um teste de resistência contra uma condição (como abalado, paralisado etc.) que o esteja afetando. O segundo teste recebe um bônus de +5 e, se você passar, cancela o efeito. Você só pode usar esta habilidade uma vez por efeito.'
    }),
    clsPower(s, 'Bravura Final', {
      page: 55,
      img: CLS_ICO.bravuraFinal,
      execucao: 'free',
      custo: 3,
      description: 'No 20º nível, sua virtude vence a morte. Se for reduzido a 0 ou menos PV, pode gastar 3 PM para continuar consciente e de pé. Esta habilidade tem duração sustentada. Quando se encerra, você sofre os efeitos de seus PV atuais, podendo cair inconsciente ou mesmo morrer.'
    }),
    // Poderes de Cavaleiro (20)
    clsPower(s, 'Armadura da Honra', {
      page: 53,
      img: def,
      description: 'No início de cada cena, você recebe uma quantidade de pontos de vida temporários igual a seu nível + seu Carisma. Os PV temporários duram até o final da cena.',
      effects: [
        fxOff('Armadura da Honra (PV temp: nível + Car)', def, 'Ative no início da cena para registrar seus PV temporários.', [
          { key: 'system.attributes.pv.temp', mode: 2, value: '@nivel + @car' }
        ])
      ]
    }),
    aumentoDeAtributo(s, 'Cavaleiro', 54, def),
    clsPower(s, 'Autoridade Feudal (Cavaleiro)', {
      page: 54,
      img: def,
      execucao: 'full',
      custo: 2,
      requisitos: '6º nível de cavaleiro.',
      description: 'Você pode gastar uma hora e 2 PM para conclamar o povo a ajudá-lo (qualquer pessoa sem um título de nobreza ou uma posição numa igreja reconhecida pelo seu reino). Em termos de jogo, essas pessoas contam como um parceiro iniciante de um tipo a sua escolha (aprovado pelo mestre) que lhe acompanha até o fim da aventura. Esta habilidade só pode ser usada em locais onde sua posição carregue alguma influência.'
    }),
    clsPower(s, 'Desprezar os Covardes', {
      page: 54,
      img: CLS_ICO.rd,
      description: 'Você recebe redução de dano 5 se estiver caído, desprevenido ou flanqueado.',
      effects: [
        fxOff('Desprezar os Covardes (RD 5)', CLS_ICO.rd, 'Ative se estiver caído, desprevenido ou flanqueado.', [
          { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Escudeiro', {
      page: 54,
      img: def,
      description: 'Você recebe os serviços de um escudeiro, um parceiro especial que cuida de seu equipamento. Suas armas fornecem +1 em rolagens de dano e sua armadura concede +1 na Defesa. Além disso, você pode pagar 1 PM para receber ajuda do escudeiro em combate (uma ação de movimento para se levantar, sacar um item ou trazer sua montaria). O escudeiro não conta em seu limite de parceiros. Caso ele morra, você pode treinar outro com um mês de trabalho.',
      effects: [
        fxOn('Escudeiro (+1 dano, +1 Defesa)', def, 'Bônus de armas e armadura cuidadas pelo escudeiro.', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '1' },
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '1' }
        ])
      ]
    }),
    clsPower(s, 'Especialização em Armadura (Cavaleiro)', {
      page: 54,
      img: CLS_ICO.rd,
      requisitos: '12º nível de cavaleiro.',
      description: 'Se estiver usando armadura pesada, você recebe redução de dano 5 (cumulativa com a RD fornecida por Bastião).',
      effects: [
        fxOff('Especialização em Armadura (RD 5)', CLS_ICO.rd, 'Ative usando armadura pesada.', [
          { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Estandarte', {
      page: 54,
      img: def,
      requisitos: 'Título, 14º nível de cavaleiro.',
      description: 'Sua flâmula torna-se um símbolo de inspiração. No início de cada cena, você e todos os aliados que possam ver seu estandarte recebem um número de PM temporários igual ao seu Carisma (mínimo 1). Esses pontos temporários desaparecem no final da cena.'
    }),
    clsPower(s, 'Etiqueta', {
      page: 54,
      img: def,
      description: 'Você recebe +2 em Diplomacia e Nobreza e quando faz um teste dessas perícias pode gastar 1 PM para rolá-lo novamente.',
      effects: [
        fxOn('Etiqueta (+2 Diplomacia/Nobreza)', def, 'Concede +2 em Diplomacia e Nobreza.', [
          { key: 'system.pericias.dipl.outros', mode: 2, value: '2' },
          { key: 'system.pericias.nobr.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Investida Destruidora', {
      page: 54,
      img: def,
      execucao: 'free',
      custo: 2,
      description: 'Quando faz a ação investida, você pode gastar 2 PM. Se fizer isso, causa +2d8 pontos de dano. Você deve usar esta habilidade antes de rolar o ataque.'
    }),
    clsPower(s, 'Montaria Corajosa', {
      page: 54,
      img: CLS_ICO.montariaCav,
      requisitos: 'Montaria.',
      description: 'Sua montaria concede +1d6 em rolagens de dano corpo a corpo (cumulativo com qualquer bônus que ela já forneça como parceiro).'
    }),
    clsPower(s, 'Pajem', {
      page: 54,
      img: def,
      description: 'Você recebe os serviços de um pajem, um parceiro que o auxilia em pequenos afazeres. Você recebe +2 em Diplomacia, por estar sempre aprumado, e sua condição de descanso é uma categoria acima do padrão pela situação. O pajem pode executar pequenas tarefas e não conta em seu limite de parceiros. Caso ele morra, você pode treinar outro com uma semana de trabalho.',
      effects: [
        fxOn('Pajem (+2 Diplomacia)', def, 'Concede +2 em Diplomacia por estar sempre aprumado.', [
          { key: 'system.pericias.dipl.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Postura de Combate: Aríete Implacável', {
      page: 54,
      img: def,
      execucao: 'move',
      custo: 2,
      description: 'Postura de Combate (ação de movimento, 2 PM, dura até o fim da cena; apenas uma postura por vez). Ao assumir esta postura, você aumenta o bônus de ataque em investidas em +2. Para cada 2 PM adicionais que gastar quando assumir a postura, aumenta o bônus de ataque em +1. Além disso, se fizer uma investida contra um construto ou objeto, causa +2d8 de dano. Você precisa se deslocar todos os turnos para manter esta postura ativa.',
      effects: [
        fxOff('Aríete Implacável (+2 ataque em investida)', def, 'Ative durante investidas (+1 por 2 PM extras).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Postura de Combate: Castigo de Ferro', {
      page: 54,
      img: def,
      execucao: 'move',
      custo: 2,
      description: 'Postura de Combate (ação de movimento, 2 PM, dura até o fim da cena; apenas uma postura por vez). Sempre que um aliado adjacente sofrer um ataque corpo a corpo, você pode gastar 1 PM para fazer um ataque na criatura que o atacou.'
    }),
    clsPower(s, 'Postura de Combate: Foco de Batalha', {
      page: 54,
      img: def,
      execucao: 'move',
      custo: 2,
      description: 'Postura de Combate (ação de movimento, 2 PM, dura até o fim da cena; apenas uma postura por vez). Sempre que um inimigo atacá-lo, você recebe 1 PM temporário (cumulativos). Você pode ganhar um máximo de PM temporários por cena igual ao seu nível. Esses pontos temporários desaparecem no final da cena.'
    }),
    clsPower(s, 'Postura de Combate: Muralha Intransponível', {
      page: 54,
      img: def,
      execucao: 'move',
      custo: 2,
      description: 'Postura de Combate (ação de movimento, 2 PM, dura até o fim da cena; apenas uma postura por vez). Para assumir esta postura você precisa estar empunhando um escudo. Você recebe +1 na Defesa e em Reflexos. Além disso, quando sofre um efeito que permite um teste de Reflexos para reduzir o dano à metade, não sofre nenhum dano se passar. Para cada 2 PM adicionais que gastar quando assumir a postura, aumente esse bônus em +1. Por fim, enquanto mantiver esta postura, seu deslocamento é reduzido para 3m.',
      effects: [
        fxOff('Muralha Intransponível (+1 Defesa/Reflexos)', def, 'Ative empunhando escudo (+1 por 2 PM extras; deslocamento reduzido para 3m).', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '1' },
          { key: 'system.pericias.refl.outros', mode: 2, value: '1' }
        ])
      ]
    }),
    clsPower(s, 'Postura de Combate: Provocação Petulante', {
      page: 54,
      img: def,
      execucao: 'move',
      custo: 2,
      description: 'Postura de Combate (ação de movimento, 2 PM, dura até o fim da cena; apenas uma postura por vez). Enquanto esta postura estiver ativa, todos os inimigos que iniciarem seus turnos em alcance curto devem fazer um teste de Vontade (CD Car). Se falharem, qualquer ação hostil que realizarem deve ter você como alvo (mas suas outras ações não têm esta restrição). Mental.'
    }),
    clsPower(s, 'Postura de Combate: Torre Inabalável', {
      page: 55,
      img: def,
      execucao: 'move',
      custo: 2,
      description: 'Postura de Combate (ação de movimento, 2 PM, dura até o fim da cena; apenas uma postura por vez). Você assume uma postura defensiva que o torna imune a qualquer tentativa de tirá-lo do lugar, de forma mundana ou mágica. Enquanto mantiver a postura, você não pode se deslocar, mas soma sua Constituição na Defesa e pode substituir testes de Reflexos e Vontade por testes de Fortitude.',
      effects: [
        fxOff('Torre Inabalável (+Con Defesa)', def, 'Ative em postura Torre Inabalável (não pode se deslocar; soma Con na Defesa).', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '@con' }
        ])
      ]
    }),
    clsPower(s, 'Solidez (Cavaleiro)', {
      page: 55,
      img: def,
      description: 'Se estiver usando um escudo, você soma o bônus na Defesa recebido pelo escudo em testes de resistência.',
      effects: [
        fxOff('Solidez (+bônus escudo em resistências)', def, 'Ative usando escudo (ajuste o valor conforme o bônus de Defesa do seu escudo; padrão +2).', [
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Título (Cavaleiro)', {
      page: 55,
      img: def,
      requisitos: 'Autoridade Feudal, 10º nível de cavaleiro, ter conquistado terras ou realizado um serviço para um nobre que possa se tornar seu suserano.',
      description: 'Você adquire um título de nobreza. Converse com o mestre para definir os benefícios exatos de seu título. Como regra geral, no início de cada aventura você recebe 20 TO por nível de cavaleiro (rendimentos dos impostos) ou a ajuda de um parceiro veterano (um membro de sua corte).'
    }),
    clsPower(s, 'Torre Armada', {
      page: 55,
      img: def,
      execucao: 'reaction',
      custo: 1,
      description: 'Quando um inimigo erra um ataque contra você, você pode gastar 1 PM. Se fizer isso, recebe +5 em rolagens de dano contra esse inimigo até o fim de seu próximo turno.',
      effects: [
        fxOff('Torre Armada (+5 dano vs atacante)', def, 'Ative contra o inimigo que errou o ataque até o fim do seu próximo turno.', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '5' }
        ])
      ]
    })
  ];
}

function buildClerigo() {
  const s = 'clerigo';
  const def = CLS_ICO.devotoC;
  return [
    // Habilidades de Classe
    clsPower(s, 'Devoto Fiel (Clérigo)', {
      page: 57,
      img: CLS_ICO.devotoC,
      description: 'Você se torna devoto de um deus maior. Ao contrário de devotos normais, você recebe dois poderes concedidos por se tornar devoto, em vez de apenas um. Como alternativa, você pode cultuar o Panteão como um todo: não recebe nenhum Poder Concedido, mas sua única obrigação e restrição é não usar armas cortantes ou perfurantes. Sua arma preferida é a maça e você pode canalizar energia positiva ou negativa a sua escolha (uma vez feita, essa escolha não pode ser mudada).'
    }),
    clsPower(s, 'Magias (Clérigo)', {
      page: 57,
      img: CLS_ICO.magiasC,
      description: 'Você pode lançar magias divinas de 1º círculo. A cada quatro níveis, pode lançar magias de um círculo maior (2º no 5º nível, 3º no 9º, 4º no 13º e 5º no 17º). Você começa com três magias de 1º círculo. A cada nível, aprende uma magia de qualquer círculo que possa lançar. Seu atributo-chave para lançar magias é Sabedoria e você soma sua Sabedoria no seu total de PM.'
    }),
    clsPower(s, 'Mão da Divindade', {
      page: 58,
      img: CLS_ICO.maoDivindade,
      execucao: 'full',
      custo: 15,
      magico: true,
      description: 'No 20º nível, você pode gastar uma ação completa e 15 PM para canalizar energia divina. Ao fazer isso, você lança três magias divinas quaisquer (de qualquer círculo, incluindo magias que você não conhece), como uma ação livre e sem gastar PM (mas ainda precisa pagar outros custos). Você pode aplicar aprimoramentos, mas precisa pagar por eles. Após usar esta habilidade, você fica atordoado por 1d4 rodadas (mesmo se for imune a esta condição).'
    }),
    // Poderes de Clérigo (18)
    clsPower(s, 'Abençoar Arma', {
      page: 57,
      img: def,
      execucao: 'move',
      custo: 3,
      magico: true,
      description: 'Você se torna proficiente na arma preferida de sua divindade. Se estiver empunhando essa arma, pode gastar uma ação de movimento e 3 PM para infundi-la com poder divino. Até o final da cena, a arma é considerada mágica e emite luz dourada ou púrpura (como uma tocha). Além disso, o dano da arma aumenta em um passo e você pode usar sua Sabedoria em testes de ataque e rolagens de dano com ela, em vez do atributo padrão (não cumulativo com efeitos que somam este atributo).'
    }),
    aumentoDeAtributo(s, 'Clérigo', 57, def),
    clsPower(s, 'Autoridade Eclesiástica', {
      page: 57,
      img: def,
      requisitos: '5º nível de clérigo, devoto de um deus maior.',
      description: 'Você possui uma posição formal em uma igreja reconhecida pelos outros membros de sua fé. Como regra geral, você recebe +5 em testes de Diplomacia ou Intimidação ao lidar com devotos de sua divindade e paga metade do preço de itens alquímicos, poções e serviços em templos de sua divindade.',
      effects: [
        fxOff('Autoridade Eclesiástica (+5 Dipl/Intim)', def, 'Ative ao lidar com devotos de sua divindade.', [
          { key: 'system.pericias.dipl.outros', mode: 2, value: '5' },
          { key: 'system.pericias.inti.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Canalizar Energia Positiva/Negativa', {
      page: 57,
      img: def,
      execucao: 'action',
      custo: 1,
      magico: true,
      description: 'Você pode gastar uma ação padrão e PM para liberar uma onda de luz (energia positiva) ou trevas (energia negativa) que afeta criaturas a sua escolha em alcance curto. Para cada PM que gastar, luz cura 1d6 PV em criaturas vivas e causa 1d6 pontos de dano de luz em mortos-vivos (Vontade CD Sab reduz o dano à metade). Trevas tem o efeito inverso — causa dano de trevas a criaturas vivas e cura mortos-vivos.'
    }),
    clsPower(s, 'Canalizar Amplo', {
      page: 58,
      img: def,
      execucao: 'free',
      custo: 2,
      requisitos: 'Canalizar Energia Positiva ou Negativa.',
      description: 'Quando você usa a habilidade Canalizar Energia, pode gastar +2 PM para aumentar o alcance dela para médio.'
    }),
    clsPower(s, 'Comunhão Vital', {
      page: 58,
      img: def,
      execucao: 'free',
      custo: 2,
      magico: true,
      description: 'Quando lança uma magia que cure uma criatura, você pode pagar +2 PM para que outra criatura em alcance curto (incluindo você mesmo) recupere uma quantidade de pontos de vida igual à metade dos PV da cura original.'
    }),
    clsPower(s, 'Conhecimento Mágico (Clérigo)', {
      page: 58,
      img: CLS_ICO.magiasC,
      description: 'Você aprende duas magias de qualquer círculo que possa lançar. Você pode escolher este poder quantas vezes quiser.'
    }),
    clsPower(s, 'Expulsar/Comandar Mortos-Vivos', {
      page: 58,
      img: def,
      execucao: 'action',
      custo: 3,
      requisitos: 'Canalizar Energia Positiva ou Negativa.',
      magico: true,
      description: 'Você pode gastar uma ação padrão e 3 PM para expulsar (energia positiva) ou comandar (energia negativa) todos os mortos-vivos em alcance curto. Mortos-vivos expulsos ficam apavorados por 1d6 rodadas. Mortos-vivos comandados não inteligentes (Int –4 ou menor) ficam sob suas ordens por um dia (até um limite de ND somados igual a seu nível +3; dar uma ordem a todos é ação de movimento) e inteligentes ficam fascinados por uma rodada. Vontade (CD Sab) evita.'
    }),
    clsPower(s, 'Liturgia Mágica', {
      page: 58,
      img: def,
      execucao: 'move',
      description: 'Você pode gastar uma ação de movimento para executar uma breve liturgia de sua fé. Se fizer isso, a CD para resistir à sua próxima habilidade de clérigo (desde que usada até o final de seu próximo turno) aumenta em +2.',
      effects: [
        fxOff('Liturgia Mágica (+2 CD)', def, 'Ative para sua próxima habilidade de clérigo até o fim do próximo turno.', [
          { key: 'system.attributes.cd', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Magia Sagrada/Profana', {
      page: 58,
      img: CLS_ICO.magiasC,
      execucao: 'free',
      custo: 1,
      description: 'Quando lança uma magia divina que causa dano, você pode gastar +1 PM. Se fizer isso, muda o tipo de dano da magia para luz (se sua divindade canaliza energia positiva) ou trevas (se canaliza energia negativa).'
    }),
    clsPower(s, 'Mestre Celebrante', {
      page: 58,
      img: def,
      requisitos: 'Qualquer poder de Missa, 12º nível de clérigo.',
      description: 'O número de pessoas que você afeta com uma missa aumenta em dez vezes e os benefícios que elas recebem dobram.'
    }),
    clsPower(s, 'Missa: Bênção da Vida', {
      page: 58,
      img: def,
      execucao: 'full',
      description: 'Missa (1 hora, T$ 25 em materiais, afeta até 1 + Sab pessoas, dura um dia). Os participantes recebem pontos de vida temporários em um valor igual ao seu nível + sua Sabedoria.',
      effects: [
        fxOff('Missa: Bênção da Vida (PV temp: nível + Sab)', def, 'Ative nos participantes da missa por um dia.', [
          { key: 'system.attributes.pv.temp', mode: 2, value: '@nivel + @sab' }
        ])
      ]
    }),
    clsPower(s, 'Missa: Chamado às Armas', {
      page: 58,
      img: def,
      execucao: 'full',
      description: 'Missa (1 hora, T$ 25 em materiais, afeta até 1 + Sab pessoas, dura um dia). Os participantes recebem +1 em testes de ataque e rolagens de dano.',
      effects: [
        fxOff('Missa: Chamado às Armas (+1 ataque/dano)', def, 'Ative nos participantes da missa por um dia (dobra com Mestre Celebrante).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '1' },
          { key: 'system.modificadores.dano.geral', mode: 2, value: '1' }
        ])
      ]
    }),
    clsPower(s, 'Missa: Elevação do Espírito', {
      page: 58,
      img: def,
      execucao: 'full',
      description: 'Missa (1 hora, T$ 25 em materiais, afeta até 1 + Sab pessoas, dura um dia). Os participantes recebem pontos de mana temporários em um valor igual a sua Sabedoria.',
      effects: [
        fxOff('Missa: Elevação do Espírito (PM temp: Sab)', def, 'Ative nos participantes da missa por um dia.', [
          { key: 'system.attributes.pm.temp', mode: 2, value: '@sab' }
        ])
      ]
    }),
    clsPower(s, 'Missa: Escudo Divino', {
      page: 58,
      img: def,
      execucao: 'full',
      description: 'Missa (1 hora, T$ 25 em materiais, afeta até 1 + Sab pessoas, dura um dia). Os participantes recebem +1 na Defesa e testes de resistência.',
      effects: [
        fxOff('Missa: Escudo Divino (+1 Defesa/resistências)', def, 'Ative nos participantes da missa por um dia (dobra com Mestre Celebrante).', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '1' },
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '1' }
        ])
      ]
    }),
    clsPower(s, 'Missa: Superar as Limitações', {
      page: 58,
      img: def,
      execucao: 'full',
      description: 'Missa (1 hora, T$ 25 em materiais, afeta até 1 + Sab pessoas, dura um dia). Cada participante recebe +1d6 num único teste a sua escolha e pode usá-lo mesmo após rolar o dado.'
    }),
    clsPower(s, 'Prece de Combate', {
      page: 58,
      img: def,
      execucao: 'free',
      custo: 2,
      description: 'Quando lança uma magia divina com tempo de conjuração de uma ação padrão em si mesmo, você pode gastar +2 PM para lançá-la como uma ação de movimento.'
    }),
    clsPower(s, 'Símbolo Sagrado Energizado', {
      page: 58,
      img: def,
      execucao: 'move',
      custo: 1,
      magico: true,
      description: 'Você pode gastar uma ação de movimento e 1 PM para fazer uma prece e energizar seu símbolo sagrado até o fim da cena. Um símbolo sagrado energizado emite uma luz dourada ou prateada (energia positiva) ou púrpura ou avermelhada (energia negativa) que ilumina como uma tocha. Enquanto você estiver empunhando um símbolo sagrado energizado, o custo em PM para lançar suas magias divinas diminui em 1.'
    })
  ];
}

function buildDruida() {
  const s = 'druida';
  const def = CLS_ICO.devotoD;
  return [
    // Habilidades de Classe
    clsPower(s, 'Devoto Fiel (Druida)', {
      page: 61,
      img: CLS_ICO.devotoD,
      description: 'Você se torna devoto de um deus disponível para druidas (Allihanna, Megalokk ou Oceano). Ao contrário de devotos normais, você recebe dois poderes concedidos por se tornar devoto, em vez de apenas um.'
    }),
    clsPower(s, 'Empatia Selvagem (Druida)', {
      page: 61,
      img: CLS_ICO.empatiaSelvagem,
      description: 'Você pode se comunicar com animais por meio de linguagem corporal e vocalizações. Você pode usar Adestramento com animais para mudar atitude e persuasão.'
    }),
    clsPower(s, 'Magias (Druida)', {
      page: 61,
      img: CLS_ICO.magiasD,
      description: 'Escolha três escolas de magia. Uma vez feita, essa escolha não pode ser mudada. Você pode lançar magias divinas de 1º círculo que pertençam a essas escolas. À medida que sobe de nível, pode lançar magias de círculos maiores (2º no 6º nível, 3º no 10º e 4º no 14º). Você começa com duas magias de 1º círculo. A cada nível par, aprende uma magia de qualquer círculo e escola que possa lançar. Seu atributo-chave é Sabedoria e você soma sua Sabedoria no seu total de PM.'
    }),
    clsPower(s, 'Caminho dos Ermos', {
      page: 63,
      img: CLS_ICO.caminhosErmos,
      description: 'No 2º nível, você pode atravessar terrenos difíceis sem sofrer redução em seu deslocamento e a CD para rastreá-lo aumenta em +10. Esta habilidade só funciona em terrenos naturais.'
    }),
    clsPower(s, 'Força da Natureza', {
      page: 63,
      img: CLS_ICO.forcaNatureza,
      description: 'No 20º nível, você diminui o custo de todas as suas magias em –2 PM e aumenta a CD delas em +2. Os bônus dobram (–4 PM e +4 na CD) se você estiver em terrenos naturais.',
      effects: [
        fxOn('Força da Natureza (+2 CD)', CLS_ICO.forcaNatureza, 'Aumenta a CD de suas magias em +2 (+4 em terrenos naturais).', [
          { key: 'system.attributes.cd', mode: 2, value: '2' }
        ])
      ]
    }),
    // Poderes de Druida (22)
    clsPower(s, 'Aspecto do Inverno', {
      page: 61,
      img: def,
      description: 'Você aprende e pode lançar uma magia de convocação ou evocação, arcana ou divina, de qualquer círculo que possa lançar. Além disso, recebe redução de frio 5 e suas magias que causam dano de frio causam +1 ponto de dano por dado.',
      effects: [
        fxOn('Aspecto do Inverno (RD frio 5)', def, 'Concede redução de dano de frio 5.', [
          { key: 'system.tracos.resistencias.frio.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Aspecto do Outono', {
      page: 61,
      img: def,
      execucao: 'free',
      custo: 1,
      description: 'Você aprende e pode lançar uma magia de necromancia, arcana ou divina, de qualquer círculo que possa lançar. Além disso, pode gastar 1 PM para impor uma penalidade de –2 nos testes de resistência de todos os inimigos em alcance curto até o início do seu próximo turno.'
    }),
    clsPower(s, 'Aspecto da Primavera', {
      page: 61,
      img: def,
      description: 'Você aprende e pode lançar uma magia de encantamento ou ilusão, arcana ou divina, de qualquer círculo que possa lançar. Além disso, escolha uma quantidade de magias igual ao seu Carisma (mínimo 1). O custo dessas magias é reduzido em –1 PM.'
    }),
    clsPower(s, 'Aspecto do Verão', {
      page: 61,
      img: def,
      execucao: 'free',
      custo: 1,
      magico: true,
      description: 'Você aprende e pode lançar uma magia de transmutação, arcana ou divina, de qualquer círculo que possa lançar. Além disso, pode gastar 1 PM para cobrir uma de suas armas com chamas até o fim da cena. A arma causa +1d6 pontos de dano de fogo. Sempre que você acertar um ataque com ela em combate, recebe 1 PM temporário (máx. por cena igual ao seu nível).'
    }),
    aumentoDeAtributo(s, 'Druida', 61, def),
    clsPower(s, 'Companheiro Animal (Druida)', {
      page: 61,
      img: def,
      requisitos: 'Car 1, treinado em Adestramento.',
      description: 'Você recebe um companheiro animal (parceiro ajudante, assassino, atirador, combatente, fortão, guardião, perseguidor ou montaria iniciante; veterano no 7º nível, mestre no 15º). Se morrer, você fica atordoado por uma rodada e pode invocar outro após um dia inteiro de prece e meditação. Você pode escolher este poder quantas vezes quiser para companheiros diferentes.'
    }),
    clsPower(s, 'Companheiro Animal Aprimorado', {
      page: 62,
      img: def,
      requisitos: 'Companheiro Animal, 6º nível de druida.',
      description: 'Escolha um de seus companheiros animais. Ele recebe um segundo tipo, ganhando os bônus de seu nível.'
    }),
    clsPower(s, 'Companheiro Animal Lendário', {
      page: 62,
      img: def,
      requisitos: 'Companheiro Animal, 18º nível de druida.',
      description: 'Escolha um de seus companheiros animais. Esse animal passa a dobrar os bônus concedidos de seu tipo original.'
    }),
    clsPower(s, 'Companheiro Animal Mágico', {
      page: 62,
      img: def,
      requisitos: 'Companheiro Animal, 8º nível de druida.',
      description: 'Escolha um de seus companheiros animais. Ele recebe um segundo tipo diferente, entre adepto, destruidor, magivocador ou médico, ganhando os bônus de seu nível.'
    }),
    clsPower(s, 'Coração da Selva', {
      page: 62,
      img: def,
      description: 'A CD para resistir a seus efeitos de veneno aumenta em +2 e estes efeitos causam +1 de perda de vida por dado.',
      effects: [
        fxOff('Coração da Selva (+2 CD venenos)', def, 'Ative ao calcular a CD de efeitos de veneno.', [
          { key: 'system.attributes.cd', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Espírito dos Equinócios', {
      page: 62,
      img: def,
      execucao: 'free',
      custo: 4,
      requisitos: 'Aspecto da Primavera, Aspecto do Outono, 10º nível de druida.',
      magico: true,
      description: 'Você pode gastar 4 PM para ficar em equilíbrio com o mundo. Até o final da cena, quando rola um dado, pode rolar novamente qualquer resultado 1.'
    }),
    clsPower(s, 'Espírito dos Solstícios', {
      page: 62,
      img: def,
      execucao: 'free',
      custo: 4,
      requisitos: 'Aspecto do Inverno, Aspecto do Verão, 10º nível de druida.',
      description: 'Você transita entre os extremos do mundo natural. Quando lança uma magia, pode gastar +4 PM para maximizar os efeitos numéricos variáveis dela. Uma magia sem efeitos variáveis não pode ser afetada por este poder.'
    }),
    clsPower(s, 'Força dos Penhascos', {
      page: 62,
      img: def,
      requisitos: '4º nível de druida.',
      description: 'Você recebe +2 em Fortitude. Quando sofre dano enquanto em contato com o solo ou uma superfície de pedra, pode gastar uma quantidade de PM limitada por sua Sabedoria. Para cada PM gasto, reduz esse dano em 10.',
      effects: [
        fxOn('Força dos Penhascos (+2 Fortitude)', def, 'Concede +2 em Fortitude.', [
          { key: 'system.pericias.fort.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Forma Primal', {
      page: 62,
      img: def,
      requisitos: '18º nível de druida.',
      description: 'Quando usa Forma Selvagem, você pode se transformar em uma fera primal. Você recebe os benefícios de dois tipos de animais (bônus iguais não se acumulam; use o que você quiser de cada tipo).'
    }),
    clsPower(s, 'Forma Selvagem', {
      page: 62,
      img: def,
      execucao: 'full',
      custo: 3,
      magico: true,
      description: 'Você pode gastar uma ação completa e 3 PM para adquirir a forma de uma criatura selvagem (Ágil, Feroz, Resistente, Sorrateira ou Veloz). Na forma selvagem você não pode falar, empunhar itens ou lançar magias. Seu equipamento desaparece (mantendo benefícios de itens vestidos). Outras criaturas podem fazer Percepção oposto por seu Enganação (+10) para perceber que não é um animal comum. Cada transformação dura pelo tempo que você quiser, revertendo se ficar inconsciente ou morrer.'
    }),
    clsPower(s, 'Forma Selvagem Aprimorada', {
      page: 62,
      img: def,
      execucao: 'full',
      custo: 6,
      requisitos: 'Forma Selvagem, 6º nível de druida.',
      magico: true,
      description: 'Quando usa Forma Selvagem, você pode gastar 6 PM ao todo para assumir uma forma aprimorada.'
    }),
    clsPower(s, 'Forma Selvagem Superior', {
      page: 62,
      img: def,
      execucao: 'full',
      custo: 10,
      requisitos: 'Forma Selvagem Aprimorada, 12º nível de druida.',
      magico: true,
      description: 'Quando usa Forma Selvagem, você pode gastar 10 PM ao todo para assumir uma forma superior.'
    }),
    clsPower(s, 'Liberdade da Pradaria', {
      page: 62,
      img: def,
      description: 'Você recebe +2 em Reflexos. Se estiver ao ar livre, sempre que lança uma magia, pode gastar 1 PM para aumentar o alcance dela em um passo (de toque para curto, de curto para médio ou de médio para longo).',
      effects: [
        fxOn('Liberdade da Pradaria (+2 Reflexos)', def, 'Concede +2 em Reflexos.', [
          { key: 'system.pericias.refl.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Magia Natural', {
      page: 62,
      img: CLS_ICO.magiasD,
      requisitos: 'Forma Selvagem.',
      description: 'Em forma selvagem, você pode lançar magias e empunhar catalisadores e esotéricos.'
    }),
    clsPower(s, 'Presas Afiadas', {
      page: 63,
      img: def,
      description: 'A margem de ameaça de suas armas naturais aumenta em +2.'
    }),
    clsPower(s, 'Segredos da Natureza', {
      page: 63,
      img: CLS_ICO.magiasD,
      description: 'Você aprende duas magias de qualquer círculo que possa lançar. Elas devem pertencer às escolas que você sabe usar, mas podem ser arcanas ou divinas. Você pode escolher este poder quantas vezes quiser.'
    }),
    clsPower(s, 'Tranquilidade dos Lagos', {
      page: 63,
      img: def,
      description: 'Você recebe +2 em Vontade. Se estiver portando um recipiente com água (não precisa estar empunhando), uma vez por rodada, quando faz um teste de resistência, pode pagar 1 PM para refazer a rolagem.',
      effects: [
        fxOn('Tranquilidade dos Lagos (+2 Vontade)', def, 'Concede +2 em Vontade.', [
          { key: 'system.pericias.vont.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    // Formas Selvagens (5)
    clsPower(s, 'Forma Selvagem: Ágil', {
      page: 63,
      img: def,
      requisitos: 'Forma Selvagem.',
      magico: true,
      description: '<strong>Básica (3 PM):</strong> Destreza +2 e duas armas naturais (1d6 cada, crítico 19); ao agredir, pode atacar com ambas sofrendo –2 em ataques até o próximo turno. <strong>Aprimorada (6 PM):</strong> Des +4, deslocamento +3m, armas naturais 1d8, tamanho Grande (–2 Furtividade, +2 manobra). <strong>Superior (10 PM):</strong> Des +6, deslocamento +6m, armas naturais 1d10, tamanho Grande.',
      effects: [
        fxOff('Forma Ágil — Básica (+2 Des)', def, 'Forma Ágil básica (ajuste para Aprimorada +4 ou Superior +6).', [
          { key: 'system.atributos.des.bonus', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Forma Selvagem: Feroz', {
      page: 63,
      img: def,
      requisitos: 'Forma Selvagem.',
      magico: true,
      description: '<strong>Básica (3 PM):</strong> Força +3, Defesa +2 e uma arma natural (1d8). <strong>Aprimorada (6 PM):</strong> For +5, Defesa +4, arma natural 2d6, tamanho Grande (–2 Furtividade, +2 manobra). <strong>Superior (10 PM):</strong> For +10, Defesa +6, arma natural 4d6, tamanho Enorme (–5 Furtividade, +5 manobra).',
      effects: [
        fxOff('Forma Feroz — Básica (+3 For, +2 Defesa)', def, 'Forma Feroz básica (ajuste para Aprimorada ou Superior).', [
          { key: 'system.atributos.for.bonus', mode: 2, value: '3' },
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Forma Selvagem: Resistente', {
      page: 63,
      img: CLS_ICO.rd,
      requisitos: 'Forma Selvagem.',
      magico: true,
      description: '<strong>Básica (3 PM):</strong> Defesa +5, RD 5 e uma arma natural (1d6). <strong>Aprimorada (6 PM):</strong> For +3, Defesa +8, RD 8, arma natural 1d8, tamanho Grande (–2 Furtividade, +2 manobra). <strong>Superior (10 PM):</strong> For +5, Defesa +10, RD 10, arma natural 2d6, tamanho Enorme (–5 Furtividade, +5 manobra).',
      effects: [
        fxOff('Forma Resistente — Básica (+5 Defesa, RD 5)', CLS_ICO.rd, 'Forma Resistente básica (ajuste para Aprimorada ou Superior).', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '5' },
          { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Forma Selvagem: Sorrateira', {
      page: 63,
      img: def,
      requisitos: 'Forma Selvagem.',
      magico: true,
      description: '<strong>Básica (3 PM):</strong> Destreza +2, arma natural (1d4), tamanho Pequeno (+2 Furtividade, –2 manobra). <strong>Aprimorada (6 PM):</strong> Des +4, tamanho Minúsculo (+5 Furtividade, –5 manobra). <strong>Superior (10 PM):</strong> Des +6, voo 18m, tamanho Minúsculo.',
      effects: [
        fxOff('Forma Sorrateira — Básica (+2 Des, +2 Furtividade)', def, 'Forma Sorrateira básica (ajuste para Aprimorada ou Superior).', [
          { key: 'system.atributos.des.bonus', mode: 2, value: '2' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Forma Selvagem: Veloz', {
      page: 63,
      img: def,
      requisitos: 'Forma Selvagem.',
      magico: true,
      description: '<strong>Básica (3 PM):</strong> Destreza +2, arma natural (1d6) e um benefício: deslocamento 15m, escalada 9m ou natação 9m. <strong>Aprimorada (6 PM):</strong> Des +4, arma natural 1d6, deslocamento 18m, escalada 12m ou natação 12m. <strong>Superior (10 PM):</strong> Des +6, arma natural 1d6, natação 18m ou voo 24m.',
      effects: [
        fxOff('Forma Veloz — Básica (+2 Des)', def, 'Forma Veloz básica (ajuste deslocamento e bônus para Aprimorada ou Superior).', [
          { key: 'system.atributos.des.bonus', mode: 2, value: '2' }
        ])
      ]
    })
  ];
}

function buildGuerreiro() {
  const s = 'guerreiro';
  const def = CLS_ICO.ataqueEspecial;
  return [
    // Habilidades de Classe
    clsPower(s, 'Ataque Especial', {
      page: 65,
      img: CLS_ICO.ataqueEspecial,
      execucao: 'free',
      custo: 1,
      description: 'Quando faz um ataque, você pode gastar 1 PM para receber +4 no teste de ataque ou na rolagem de dano. A cada quatro níveis, pode gastar +1 PM para aumentar o bônus em +4. Você pode dividir os bônus igualmente. Por exemplo, no 17º nível, pode gastar 5 PM para receber +20 no ataque, +20 no dano ou +10 no ataque e +10 no dano.',
      effects: [
        fxOff('Ataque Especial (+4 ataque)', CLS_ICO.ataqueEspecial, 'Ative para +4 no ataque (ou ajuste para dano / divida / aumente em +4 a cada 4 níveis).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '4' }
        ]),
        fxOff('Ataque Especial (+4 dano)', CLS_ICO.ataqueEspecial, 'Ative para +4 na rolagem de dano (aumente em +4 a cada 4 níveis).', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '4' }
        ])
      ]
    }),
    clsPower(s, 'Durão', {
      page: 66,
      img: CLS_ICO.durao,
      execucao: 'reaction',
      custo: 3,
      description: 'A partir do 3º nível, sua rijeza muscular permite que você absorva ferimentos. Sempre que sofre dano, você pode gastar 3 PM para reduzir esse dano à metade.'
    }),
    clsPower(s, 'Ataque Extra', {
      page: 66,
      img: CLS_ICO.ataqueExtra,
      execucao: 'free',
      custo: 2,
      description: 'A partir do 6º nível, quando usa a ação agredir, você pode gastar 2 PM para realizar um ataque adicional uma vez por rodada.'
    }),
    clsPower(s, 'Campeão', {
      page: 66,
      img: CLS_ICO.campeao,
      description: 'No 20º nível, o dano de todos os seus ataques aumenta em um passo. Além disso, sempre que você faz um Ataque Especial ou um Golpe Pessoal e acerta o ataque, recupera metade dos PM gastos nele.'
    }),
    // Poderes de Guerreiro (19)
    clsPower(s, 'Ambidestria (Guerreiro)', {
      page: 65,
      img: def,
      requisitos: 'Des 2.',
      description: 'Se estiver empunhando duas armas (e pelo menos uma delas for leve) e fizer a ação agredir, você pode fazer dois ataques, um com cada arma. Se fizer isso, sofre –2 em todos os testes de ataque até o seu próximo turno.',
      effects: [
        fxOff('Ambidestria (-2 ataque)', def, 'Ative ao atacar com duas armas.', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '-2' }
        ])
      ]
    }),
    clsPower(s, 'Arqueiro (Guerreiro)', {
      page: 65,
      img: def,
      requisitos: 'Sab 1.',
      description: 'Se estiver usando uma arma de ataque à distância, você soma sua Sabedoria em rolagens de dano (limitado pelo seu nível).',
      effects: [
        fxOff('Arqueiro (+Sab dano à distância)', def, 'Ative usando armas de ataque à distância (limitado pelo nível).', [
          { key: 'system.modificadores.dano.ad', mode: 2, value: '@sab' }
        ])
      ]
    }),
    clsPower(s, 'Ataque Reflexo', {
      page: 65,
      img: def,
      execucao: 'reaction',
      custo: 1,
      requisitos: 'Des 1.',
      description: 'Se um alvo em alcance de seus ataques corpo a corpo ficar desprevenido ou se mover voluntariamente para fora do seu alcance, você pode gastar 1 PM para fazer um ataque corpo a corpo contra esse alvo (apenas uma vez por alvo a cada rodada).'
    }),
    aumentoDeAtributo(s, 'Guerreiro', 65, def),
    clsPower(s, 'Bater e Correr', {
      page: 65,
      img: def,
      description: 'Quando faz uma investida, você pode continuar se movendo após o ataque, até o limite de seu deslocamento. Se gastar 2 PM, pode fazer uma investida sobre terreno difícil e sem sofrer a penalidade de Defesa.'
    }),
    clsPower(s, 'Destruidor (Guerreiro)', {
      page: 65,
      img: def,
      requisitos: 'For 1.',
      description: 'Quando causa dano com uma arma corpo a corpo de duas mãos, você pode rolar novamente qualquer resultado 1 ou 2 da rolagem de dano da arma.'
    }),
    clsPower(s, 'Esgrimista (Guerreiro)', {
      page: 65,
      img: def,
      requisitos: 'Int 1.',
      description: 'Quando usa uma arma corpo a corpo leve ou ágil, você soma sua Inteligência em rolagens de dano (limitado pelo seu nível).',
      effects: [
        fxOff('Esgrimista (+Int dano corpo a corpo)', def, 'Ative usando arma corpo a corpo leve ou ágil (limitado pelo nível).', [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '@int' }
        ])
      ]
    }),
    clsPower(s, 'Especialização em Arma', {
      page: 65,
      img: def,
      description: 'Escolha uma arma. Você recebe +2 em rolagens de dano com essa arma. Você pode escolher este poder outras vezes para armas diferentes.',
      effects: [
        fxOff('Especialização em Arma (+2 dano)', def, 'Ative ao atacar com a arma escolhida.', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Especialização em Armadura (Guerreiro)', {
      page: 65,
      img: CLS_ICO.rd,
      requisitos: '12º nível de guerreiro.',
      description: 'Você recebe redução de dano 5 se estiver usando uma armadura pesada.',
      effects: [
        fxOff('Especialização em Armadura (RD 5)', CLS_ICO.rd, 'Ative usando armadura pesada.', [
          { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Golpe de Raspão', {
      page: 65,
      img: def,
      execucao: 'free',
      custo: 2,
      description: 'Uma vez por rodada, quando erra um ataque, você pode gastar 2 PM. Se fizer isso, causa metade do dano que causaria (ignorando efeitos que se aplicariam caso o ataque acertasse).'
    }),
    clsPower(s, 'Golpe Demolidor', {
      page: 65,
      img: def,
      execucao: 'free',
      custo: 2,
      description: 'Quando usa a manobra quebrar ou ataca um objeto, você pode gastar 2 PM para ignorar a redução de dano dele.'
    }),
    clsPower(s, 'Golpe Pessoal', {
      page: 65,
      img: def,
      execucao: 'free',
      custo: 1,
      requisitos: '5º nível de guerreiro.',
      description: '<p>Quando faz um ataque, você pode desferir seu Golpe Pessoal, uma técnica única para uma arma específica (mínimo 1 PM). Ao subir de nível, você pode reconstruí-lo e trocar a arma. Não pode gastar mais PM em golpes pessoais na mesma rodada do que seu limite de PM.</p><p><strong>Efeitos do Golpe Pessoal:</strong></p><ul><li><strong>Amplo (+3 PM):</strong> atinge todas as criaturas em alcance curto (exceto você).</li><li><strong>Atordoante (+2 PM):</strong> atordoado por 1 rodada (1x/cena; Fort CD For anula).</li><li><strong>Brutal (+1 PM):</strong> +1 dado extra de dano do mesmo tipo.</li><li><strong>Conjurador (Custo da Magia + 1 PM):</strong> lança uma magia de 1º ou 2º círculo como ação livre ao acertar (<em>efeito mágico</em>).</li><li><strong>Destruidor (+2 PM):</strong> +1 no multiplicador de crítico.</li><li><strong>Distante (+1 PM):</strong> aumenta o alcance em um passo.</li><li><strong>Elemental (+2 PM):</strong> +2d6 de ácido, eletricidade, fogo ou frio; acumulável (<em>efeito mágico</em>).</li><li><strong>Impactante (+1 PM):</strong> empurra 1,5m para cada 10 pontos de dano causados.</li><li><strong>Letal (+2 PM):</strong> +2 na margem de ameaça (duas vezes: +5).</li><li><strong>Penetrante (+1 PM):</strong> ignora 10 pontos de RD.</li><li><strong>Preciso (+1 PM):</strong> rola dois dados no teste de ataque e usa o melhor.</li><li><strong>Qualquer Arma (+1 PM):</strong> pode ser usado com qualquer arma.</li><li><strong>Ricocheteante (+1 PM):</strong> arma de arremesso retorna após o ataque.</li><li><strong>Teleguiado (+1 PM):</strong> ignora penalidades de camuflagem e cobertura leves.</li><li><strong>Lento (–2 PM):</strong> exige uma ação completa.</li><li><strong>Perto da Morte (–2 PM):</strong> apenas com 1/4 dos PV ou menos.</li><li><strong>Sacrifício (–2 PM):</strong> perde 10 PV ao usar.</li></ul>'
    }),
    clsPower(s, 'Ímpeto (Guerreiro)', {
      page: 66,
      img: def,
      execucao: 'free',
      custo: 1,
      description: 'Você pode gastar 1 PM para aumentar seu deslocamento em +6m por uma rodada.',
      effects: [
        fxOff('Ímpeto (+6m deslocamento)', def, 'Ative por 1 rodada ao gastar 1 PM.', [
          { key: 'system.attributes.movement.walk.bonus', mode: 2, value: '6' }
        ])
      ]
    }),
    clsPower(s, 'Mestre em Arma', {
      page: 66,
      img: def,
      requisitos: 'Especialização em Arma com a arma escolhida, 12º nível de guerreiro.',
      description: 'Escolha uma arma. Com esta arma, seu dano aumenta em um passo e quando faz um teste de ataque você pode gastar 2 PM para rolá-lo novamente.'
    }),
    clsPower(s, 'Planejamento Marcial', {
      page: 66,
      img: def,
      execucao: 'full',
      custo: 3,
      requisitos: 'Treinado em Guerra, 10º nível de guerreiro.',
      description: 'Uma vez por dia, você pode gastar uma hora e 3 PM para escolher um poder de guerreiro ou de combate cujos pré-requisitos cumpra. Você recebe os benefícios desse poder até o próximo dia.'
    }),
    clsPower(s, 'Romper Resistências', {
      page: 66,
      img: def,
      execucao: 'free',
      custo: 1,
      description: 'Quando faz um Ataque Especial, você pode gastar 1 PM adicional para ignorar 10 pontos de redução de dano.'
    }),
    clsPower(s, 'Solidez (Guerreiro)', {
      page: 66,
      img: def,
      description: 'Se estiver usando um escudo, você aplica o bônus na Defesa recebido pelo escudo em testes de resistência.',
      effects: [
        fxOff('Solidez (+bônus escudo em resistências)', def, 'Ative usando escudo (ajuste o valor conforme o bônus de Defesa do seu escudo; padrão +2).', [
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Tornado de Dor', {
      page: 66,
      img: def,
      execucao: 'action',
      custo: 2,
      requisitos: '6º nível de guerreiro.',
      description: 'Você pode gastar uma ação padrão e 2 PM para desferir uma série de golpes giratórios. Faça um ataque corpo a corpo e compare-o com a Defesa de cada inimigo em seu alcance natural. Então faça uma rolagem de dano com um bônus cumulativo de +2 para cada acerto e aplique-a em cada inimigo atingido.'
    }),
    clsPower(s, 'Valentão (Guerreiro)', {
      page: 66,
      img: def,
      description: 'Você recebe +2 em testes de ataque e rolagens de dano contra oponentes caídos, desprevenidos, flanqueados ou indefesos.',
      effects: [
        fxOff('Valentão (+2 ataque/dano)', def, 'Ative contra oponentes caídos, desprevenidos, flanqueados ou indefesos.', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' },
          { key: 'system.modificadores.dano.geral', mode: 2, value: '2' }
        ])
      ]
    })
  ];
}

function buildInventor() {
  const s = 'inventor';
  const def = CLS_ICO.engenhosidade;
  return [
    // Habilidades de Classe
    clsPower(s, 'Engenhosidade', {
      page: 68,
      img: CLS_ICO.engenhosidade,
      execucao: 'free',
      custo: 2,
      description: 'Quando faz um teste de perícia, você pode gastar 2 PM para somar a sua Inteligência no teste. Você não pode usar esta habilidade em testes de ataque.',
      effects: [
        fxOff('Engenhosidade (+Int em perícia)', CLS_ICO.engenhosidade, 'Ative ao gastar 2 PM em um teste de perícia (exceto ataques).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '@int' }
        ])
      ]
    }),
    clsPower(s, 'Protótipo', {
      page: 68,
      img: CLS_ICO.prototipo,
      description: 'Você começa o jogo com um item superior, ou com 10 itens alquímicos, com preço total de até T$ 500.'
    }),
    clsPower(s, 'Fabricar Item Superior', {
      page: 68,
      img: CLS_ICO.fabricarItemSuperior,
      description: 'No 2º nível, você recebe um item superior com preço de até T$ 2.000 e passa a poder fabricar itens superiores com uma melhoria. Nos níveis 5, 8 e 11, você pode substituir esse item por um item superior com duas, três e quatro melhorias, respectivamente, e passa a poder fabricar itens superiores com essa quantidade de melhorias (sem gastar dinheiro ou tempo no item recebido).'
    }),
    clsPower(s, 'Comerciante', {
      page: 70,
      img: CLS_ICO.comerciante,
      description: 'No 3º nível, você pode vender itens 10% mais caro (não cumulativo com barganha).'
    }),
    clsPower(s, 'Encontrar Fraqueza', {
      page: 70,
      img: CLS_ICO.encontrarFraqueza,
      execucao: 'move',
      custo: 2,
      description: 'A partir do 7º nível, você pode gastar uma ação de movimento e 2 PM para analisar um objeto em alcance curto. Se fizer isso, ignora a redução de dano dele. Você também pode usar esta habilidade para encontrar uma fraqueza em um inimigo: se ele estiver de armadura ou for um construto, você recebe +2 em seus testes de ataque contra ele. Os benefícios duram até o fim da cena.',
      effects: [
        fxOff('Encontrar Fraqueza (+2 ataque vs armadura/construto)', CLS_ICO.encontrarFraqueza, 'Ative contra alvo analisado que use armadura ou seja construto.', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Fabricar Item Mágico', {
      page: 70,
      img: CLS_ICO.fabricarItemMagico,
      magico: true,
      description: 'No 9º nível, você recebe um item mágico menor e passa a poder fabricar itens mágicos menores. Nos níveis 13 e 17, você pode substituir esse item por um item mágico médio e maior, respectivamente, e passa a poder fabricar itens mágicos dessas categorias (sem gastar dinheiro, tempo ou PM no item recebido).'
    }),
    clsPower(s, 'Olho do Dragão', {
      page: 70,
      img: CLS_ICO.olhoDragao,
      execucao: 'full',
      description: 'A partir do 10º nível, você pode gastar uma ação completa para analisar um item. Você automaticamente descobre se o item é mágico, suas propriedades e como utilizá-las.'
    }),
    clsPower(s, 'Obra-Prima', {
      page: 70,
      img: CLS_ICO.obraPrima,
      description: 'No 20º nível, você fabrica sua obra-prima, com regras aprovadas pelo mestre (como linha geral, benefícios equivalentes a um item com cinco melhorias e quatro encantos), sem gastar dinheiro, tempo ou PM.'
    }),
    // Poderes de Inventor (30)
    clsPower(s, 'Agite Antes de Usar', {
      page: 68,
      img: def,
      execucao: 'free',
      custo: 1,
      requisitos: 'Treinado em Ofício (alquimista).',
      description: 'Quando usa um preparado alquímico que cause dano, você pode gastar uma quantidade de PM a sua escolha (limitado por sua Inteligência). Para cada PM que gastar, o item causa um dado extra de dano do mesmo tipo.'
    }),
    clsPower(s, 'Ajuste de Mira', {
      page: 68,
      img: def,
      execucao: 'action',
      custo: 1,
      requisitos: 'Balística.',
      description: 'Você pode gastar uma ação padrão e uma quantidade de PM a sua escolha (limitado pela sua Inteligência) para aprimorar uma arma de ataque à distância. Para cada PM que gastar, você recebe +1 em rolagens de dano com a arma até o final da cena.',
      effects: [
        fxOff('Ajuste de Mira (+1 dano por PM)', def, 'Ative na arma ajustada até o fim da cena (multiplique pelos PM gastos).', [
          { key: 'system.modificadores.dano.ad', mode: 2, value: '1' }
        ])
      ]
    }),
    clsPower(s, 'Alquimista de Batalha', {
      page: 68,
      img: def,
      requisitos: 'Alquimista Iniciado.',
      description: 'Quando usa um preparado alquímico ou poção que cause dano, você soma sua Inteligência na rolagem de dano.'
    }),
    clsPower(s, 'Alquimista Iniciado', {
      page: 68,
      img: def,
      requisitos: 'Int 1, Sab 1, treinado em Ofício (alquimista).',
      description: '<p>Você recebe um livro de fórmulas e pode fabricar poções com fórmulas que conheça de 1º e 2º círculos.</p><p><strong>Livro de Fórmulas:</strong> Uma fórmula é uma magia divina ou arcana (atributo-chave Inteligência) usada para fabricar poções. Você começa com três fórmulas de 1º círculo e aprende uma adicional por nível além do 1º. A partir do 6º nível pode aprender fórmulas de 2º círculo (e com Mestre Alquimista, círculos maiores nos níveis 10º, 14º e 18º). Sem o livro não fabrica poções; um novo exige uma semana e T$ 100.</p>'
    }),
    clsPower(s, 'Armeiro', {
      page: 68,
      img: def,
      requisitos: 'Treinado em Luta e Ofício (armeiro).',
      description: 'Você recebe proficiência com armas marciais corpo a corpo. Quando empunha uma arma corpo a corpo, pode usar sua Inteligência em vez de Força nos testes de ataque e rolagens de dano.'
    }),
    clsPower(s, 'Ativação Rápida', {
      page: 68,
      img: CLS_ICO.engenhoca,
      execucao: 'free',
      custo: 2,
      requisitos: 'Engenhoqueiro, 7º nível de inventor.',
      description: 'Ao ativar uma engenhoca com ação padrão, você pode pagar 2 PM para ativá-la com uma ação de movimento, em vez disto.'
    }),
    aumentoDeAtributo(s, 'Inventor', 68, def),
    clsPower(s, 'Autômato', {
      page: 69,
      img: CLS_ICO.engenhoca,
      requisitos: 'Engenhoqueiro.',
      description: 'Você fabrica um autômato, um construto que obedece a seus comandos. Ele é um parceiro iniciante (ajudante, assassino, atirador, combatente, guardião, montaria ou vigilante). No 7º nível muda para veterano e no 15º para mestre. Se for destruído, você pode fabricar outro com uma semana de trabalho e T$ 100.'
    }),
    clsPower(s, 'Autômato Prototipado', {
      page: 69,
      img: CLS_ICO.engenhoca,
      execucao: 'action',
      custo: 2,
      requisitos: 'Autômato.',
      description: 'Você pode gastar uma ação padrão e 2 PM para ativar uma melhoria experimental em seu autômato. Role 1d6: em 2–6, aumenta o nível de parceiro em um passo (até mestre) ou concede a habilidade iniciante de outro de seus tipos até o fim da cena; em 1, o autômato enguiça como uma engenhoca.'
    }),
    clsPower(s, 'Balística', {
      page: 69,
      img: def,
      requisitos: 'Treinado em Pontaria e Ofício (armeiro).',
      description: 'Você recebe proficiência com armas marciais de ataque à distância ou com armas de fogo. Quando usa uma arma de ataque à distância, pode usar sua Inteligência em vez de Destreza nos testes de ataque (e, caso possua o poder Estilo de Disparo, nas rolagens de dano).'
    }),
    clsPower(s, 'Blindagem', {
      page: 69,
      img: def,
      requisitos: 'Couraceiro, 8º nível de inventor.',
      description: 'Você pode usar sua Inteligência na Defesa quando usa armadura pesada. Se fizer isso, não pode somar sua Destreza, mesmo que outras habilidades ou efeitos permitam isso.',
      effects: [
        fxOff('Blindagem (+Int Defesa armadura pesada)', def, 'Ative usando armadura pesada (não acumula com Destreza).', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '@int' }
        ])
      ]
    }),
    clsPower(s, 'Cano Raiado', {
      page: 69,
      img: def,
      requisitos: 'Balística, 5º nível de inventor.',
      description: 'Quando usa uma arma de disparo feita por você mesmo, ela recebe +1 na margem de ameaça.'
    }),
    clsPower(s, 'Catalisador Instável', {
      page: 69,
      img: def,
      execucao: 'full',
      custo: 3,
      requisitos: 'Alquimista Iniciado.',
      description: 'Você pode gastar uma ação completa e 3 PM para fabricar um preparado alquímico ou poção cuja fórmula conheça instantaneamente. O custo do item é reduzido à metade e você não precisa fazer o teste de Ofício (alquimista), mas ele só dura até o fim da cena.'
    }),
    clsPower(s, 'Chutes e Palavrões', {
      page: 69,
      img: CLS_ICO.engenhoca,
      execucao: 'free',
      custo: 1,
      requisitos: 'Engenhoqueiro.',
      description: 'Uma vez por rodada, quando faz um teste de Ofício (engenhoqueiro) para ativar uma engenhoca, você pode gastar 1 PM para rolá-lo novamente.'
    }),
    clsPower(s, 'Conhecimento de Fórmulas', {
      page: 69,
      img: def,
      requisitos: 'Alquimista Iniciado.',
      description: 'Você aprende três fórmulas de quaisquer círculos que possa aprender. Você pode escolher este poder quantas vezes quiser.'
    }),
    clsPower(s, 'Couraceiro', {
      page: 69,
      img: def,
      requisitos: 'Treinado em Ofício (armeiro).',
      description: 'Você recebe proficiência com armaduras pesadas e escudos. Quando usa armadura, pode usar sua Inteligência em vez de Destreza na Defesa (mas continua não podendo somar um atributo na Defesa quando usa armadura pesada).'
    }),
    clsPower(s, 'Engenhoqueiro', {
      page: 69,
      img: CLS_ICO.engenhoca,
      requisitos: 'Int 3, treinado em Ofício (engenhoqueiro).',
      description: '<p>Você pode fabricar engenhocas — itens mundanos Minúsculos (1 espaço, Defesa 15, metade dos seus PV, RD 5) que simulam magias arcanas ou divinas (1º círculo; 2º no 6º nível; +1 círculo a cada 4 níveis).</p><p><strong>Fabricação:</strong> T$ 100 x custo em PM da magia, CD 20 + custo em PM em Ofício (engenhoqueiro), 1 semana. Limite simultâneo igual à sua Inteligência.</p><p><strong>Ativação:</strong> Ação padrão (ou execução da magia, o que for maior) e Ofício (engenhoqueiro) CD 15 + custo em PM (+5 por nova ativação no dia; +1/PM de aprimoramento, até Int). Falha enguiça (1 hora para consertar). Efeito mundano (não mágico, sofre penalidade de armadura e é impedido por efeitos que bloqueiem conjuração).</p>'
    }),
    clsPower(s, 'Farmacêutico', {
      page: 69,
      img: def,
      execucao: 'free',
      custo: 1,
      requisitos: 'Sab 1, treinado em Ofício (alquimista).',
      description: 'Quando usa um item alquímico que cure pontos de vida, você pode gastar uma quantidade de PM a sua escolha (limitado por sua Inteligência). Para cada PM que gastar, o item cura um dado extra do mesmo tipo.'
    }),
    clsPower(s, 'Ferreiro', {
      page: 69,
      img: def,
      requisitos: 'Armeiro, 5º nível de inventor.',
      description: 'Quando usa uma arma corpo a corpo feita por você mesmo, o dano dela aumenta em um passo.'
    }),
    clsPower(s, 'Granadeiro', {
      page: 69,
      img: def,
      requisitos: 'Alquimista de Batalha.',
      description: 'Você pode arremessar itens alquímicos e poções em alcance médio. Você pode usar sua Inteligência em vez de Destreza para calcular a CD do teste de resistência desses itens.'
    }),
    clsPower(s, 'Homúnculo', {
      page: 69,
      img: def,
      requisitos: 'Alquimista Iniciado.',
      description: 'Você possui um homúnculo, uma criatura Minúscula feita de alquimia com quem se comunica telepaticamente em alcance longo. Ele é um parceiro ajudante iniciante. Você pode perder 1d6 PV para ele se tornar também um parceiro guardião iniciante até o fim da cena.'
    }),
    clsPower(s, 'Invenção Potente', {
      page: 69,
      img: def,
      execucao: 'free',
      custo: 1,
      description: 'Quando usa um item ou engenhoca fabricado por você mesmo, você pode pagar 1 PM para aumentar em +2 a CD para resistir a ele.',
      effects: [
        fxOff('Invenção Potente (+2 CD)', def, 'Ative ao pagar 1 PM em item ou engenhoca fabricado por você.', [
          { key: 'system.attributes.cd', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Maestria em Perícia', {
      page: 69,
      img: def,
      execucao: 'free',
      custo: 1,
      description: 'Escolha um número de perícias treinadas igual a sua Inteligência, exceto bônus temporários. Quando faz um teste dessas perícias, você pode gastar 1 PM para escolher 10 em qualquer situação, exceto testes de ataque.'
    }),
    clsPower(s, 'Manutenção Eficiente', {
      page: 69,
      img: CLS_ICO.engenhoca,
      requisitos: 'Engenhoqueiro, 5º nível de inventor.',
      description: 'A quantidade de engenhocas que você pode manter aumenta em +3. Além disso, cada engenhoca passa a ocupar meio espaço.'
    }),
    clsPower(s, 'Mestre Alquimista', {
      page: 69,
      img: def,
      requisitos: 'Int 3, Sab 3, Alquimista Iniciado, 10º nível de inventor.',
      description: 'Você pode fabricar poções com fórmulas que conheça de qualquer círculo.'
    }),
    clsPower(s, 'Mestre Cuca', {
      page: 69,
      img: def,
      requisitos: 'Treinado em Ofício (cozinheiro).',
      description: 'Todas as comidas que você cozinha têm seu bônus numérico aumentado em +1.'
    }),
    clsPower(s, 'Mistura Fervilhante', {
      page: 69,
      img: def,
      execucao: 'free',
      custo: 2,
      requisitos: 'Alquimista Iniciado, 5º nível de inventor.',
      description: 'Quando usa um item alquímico ou poção, você pode gastar 2 PM para dobrar a área de efeito dele.'
    }),
    clsPower(s, 'Oficina de Campo', {
      page: 70,
      img: def,
      execucao: 'full',
      custo: 2,
      requisitos: 'Treinado em Ofício (armeiro).',
      description: 'Você pode gastar uma hora e 2 PM para fazer a manutenção do equipamento de seu grupo. Cada membro escolhe uma arma (+1 ataque) ou armadura/escudo (+1 Defesa). Os benefícios duram um dia.',
      effects: [
        fxOff('Oficina de Campo (+1 ataque)', def, 'Ative na arma que recebeu manutenção (dura um dia).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '1' }
        ]),
        fxOff('Oficina de Campo (+1 Defesa)', def, 'Ative se armadura ou escudo recebeu manutenção (dura um dia).', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '1' }
        ])
      ]
    }),
    clsPower(s, 'Pedra de Amolar', {
      page: 70,
      img: def,
      execucao: 'move',
      custo: 1,
      requisitos: 'Armeiro.',
      description: 'Você pode gastar uma ação de movimento e uma quantidade de PM a sua escolha (limitado por sua Inteligência) para aprimorar uma arma corpo a corpo que esteja empunhando. Para cada PM que gastar, você recebe +1 em rolagens de dano com a arma até o final da cena.',
      effects: [
        fxOff('Pedra de Amolar (+1 dano corpo a corpo por PM)', def, 'Ative até o fim da cena (multiplique pelos PM gastos).', [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1' }
        ])
      ]
    }),
    clsPower(s, 'Síntese Rápida', {
      page: 70,
      img: def,
      requisitos: 'Alquimista Iniciado.',
      description: 'Quando fabrica um item alquímico ou poção, você pode fabricar o dobro de doses no mesmo tempo (pagando o custo de matéria-prima de cada uma).'
    })
  ];
}

function buildLadino() {
  const s = 'ladino';
  const def = CLS_ICO.ataqueFurtivo;
  return [
    // Habilidades de Classe
    clsPower(s, 'Ataque Furtivo', {
      page: 73,
      img: CLS_ICO.ataqueFurtivo,
      description: 'Você sabe atingir os pontos vitais de inimigos distraídos. Uma vez por rodada, quando atinge uma criatura desprevenida com um ataque corpo a corpo ou em alcance curto, ou uma criatura que esteja flanqueando, você causa 1d6 pontos de dano extra. A cada dois níveis, esse dano extra aumenta em +1d6. Uma criatura imune a acertos críticos também é imune a ataques furtivos.'
    }),
    clsPower(s, 'Especialista', {
      page: 73,
      img: CLS_ICO.especialista,
      execucao: 'free',
      custo: 1,
      description: 'Escolha um número de perícias treinadas igual a sua Inteligência, exceto bônus temporários (mínimo 1). Ao fazer um teste de uma dessas perícias, você pode gastar 1 PM para dobrar seu bônus de treinamento. Você não pode usar esta habilidade em testes de ataque.'
    }),
    clsPower(s, 'Evasão (Ladino)', {
      page: 73,
      img: CLS_ICO.evasao,
      description: 'A partir do 2º nível, quando sofre um efeito que permite um teste de Reflexos para reduzir o dano à metade, você não sofre dano algum se passar. Você ainda sofre dano normal se falhar no teste de Reflexos. Esta habilidade exige liberdade de movimentos; você não pode usá-la se estiver de armadura pesada ou na condição imóvel.'
    }),
    clsPower(s, 'Esquiva Sobrenatural (Ladino)', {
      page: 74,
      img: CLS_ICO.esquivaSobrenatural,
      description: 'No 4º nível, seus instintos são tão apurados que você consegue reagir ao perigo antes que seus sentidos percebam. Você nunca fica surpreendido.'
    }),
    clsPower(s, 'Olhos nas Costas', {
      page: 74,
      img: CLS_ICO.olhosCostas,
      description: 'A partir do 8º nível, você consegue lutar contra diversos inimigos como se fossem apenas um. Você não pode ser flanqueado.'
    }),
    clsPower(s, 'Evasão Aprimorada (Ladino)', {
      page: 74,
      img: CLS_ICO.evasaoAprimorada,
      description: 'No 10º nível, quando sofre um efeito que permite um teste de Reflexos para reduzir o dano à metade, você não sofre dano algum se passar e sofre apenas metade do dano se falhar. Esta habilidade exige liberdade de movimentos; você não pode usá-la se estiver de armadura pesada ou na condição imóvel.'
    }),
    clsPower(s, 'A Pessoa Certa para o Trabalho', {
      page: 74,
      img: CLS_ICO.pessoaCerta,
      execucao: 'free',
      custo: 5,
      description: 'No 20º nível, você se torna um mestre da ladinagem. Ao fazer um ataque furtivo ou usar uma perícia da lista de ladino, você pode gastar 5 PM para receber +10 no teste.',
      effects: [
        fxOff('A Pessoa Certa para o Trabalho (+10)', CLS_ICO.pessoaCerta, 'Ative ao gastar 5 PM em um ataque furtivo ou perícia de ladino.', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '10' }
        ])
      ]
    }),
    // Poderes de Ladino (20)
    clsPower(s, 'Assassinar', {
      page: 73,
      img: def,
      execucao: 'move',
      custo: 3,
      requisitos: '5º nível de ladino.',
      description: 'Você pode gastar uma ação de movimento e 3 PM para analisar uma criatura em alcance curto. Até o fim de seu próximo turno, seu primeiro Ataque Furtivo que causar dano a ela tem seus dados de dano extras dessa habilidade dobrados.'
    }),
    aumentoDeAtributo(s, 'Ladino', 73, def),
    clsPower(s, 'Contatos no Submundo', {
      page: 73,
      img: def,
      execucao: 'free',
      custo: 2,
      description: 'Quando chega em uma comunidade equivalente a uma vila ou maior, você pode gastar 2 PM para fazer um teste de Carisma (CD 10). Se passar, enquanto estiver nessa comunidade, recebe +5 em testes de Investigação para interrogar, pode comprar itens mundanos, poções e pergaminhos com 20% de desconto e, de acordo com o mestre, tem acesso a itens e serviços proibidos (como armas de pólvora e venenos).',
      effects: [
        fxOff('Contatos no Submundo (+5 Investigação interrogar)', def, 'Ative ao interrogar na comunidade onde ativou Contatos no Submundo.', [
          { key: 'system.pericias.inve.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Emboscar (Ladino)', {
      page: 73,
      img: def,
      execucao: 'free',
      custo: 2,
      requisitos: 'Treinado em Furtividade.',
      description: 'Na primeira rodada de cada combate, você pode gastar 2 PM para executar uma ação padrão adicional em seu turno.'
    }),
    clsPower(s, 'Escapista', {
      page: 73,
      img: def,
      description: 'Você recebe +5 em testes de Acrobacia para escapar, passar por espaço apertado e passar por inimigo e em testes para resistir a efeitos de movimento.',
      effects: [
        fxOff('Escapista (+5 Acrobacia situacional)', def, 'Ative para escapar, passar por espaço apertado/inimigo ou resistir a efeitos de movimento.', [
          { key: 'system.pericias.acro.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Fuga Formidável', {
      page: 73,
      img: def,
      execucao: 'full',
      custo: 1,
      requisitos: 'Int 1.',
      description: 'Você pode gastar uma ação completa e 1 PM para analisar o lugar no qual está. Até o fim da cena, recebe +3m em seu deslocamento, +5 em Acrobacia e Atletismo e ignora penalidades em movimento por terreno difícil. Você perde esses benefícios se fizer uma ação que não seja diretamente relacionada a fugir.',
      effects: [
        fxOff('Fuga Formidável (+3m desl., +5 Acro/Atle)', def, 'Ative enquanto estiver fugindo.', [
          { key: 'system.attributes.movement.walk.bonus', mode: 2, value: '3' },
          { key: 'system.pericias.acro.outros', mode: 2, value: '5' },
          { key: 'system.pericias.atle.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Gatuno', {
      page: 74,
      img: def,
      description: 'Você recebe +2 em Atletismo. Quando escala, não fica desprevenido e avança seu deslocamento normal, em vez de metade dele.',
      effects: [
        fxOn('Gatuno (+2 Atletismo)', def, 'Concede +2 em Atletismo.', [
          { key: 'system.pericias.atle.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Ladrão Arcano', {
      page: 74,
      img: def,
      requisitos: 'Roubo de Mana, 13º nível de ladino.',
      magico: true,
      description: 'Quando causa dano com um ataque furtivo em uma criatura capaz de lançar magias, você pode “roubar” uma magia que já a tenha visto lançar. Você precisa pagar 1 PM por círculo da magia e pode roubar magias de até 4º círculo. Até o fim da cena, você pode lançar a magia roubada (atributo-chave Inteligência).'
    }),
    clsPower(s, 'Mão na Boca', {
      page: 74,
      img: def,
      requisitos: 'Treinado em Luta.',
      description: 'Você recebe +2 em testes de agarrar. Quando acerta um ataque furtivo contra uma criatura desprevenida, você pode fazer um teste de agarrar como uma ação livre. Se agarrar a criatura, ela não poderá falar enquanto estiver agarrada.'
    }),
    clsPower(s, 'Mãos Rápidas', {
      page: 74,
      img: def,
      execucao: 'free',
      custo: 1,
      requisitos: 'Des 2, treinado em Ladinagem.',
      description: 'Uma vez por rodada, ao fazer um teste de Ladinagem para abrir fechaduras, ocultar item, punga ou sabotar, você pode pagar 1 PM para fazê-lo como uma ação livre.'
    }),
    clsPower(s, 'Mente Criminosa', {
      page: 74,
      img: def,
      requisitos: 'Int 1.',
      description: 'Você soma sua Inteligência em Ladinagem e Furtividade.',
      effects: [
        fxOn('Mente Criminosa (+Int Ladinagem/Furtividade)', def, 'Soma Inteligência em Ladinagem e Furtividade.', [
          { key: 'system.pericias.ladi.outros', mode: 2, value: '@int' },
          { key: 'system.pericias.furt.outros', mode: 2, value: '@int' }
        ])
      ]
    }),
    clsPower(s, 'Oportunismo', {
      page: 74,
      img: def,
      execucao: 'reaction',
      custo: 2,
      requisitos: '6º nível de ladino.',
      description: 'Uma vez por rodada, quando um inimigo adjacente sofre dano de um de seus aliados, você pode gastar 2 PM para fazer um ataque corpo a corpo contra este inimigo.'
    }),
    clsPower(s, 'Rolamento Defensivo', {
      page: 74,
      img: def,
      execucao: 'reaction',
      custo: 2,
      requisitos: 'Treinado em Reflexos.',
      description: 'Sempre que sofre dano, você pode gastar 2 PM para reduzir esse dano à metade. Após usar este poder, você fica caído.'
    }),
    clsPower(s, 'Roubo de Mana', {
      page: 74,
      img: def,
      requisitos: 'Truque Mágico, 7º nível de ladino.',
      magico: true,
      description: 'Quando você causa dano com um ataque furtivo, para cada 1d6 de dano de seu ataque furtivo, você recebe 1 PM temporário e a criatura perde 1 ponto de mana (se tiver). Você só pode usar este poder uma vez por cena contra uma mesma criatura.'
    }),
    clsPower(s, 'Saqueador de Tumbas', {
      page: 74,
      img: def,
      description: 'Você recebe +5 em testes de Investigação para encontrar armadilhas e em testes de resistência contra elas. Além disso, gasta uma ação padrão para desabilitar mecanismos, em vez de 1d4 rodadas.',
      effects: [
        fxOff('Saqueador de Tumbas (+5 vs armadilhas)', def, 'Ative ao procurar armadilhas (Investigação) ou resistir a elas.', [
          { key: 'system.pericias.inve.outros', mode: 2, value: '5' },
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Sombra', {
      page: 74,
      img: def,
      requisitos: 'Treinado em Furtividade.',
      description: 'Você recebe +2 em Furtividade, não sofre penalidade em testes de Furtividade por se mover no seu deslocamento normal e reduz a penalidade por atacar e fazer outras ações chamativas para –10.',
      effects: [
        fxOn('Sombra (+2 Furtividade)', def, 'Concede +2 em Furtividade.', [
          { key: 'system.pericias.furt.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Truque Mágico', {
      page: 74,
      img: def,
      requisitos: 'Int 1.',
      magico: true,
      description: 'Você aprende e pode lançar uma magia arcana de 1º círculo a sua escolha, pagando seu custo normal em PM. Seu atributo-chave para esta magia é Inteligência. Você pode escolher este poder quantas vezes quiser.'
    }),
    clsPower(s, 'Velocidade Ladina', {
      page: 74,
      img: def,
      execucao: 'free',
      custo: 2,
      requisitos: 'Des 2, treinado em Iniciativa.',
      description: 'Uma vez por rodada, você pode gastar 2 PM para realizar uma ação de movimento adicional em seu turno.'
    }),
    clsPower(s, 'Veneno Persistente', {
      page: 74,
      img: def,
      requisitos: 'Veneno Potente, 8º nível de ladino.',
      description: 'Quando aplica uma dose de veneno a uma arma, este veneno dura por três ataques (em vez de apenas um).'
    }),
    clsPower(s, 'Veneno Potente', {
      page: 74,
      img: def,
      requisitos: 'Treinado em Ofício (alquimista).',
      description: 'A CD para resistir aos venenos que você usa aumenta em +5.',
      effects: [
        fxOff('Veneno Potente (+5 CD venenos)', def, 'Ative ao calcular a CD de venenos aplicados por você.', [
          { key: 'system.attributes.cd', mode: 2, value: '5' }
        ])
      ]
    })
  ];
}

function buildLutador() {
  const s = 'lutador';
  const def = CLS_ICO.briga;
  return [
    // Habilidades de Classe
    clsPower(s, 'Briga', {
      page: 76,
      img: CLS_ICO.briga,
      description: 'Seus ataques desarmados causam 1d6 pontos de dano e podem causar dano letal ou não letal (sem penalidades). A cada quatro níveis, seu dano desarmado aumenta (1d8 no 5º, 1d10 no 9º, 2d6 no 13º, 2d8 no 17º e 2d10 no 20º). Para criaturas Minúsculas diminui um passo; Grandes e Enormes aumentam um passo; Colossais aumentam dois passos.'
    }),
    clsPower(s, 'Golpe Relâmpago', {
      page: 76,
      img: CLS_ICO.golpeRelampago,
      execucao: 'free',
      custo: 1,
      description: 'Quando usa a ação agredir para fazer um ataque desarmado, você pode gastar 1 PM para realizar um ataque desarmado adicional.'
    }),
    clsPower(s, 'Casca Grossa', {
      page: 77,
      img: CLS_ICO.cascaGrossa,
      description: 'No 3º nível, você soma sua Constituição na Defesa, limitado pelo seu nível e apenas se não estiver usando armadura pesada. Além disso, no 7º nível, e a cada quatro níveis, você recebe +1 na Defesa.',
      effects: [
        fxOn('Casca Grossa (+Con Defesa)', CLS_ICO.cascaGrossa, 'Soma Constituição na Defesa (limitado pelo nível) sem armadura pesada (+1 adicional nos níveis 7, 11, 15 e 19).', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '@con' }
        ])
      ]
    }),
    clsPower(s, 'Golpe Cruel', {
      page: 77,
      img: CLS_ICO.golpeCruel,
      description: 'No 5º nível, você acerta onde dói. Sua margem de ameaça com ataques desarmados aumenta em +1.'
    }),
    clsPower(s, 'Golpe Violento', {
      page: 77,
      img: CLS_ICO.golpeViolento,
      description: 'No 9º nível, você bate com muita força. Seu multiplicador de crítico com ataques desarmados aumenta em +1.'
    }),
    clsPower(s, 'Dono da Rua', {
      page: 77,
      img: CLS_ICO.donoRua,
      description: 'No 20º nível, seu dano desarmado aumenta para 2d10 (para criaturas Médias). Além disso, quando usa a ação agredir para fazer um ataque desarmado, você pode fazer dois ataques, em vez de um (podendo usar Golpe Relâmpago para fazer um terceiro).'
    }),
    // Poderes de Lutador (23)
    clsPower(s, 'Arma Improvisada', {
      page: 76,
      img: def,
      description: 'Para você, atacar com armas improvisadas conta como fazer um ataque desarmado, mas seu dano aumenta em um passo. Você pode gastar uma ação de movimento e fazer Percepção (CD 20) para encontrar uma arma improvisada. Armas improvisadas são frágeis; se errar um ataque com resultado ímpar no d20, a arma quebra.'
    }),
    clsPower(s, 'Até Acertar', {
      page: 76,
      img: def,
      description: 'Se você errar um ataque desarmado, recebe um bônus cumulativo de +2 em testes de ataque e rolagens de dano desarmado contra o mesmo oponente. Os bônus terminam quando você acertar um ataque ou no fim da cena, o que acontecer primeiro.',
      effects: [
        fxOff('Até Acertar (+2 ataque/dano desarmado)', def, 'Ative ao errar ataque desarmado (multiplique pelos erros consecutivos no mesmo alvo).', [
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '2' },
          { key: 'system.modificadores.dano.cac', mode: 2, value: '2' }
        ])
      ]
    }),
    aumentoDeAtributo(s, 'Lutador', 76, def),
    clsPower(s, 'Braços Calejados', {
      page: 76,
      img: def,
      description: 'Se você não estiver usando armadura, soma sua Força na Defesa, limitado pelo seu nível.',
      effects: [
        fxOff('Braços Calejados (+For Defesa)', def, 'Ative se não estiver usando armadura (limitado pelo nível).', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '@for' }
        ])
      ]
    }),
    clsPower(s, 'Cabeçada', {
      page: 76,
      img: def,
      execucao: 'free',
      custo: 2,
      description: 'Quando faz um ataque desarmado, você pode gastar 2 PM. Se fizer isso, o oponente fica desprevenido contra este ataque. Você só pode usar este poder uma vez por cena contra um mesmo alvo.'
    }),
    clsPower(s, 'Chave', {
      page: 76,
      img: def,
      requisitos: 'Int 1, Lutador de Chão, 4º nível de lutador.',
      description: 'Se estiver agarrando uma criatura e fizer um teste de manobra contra ela para causar dano, o dano desarmado aumenta em um passo.'
    }),
    clsPower(s, 'Confiança dos Ringues', {
      page: 76,
      img: def,
      requisitos: '8º nível de lutador.',
      description: 'Quando um inimigo erra um ataque corpo a corpo contra você, você recebe 2 PM temporários (cumulativos). Você pode ganhar um máximo de PM temporários por cena igual ao seu nível. Esses pontos temporários desaparecem no final da cena.'
    }),
    clsPower(s, 'Convencido', {
      page: 76,
      img: def,
      description: 'Acostumado a contar apenas com seus músculos, você adquiriu certo desdém por artes mais sofisticadas. Você recebe resistência a medo e mental +5.',
      effects: [
        fxOn('Convencido (+5 resistência medo/mental)', def, 'Concede +5 em testes de resistência contra medo e efeitos mentais.', [
          { key: 'system.tracos.resistencias.medo.bonus', mode: 2, value: '5' },
          { key: 'system.tracos.resistencias.mental.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Golpe Baixo', {
      page: 76,
      img: def,
      execucao: 'free',
      custo: 2,
      description: 'Quando faz um ataque desarmado, você pode gastar 2 PM. Se fizer isso e acertar o ataque, o oponente deve fazer um teste de Fortitude (CD For). Se ele falhar, fica atordoado por uma rodada (apenas uma vez por cena).'
    }),
    clsPower(s, 'Golpe Imprudente', {
      page: 77,
      img: def,
      description: 'Quando usa Golpe Relâmpago, você pode atacar de forma impulsiva. Se fizer isso, seus ataques desarmados recebem um dado de dano extra do mesmo tipo, mas você sofre –5 na Defesa até o início de seu próximo turno.',
      effects: [
        fxOff('Golpe Imprudente (-5 Defesa)', def, 'Ative ao usar Golpe Imprudente (+1 dado de dano desarmado, -5 Defesa).', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '-5' }
        ])
      ]
    }),
    clsPower(s, 'Imobilização', {
      page: 77,
      img: def,
      execucao: 'full',
      requisitos: 'Chave, 8º nível de lutador.',
      description: 'Se estiver agarrando uma criatura, você pode gastar uma ação completa para imobilizá-la. Faça um teste de manobra contra ela. Se você passar, imobiliza a criatura — ela fica indefesa e não pode realizar nenhuma ação, exceto tentar se soltar (com um teste de manobra; se passar, ainda fica agarrada). Enquanto imobiliza, você sofre as penalidades de agarrar.'
    }),
    clsPower(s, 'Língua dos Becos', {
      page: 77,
      img: def,
      execucao: 'free',
      custo: 1,
      requisitos: 'For 1, treinado em Intimidação.',
      description: 'Quando faz um teste de perícia baseada em Carisma, você pode pagar 1 PM para usar sua Força no lugar deste atributo.'
    }),
    clsPower(s, 'Lutador de Chão', {
      page: 77,
      img: def,
      description: 'Você recebe +2 em testes de ataque para agarrar e derrubar. Quando agarra uma criatura, pode gastar 1 PM para fazer uma manobra derrubar contra ela como uma ação livre.',
      effects: [
        fxOff('Lutador de Chão (+2 agarrar/derrubar)', def, 'Ative em manobras de agarrar ou derrubar.', [
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Nome na Arena', {
      page: 77,
      img: def,
      execucao: 'full',
      requisitos: '11º nível de lutador.',
      description: 'Uma vez por cena, pode gastar uma ação completa para fazer um teste de Luta (CD 10) e impressionar os presentes. Se passar, recebe +2 em todos os testes de perícias originalmente baseadas em Carisma até o fim da cena (+2 por cada 10 pontos acima da CD) e a atitude de fãs de lutas melhora em uma categoria.',
      effects: [
        fxOff('Nome na Arena (+2 perícias de Carisma)', def, 'Ative após impressionar com Luta CD 10 (ajuste +2 para cada 10 acima da CD).', [
          { key: 'system.pericias.ades.outros', mode: 2, value: '2' },
          { key: 'system.pericias.atua.outros', mode: 2, value: '2' },
          { key: 'system.pericias.dipl.outros', mode: 2, value: '2' },
          { key: 'system.pericias.enga.outros', mode: 2, value: '2' },
          { key: 'system.pericias.inti.outros', mode: 2, value: '2' },
          { key: 'system.pericias.joga.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Punhos de Adamante', {
      page: 77,
      img: def,
      requisitos: '8º nível de lutador.',
      description: 'Seus ataques desarmados ignoram 10 pontos de redução de dano do alvo, se houver.'
    }),
    clsPower(s, 'Rasteira', {
      page: 77,
      img: def,
      execucao: 'free',
      custo: 2,
      description: 'Quando faz um ataque desarmado contra uma criatura até uma categoria de tamanho maior que a sua, você pode gastar 2 PM. Se fizer isso e acertar o ataque, a criatura fica caída.'
    }),
    clsPower(s, 'Sarado', {
      page: 77,
      img: def,
      requisitos: 'For 3.',
      description: 'Você soma sua Força no seu total de pontos de vida e em Fortitude. Você pode usar Força em vez de Carisma em testes de Diplomacia com pessoas que se atraiam por físicos bem definidos.',
      effects: [
        fxOn('Sarado (+For PV e Fortitude)', def, 'Soma Força ao total de PV e em Fortitude.', [
          { key: 'system.attributes.pv.bonus.total', mode: 2, value: '@for' },
          { key: 'system.pericias.fort.outros', mode: 2, value: '@for' }
        ])
      ]
    }),
    clsPower(s, 'Sequência Destruidora', {
      page: 77,
      img: def,
      execucao: 'free',
      custo: 2,
      requisitos: 'Trocação, 12º nível de lutador.',
      description: 'No início do seu turno, você pode gastar 2 PM para dizer um número (no mínimo 2). Se fizer e acertar uma quantidade de ataques igual ao número dito, o último recebe um bônus cumulativo de +4 na rolagem de dano por ataque feito. Por exemplo, se você falar “três” e fizer e acertar três ataques, o último ataque (o terceiro) receberá +12 na rolagem de dano.'
    }),
    clsPower(s, 'Trincado', {
      page: 77,
      img: def,
      requisitos: 'Con 3, Sarado, 10º nível de lutador.',
      description: 'Esculpido à exaustão, seu corpo se tornou uma máquina. Você soma sua Constituição nas rolagens de dano desarmado.',
      effects: [
        fxOff('Trincado (+Con dano desarmado)', def, 'Ative ao causar dano com ataques desarmados.', [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '@con' }
        ])
      ]
    }),
    clsPower(s, 'Trocação', {
      page: 77,
      img: def,
      execucao: 'free',
      custo: 1,
      requisitos: '6º nível de lutador.',
      description: 'Ao acertar um ataque desarmado, pode fazer outro ataque desarmado contra o mesmo alvo, pagando uma quantidade de PM igual à quantidade de ataques já realizados por você na rodada (1 PM para o primeiro extra, 2 PM para o segundo etc.), até errar um ataque ou ficar sem PM.'
    }),
    clsPower(s, 'Trocação Tumultuosa', {
      page: 77,
      img: def,
      execucao: 'free',
      custo: 2,
      requisitos: 'Trocação, 8º nível de lutador.',
      description: 'Quando usa a ação agredir para fazer um ataque desarmado, você pode gastar 2 PM para atingir todas as criaturas adjacentes — incluindo aliados! Use antes de rolar o ataque e compare o resultado com a Defesa de cada criatura.'
    }),
    clsPower(s, 'Valentão (Lutador)', {
      page: 77,
      img: def,
      description: 'Você recebe +2 em testes de ataque e rolagens de dano contra oponentes caídos, desprevenidos, flanqueados ou indefesos.',
      effects: [
        fxOff('Valentão (+2 ataque/dano)', def, 'Ative contra oponentes caídos, desprevenidos, flanqueados ou indefesos.', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' },
          { key: 'system.modificadores.dano.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Voadora', {
      page: 77,
      img: def,
      execucao: 'free',
      custo: 2,
      description: 'Quando faz uma investida desarmada, você pode gastar 2 PM. Se fizer isso, recebe +1d6 no dano para cada 3m que se deslocar até chegar ao oponente, limitado pelo seu nível.'
    })
  ];
}

function buildNobre() {
  const s = 'nobre';
  const def = CLS_ICO.orgulho;
  return [
    // Habilidades de Classe
    clsPower(s, 'Autoconfiança', {
      page: 79,
      img: CLS_ICO.autoconfiancaEsp,
      description: 'Você pode usar seu Carisma em vez de Destreza na Defesa (mas continua não podendo somar um atributo na Defesa quando usa armadura pesada).'
    }),
    clsPower(s, 'Espólio', {
      page: 79,
      img: CLS_ICO.espolio,
      description: 'Você recebe um item a sua escolha com preço de até T$ 2.000.'
    }),
    clsPower(s, 'Orgulho', {
      page: 79,
      img: CLS_ICO.orgulho,
      execucao: 'free',
      custo: 1,
      description: 'Quando faz um teste de perícia, você pode gastar uma quantidade de PM a sua escolha (limitado pelo seu Carisma). Para cada PM que gastar, recebe +2 no teste.',
      effects: [
        fxOff('Orgulho (+2 em perícia por PM)', CLS_ICO.orgulho, 'Ative ao gastar PM em um teste de perícia (ajuste em +2 por PM gasto, máx. Car).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Palavras Afiadas', {
      page: 80,
      img: def,
      execucao: 'action',
      custo: 1,
      description: 'No 2º nível, você pode gastar uma ação padrão e 1 PM para fazer um teste de Diplomacia ou Intimidação oposto ao teste de Vontade de uma criatura inteligente (Int –3 ou maior) em alcance curto. Se vencer, causa 2d6 pontos de dano psíquico não letal (metade se perder). Se reduzir a 0 PV ou menos, ela se rende (Diplomacia) ou foge apavorada (Intimidação). A cada quatro níveis, pode gastar +1 PM para aumentar o dano (4d6 no 6º, 6d6 no 10º, 8d6 no 14º, 10d6 no 18º).'
    }),
    clsPower(s, 'Riqueza', {
      page: 80,
      img: CLS_ICO.riqueza,
      description: 'No 3º nível, uma vez por aventura, você pode fazer um teste de Carisma com bônus igual ao seu nível de nobre e receber esse valor em Tibares de ouro (TO) de sua família, patrono ou negócios (sujeito à situação e localização).'
    }),
    clsPower(s, 'Gritar Ordens', {
      page: 80,
      img: CLS_ICO.gritarOrdens,
      execucao: 'free',
      custo: 1,
      description: 'A partir do 4º nível, você pode gastar uma quantidade de PM a sua escolha (limitado pelo seu Carisma). Até o início de seu próximo turno, todos os seus aliados em alcance curto recebem um bônus nos testes de perícia igual à quantidade de PM que você gastou.',
      effects: [
        fxOff('Gritar Ordens (+1 perícias aliados por PM)', CLS_ICO.gritarOrdens, 'Ative nos aliados em alcance curto (ajuste conforme PM gastos, máx. Car).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '1' }
        ])
      ]
    }),
    clsPower(s, 'Presença Aristocrática', {
      page: 80,
      img: def,
      execucao: 'reaction',
      custo: 2,
      description: 'A partir do 5º nível, sempre que uma criatura inteligente tentar machucá-lo (causar dano com um ataque, magia ou habilidade) você pode gastar 2 PM. Se fizer isso, a criatura deve fazer um teste de Vontade (CD Car). Se falhar, não conseguirá machucá-lo e perderá a ação. Você só pode usar esta habilidade uma vez por cena contra cada criatura.'
    }),
    clsPower(s, 'Realeza', {
      page: 80,
      img: CLS_ICO.realeza,
      description: 'No 20º nível, a CD para resistir a sua Presença Aristocrática aumenta em +5 e uma criatura que falhe no teste de Vontade por 10 ou mais passa a lutar ao seu lado (e seguir suas ordens, se puder entendê-lo) pelo resto da cena. Além disso, uma criatura reduzida a 0 PV por Palavras Afiadas não sofre este dano; em vez disso, passa a lutar ao seu lado pelo resto da cena.'
    }),
    // Poderes de Nobre (18)
    clsPower(s, 'Armadura Brilhante', {
      page: 79,
      img: def,
      requisitos: '8º nível de nobre.',
      description: 'Você pode usar seu Carisma na Defesa quando usa armadura pesada. Se fizer isso, não pode somar sua Destreza, mesmo que outras habilidades ou efeitos permitam isso.',
      effects: [
        fxOff('Armadura Brilhante (+Car Defesa armadura pesada)', def, 'Ative usando armadura pesada (não acumula com Destreza).', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '@car' }
        ])
      ]
    }),
    aumentoDeAtributo(s, 'Nobre', 79, def),
    clsPower(s, 'Autoridade Feudal (Nobre)', {
      page: 79,
      img: def,
      execucao: 'full',
      custo: 2,
      requisitos: '6º nível de nobre.',
      description: 'Você pode gastar uma hora e 2 PM para conclamar o povo a ajudá-lo (qualquer pessoa sem um título de nobreza ou posição numa igreja reconhecida pelo reino). Essas pessoas contam como um parceiro iniciante de um tipo a sua escolha que lhe acompanha até o fim da aventura, em locais onde sua posição carregue influência.'
    }),
    clsPower(s, 'Educação Privilegiada', {
      page: 79,
      img: def,
      description: 'Você se torna treinado em duas perícias de nobre a sua escolha.'
    }),
    clsPower(s, 'Estrategista', {
      page: 79,
      img: def,
      execucao: 'action',
      custo: 1,
      requisitos: 'Int 1, treinado em Guerra, 6º nível de nobre.',
      description: 'Você pode direcionar aliados em alcance curto. Gaste uma ação padrão e 1 PM por aliado que quiser direcionar (limitado pelo seu Carisma). No próximo turno do aliado, ele ganha uma ação de movimento.'
    }),
    clsPower(s, 'Favor', {
      page: 79,
      img: def,
      execucao: 'full',
      custo: 5,
      description: 'Você pode usar sua influência para pedir favores a pessoas poderosas. Isso gasta 5 PM e uma hora de conversa e bajulação (ou mais), e funciona como o uso persuasão de Diplomacia, permitindo pedir favores mais caros, difíceis ou perigosos. Se falhar, não pode pedir o mesmo favor por pelo menos uma semana.'
    }),
    clsPower(s, 'General', {
      page: 79,
      img: def,
      requisitos: 'Estrategista, 12º nível de nobre.',
      description: 'Quando você usa o poder Estrategista, aliados direcionados recebem 1d4 PM temporários. Esses PM duram até o fim do turno do aliado e não podem ser usados em efeitos que concedam PM.'
    }),
    clsPower(s, 'Grito Tirânico', {
      page: 80,
      img: def,
      requisitos: '8º nível de nobre.',
      description: 'Você pode usar Palavras Afiadas como uma ação completa, em vez de padrão. Se fizer isso, seus dados de dano aumentam para d8 e você atinge todos os inimigos em alcance curto.'
    }),
    clsPower(s, 'Inspirar Confiança', {
      page: 80,
      img: def,
      execucao: 'reaction',
      custo: 2,
      description: 'Sua presença faz as pessoas darem o melhor de si. Quando um aliado em alcance curto faz um teste, você pode gastar 2 PM para fazer com que ele possa rolar esse teste novamente.'
    }),
    clsPower(s, 'Inspirar Glória', {
      page: 80,
      img: def,
      execucao: 'free',
      custo: 5,
      requisitos: 'Inspirar Confiança, 8º nível de nobre.',
      description: 'Uma vez por rodada, você pode gastar 5 PM para fazer um aliado em alcance curto ganhar uma ação padrão adicional no próximo turno dele. Você só pode usar esta habilidade uma vez por cena em cada aliado.'
    }),
    clsPower(s, 'Jogo da Corte', {
      page: 80,
      img: def,
      execucao: 'free',
      custo: 1,
      description: 'Quando faz um teste de Diplomacia, Intuição ou Nobreza, você pode gastar 1 PM para rolá-lo novamente.'
    }),
    clsPower(s, 'Liderar pelo Exemplo', {
      page: 80,
      img: def,
      execucao: 'free',
      custo: 2,
      requisitos: '6º nível de nobre.',
      description: 'Você pode gastar 2 PM para servir de inspiração. Até o início de seu próximo turno, sempre que você passar em um teste de perícia, aliados em alcance curto que fizerem um teste da mesma perícia podem usar o resultado do seu teste em vez de fazer o seu próprio.'
    }),
    clsPower(s, 'Língua de Ouro', {
      page: 80,
      img: def,
      execucao: 'action',
      custo: 4,
      requisitos: 'Língua de Prata, 8º nível de nobre.',
      description: 'Você pode gastar uma ação padrão e 4 PM para gerar o efeito da magia Enfeitiçar com os aprimoramentos de sugerir ação e afetar todas as criaturas dentro do alcance (CD Car). Esta não é uma habilidade mágica e provém de sua capacidade de influenciar outras pessoas.'
    }),
    clsPower(s, 'Língua de Prata', {
      page: 80,
      img: def,
      execucao: 'free',
      custo: 2,
      description: 'Quando faz um teste de perícia baseada em Carisma, você pode gastar 2 PM para receber um bônus no teste igual a metade do seu nível.',
      effects: [
        fxOff('Língua de Prata (+metade nível em Car)', def, 'Ative ao gastar 2 PM em um teste de perícia baseada em Carisma.', [
          { key: 'system.pericias.ades.outros', mode: 2, value: 'floor(@nivel / 2)' },
          { key: 'system.pericias.atua.outros', mode: 2, value: 'floor(@nivel / 2)' },
          { key: 'system.pericias.dipl.outros', mode: 2, value: 'floor(@nivel / 2)' },
          { key: 'system.pericias.enga.outros', mode: 2, value: 'floor(@nivel / 2)' },
          { key: 'system.pericias.inti.outros', mode: 2, value: 'floor(@nivel / 2)' },
          { key: 'system.pericias.joga.outros', mode: 2, value: 'floor(@nivel / 2)' }
        ])
      ]
    }),
    clsPower(s, 'Língua Rápida', {
      page: 80,
      img: def,
      description: 'Quando faz um teste de Diplomacia para mudar atitude como uma ação completa, você sofre uma penalidade de –5, em vez de –10.'
    }),
    clsPower(s, 'Presença Majestosa', {
      page: 80,
      img: def,
      requisitos: '16º nível de nobre.',
      description: 'Sua Presença Aristocrática passa a funcionar contra qualquer criatura com valor de Inteligência (passa a afetar até mesmo animais, embora continue não funcionando contra criaturas sem Int). Além disso, você pode usá-la mais de uma vez contra uma mesma criatura na mesma cena.'
    }),
    clsPower(s, 'Título (Nobre)', {
      page: 80,
      img: def,
      requisitos: 'Autoridade Feudal, 10º nível de nobre, ter conquistado terras ou realizado um serviço para um nobre que possa se tornar seu suserano.',
      description: 'Você adquire um título de nobreza. Como regra geral, no início de cada aventura você recebe 20 TO por nível de nobre (rendimentos dos impostos) ou a ajuda de um parceiro veterano (um membro de sua corte).'
    }),
    clsPower(s, 'Voz Poderosa', {
      page: 80,
      img: def,
      description: 'Você recebe +2 em Diplomacia e Intimidação. Suas habilidades de nobre com alcance curto passam para alcance médio.',
      effects: [
        fxOn('Voz Poderosa (+2 Diplomacia/Intimidação)', def, 'Concede +2 em Diplomacia e Intimidação e amplia alcance curto para médio.', [
          { key: 'system.pericias.dipl.outros', mode: 2, value: '2' },
          { key: 'system.pericias.inti.outros', mode: 2, value: '2' }
        ])
      ]
    })
  ];
}

function buildPaladino() {
  const s = 'paladino';
  const def = CLS_ICO.golpeDivino;
  return [
    // Habilidades de Classe
    clsPower(s, 'Abençoado', {
      page: 82,
      img: CLS_ICO.abencoado,
      description: 'Você soma seu Carisma no seu total de pontos de mana no 1º nível. Além disso, torna-se devoto de um deus disponível para paladinos (Azgher, Khalmyr, Lena, Lin-Wu, Marah, Tanna-Toh, Thyatis ou Valkaria), recebendo dois poderes concedidos em vez de um. Como alternativa, pode ser um paladino do bem: não recebe poderes concedidos, mas não precisa seguir nenhuma Obrigação & Restrição além do Código do Herói.',
      effects: [
        fxOn('Abençoado (+Car PM)', CLS_ICO.abencoado, 'Soma seu Carisma ao total de PM no 1º nível.', [
          { key: 'system.attributes.pm.bonus.total', mode: 2, value: '@car' }
        ])
      ]
    }),
    clsPower(s, 'Código do Herói', {
      page: 82,
      img: CLS_ICO.codigoHeroi,
      description: 'Você deve sempre manter sua palavra e nunca pode recusar um pedido de ajuda de alguém inocente. Além disso, nunca pode mentir, trapacear ou roubar. Se violar o código, você perde todos os seus PM e só pode recuperá-los a partir do próximo dia.'
    }),
    clsPower(s, 'Golpe Divino', {
      page: 82,
      img: CLS_ICO.golpeDivino,
      execucao: 'free',
      custo: 2,
      magico: true,
      description: 'Quando faz um ataque corpo a corpo, você pode gastar 2 PM para desferir um golpe destruidor. Você soma seu Carisma no teste de ataque e +1d8 na rolagem de dano. A cada quatro níveis, pode gastar +1 PM para aumentar o dano em +1d8.',
      effects: [
        fxOff('Golpe Divino (+Car ataque)', CLS_ICO.golpeDivino, 'Ative no ataque corpo a corpo com Golpe Divino (+1d8 dano base).', [
          { key: 'system.modificadores.ataque.cac', mode: 2, value: '@car' }
        ])
      ]
    }),
    clsPower(s, 'Cura pelas Mãos', {
      page: 82,
      img: CLS_ICO.curaPelasMaos,
      execucao: 'move',
      custo: 1,
      magico: true,
      description: 'A partir do 2º nível, você pode gastar uma ação de movimento e 1 PM para curar 1d8+1 pontos de vida por luz em um alvo em alcance corpo a corpo (incluindo você). A cada quatro níveis, pode gastar +1 PM para aumentar os PV curados em +1d8+1. Causa dano de luz a mortos-vivos (CD Car). A partir do 6º nível, pode gastar +1 PM para anular uma condição (abalado, apavorado, atordoado, cego, doente, exausto, fatigado ou surdo).'
    }),
    clsPower(s, 'Aura Sagrada', {
      page: 84,
      img: CLS_ICO.auraSagrada,
      execucao: 'free',
      custo: 1,
      magico: true,
      description: 'No 3º nível, você pode gastar 1 PM para gerar uma aura com 9m de raio a partir de você e duração sustentada. A aura emite uma luz dourada e agradável. Além disso, você e os aliados dentro da aura somam seu Carisma nos testes de resistência.',
      effects: [
        fxOff('Aura Sagrada (+Car resistências)', CLS_ICO.auraSagrada, 'Ative enquanto a Aura Sagrada estiver sustentada.', [
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '@car' }
        ])
      ]
    }),
    clsPower(s, 'Bênção da Justiça', {
      page: 84,
      img: CLS_ICO.bencaoEgide,
      description: 'No 5º nível, escolha entre Égide Sagrada e Montaria Sagrada. Uma vez feita, esta escolha não pode ser mudada.'
    }),
    clsPower(s, 'Égide Sagrada', {
      page: 84,
      img: CLS_ICO.bencaoEgide,
      execucao: 'move',
      custo: 2,
      magico: true,
      description: 'Você pode gastar uma ação de movimento e 2 PM para recobrir de energia seu escudo ou símbolo sagrado. Até o fim da cena, você e todos os aliados adjacentes somam seu Carisma na Defesa (cumulativo com outros efeitos). A partir do 11º nível, quando faz um teste de resistência contra uma magia lançada contra você, pode gastar 5 PM para rolá-lo novamente; se passar e a magia tiver você como único alvo, ela é revertida de volta ao conjurador.',
      effects: [
        fxOff('Égide Sagrada (+Car Defesa)', CLS_ICO.bencaoEgide, 'Ative até o fim da cena para você e aliados adjacentes.', [
          { key: 'system.attributes.defesa.bonus', mode: 2, value: '@car' }
        ])
      ]
    }),
    clsPower(s, 'Montaria Sagrada', {
      page: 84,
      img: CLS_ICO.bencaoMontaria,
      execucao: 'move',
      custo: 2,
      magico: true,
      description: 'Você pode gastar uma ação de movimento e 2 PM para invocar uma montaria sagrada (cavalo de guerra para Médios ou pônei para Pequenos) até o fim da cena (ou tê-la como animal mundano em campanhas realistas). Vocês têm vínculo mental e ela atua como parceiro veterano (mestre no 11º nível). Se morrer, você fica atordoado por uma rodada e pode invocar outra após um dia de prece e meditação.'
    }),
    clsPower(s, 'Vingador Sagrado', {
      page: 84,
      img: CLS_ICO.vingadorSagrado,
      execucao: 'full',
      custo: 10,
      magico: true,
      description: 'No 20º nível, você pode gastar uma ação completa e 10 PM para se cobrir de energia divina até o fim da cena. Nesta forma, você recebe deslocamento de voo 18m e redução de dano 20. Além disso, seu Golpe Divino tem seu custo reduzido à metade e causa mais dois dados de dano.',
      effects: [
        fxOff('Vingador Sagrado (RD 20, voo 18m)', CLS_ICO.vingadorSagrado, 'Ative durante a transformação de Vingador Sagrado.', [
          { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '20' }
        ])
      ]
    }),
    // Poderes de Paladino (23)
    clsPower(s, 'Arma Sagrada', {
      page: 82,
      img: def,
      requisitos: 'Devoto de uma divindade (exceto Lena e Marah).',
      magico: true,
      description: 'Quando usa Golpe Divino para atacar com a arma preferida de sua divindade, o dado de dano que você rola por Golpe Divino aumenta para d12.'
    }),
    aumentoDeAtributo(s, 'Paladino', 82, def),
    clsPower(s, 'Aura Antimagia', {
      page: 82,
      img: CLS_ICO.auraSagrada,
      requisitos: '14º nível de paladino.',
      magico: true,
      description: 'Enquanto sua aura estiver ativa, você e os aliados dentro da aura podem rolar novamente qualquer teste de resistência contra magia recém realizado.'
    }),
    clsPower(s, 'Aura Ardente', {
      page: 83,
      img: CLS_ICO.auraSagrada,
      requisitos: '10º nível de paladino.',
      magico: true,
      description: 'Enquanto sua aura estiver ativa, no início de cada um de seus turnos, espíritos e mortos-vivos a sua escolha dentro dela sofrem dano de luz igual a 5 + seu Carisma.'
    }),
    clsPower(s, 'Aura de Cura', {
      page: 83,
      img: CLS_ICO.auraSagrada,
      requisitos: '6º nível de paladino.',
      magico: true,
      description: 'Enquanto sua aura estiver ativa, no início de seus turnos, você e os aliados a sua escolha dentro dela curam um número de PV igual a 5 + seu Carisma.'
    }),
    clsPower(s, 'Aura de Invencibilidade', {
      page: 83,
      img: CLS_ICO.auraSagrada,
      requisitos: '18º nível de paladino.',
      magico: true,
      description: 'Enquanto sua aura estiver ativa, você ignora o primeiro dano que sofrer na cena. O mesmo se aplica a seus aliados dentro da aura.'
    }),
    clsPower(s, 'Aura Poderosa', {
      page: 83,
      img: CLS_ICO.auraSagrada,
      requisitos: '6º nível de paladino.',
      magico: true,
      description: 'O raio da sua aura aumenta para 30m.'
    }),
    clsPower(s, 'Fulgor Divino', {
      page: 83,
      img: def,
      magico: true,
      description: 'Quando usa Golpe Divino, todos os inimigos em alcance curto ficam ofuscados até o início do seu próximo turno.'
    }),
    clsPower(s, 'Julgamento Divino: Arrependimento', {
      page: 83,
      img: def,
      execucao: 'move',
      custo: 2,
      description: 'Julgamento Divino (ação de movimento, dura até o fim da cena). Você pode gastar 2 PM para marcar um inimigo em alcance curto. Na próxima vez que esse inimigo acertar um ataque em você ou em um de seus aliados, deve fazer um teste de Vontade (CD Car). Se falhar, fica atordoado no próximo turno dele (apenas uma vez por cena).'
    }),
    clsPower(s, 'Julgamento Divino: Autoridade', {
      page: 83,
      img: def,
      execucao: 'move',
      custo: 1,
      description: 'Julgamento Divino (ação de movimento). Você pode gastar 1 PM para comandar uma criatura em alcance curto. Faça um teste de Diplomacia oposto pelo teste de Vontade do alvo. Se você vencer, ele obedece a um comando simples, como “pare” ou “largue a arma” (apenas uma vez por cena). Mental.'
    }),
    clsPower(s, 'Julgamento Divino: Coragem', {
      page: 83,
      img: def,
      execucao: 'move',
      custo: 2,
      description: 'Julgamento Divino (ação de movimento, dura até o fim da cena). Você pode gastar 2 PM para inspirar coragem em uma criatura em alcance curto, incluindo você mesmo. A criatura fica imune a efeitos de medo e recebe +2 em testes de ataque contra o inimigo com maior ND na cena.',
      effects: [
        fxOff('Julgamento: Coragem (+2 ataque vs maior ND)', def, 'Ative ao atacar o inimigo com maior ND na cena (também concede imunidade a medo).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    clsPower(s, 'Julgamento Divino: Iluminação', {
      page: 83,
      img: def,
      execucao: 'move',
      description: 'Julgamento Divino (ação de movimento, dura até o fim da cena). Você pode marcar um inimigo em alcance curto. Quando acerta um ataque corpo a corpo nesse inimigo, você recebe 2 PM temporários. Você só pode proferir este julgamento uma vez por cena.'
    }),
    clsPower(s, 'Julgamento Divino: Justiça', {
      page: 83,
      img: def,
      execucao: 'move',
      custo: 2,
      description: 'Julgamento Divino (ação de movimento, dura até o fim da cena). Você pode gastar 2 PM para marcar um inimigo em alcance curto. A próxima vez que esse inimigo causar dano em você ou em um de seus aliados, deve fazer um teste de Vontade (CD Car). Se falhar, sofre dano de luz igual à metade do dano que causou.'
    }),
    clsPower(s, 'Julgamento Divino: Libertação', {
      page: 83,
      img: def,
      execucao: 'move',
      custo: 5,
      description: 'Julgamento Divino (ação de movimento). Você pode gastar 5 PM para cancelar uma condição negativa qualquer (como abalado, paralisado etc.) que esteja afetando uma criatura em alcance curto.'
    }),
    clsPower(s, 'Julgamento Divino: Salvação', {
      page: 83,
      img: def,
      execucao: 'move',
      custo: 2,
      description: 'Julgamento Divino (ação de movimento, dura até o fim da cena). Você pode gastar 2 PM para marcar um inimigo em alcance curto. Até o fim da cena, quando você acerta um ataque corpo a corpo nesse inimigo, recupera 5 pontos de vida.'
    }),
    clsPower(s, 'Julgamento Divino: Vindicação', {
      page: 83,
      img: def,
      execucao: 'move',
      custo: 2,
      description: 'Julgamento Divino (ação de movimento, dura até o fim da cena ou até o alvo ficar inconsciente). Você pode gastar 2 PM para marcar um inimigo que tenha causado dano a você ou a seus aliados na cena. Você recebe +1 em testes de ataque e +1d8 em rolagens de dano contra ele, mas sofre –5 em testes de ataque contra quaisquer outros alvos. No 5º nível e a cada 5 níveis, pode pagar +1 PM para +1 ataque e +1d8 dano.',
      effects: [
        fxOff('Julgamento: Vindicação (+1 ataque vs alvo)', def, 'Ative contra o inimigo marcado (+1d8 dano base; -5 ataque contra outros alvos).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '1' }
        ])
      ]
    }),
    clsPower(s, 'Julgamento Divino: Zelo', {
      page: 83,
      img: def,
      execucao: 'move',
      custo: 1,
      description: 'Julgamento Divino (ação de movimento, dura até o fim da cena). Você pode gastar 1 PM para marcar um alvo em alcance longo. Pelo restante da cena, sempre que se mover na direção desse alvo, você se move com o dobro de seu deslocamento.'
    }),
    clsPower(s, 'Orar', {
      page: 83,
      img: def,
      magico: true,
      description: 'Você aprende e pode lançar uma magia divina de 1º círculo a sua escolha. Seu atributo-chave para esta magia é Sabedoria. Você pode escolher este poder quantas vezes quiser.'
    }),
    clsPower(s, 'Virtude Paladinesca: Caridade', {
      page: 83,
      img: def,
      description: 'Virtude Paladinesca (concede +1/+3/+6/+10/+15 PM totais para 1/2/3/4/5 Virtudes; violar conta como quebrar o Código do Herói). O custo de suas habilidades de paladino que tenham um aliado como alvo é reduzido em –1 PM.'
    }),
    clsPower(s, 'Virtude Paladinesca: Castidade', {
      page: 83,
      img: def,
      description: 'Virtude Paladinesca (concede +1/+3/+6/+10/+15 PM totais para 1/2/3/4/5 Virtudes; violar conta como quebrar o Código do Herói). Você se torna imune a efeitos de encantamento e recebe +5 em testes de Intuição para perceber blefes.',
      effects: [
        fxOff('Virtude: Castidade (+5 Intuição vs blefes)', def, 'Ative em testes de Intuição para perceber blefes (também concede imunidade a encantamento).', [
          { key: 'system.pericias.intu.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    clsPower(s, 'Virtude Paladinesca: Compaixão', {
      page: 83,
      img: CLS_ICO.curaPelasMaos,
      description: 'Virtude Paladinesca (concede +1/+3/+6/+10/+15 PM totais para 1/2/3/4/5 Virtudes; violar conta como quebrar o Código do Herói). Você pode usar Cura pelas Mãos em alcance curto e, para cada PM que gastar, cura 2d6+1 (em vez de 1d8+1).'
    }),
    clsPower(s, 'Virtude Paladinesca: Humildade', {
      page: 83,
      img: def,
      execucao: 'full',
      description: 'Virtude Paladinesca (concede +1/+3/+6/+10/+15 PM totais para 1/2/3/4/5 Virtudes; violar conta como quebrar o Código do Herói). Na primeira rodada de um combate, você pode gastar uma ação completa para rezar e pedir orientação. Você recebe uma quantidade de PM temporários igual ao seu Carisma (duram até o fim da cena).'
    }),
    clsPower(s, 'Virtude Paladinesca: Temperança', {
      page: 84,
      img: def,
      description: 'Virtude Paladinesca (concede +1/+3/+6/+10/+15 PM totais para 1/2/3/4/5 Virtudes; violar conta como quebrar o Código do Herói). Quando ingere um alimento, item alquímico ou poção, você consome apenas metade do item. Na prática, cada item desses rende duas “doses” para você.'
    })
  ];
}

function buildPoderesClasses() {
  return [
    ...buildArcanista(),
    ...buildBarbaro(),
    ...buildBardo(),
    ...buildBucaneiro(),
    ...buildCacador(),
    ...buildCavaleiro(),
    ...buildClerigo(),
    ...buildDruida(),
    ...buildGuerreiro(),
    ...buildInventor(),
    ...buildLadino(),
    ...buildLutador(),
    ...buildNobre(),
    ...buildPaladino()
  ];
}

module.exports = buildPoderesClasses;
module.exports.buildPoderesClasses = buildPoderesClasses;
