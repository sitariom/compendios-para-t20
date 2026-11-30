#!/usr/bin/env node
/**
 * Injetor Canônico: A Lenda de Ghanor — Só Aventuras (PUB-GHANOR-SO-AVENTURAS)
 *
 * Gera integralmente nos compêndios hierárquicos packs/publicacoes/ghanor-so-aventuras/pub-gha-av-*:
 * - 21 Ameaças e NPCs com tokens PNG 2MTT distintos, 34/34 perícias e fidelidade estrita às 115 páginas
 * - 5 Perigos Complexos (Avalanche ND 2, Construir o Forte ND 4, Fogo Celestial ND 8, Tempestade de Esqualos ND 7, Jornada pelos Quatro Mares ND 7)
 * - 4 Armas especiais (Misericórdia de São Bernardo, Paradoxo, Pactífice, Harmonia Marcial)
 * - 5 Equipamentos & Trajes (Sino de Býtovenn, Giornea Prieno, Zimarra Falsteri, Farsetto Mediusano, Brunea Banhada a Ouro)
 * - 7 Parceiros & Tatuagens de Marujo (Snúningur, Nismella de Fontine, 5 Tatuagens)
 * - 1 Diário completo em 6 capítulos (115 páginas cobertas com @UUID links)
 * - 3 Tabelas de rolagem (Pescaria em Trondjen, Ferreiros Anões, Eventos dos Quatro Mares)
 */

const path = require('path');
const {
  buildActiveEffect,
  buildItem,
  buildWeaponAttack,
  buildSpecialPower,
  buildWeaponItem,
  buildArmorItem,
  buildNpcActor,
  buildHazardActor,
  buildSpellItem,
  buildCanonicalBiography
} = require('./create-entry');
const { canonicalSpellFields } = require('./spell-library');
const {
  commitHierarchicalAndPurgeLegacy,
  VALID_STATS_AUTHOR
} = require('./legacy-revalidator');

const ROOT_DIR = path.resolve(__dirname, '..');
const PUB_PACKS_DIR = path.join(ROOT_DIR, 'packs', 'publicacoes', 'ghanor-so-aventuras');
const SOURCE_REF = 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível)';

const statsHeader = {
  coreVersion: '13.351',
  systemId: 'tormenta20',
  systemVersion: '1.5.015',
  createdTime: Date.now(),
  modifiedTime: Date.now(),
  lastModifiedBy: VALID_STATS_AUTHOR
};

const IC = {
  chifres: 'systems/tormenta20/icons/poderes/ameacas/chifres.webp',
  atropelar: 'systems/tormenta20/icons/poderes/combate.webp',
  pancada: 'systems/tormenta20/icons/itens/equipamentos/ataque-desarmado.webp',
  frio: 'systems/tormenta20/icons/itens/gerais/gelo-eterno.webp',
  fogo: 'systems/tormenta20/icons/itens/gerais/fogo-alquimico.webp',
  mordida: 'systems/tormenta20/icons/poderes/ameacas/mordida.webp',
  garra: 'systems/tormenta20/icons/poderes/ameacas/garras.webp',
  agarrar: 'systems/tormenta20/icons/poderes/ameacas/agarrar.webp',
  bote: 'systems/tormenta20/icons/poderes/ameacas/bote.webp',
  dilacerar: 'systems/tormenta20/icons/poderes/ameacas/dilacerar.webp',
  engolir: 'systems/tormenta20/icons/poderes/ameacas/engolir.webp',
  auraMedo: 'systems/tormenta20/icons/poderes/ameacas/aura-aterradora.webp',
  veneno: 'systems/tormenta20/icons/poderes/ameacas/veneno.webp',
  adaga: 'systems/tormenta20/icons/itens/equipamentos/adaga.webp',
  espadaBaronial: 'systems/tormenta20/icons/itens/itens-magicos/espada-baronial.webp',
  espadaBastarda: 'systems/tormenta20/icons/itens/equipamentos/espada-bastarda.webp',
  espadaSortuda: 'systems/tormenta20/icons/itens/itens-magicos/espada-sortuda.webp',
  floreteFugaz: 'systems/tormenta20/icons/itens/itens-magicos/florete-fugaz.webp',
  florete: 'systems/tormenta20/icons/itens/equipamentos/florete.webp',
  espadaLonga: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
  espadaCurta: 'systems/tormenta20/icons/itens/equipamentos/espada-curta.webp',
  brunea: 'systems/tormenta20/icons/itens/equipamentos/brunea.webp',
  farrapos: 'systems/tormenta20/icons/itens/gerais/farrapos-de-ermitao.webp',
  bandoleira: 'systems/tormenta20/icons/itens/gerais/bandoleira-de-pocoes.webp',
  essenciaMana: 'systems/tormenta20/icons/itens/gerais/essencia-mana.webp',
  simbolo: 'systems/tormenta20/icons/itens/gerais/simbolo-sagrado.webp',
  vesteSeda: 'systems/tormenta20/icons/itens/gerais/veste-de-seda.webp',
  mantoCerimonial: 'systems/tormenta20/icons/itens/gerais/manto-cerimonial.webp',
  mantoCamuflado: 'systems/tormenta20/icons/itens/gerais/manto-camuflado.webp',
  marteloDoherimm: 'systems/tormenta20/icons/itens/itens-magicos/martelo-de-doherimm.webp',
  tatuagem: 'systems/tormenta20/icons/itens/gerais/tatuagem.webp',
  avalanche: 'systems/tormenta20/icons/itens/itens-magicos/avalanche.webp',
  orbeTempestade: 'systems/tormenta20/icons/itens/itens-magicos/orbe-da-tempestade.webp',
  chamas: 'systems/tormenta20/icons/magias/coluna-de-chamas.webp',
  bolaFogo: 'systems/tormenta20/icons/magias/bola-de-fogo.webp',
  explosaoChamas: 'systems/tormenta20/icons/magias/explosao-de-chamas.webp',
  escudoFe: 'systems/tormenta20/icons/magias/escudo-da-fe.webp',
  mar: 'systems/tormenta20/icons/magias/controlar-agua.webp',
  baluarte: 'systems/tormenta20/icons/poderes/classes/combatentes/baluarte.webp',
  sortudo: 'systems/tormenta20/icons/poderes/classes/especialistas/sorte-louco.webp',
  comandar: 'systems/tormenta20/icons/poderes/ameacas/comandar.webp',
  ataqueTrevas: 'systems/tormenta20/icons/poderes/ameacas/ataque-trevas.webp',
  amarras: 'systems/tormenta20/icons/magias/amarras-etereas.webp',
  diario: 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp',
  tabela: 'systems/tormenta20/icons/itens/gerais/organizador-de-pergaminhos.webp'
};

function makeAttack(id, opts) {
  const atk = buildWeaponAttack(opts);
  atk._id = id;
  atk._stats = statsHeader;
  return atk;
}

function makePower(id, opts) {
  const pw = buildSpecialPower(opts);
  pw._id = id;
  pw._stats = statsHeader;
  return pw;
}

/**
 * Magia canônica do Tormenta20 com parâmetros do statblock do PDF.
 * Círculo/escola/tradição/alcance/duração/resistência vêm de `spell-library`
 * (export do sistema); custo em PM, dado de dano e texto vêm do PDF.
 */
function makeSpell(id, spellName, opts = {}) {
  const { custoPM, formulaDano, tipoDano, description, alvo, area, alcance, execucao, duracao, resistencia, rolls } = opts;
  const canonical = canonicalSpellFields(spellName);
  if (!canonical) {
    throw new Error(`Magia "${spellName}" não encontrada no índice canônico do Tormenta20.`);
  }
  const sp = buildSpellItem({
    ...canonical,
    id,
    custoPM: custoPM ?? canonical.custoPM,
    execucao: execucao || canonical.execucao,
    alvo: alvo || canonical.alvo,
    area: area || canonical.area,
    alcance: alcance || canonical.alcance,
    duracao: duracao || canonical.duracao,
    resistencia: resistencia || canonical.resistencia,
    description: description || canonical.description,
    formulaDano: formulaDano || '',
    tipoDano: tipoDano || '',
    rolls: rolls || (formulaDano ? [] : canonical.rolls),
    source: SOURCE_REF
  });
  sp._id = id;
  sp._stats = statsHeader;
  return sp;
}

/**
 * Biografias canônicas (dupla citação + parágrafo Arial + fonte) exigidas por
 * `openspec/specs/actors-specification`. Texto descritivo transcrito do PDF;
 * citação da criatura e nota de campo de Grunk Ferroforja derivadas do material.
 */
const BIOGRAFIAS = {
  ghaAv01AlceuND02: {
    citacao: 'Este pasto é meu. Qualquer herói que pise aqui sai chifrado — se sair.',
    observador: 'Um alce do tamanho de um cavalo, de mau humor permanente. A investida dele derruba muro de pedra; vi um caçador voar seis metros.',
    descricao: 'governa os pastos com seus chifres afiados e mau humor eterno. Qualquer herói que pisa em seu território é recebido com investidas brutais, sem aviso ou perdão — uma fera selvagem, teimosa e territorial, o verdadeiro terror do vale nevado.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 47'
  },
  ghaAv01CuboGl020: {
    citacao: 'Não pensa, não negocia, não para. Ele apenas chega — e o frio decide quem sobra.',
    observador: 'Os teólogos juram que são demônios que não deveriam existir. Dentro do gelo vi carcaças, armas quebradas e rostos parados em agonia. Não toque na superfície.',
    descricao: 'é um cubo translúcido que reflete o mundo ao redor enquanto guarda, em seu interior, carcaças congeladas, armas quebradas e rostos paralisados em agonia. Não vem do Inferno: condensa-se em regiões gélidas como um tumor na realidade e, quando se materializa, não age racionalmente — apenas absorve o calor de quem cruza seu caminho.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 47'
  },
  ghaAv01IsvedN020: {
    citacao: 'Escaldada? Sim, e com razão. Agora me digam em qual problema vocês vão me ajudar primeiro.',
    observador: 'A chefe de Hallegat é uma escalda da tradição artusiana: entra em combate já transformada em tigre. Dizem que aprendeu a delegar lendo um livro velho de filosofia de combate.',
    descricao: 'é a chefe da Vila de Hallegat, uma escalda da tradição artusiana — título que virou também alcunha, pois está sempre “escaldada” com os problemas da vila. Impulsiva e pragmática, domina a fúria metamórfica e começa a compreender que uma boa líder precisa saber delegar tarefas; falta apenas encontrar quem aceite a tarefa.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 47'
  },
  ghaAv01Lagann030: {
    citacao: 'Sempre faminto, sempre feroz: o gelo guarda a fome e a fúria em ciclo.',
    observador: 'Troll das neves com garras que rasgam armadura como tecido. O pó de Turlin solta a língua do elfo que estudou o Carcaju Branco — cada dose revela mais uma fraqueza.',
    descricao: 'é o temido Carcaju Branco, um troll das neves de garras e fome que vaga entre fomes e fúrias, espreitando nas sombras e no gelo até que a mente lhe desperte do desmantelo. Só o pó de Turlin — ou um cuidadoso teste de Cura — permite compreender o ciclo de vida e morte que o move.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 47'
  },
  ghaAv01Makron070: {
    citacao: 'Eu sou a Cura e a Cólera, o Dizimeiro e o Décimo Terceiro, um princípio sem fim. O Fim se aproxima para os pecadores, ainda que se afaste.',
    observador: 'Um anjo renegado que conhece cada personagem desde o nascimento — para avaliar seu potencial como substituto do Devorador de Mundos. Em volta dele o tempo recua e as feições mudam.',
    descricao: 'é uma entidade celeste renegada, em descompasso com seus próprios criadores. Sua forma é humanoide, mas as feições mudam a cada olhar, como se existisse em múltiplos momentos; reside em um chalé dourado maior por dentro, onde o tempo avança e recua, e fala em sons duplamente invertidos. Apesar da aparência serena, sua presença gera inquietude e a sensação de que algo está fundamentalmente errado com toda a existência.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), pp. 24 e 48'
  },
  ghaAv01Massim020: {
    citacao: 'Que Massimilliann vá para o inferno! O destino tinha outros planos… e vocês vão servir.',
    observador: 'Cavaleiro de linhagem nobre e passado enigmático, tomou a armadura do senhor morto e jurou jamais recuar diante do sobrenatural. Ímpeto quase suicida, princípios rígidos, poucas palavras.',
    descricao: 'é o cavaleiro de linhagem nobre e passado enigmático que forjou sua reputação enfrentando horrores que poucos ousariam encarar. Sua jornada começou como escudeiro em uma cruzada contra uma praga de mortos-vivos no norte; com a morte de seu senhor, tomou a armadura e jurou jamais recuar diante do sobrenatural, distinguindo-se pelo ímpeto quase suicida, pela rigidez de seus princípios e por preferir ações a palavras.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 49'
  },
  ghaAv01MorsaND20: {
    citacao: 'A água é minha. O gelo é minha. O que você chama de ar, eu chamo de espera.',
    observador: 'Presas que capturam a luz mágica da alvorada artusiana e cortam como lanças. A mordida não precisa ser fatal: a irradiação tóxica afoga a vítima em visões.',
    descricao: 'é uma criatura das águas frias, onde quase nada sobrevive: corpo espesso protegido por gordura e pele grossa marcada por cicatrizes. Ao romper o gelo para caçar, suas presas imensas capturam a luz mágica da alvorada artusiana e tornam-se afiadas como lanças; a mordida, mesmo sem ser fatal, libera uma irradiação tóxica que embaralha mente e sentidos enquanto o corpo afunda nas profundezas gélidas.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 48'
  },
  ghaAv01Passaros1: {
    citacao: 'Cantamos à noite, quando ninguém está acordado para ouvir. Depois, ninguém precisa acordar.',
    observador: 'Parecem rouxinóis comuns, mas este bando está fora de época e é grande demais. O canto fragmentado forma um murmúrio constante — e adormece quem escuta.',
    descricao: 'parecem rouxinóis comuns, aves de porte médio famosas pelo canto melodioso dos machos, considerado um dos mais belos dos reinos. Migratórios, costumam viajar em bandos — mas este grupo é maior que o normal, está fora de época e seu canto fragmentado forma um murmúrio constante, lembrando antigas histórias sobre aves que conduzem almas ao céu.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 48'
  },
  ghaAv01Paradox02: {
    citacao: 'Sou a lâmina que pensa. Onde meu dono hesita, eu decido.',
    observador: 'Uma adaga-montante envolta em chamas azuis, arma mágica de Makrônanos. Sob seu comando cria vida e ataca quem estiver no chalé dourado; vencida, fica inerte e vira arma comum.',
    descricao: 'é uma “adaga-montante” envolta em chamas azuis, arma mágica pertencente ao anjo Makrônanos. Sob seu comando pode criar vida e atacar quem estiver no chalé dourado; pode ser obtida ao cumprir a missão do anjo — ou ser vencida e capturada, ficando inerte e tornando-se uma arma comum, embora poucas lâminas sejam tão estranhas quanto esta.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 49'
  },
  ghaAv02Gargul050: {
    citacao: 'Pedra não sente frio. Pedra não sente medo. Pedra só espera o momento de acordar.',
    observador: 'Uma gárgula de pedra criada por ritual maléfico. Enquanto está imóvel, confunde-se com estátua: é preciso Percepção CD 35 para notar que respira.',
    descricao: 'é uma gárgula de pedra criada por um ritual maléfico, capaz de permanecer completamente imóvel até o instante do bote. Enquanto assim permanece, um personagem precisa passar em um teste de Percepção (CD 35) para perceber que é uma criatura e não uma estátua.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 72'
  },
  ghaAv02Elegas030: {
    citacao: 'Sou pacifista. Mas proteger minha gente não é violência — é dever.',
    observador: 'Meio-elfa pastora de cabras, conjuradora da tradição rústica. Lança magias como um mago de 5º nível (CD 19, limite de 5 PM). As almas dos conjuradores que venceu moram dentro dela.',
    descricao: 'é a obstinada meio-elfa de nome Elegast que, apesar da aparência jovem, tem idade respeitável para padrões humanos. Embora leve a vida de simples pastora de cabras, pertence à tradição de magia rústica e preserva conhecimentos mágicos centenários transmitidos por camponeses através da tradição oral; como uma das poucas conjuradoras dos rebeldes, resolveu usar um antigo ritual para enfrentar magos inimigos em pé de igualdade, disposta a lutar até o fim pelos seus.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 72'
  },
  ghaAv02ZortWt050: {
    citacao: 'Conclamei uma legião demoníaca a este mundo. Com a ajuda dela eu forjarei um príncipe para as hordas.',
    observador: 'Hobgoblin mago que une princípios herméticos à disciplina militar. Lança magias como um mago de 5º nível (CD 22, 24 para necromancia, limite de 10 PM) — nunca o subestime no escuro.',
    descricao: 'descende, segundo alguns, de uma antiga ordem de magos aprisionada pelo mais infame dos dragões; segundo outros, de uma seita de assassinos que serviu a um general abissal até traí-lo. Desde cedo demonstrou talento incomum para a magia sem abandonar a vida militar hobgoblin: alia os princípios herméticos dos magos ao espírito pragmático, tático e disciplinado dos soldados, e é inegavelmente o cérebro do bando que habita as antigas torres do dragão vermelho Zamir.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 73'
  },
  ghaAv03Besour020: {
    citacao: 'A seda que os Prieno vendem é minha. Não é crueldade: é o preço de mexer na colmeia.',
    observador: 'Pouco maior que um lobo, cospe fogo e tem glândulas luminosas. Os adultos defendem as larvas — e por isso os espadachins da família Prieno treinam contra eles.',
    descricao: 'é uma criatura noturna pouco maior que um lobo que cospe fogo e possui glândulas luminosas. Agressivo, habita florestas de clima quente e subterrâneos, especialmente onde há ligação com o plano do fogo; seus ovos e larvas brilham e crescem lentamente, alimentando-se de folhas de pessegueiro até se encasularem. Na província, a família Prieno cria esses besouros para extrair seda de suas glândulas e pupas.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 109'
  },
  ghaAv03DomUmb060: {
    citacao: 'Um bom acordo não termina com sangue. Termina com assinatura — e um florete apontado sob a mesa.',
    observador: 'Mediador de família antiga que resolve conflitos entre casas nobres “sem derramar sangue” — sangue azul, claro. Domina esgrima e magias de controle mental.',
    descricao: 'é um membro de uma antiga família de mediadores, conhecido por resolver conflitos entre casas nobres sem derramar sangue — “sangue azul”, é claro. Veste-se com roupas mortiças e discretas, pensadas para se camuflar nas ruas úmidas e nos palácios; inteligente e analítico, é um estrategista respeitado em conselhos de guerra e no campo de batalha, dominando tanto esgrima quanto magias de controle mental. O florete mágico de seu clã, Pactífice, está ligado ao kraken, permitindo que Medius invoque a fera contra inimigos em alto-mar.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 109'
  },
  ghaAv03Falang080: {
    citacao: 'Nós não somos muitos. Nós somos um.',
    observador: 'Espectros fantasmagóricos que lutam e acertam como falange. Ataques certeiros causam o dobro; erros ainda causam metade. Imune a magias de alvo único e sofrendo o dobro em área.',
    descricao: 'é uma formação de espectros fantasmagóricos aterrorizantes: quando se aproximam, nota-se que não são soldados, mas mortos-vivos espectrais que lutam como uma falange. Seus ataques certeiros causam o dobro do dano e até os erros causam metade; forma coletiva deixa a falange imune a efeitos que afetam apenas uma criatura e não causam dano, mas sofre 50% a mais de dano de área.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 110'
  },
  ghaAv03Harpia010: {
    citacao: 'Desça da corda, marinheiro. O ninho está logo ali — e você já não precisa das mãos.',
    observador: 'Quem ouve o Grito Paralisante no meio do cordame não tem chance: os dois ataques de garra abrem caminho para agarrar quem ficar imóvel.',
    descricao: 'é uma predadora alada que ataca navios e viajantes nas costas de Ghanor. Seus dois ataques de garra, quando acertam o mesmo alvo, permitem a manobra agarrar (teste +12); seu Bote é uma investida aérea com as duas garras contra a mesma criatura.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 110'
  },
  ghaAv03LinhoC010: {
    citacao: 'Não é veneno. É paciência: o ar faz o trabalho e a fibra só colhe.',
    observador: 'Planta gigante com bocarras dentadas que se move como serpente. Em Zibrene, os Falsteri cultivam uma variedade cujo tecido dá o cendálio — mas é com esta que você lida agora.',
    descricao: 'é uma planta gigante com estranhas florações de bocarras dentadas que se move como uma serpente, desferindo botes letais e precisos contra qualquer criatura próxima. Seu pólen venenoso se espalha pelo ar, atordoando possíveis presas; em Zibrene, nas fazendas da família Falsteri, cultiva-se uma variedade especial desse linho cujas fibras extremamente resistentes produzem o cendálio, tecido fino, flexível e durável.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 110'
  },
  ghaAv03Quimer080: {
    citacao: 'Três cabeças, três vontades, uma fome. Escolha qual delas vai te devorar primeiro.',
    observador: 'Três mordidas, cascos e cauda venenosa na mesma rodada. Duas cabeças extras significam ações extras: não fique entre a quimera e o céu.',
    descricao: 'é uma monstruosidade de três cabeças que ataca com três mordidas, cascos e cauda venenosa, além de voar. Sua mente tripla concede ações adicionais por rodada, e a natureza obediente a torna um problema ainda maior quando serva de alguém.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 110'
  },
  ghaAv03Serpe0080: {
    citacao: 'Duas cabeças pensam melhor do que uma. E o veneno não perdoa quem hesita.',
    observador: 'Maior que as serpes comuns, com peçonha anciã que ignora imunidade. O Jato de Podridão atravessa 18 metros de linha — recarga no movimento.',
    descricao: 'é a serpe anciã de duas cabeças, maior e mais perigosa que as serpes comuns, com veneno ainda mais letal; costuma caçar sozinha ou liderar bandos de serpes em investidas contra caravanas e embarcações. Suas duas mentes concedem uma ação padrão adicional por rodada e vantagem em testes de Vontade, e o Jato de Podridão dispara uma linha de 18 m de veneno que ignora imunidade.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 111'
  },
  ghaAv03Verme1800: {
    citacao: 'A areia se moveu. Não corra: o chão é dele.',
    observador: 'O maior terror do deserto — lampreia e anelídeo numa coisa só. Percebe qualquer vibração e engole caravanas inteiras; Defesa 57, RD 15 e 1.350 PV.',
    descricao: 'é o maior terror do deserto: uma aberração que mistura lampreia e anelídeo. Com mandíbulas colossais e dentes que rasgam rochas, move-se sob a areia como uma enguia em lago raso, percebendo qualquer vibração à distância; caravanas descuidadas são engolidas sem aviso. Dizem as lendas que algumas criaturas devoradas por ele não envelhecem, mas sofrem por anos enquanto são lentamente digeridas.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), p. 111'
  },
  ghaAv03Turba0200: {
    citacao: 'Somos muitos, e a coragem é barata quando se está em bando.',
    observador: 'Grupo improvisado — aldeões bêbados com tochas e ancinhos. Fracos individualmente, perigosos pela vantagem numérica, pela coragem e pela imprevisibilidade.',
    descricao: 'representa as turbas como grupos improvisados, como aldeões bêbados com tochas e ancinhos: fracos individualmente, mas perigosos pela vantagem numérica, coragem e imprevisibilidade, especialmente contra aventureiros iniciantes. A regra de bando agrupa inimigos semelhantes em unidades táticas para manter o ritmo de combate.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), pp. 112-113'
  },
  ghaAv03Pelot0300: {
    citacao: 'Formação! Escudo à frente, lança em riste. Nenhum herói passa por aqui.',
    observador: 'Formação militar organizada de servos ou mercenários. Desafio razoável para heróis iniciantes — e cada vez menos ameaçador conforme o grupo cresce.',
    descricao: 'representa pelotões como formações militares organizadas, compostas por servos ou mercenários: um desafio razoável para heróis em começo de carreira, mas que se torna menos ameaçador à medida que o grupo progride. A regra de bando agrupa inimigos semelhantes em unidades táticas para manter o ritmo de combate.',
    fonte: 'A Lenda de Ghanor — Só Aventuras (T20 JdA Compatível), pp. 112-113'
  }
};

function toNpcEntry(id, tokenFile, cfg) {
  const tokenTexture = `modules/compendios-para-t20/assets/tokens/${tokenFile}`;
  const bio = BIOGRAFIAS[id];
  const biography = bio
    ? buildCanonicalBiography({
      nome: cfg.name,
      citacao: bio.citacao,
      observador: bio.observador,
      descricao: bio.descricao,
      fonte: bio.fonte
    })
    : cfg.biography;
  const built = buildNpcActor({
    id,
    folder: null,
    img: tokenTexture,
    tokenTexture,
    ...cfg,
    biography
  });
  built.actorDoc.folder = null;
  built.actorDoc._stats = statsHeader;
  built.actorDoc.system.detalhes.source = SOURCE_REF;

  const subEntries = [];
  for (const e of built.embeddedDocs) {
    e.doc._stats = statsHeader;
    if (e.doc.type === 'equipamento') e.doc.system.equipado = false;
    subEntries.push({ key: e.key, val: e.doc });
  }
  return { root: built.actorDoc, subEntries };
}

function toHazardEntry(id, cfg) {
  const built = buildHazardActor({ id, folder: null, ...cfg });
  built.actorDoc._id = id;
  built.actorDoc.folder = null;
  built.actorDoc.prototypeToken.texture.src = cfg.img;
  built.actorDoc._stats = statsHeader;
  built.actorDoc.system.detalhes.source = SOURCE_REF;
  return { root: built.actorDoc, subEntries: [] };
}

function buildActors() {
  const list = [];

  // AVENTURA 1: Matem Meu Monstro!
  list.push(toNpcEntry('ghaAv01AlceuND02', 'alceu.png', {
    name: 'Alceu, o Alce Furioso',
    nd: '2',
    tipoMonstro: 'ani',
    tamanho: 'gra',
    deslocamento: '15m (10q)',
    sentidos: 'faro, visão na penumbra',
    tesouro: 'Nenhum',
    atributos: { for: 5, des: 1, con: 3, int: -4, sab: 1, car: -2 },
    attributes: { pv: { value: 70, max: 70 }, pm: { value: 0, max: 0 }, defesa: { value: 19 } },
    pericias: { inic: 7, perc: 7, fort: 13, refl: 7, vont: 2, atle: 12, luta: 12 },
    items: [
      makeAttack('ghaAv01AlceuAtk1', { name: 'Chifres', img: IC.chifres, dano: '2d8+10', tipoDano: 'perfuracao', periciaAtaque: 'luta' }),
      makePower('ghaAv01AlceuPod1', { name: 'Atropelar', img: IC.atropelar, execucao: 'full', description: 'Alceu percorre até o dobro do deslocamento passando por criaturas Grandes ou menores. Sofre 2d8+10 de impacto (Reflexos CD 16 reduz à metade).', formulaDano: '2d8+10', tipoDano: 'impacto', resPericia: 'refl', cd: 16 })
    ]
  }));

  list.push(toNpcEntry('ghaAv01CuboGl020', 'cubo-de-gelo.png', {
    name: 'Cubo de Gelo',
    nd: '2',
    tipoMonstro: 'mon',
    tamanho: 'gra',
    deslocamento: '9m (6q)',
    sentidos: 'percepção às cegas',
    tesouro: 'Alabarda atroz, brunea banhada a ouro, flauta fantasma, manopla macabra',
    atributos: { for: 2, des: -1, con: 2, int: -5, sab: -3, car: -3 },
    attributes: { pv: { value: 70, max: 70 }, pm: { value: 0, max: 0 }, defesa: { value: 17 } },
    pericias: { inic: 2, perc: -1, fort: 13, refl: 7, vont: 2, luta: 12 },
    resistencias: { imunidadesDano: ['frio'], vulnerabilidadesDano: ['fogo'] },
    resistenciasTexto: 'Imunidade a frio; vulnerabilidade a fogo',
    equipamento: 'Alabarda atroz, brunea banhada a ouro, flauta fantasma, manopla macabra',
    items: [
      makeAttack('ghaAv01CuboAtk01', { name: 'Pancada', img: IC.pancada, dano: '2d6+2', tipoDano: 'impacto', danoExtra: '2d6', tipoDanoExtra: 'frio', periciaAtaque: 'luta' }),
      makePower('ghaAv01CuboPod01', { name: 'Congelar', img: IC.frio, execucao: 'passive', description: 'Criaturas que sofrem dano do cubo de gelo ficam imóveis por 1d4+1 rodadas (Fortitude CD 10 +2/teste muda para lento).', resPericia: 'fort', cd: 10 }),
      makePower('ghaAv01CuboPod02', { name: 'Geada', img: IC.frio, execucao: 'passive', description: 'Em 9m de raio: 1d4+1 de frio por rodada, –5 Percepção, –2 ataques à distância e 50% de apagar chamas ou dissipar névoas.', formulaDano: '1d4+1', tipoDano: 'frio' })
    ]
  }));

  list.push(toNpcEntry('ghaAv01IsvedN020', 'isved-tigre.png', {
    name: 'Isved, a Escalda',
    nd: '2',
    tipoMonstro: 'ani',
    tamanho: 'gra',
    deslocamento: '15m (10q)',
    sentidos: 'faro, visão na penumbra',
    tesouro: 'Nenhum',
    atributos: { for: 2, des: 3, con: 3, int: 2, sab: 1, car: 3 },
    attributes: { pv: { value: 80, max: 80 }, pm: { value: 0, max: 0 }, defesa: { value: 20 } },
    pericias: { inic: 13, perc: 7, fort: 7, refl: 13, vont: 5, acro: 13, atle: 10, atua: 10, furt: 10, sobr: 7, luta: 12 },
    items: [
      makeAttack('ghaAv01IsvedAtk1', { name: 'Mordida', img: IC.mordida, dano: '1d8+5', tipoDano: 'perfuracao' }),
      makeAttack('ghaAv01IsvedAtk2', { name: 'Garras', img: IC.garra, dano: '1d6+5', tipoDano: 'corte', ataques: 2 }),
      makePower('ghaAv01IsvedPod1', { name: 'Agarrar Aprimorado', img: IC.agarrar, execucao: 'free', description: 'Se acertar a mordida, pode fazer a manobra agarrar (teste +14).' }),
      makePower('ghaAv01IsvedPod2', { name: 'Bote', img: IC.bote, execucao: 'full', description: 'Investida atacando com mordida e duas garras contra o mesmo alvo (+2 ataque).' })
    ]
  }));

  list.push(toNpcEntry('ghaAv01Lagann030', 'lagann-troll.png', {
    name: 'Lagann, o Troll Glacial',
    nd: '3',
    tipoMonstro: 'mon',
    tamanho: 'gra',
    deslocamento: '9m (6q)',
    sentidos: 'visão no escuro',
    tesouro: 'Padrão',
    atributos: { for: 6, des: 2, con: 6, int: -2, sab: -1, car: -2 },
    attributes: { pv: { value: 105, max: 105 }, pm: { value: 0, max: 0 }, defesa: { value: 23 } },
    pericias: { inic: 4, perc: 3, fort: 15, refl: 9, vont: 3, luta: 14 },
    resistencias: { vulnerabilidadesDano: ['fogo'] },
    resistenciasTexto: 'Cura acelerada 15/ácido ou fogo; vulnerabilidade a fogo (+50%)',
    items: [
      makeAttack('ghaAv01LagannAt1', { name: 'Mordida', img: IC.mordida, dano: '1d8+6', tipoDano: 'perfuracao' }),
      makeAttack('ghaAv01LagannAt2', { name: 'Garras', img: IC.garra, dano: '1d6+6', tipoDano: 'corte', ataques: 2 }),
      makePower('ghaAv01LagannP10', { name: 'Absorver Frio', img: IC.frio, execucao: 'passive', description: 'Quando sofre dano de frio, recebe PV temporários iguais ao dano; cada 10 PV concedem +1 em ataque e dano até o fim da cena.' }),
      makePower('ghaAv01LagannP20', { name: 'Dilacerar', img: IC.dilacerar, execucao: 'passive', description: 'Se acertar ambas as garras no mesmo alvo na rodada, causa +1d6+6 de dano.', formulaDano: '1d6+6', tipoDano: 'corte' }),
      makePower('ghaAv01LagannP30', { name: 'Pele Sensível', img: IC.fogo, execucao: 'passive', description: 'Exposto à luz solar, fica petrificado até passar 1 dia longe da luz do sol.' })
    ]
  }));

  list.push(toNpcEntry('ghaAv01Makron070', 'makronanos.png', {
    name: 'Makrônanos, o Dissonante',
    nd: '7',
    cd: 24,
    tipoMonstro: 'esp',
    tamanho: 'med',
    deslocamento: '9m (6q), voo 18m (12q)',
    sentidos: 'visão no escuro',
    tesouro: 'Nenhum',
    atributos: { for: 5, des: 2, con: 4, int: 1, sab: 3, car: 4 },
    attributes: { pv: { value: 280, max: 280 }, pm: { value: 0, max: 0 }, defesa: { value: 32 }, cd: 24 },
    pericias: { inic: 9, perc: 10, fort: 18, refl: 9, vont: 14, dipl: 13, intu: 12, reli: 12, luta: 24 },
    resistencias: { rdGeral: 10 },
    rd: '10',
    resistenciasTexto: 'Redução de dano 10; resistência à magia +3',
    items: [
      makeAttack('ghaAv01MakronA10', { name: 'Paradoxo', img: IC.espadaSortuda, dano: '2d8+20', tipoDano: 'corte', danoExtra: '4d6+10', tipoDanoExtra: 'fogo', criticoMargem: 19, description: 'Adaga-montante envolta em chamas azuis: causa +4d6+10 fogo (e em chamas) ou frio (e lento).' }),
      makePower('ghaAv01MakronP10', { name: 'Campo de Terror Absoluto', img: IC.auraMedo, execucao: 'passive', description: 'Não espíritos que atacam Makrônanos ficam apavorados até o fim da cena (Vontade CD 24 muda para abalados).', resPericia: 'vont', cd: 24 })
    ]
  }));

  list.push(toNpcEntry('ghaAv01MorsaND20', 'morsa-das-mortes.png', {
    name: 'Morsa-das-Mortes',
    nd: '2',
    cd: 20,
    tipoMonstro: 'ani',
    tamanho: 'gra',
    deslocamento: '6m (4q), natação 12m (8q)',
    sentidos: 'faro, visão na penumbra',
    tesouro: 'Nenhum',
    atributos: { for: 4, des: 0, con: 2, int: -4, sab: 1, car: -4 },
    attributes: { pv: { value: 70, max: 70 }, pm: { value: 0, max: 0 }, defesa: { value: 20 }, cd: 20 },
    pericias: { inic: 2, perc: 7, fort: 13, refl: 2, vont: 7, atle: 12, luta: 12 },
    items: [
      makeAttack('ghaAv01MorsaAt10', { name: 'Mordida Tóxica', img: IC.mordida, dano: '2d6+10', tipoDano: 'perfuracao' }),
      makePower('ghaAv01MorsaPo10', { name: 'Abocanhar', img: IC.engolir, execucao: 'free', description: 'Se começar o turno agarrando criatura Média ou menor e vencer agarrar, causa 2d6+10 de corte por turno.', formulaDano: '2d6+10', tipoDano: 'corte' }),
      makePower('ghaAv01MorsaPo20', { name: 'Agarrar Aprimorado', img: IC.agarrar, execucao: 'free', description: 'Ao acertar mordida, agarra com teste +14.' }),
      makePower('ghaAv01MorsaPo30', { name: 'Veneno (Irradiação Tóxica)', img: IC.veneno, execucao: 'passive', description: 'Fica confuso por 1d4+1 rodadas (Fortitude CD 20 muda para fascinado por 1 rodada).', resPericia: 'fort', cd: 20 })
    ]
  }));

  list.push(toNpcEntry('ghaAv01Passaros1', 'os-passaros.png', {
    name: 'Os Pássaros',
    nd: '1',
    cd: 15,
    tipoMonstro: 'ani',
    tamanho: 'gra',
    deslocamento: '6m (4q), voo 18m (12q)',
    sentidos: 'faro, visão na penumbra',
    tesouro: 'Nenhum',
    atributos: { for: 1, des: 3, con: 1, int: -5, sab: 1, car: -3 },
    attributes: { pv: { value: 30, max: 30 }, pm: { value: 0, max: 0 }, defesa: { value: 14 }, cd: 15 },
    pericias: { inic: 5, perc: 4, fort: 7, refl: 10, vont: 4 },
    resistencias: { vulnerabilidadesDano: ['area'] },
    resistenciasTexto: 'Enxame: metade de armas, +50% dano de área',
    items: [
      makePower('ghaAv01PassPo100', { name: 'Canção de Ninar', img: IC.comandar, execucao: 'full', description: 'Qualquer ser que ouça fica inconsciente por 1 dia ou até ser acordado (Vontade CD 15 evita e garante imunidade por 1 semana).', resPericia: 'vont', cd: 15 }),
      makePower('ghaAv01PassPo200', { name: 'Enxame', img: IC.mordida, execucao: 'passive', description: 'Causa 2d6 pontos de dano de perfuração automaticamente no fim do turno a quem estiver em seu espaço.', formulaDano: '2d6', tipoDano: 'perfuracao' }),
      makePower('ghaAv01PassPo300', { name: 'Grudar nas Costas', img: IC.agarrar, execucao: 'passive', description: 'Ao sair do espaço do enxame, sofre metade do dano de Enxame até gastar ação de movimento para se livrar.' })
    ]
  }));

  list.push(toNpcEntry('ghaAv01Paradox02', 'paradoxo-lamina.png', {
    name: 'Paradoxo (Construto)',
    nd: '2',
    tipoMonstro: 'con',
    tamanho: 'peq',
    deslocamento: 'voo 9m (6q)',
    sentidos: 'percepção às cegas',
    tesouro: 'Nenhum',
    atributos: { for: 5, des: 2, con: 2, int: -2, sab: 1, car: -2 },
    attributes: { pv: { value: 20, max: 20 }, pm: { value: 0, max: 0 }, defesa: { value: 18 } },
    pericias: { inic: 5, perc: 5, fort: 10, refl: 5, vont: 5, luta: 12 },
    resistencias: { rdGeral: 5 },
    rd: '5',
    resistenciasTexto: 'Redução de dano 5',
    items: [
      makeAttack('ghaAv01ParaAtk10', { name: 'Corte', img: IC.espadaSortuda, dano: '1d8+10', tipoDano: 'corte', danoExtra: '1d6', tipoDanoExtra: 'fogo', criticoMargem: 19 }),
      makePower('ghaAv01ParaPod10', { name: 'Ambipresente', img: IC.sortudo, execucao: 'passive', description: 'Paradoxo tem uma ação padrão e uma ação de movimento extras por rodada.' })
    ]
  }));

  list.push(toNpcEntry('ghaAv01Massim020', 'sir-massimilliann.png', {
    name: 'Sir Massimilliann de Sammelen',
    nd: '2',
    cd: 16,
    tipoMonstro: 'mor',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'visão no escuro',
    tesouro: 'Padrão',
    equipamento: 'Corrente com espinhos',
    atributos: { for: 5, des: 2, con: 2, int: -5, sab: 0, car: 3 },
    attributes: { pv: { value: 70, max: 70 }, pm: { value: 0, max: 0 }, defesa: { value: 18 }, cd: 16 },
    pericias: { inic: 5, perc: 3, fort: 3, refl: 7, vont: 12, enga: 11, intu: 3, furt: 6, ladi: 6, luta: 14 },
    resistencias: { danos: { corte: 5, frio: 5, perfuracao: 5 } },
    resistenciasTexto: 'Redução de corte, frio e perfuração 5',
    items: [
      makeAttack('ghaAv01MassAt100', { name: 'Corrente com Espinhos', img: IC.amarras, dano: '2d8+12', tipoDano: 'corte', criticoMargem: 19 }),
      makePower('ghaAv01MassP1000', { name: 'Correntes do Inferno', img: IC.amarras, execucao: 'move', description: 'Invoca correntes em alcance médio deixando alvo agarrado (Reflexos CD 16 evita; Acrobacia/Atletismo CD 16 para escapar).', resPericia: 'refl', cd: 16 }),
      makePower('ghaAv01MassP2000', { name: 'Otimização Marcial', img: IC.espadaBaronial, execucao: 'passive', description: 'Recebe +5 em manobras e, 1/rodada, rerrola um dado de dano com resultado 1 ou 2.' })
    ]
  }));

  // AVENTURA 2: A Gárgula, o Feiticeiro e o Bebê
  list.push(toNpcEntry('ghaAv02Gargul050', 'gargula-infernal.png', {
    name: 'Gárgula Infernal',
    nd: '5',
    tipoMonstro: 'con',
    tamanho: 'med',
    deslocamento: '12m (8q), voo 18m (12q)',
    sentidos: 'visão no escuro',
    tesouro: 'Padrão',
    atributos: { for: 6, des: 2, con: 4, int: -2, sab: 1, car: -2 },
    attributes: { pv: { value: 200, max: 200 }, pm: { value: 0, max: 0 }, defesa: { value: 24 } },
    pericias: { inic: 5, perc: 5, fort: 17, refl: 11, vont: 5, luta: 17 },
    items: [
      makeAttack('ghaAv02GargAt100', { name: 'Garras', img: IC.garra, dano: '2d10+10', tipoDano: 'corte', ataques: 2 }),
      makePower('ghaAv02GargP1000', { name: 'Imobilidade', img: IC.baluarte, execucao: 'passive', description: 'Enquanto imóvel, exige teste de Percepção (CD 35) para distingui-la de uma estátua.' })
    ]
  }));

  list.push(toNpcEntry('ghaAv02Elegas030', 'elegast.png', {
    name: 'Elegast',
    nd: '3',
    cd: 19,
    tipoMonstro: 'hum',
    raca: 'meio-elfa',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'visão no escuro',
    tesouro: 'Padrão',
    equipamento: 'Bandoleira de poções, bordão, essência de mana x3, farrapos de ermitão, símbolo sagrado',
    atributos: { for: 1, des: 2, con: 3, int: 5, sab: 2, car: 1 },
    attributes: { pv: { value: 74, max: 74 }, pm: { value: 25, max: 25 }, defesa: { value: 19 }, cd: 19 },
    pericias: { inic: 9, perc: 12, fort: 3, refl: 9, vont: 15, ades: 9, mist: 12, reli: 9, sobr: 9, luta: 12 },
    items: [
      makeAttack('ghaAv02ElegAt100', { name: 'Bordão', img: IC.pancada, dano: '1d8+5', tipoDano: 'impacto', ataques: 2 }),
      makeSpell('ghaAv02ElegP1000', 'Armadura Arcana', { custoPM: 2, execucao: 'reaction', description: '<p><strong>Reação, 2 PM.</strong> Elegast recebe +5 na Defesa contra o próximo ataque que sofrer (CD 19, limite de 5 PM).</p>' }),
      makeSpell('ghaAv02ElegP2000', 'Bola de Fogo', { custoPM: 5, formulaDano: '8d6', tipoDano: 'fogo', resistencia: 'Reflexos CD 19 reduz à metade', description: '<p><strong>Padrão, 5 PM.</strong> Elegast causa 8d6 pontos de dano de fogo em todas as criaturas em um raio de 6m em alcance médio (Reflexos CD 19 reduz à metade).</p>' }),
      makeSpell('ghaAv02ElegP3000', 'Explosão de Chamas', { custoPM: 3, formulaDano: '3d6', tipoDano: 'fogo', resistencia: 'Reflexos CD 19 reduz o dano à metade e evita a condição', description: '<p><strong>Padrão, 3 PM.</strong> Criaturas em um cone de 6m sofrem 3d6 pontos de dano de fogo e ficam em chamas (Reflexos CD 19 reduz o dano à metade e evita a condição).</p>' }),
      makeSpell('ghaAv02ElegP4000', 'Primor Atlético', { custoPM: 4, duracao: 'scene', description: '<p><strong>Padrão, 4 PM.</strong> Até o fim da cena, o deslocamento de Elegast muda para 18m, ela recebe +10 em Atletismo e, em testes de perícias baseadas em Força, Destreza e Constituição (exceto ataque e resistência), rola dois dados e usa o melhor.</p>' })
    ]
  }));

  list.push(toNpcEntry('ghaAv02ZortWt050', 'zort-wert.png', {
    name: 'Zort-Wert',
    nd: '5',
    cd: 22,
    tipoMonstro: 'hum',
    raca: 'hobgoblin',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'visão no escuro',
    tesouro: 'Dobro',
    equipamento: 'Adaga, essência de mana',
    atributos: { for: 0, des: 2, con: 1, int: 5, sab: 0, car: 0 },
    attributes: { pv: { value: 140, max: 140 }, pm: { value: 55, max: 55 }, defesa: { value: 22 }, cd: 22 },
    pericias: { inic: 9, perc: 9, fort: 5, refl: 11, vont: 17, conh: 12, mist: 14, luta: 15 },
    items: [
      makeAttack('ghaAv02ZortAt100', { name: 'Adaga Profana', img: IC.adaga, dano: '1d4', tipoDano: 'perfuracao', danoExtra: '1d8', tipoDanoExtra: 'trevas', criticoMargem: 19 }),
      makeSpell('ghaAv02ZortP1000', 'Amedrontar', { custoPM: 7, resistencia: 'Vontade CD 24 reduz para abalado', description: '<p><strong>Padrão, 7 PM.</strong> Animais e humanoides à escolha de Zort em alcance curto ficam apavorados por 1d4+1 rodadas e depois abalados (Vontade CD 24 reduz para abalado). Conjurada com o aprimoramento de necromancia (CD 24).</p>' }),
      makeSpell('ghaAv02ZortP2000', 'Armadura Arcana', { custoPM: 7, duracao: 'day', description: '<p><strong>Padrão, 7 PM.</strong> Zort recebe +7 na Defesa por 1 dia.</p>' }),
      makeSpell('ghaAv02ZortP3000', 'Crânio Voador', { custoPM: 6, formulaDano: '6d8+6', tipoDano: 'trevas', resistencia: 'Fortitude CD 24 reduz à metade e evita a condição', description: '<p><strong>Padrão, 6 PM.</strong> Um crânio de energia negativa causa 6d8+6 pontos de dano de trevas em uma criatura em alcance médio e deixa todas as criaturas a 3m do alvo abaladas (Fortitude CD 24 reduz à metade e evita a condição). Conjurada com o aprimoramento de necromancia (CD 24).</p>' }),
      makeSpell('ghaAv02ZortP4000', 'Toque Vampírico', { custoPM: 6, formulaDano: '10d6', tipoDano: 'trevas', resistencia: 'Fortitude CD 24 reduz à metade', description: '<p><strong>Padrão, 6 PM.</strong> Zort toca em uma criatura e causa 10d6 pontos de dano de trevas (Fortitude CD 24 reduz à metade) e recupera pontos de vida iguais à metade do dano causado. Conjurada com o aprimoramento de necromancia (CD 24).</p>' })
    ]
  }));

  // AVENTURA 3: Piratas do Pálido Luar + Turba/Pelotão
  list.push(toNpcEntry('ghaAv03Besour020', 'besouro-de-fogo.png', {
    name: 'Besouro de Fogo',
    nd: '2',
    cd: 17,
    tipoMonstro: 'ani',
    tamanho: 'med',
    deslocamento: '6m (4q), voo 3m (2q)',
    sentidos: 'percepção às cegas, visão no escuro',
    tesouro: 'Nenhum',
    atributos: { for: 7, des: 1, con: 4, int: -5, sab: 1, car: 3 },
    attributes: { pv: { value: 20, max: 20 }, pm: { value: 0, max: 0 }, defesa: { value: 17 }, cd: 17 },
    pericias: { inic: 4, perc: 4, fort: 8, refl: 1, vont: 1, luta: 13 },
    resistencias: { rdGeral: 5, danos: { fogo: 10 } },
    rd: '5',
    resistenciasTexto: 'Redução de dano 5; redução de fogo 10',
    items: [
      makeAttack('ghaAv03BesAt0100', { name: 'Chifres', img: IC.chifres, dano: '1d8+9', tipoDano: 'perfuracao', ataques: 2 }),
      makePower('ghaAv03BesPo0100', { name: 'Pinçar', img: IC.agarrar, execucao: 'passive', description: '+2 em testes para agarrar e derrubar.' }),
      makePower('ghaAv03BesPo0200', { name: 'Cuspe Flamejante', img: IC.fogo, execucao: 'action', description: 'Criatura em alcance curto sofre 2d10 fogo e fica em chamas (Reflexos CD 17 metade e evita). Recarga (movimento).', formulaDano: '2d10', tipoDano: 'fogo', resPericia: 'refl', cd: 17 })
    ]
  }));

  list.push(toNpcEntry('ghaAv03DomUmb060', 'dom-umbrio.png', {
    name: 'Dom Úmbrio Medius IV',
    nd: '6',
    cd: 22,
    tipoMonstro: 'hum',
    raca: 'humano',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'percepção às cegas, visão no escuro',
    tesouro: 'Dobro',
    equipamento: 'Farsetto mediusano, florete, Pactífice',
    atributos: { for: 1, des: 3, con: 2, int: 2, sab: 2, car: 3 },
    attributes: { pv: { value: 240, max: 240 }, pm: { value: 0, max: 0 }, defesa: { value: 27 }, cd: 22 },
    pericias: { inic: 10, perc: 14, fort: 6, refl: 12, vont: 18, luta: 23 },
    resistencias: { rdGeral: 5 },
    rd: '5',
    resistenciasTexto: 'Redução de dano 5',
    items: [
      makeAttack('ghaAv03DomAt0100', { name: 'Pactífice', img: IC.floreteFugaz, dano: '2d8+23', tipoDano: 'perfuracao', criticoMargem: 17, ataques: 2 }),
      makeAttack('ghaAv03DomAt0200', { name: 'Florete', img: IC.florete, dano: '1d8+20', tipoDano: 'perfuracao', criticoMargem: 17, ataques: 2 }),
      makePower('ghaAv03DomPo0100', { name: 'Estrategista', img: IC.comandar, execucao: 'action', description: '1/cena, faz teste de Guerra para ajudar; todos aliados em alcance curto recebem esse bônus até o fim da cena.' }),
      makePower('ghaAv03DomPo0200', { name: 'Condão', img: IC.comandar, execucao: 'free', description: '1/rodada, ordena criatura em alcance médio (Vontade CD 22 evita): "Depõe tuas armas!", "Obedece a quem de ti tem mando!" ou "Não há modo de lograres vitória!".', resPericia: 'vont', cd: 22 })
    ]
  }));

  list.push(toNpcEntry('ghaAv03Falang080', 'falange-espectral.png', {
    name: 'Falange Espectral',
    nd: '8',
    cd: 24,
    tipoMonstro: 'mor',
    tamanho: 'gra',
    deslocamento: 'voo 6m (4q)',
    sentidos: 'visão no escuro',
    tesouro: 'Nenhum',
    atributos: { for: -5, des: 3, con: 0, int: 1, sab: 2, car: 4 },
    attributes: { pv: { value: 400, max: 400 }, pm: { value: 0, max: 0 }, defesa: { value: 23 }, cd: 24 },
    pericias: { inic: 8, perc: 6, fort: 6, refl: 12, vont: 18, luta: 26 },
    resistencias: { vulnerabilidadesDano: ['area'] },
    resistenciasTexto: 'Incorpóreo; forma coletiva (bando, +50% dano de área)',
    items: [
      makeAttack('ghaAv03FalAt0100', { name: '[Bando] Golpe Drenante', img: IC.ataqueTrevas, dano: '4d8+30', tipoDano: 'trevas' }),
      makePower('ghaAv03FalPo0100', { name: 'Ataque em Bando', img: IC.comandar, execucao: 'passive', description: 'Exceder Defesa por 10+ causa dano dobrado; errar ainda causa metade do dano.' }),
      makePower('ghaAv03FalPo0200', { name: 'Drenar Vida', img: IC.ataqueTrevas, execucao: 'passive', description: 'Reduz PV máximos em 10 por 1 dia cumulativamente (Fortitude CD 24 evita).', resPericia: 'fort', cd: 24 }),
      makePower('ghaAv03FalPo0300', { name: 'Forma Coletiva', img: IC.auraMedo, execucao: 'passive', description: 'Imune a efeitos de alvo único sem dano; sofre +50% dano de área; Trespassar gera 1 ataque extra/turno.' })
    ]
  }));

  list.push(toNpcEntry('ghaAv03Harpia010', 'harpia-ghanor.png', {
    name: 'Harpia (Só Aventuras)',
    nd: '1',
    cd: 15,
    tipoMonstro: 'mon',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'visão no escuro',
    tesouro: 'Metade',
    atributos: { for: 4, des: 3, con: 2, int: -4, sab: 1, car: -2 },
    attributes: { pv: { value: 14, max: 14 }, pm: { value: 0, max: 0 }, defesa: { value: 15 }, cd: 15 },
    pericias: { inic: 5, perc: 4, fort: 7, refl: 9, vont: 3, luta: 9 },
    items: [
      makeAttack('ghaAv03HarpA0100', { name: 'Garras', img: IC.garra, dano: '1d6+4', tipoDano: 'corte', ataques: 2 }),
      makePower('ghaAv03HarpP0100', { name: 'Agarrar Aprimorado', img: IC.agarrar, execucao: 'passive', description: 'Se acertar duas garras no mesmo alvo, faz agarrar (+12).' }),
      makePower('ghaAv03HarpP0200', { name: 'Bote', img: IC.bote, execucao: 'full', description: 'Investida aérea com duas garras (+2 ataque); acertando ambas causa +1d6 corte.', formulaDano: '1d6', tipoDano: 'corte' }),
      makePower('ghaAv03HarpP0300', { name: 'Grito Paralisante', img: IC.auraMedo, execucao: 'full', description: 'Humanoides que ouvirem fazem Vontade CD 15: falha deixa pasmo na cena, sucesso abalado por 1 turno.', resPericia: 'vont', cd: 15 })
    ]
  }));

  list.push(toNpcEntry('ghaAv03LinhoC010', 'linho-carnivoro.png', {
    name: 'Linho Carnívoro',
    nd: '1',
    cd: 15,
    tipoMonstro: 'con',
    tamanho: 'med',
    deslocamento: '6m (4q)',
    sentidos: 'percepção às cegas',
    tesouro: 'Nenhum',
    atributos: { for: 2, des: 0, con: 3, int: -2, sab: 7, car: 3 },
    attributes: { pv: { value: 30, max: 30 }, pm: { value: 0, max: 0 }, defesa: { value: 20 }, cd: 15 },
    pericias: { inic: 2, perc: 6, fort: 12, refl: 1, vont: 5, luta: 10 },
    resistencias: { rdGeral: 5, vulnerabilidadesDano: ['fogo'] },
    rd: '5',
    resistenciasTexto: 'Imunidade a sentidos; natureza vegetal; redução de dano 5; vulnerabilidade a fogo',
    items: [
      makeAttack('ghaAv03LinhoA100', { name: 'Mordida Vegetal', img: IC.mordida, dano: '1d12+6', tipoDano: 'perfuracao', ataques: 2 }),
      makePower('ghaAv03LinhoP100', { name: 'Natureza Vegetal', img: IC.baluarte, execucao: 'passive', description: 'Imune a atordoamento e metamorfose; afetado por efeitos contra plantas monstruosas (Fortitude evita magias sem resistência).' }),
      makePower('ghaAv03LinhoP200', { name: 'Pólen Venenoso', img: IC.veneno, execucao: 'action', description: 'Alvos adjacentes perdem 1d12 PV por veneno e ficam enjoados 1 rodada (Fortitude CD 15 metade e evita). Recarga (movimento).', formulaDano: '1d12', tipoDano: 'veneno', resPericia: 'fort', cd: 15 })
    ]
  }));

  list.push(toNpcEntry('ghaAv03Quimer080', 'quimera-fenix.png', {
    name: 'Quimera (Liga da Fênix)',
    nd: '8',
    cd: 26,
    tipoMonstro: 'mon',
    tamanho: 'gra',
    deslocamento: '9m (6q), voo 12m (8q)',
    sentidos: 'faro, visão no escuro',
    tesouro: 'Padrão',
    atributos: { for: 2, des: 0, con: 3, int: -2, sab: 7, car: 3 },
    attributes: { pv: { value: 333, max: 333 }, pm: { value: 0, max: 0 }, defesa: { value: 33 }, cd: 26 },
    pericias: { inic: 7, perc: 10, fort: 21, refl: 15, vont: 8, luta: 26 },
    items: [
      makeAttack('ghaAv03QuimA0100', { name: 'Mordidas (Três Cabeças)', img: IC.mordida, dano: '3d8+7', tipoDano: 'perfuracao', ataques: 3 }),
      makeAttack('ghaAv03QuimA0200', { name: 'Cascos', img: IC.atropelar, dano: '2d6+10', tipoDano: 'impacto' }),
      makeAttack('ghaAv03QuimA0300', { name: 'Cauda Ofídica', img: IC.veneno, dano: '1d4', tipoDano: 'perfuracao' }),
      makePower('ghaAv03QuimP0100', { name: 'Asas de Abutre', img: IC.bote, execucao: 'passive', description: 'Percebe o oponente com menor PV e ganha +6m de deslocamento de voo na direção dele.' }),
      makePower('ghaAv03QuimP0200', { name: 'Cavalgada', img: IC.atropelar, execucao: 'full', description: 'Investida atravessando espaços de criaturas menores; caídas (Reflexos CD 26 evita).', resPericia: 'refl', cd: 26 }),
      makePower('ghaAv03QuimP0300', { name: 'Mente Tripla & Três Cabeças', img: IC.comandar, execucao: 'passive', description: 'Rola 3 dados em Percepção/Vontade. Cabeças: Bode (marrada impacto, arremessa Fort CD 26), Cão (Fort CD 25 fúria), Leão (Agarrar livre +28).' }),
      makePower('ghaAv03QuimP0400', { name: 'Veneno & Obediente', img: IC.veneno, execucao: 'passive', description: 'Cauda causa 1d12 PV/rodada por 3 rodadas (Fortitude CD 25 reduz para 1 rodada). Obedece à Liga da Fênix.', resPericia: 'fort', cd: 25 })
    ]
  }));

  list.push(toNpcEntry('ghaAv03Serpe0080', 'serpe-ancia.png', {
    name: 'Serpe Anciã de Duas Cabeças',
    nd: '8',
    cd: 26,
    tipoMonstro: 'mon',
    tamanho: 'gra',
    deslocamento: '9m (6q), voo 18m (12q)',
    sentidos: 'faro, visão no escuro',
    tesouro: '2d4 doses de peçonha concentrada (CD 23)',
    atributos: { for: 7, des: 1, con: 6, int: -2, sab: 1, car: -1 },
    attributes: { pv: { value: 300, max: 300 }, pm: { value: 0, max: 0 }, defesa: { value: 30 }, cd: 26 },
    pericias: { inic: 8, perc: 7, fort: 14, refl: 20, vont: 7, luta: 24 },
    items: [
      makeAttack('ghaAv03SerpAt100', { name: 'Mordida', img: IC.mordida, dano: '3d6+15', tipoDano: 'perfuracao' }),
      makeAttack('ghaAv03SerpAt200', { name: 'Ferrão Peçonhento', img: IC.veneno, dano: '2d12+15', tipoDano: 'perfuracao' }),
      makePower('ghaAv03SerpPo100', { name: 'Agarrar Aprimorado & Duas Mentes', img: IC.agarrar, execucao: 'passive', description: 'Agarrar livre (+29) na mordida; faz 1 ação padrão adicional/rodada e rola 2 dados em Vontade.' }),
      makePower('ghaAv03SerpPo200', { name: 'Jato de Podridão', img: IC.veneno, execucao: 'action', description: 'Linha 18m ignora imunidade e causa 6d12 de perda de PV (Fortitude CD 26 metade). Recarga (movimento).', formulaDano: '6d12', tipoDano: 'perda', resPericia: 'fort', cd: 26 }),
      makePower('ghaAv03SerpPo300', { name: 'Veneno (Peçonha Anciã)', img: IC.veneno, execucao: 'passive', description: 'Perde 3d12 PV/rodada por 3 rodadas ignorando imunidade (Fortitude CD 26 reduz para 1 rodada).', resPericia: 'fort', cd: 26 })
    ]
  }));

  list.push(toNpcEntry('ghaAv03Verme1800', 'verme-da-areia.png', {
    name: 'Verme da Areia (Só Aventuras)',
    nd: '18',
    cd: 45,
    tipoMonstro: 'mon',
    tamanho: 'col',
    deslocamento: '15m (10q), escavação 18m (12q)',
    sentidos: 'faro, percepção às cegas',
    tesouro: 'Padrão',
    atributos: { for: 7, des: 3, con: 5, int: -5, sab: 3, car: -4 },
    attributes: { pv: { value: 1350, max: 1350 }, pm: { value: 0, max: 0 }, defesa: { value: 57 }, cd: 45 },
    pericias: { inic: 23, perc: 20, fort: 33, refl: 26, vont: 19, furt: 23, luta: 50 },
    resistencias: { rdGeral: 15, ic: ['caido', 'encantamento'] },
    rd: '15',
    resistenciasTexto: 'Imunidade a caído e encantamento; redução de dano 15',
    items: [
      makeAttack('ghaAv03VermAt100', { name: 'Mordida Colossal', img: IC.mordida, dano: '17d12+100', tipoDano: 'perfuracao' }),
      makePower('ghaAv03VermP1000', { name: 'Agarrar Aprimorado & Engolir', img: IC.engolir, execucao: 'action', description: 'Agarra livre (+60); engolido sofre 10d6+70 de impacto/turno (escapa causando 200 dano, Def 25, RD 0).', formulaDano: '10d6+70', tipoDano: 'impacto' }),
      makePower('ghaAv03VermP2000', { name: 'Bote Subterrâneo', img: IC.bote, execucao: 'action', description: 'Irrompe do solo causando 10d12 de impacto em quadrado de 3m de raio e arremessando 1d4x1,5m (Fortitude CD 45 metade e evita arremesso).', formulaDano: '10d12', tipoDano: 'impacto', resPericia: 'fort', cd: 45 })
    ]
  }));

  list.push(toNpcEntry('ghaAv03Turba0200', 'turba-enfurecida.png', {
    name: 'Turba (Só Aventuras)',
    nd: '2',
    tipoMonstro: 'hum',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'visão comum',
    tesouro: 'Metade',
    atributos: { for: 1, des: 1, con: 1, int: 0, sab: 1, car: -1 },
    attributes: { pv: { value: 17, max: 17 }, pm: { value: 0, max: 0 }, defesa: { value: 19 } },
    pericias: { inic: 10, perc: 12, fort: 7, refl: 14, vont: 3, atle: 10, luta: 13, pont: 13 },
    resistencias: { vulnerabilidadesDano: ['area'] },
    resistenciasTexto: 'Bando (vulnerável a dano de área)',
    items: [
      makeAttack('ghaAv03TurbAt100', { name: '[Bando] Arma Simples (CaC)', img: IC.pancada, dano: '1d4+4', tipoDano: 'impacto', periciaAtaque: 'luta', proposito: 'corpo-a-corpo' }),
      makeAttack('ghaAv03TurbAt200', { name: '[Bando] Arma Simples (Distância)', img: IC.adaga, dano: '1d4+4', tipoDano: 'perfuracao', periciaAtaque: 'pont', alcance: 'short', proposito: 'disparo' }),
      makePower('ghaAv03TurbPo100', { name: 'Bando', img: IC.comandar, execucao: 'passive', description: 'Exceder Defesa por 10+ dobra dano; errar causa metade; imune a manobras e efeitos de alvo único sem dano.' })
    ]
  }));

  list.push(toNpcEntry('ghaAv03Pelot0300', 'pelotao-ghanor.png', {
    name: 'Pelotão (Só Aventuras)',
    nd: '3',
    tipoMonstro: 'hum',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'visão comum',
    tesouro: 'Padrão',
    atributos: { for: 2, des: 2, con: 2, int: 1, sab: 1, car: -1 },
    attributes: { pv: { value: 25, max: 25 }, pm: { value: 0, max: 0 }, defesa: { value: 20 } },
    pericias: { inic: 12, perc: 14, fort: 9, refl: 14, vont: 4, atle: 14, luta: 16, pont: 16 },
    resistencias: { vulnerabilidadesDano: ['area'] },
    resistenciasTexto: 'Bando (vulnerável a dano de área)',
    items: [
      makeAttack('ghaAv03PeloAt100', { name: '[Bando] Arma Marcial (CaC)', img: IC.espadaLonga, dano: '2d6+10', tipoDano: 'corte', periciaAtaque: 'luta', proposito: 'corpo-a-corpo' }),
      makeAttack('ghaAv03PeloAt200', { name: '[Bando] Arma Marcial (Distância)', img: IC.espadaCurta, dano: '2d6+10', tipoDano: 'perfuracao', periciaAtaque: 'pont', alcance: 'short', proposito: 'disparo' }),
      makePower('ghaAv03PeloPo100', { name: 'Bando', img: IC.comandar, execucao: 'passive', description: 'Exceder Defesa por 10+ dobra dano; errar causa metade; imune a manobras e efeitos de alvo único sem dano.' })
    ]
  }));

  // 5 PERIGOS COMPLEXOS
  list.push(toHazardEntry('ghaAvHazAvalanch', {
    name: 'Avalanche (Perigo Complexo ND 2)',
    nd: '2',
    img: IC.avalanche,
    goal: 'Escapar da avalanche em 5 rodadas e alcançar a Caverna do Troll.',
    effects: '<p>O grupo tem 5 rodadas. Ao final da 5ª rodada: até 2 sucessos = 8d6 impacto e soterrado (1d6/turno; Força CD 20 solta); 3–4 sucessos = 4d6 impacto; 5+ sucessos = ileso. Sobrevivência CD 15 concede 1 ação adicional na 1ª rodada.</p>',
    actions: '<ul><li><strong>Correr (Atletismo CD 15):</strong> +2 sucessos se passar por 10+ ou 20 natural (pode usar Cavalgar montado).</li><li><strong>Carregar Outro (Atletismo CD 20):</strong> 1 sucesso para si e 1 para aliado próximo.</li><li><strong>Procurar Caminho (Percepção CD 15):</strong> +5 em Correr e Carregar Outro durante todo o perigo.</li></ul>'
  }));

  list.push(toHazardEntry('ghaAvHazForteND4', {
    name: 'Construir o Forte (Perigo Complexo ND 4)',
    nd: '4',
    img: IC.baluarte,
    goal: 'Acumular 6 sucessos (pelo menos 1 em Construir) antes de 3 falhas do grupo.',
    effects: '<p>Falha por 5+ deixa o personagem fraco e frustrado (ou debilitado e esmorecido na segunda falha). Acumular 3 falhas reduz os recrutas disponíveis na Companhia do Tordo.</p>',
    actions: '<ul><li><strong>Cavar (Fortitude CD 20)</strong></li><li><strong>Construir (Fortitude CD 25 ou Ofício CD 20)</strong> — obrigatório ao menos 1 sucesso</li><li><strong>Cortar Árvores (Luta CD 20)</strong></li><li><strong>Geomancia (Misticismo CD 20)</strong></li><li><strong>Reconhecer Terreno (Sobrevivência/Investigação CD 20 ou Guerra CD 15)</strong></li><li><strong>Vigiar (Percepção CD 20)</strong></li><li><strong>Transportar (Atletismo CD 20)</strong></li></ul>'
  }));

  list.push(toHazardEntry('ghaAvHazFogoCe08', {
    name: 'Fogo Celestial (Perigo Complexo ND 8)',
    nd: '8',
    img: IC.chamas,
    goal: 'Sobreviver 2d4+1 rodadas navegando através do espírito de chamas cerúleas antes que o navio seja destruído.',
    effects: '<p>Visão inicial exige Vontade CD 25 (abalado). A cada rodada: falha faz embarcação e tripulação perderem 6d6 PV; sucesso reduz para 3d6 PV. 3 falhas destroem o navio.</p>',
    actions: '<ul><li><strong>Navegar (Ofício marinheiro CD 25, 1/cena):</strong> reduz duração em 1 rodada.</li><li><strong>Rezar (Religião CD 25, 1/cena):</strong> reduz duração em 1 rodada.</li><li><strong>Estudar (Misticismo CD 25):</strong> revela que gastar 14 PM com Bola de Fogo (ou similar) consome o ar e apaga o Fogo Celestial.</li><li><strong>Ajudar (variável):</strong> auxilia Navegar ou Rezar.</li></ul>'
  }));

  list.push(toHazardEntry('ghaAvHazEsqual07', {
    name: 'Tempestade de Esqualos (Perigo Complexo ND 7)',
    nd: '7',
    img: IC.orbeTempestade,
    goal: 'Sobreviver por 1d6+6 rodadas à tormenta de tubarões no Mar Tempestuoso.',
    effects: '<p>No início do turno, Reflexos CD 20+1d10: falha causa 4d6 impacto + 8d6 perfuração (falha por 10+ derruba no mar, onde falha automaticamente nas próximas rodadas).</p>',
    actions: '<ul><li><strong>Esconder-se (sem teste):</strong> desce ao convés inferior; CD fixa em 20 e sem risco de cair no mar, mas não pode navegar.</li><li><strong>Ajudar (variável):</strong> auxilia testes de Ofício (marinheiro) ou Religião.</li></ul>'
  }));

  list.push(toHazardEntry('ghaAvHazQuatrM07', {
    name: 'Jornada pelos Quatro Mares (Perigo Complexo ND 7)',
    nd: '7',
    img: IC.mar,
    goal: 'O capitão precisa acumular 3 sucessos em Navegar para atravessar um dos Quatro Mares.',
    effects: '<p>Cada falha faz todos perderem 4d6 PV de desgaste (só curável 1 dia após o fim da viagem). 3 falhas do capitão reduzem PM máximos em –1/nível até o fim da aventura.</p>',
    actions: '<ul><li><strong>Navegar (Ofício marinheiro):</strong> enfrenta Icebergs, Rjuvkingues, Morsas, Bonança, Nevoeiro, Sargaços, Harpias, Serpente Marinha ou Tempestade conforme tabela do mar.</li></ul>'
  }));

  return list;
}

function toItemEntry(doc, rawEffects = []) {
  const clean = { ...doc, _stats: statsHeader, folder: null };
  const subEntries = rawEffects.map(raw => {
    const eff = buildActiveEffect({
      id: raw._id,
      name: raw.name,
      img: clean.img,
      origin: `Item.${clean._id}`,
      changes: raw.changes || []
    });
    return { key: `!items.effects!${clean._id}.${eff._id}`, val: eff };
  });
  clean.effects = subEntries.map(s => s.val._id);
  return { root: clean, subEntries };
}

function buildWeapons() {
  const list = [];

  const misericordia = buildWeaponItem({
    name: 'A Misericórdia de São Bernardo',
    img: IC.adaga,
    dano: '1d4',
    tipoDano: 'perfuracao',
    criticoMargem: 17,
    criticoMultiplicador: 2,
    alcance: 'short',
    empunhadura: 'leve',
    proposito: 'arremesso',
    proficiencia: 'simples',
    espacos: 1,
    preco: 1500,
    source: SOURCE_REF,
    description: '<p>Adaga pungente e precisa presenteada por São Bernardo. Na primeira vez que você realiza um ataque com esta arma, o ataque é feito como ação livre e é um acerto crítico automático.</p>'
  });
  misericordia._id = 'ghaAvWpMiseric01';
  list.push(toItemEntry(misericordia));

  const paradoxo = buildWeaponItem({
    name: 'Paradoxo (Adaga-Montante)',
    img: IC.espadaSortuda,
    dano: '1d8',
    tipoDano: 'corte',
    danoExtra: '1d6',
    tipoDanoExtra: 'fogo',
    criticoMargem: 19,
    criticoMultiplicador: 2,
    alcance: 'short',
    empunhadura: 'uma',
    proposito: 'arremesso',
    proficiencia: 'marcial',
    espacos: 1,
    preco: 3000,
    source: SOURCE_REF,
    description: '<p>Arma mágica de Makrônanos (arremessável, discreta, ligeira). Causa +1d6 de dano: resultado ímpar aplica dano de fogo e deixa <em>em chamas</em>; resultado par aplica dano de frio e deixa <em>lento</em>.</p>'
  });
  paradoxo._id = 'ghaAvWpParadox01';
  list.push(toItemEntry(paradoxo));

  const pactifice = buildWeaponItem({
    name: 'Pactífice',
    img: IC.floreteFugaz,
    dano: '1d6',
    tipoDano: 'perfuracao',
    criticoMargem: 17,
    criticoMultiplicador: 2,
    empunhadura: 'uma',
    proposito: 'corpo-a-corpo',
    proficiencia: 'marcial',
    espacos: 1,
    preco: 40000,
    source: SOURCE_REF,
    description: '<p>Florete mágico equilibrado e harmonizado da família Medius (+3 ataque e dano). Um membro dos Medius sempre sente sua direção e pode invocar a fúria do kraken contra navios inimigos (1/estação). Valor: 40.000 PP.</p>'
  });
  pactifice._id = 'ghaAvWpPactifi01';
  list.push(toItemEntry(pactifice));

  const harmonia = buildWeaponItem({
    name: 'Harmonia Marcial',
    img: IC.espadaBastarda,
    dano: '1d10',
    tipoDano: 'corte',
    criticoMargem: 18,
    criticoMultiplicador: 2,
    empunhadura: 'uma',
    proposito: 'corpo-a-corpo',
    proficiencia: 'exotica',
    espacos: 1,
    preco: 6000,
    source: SOURCE_REF,
    description: '<p>Espada bastarda pungente, equilibrada e harmonizada pertencente originalmente a Sir Summac, resgatável em Rjuven via escambo com trajes zibreneses.</p>'
  });
  harmonia._id = 'ghaAvWpHarmoni01';
  list.push(toItemEntry(harmonia));

  return list;
}

function buildEquipments() {
  const list = [];

  const sino = buildItem({
    name: 'O Sino de Býtovenn',
    type: 'equipamento',
    img: IC.simbolo,
    description: '<p>Sino de igreja em cobre (5 espaços). Com ação completa e 2 PM: (1) espíritos/mortos-vivos não santos em alcance curto sofrem 2d8+2 de essência (Von CD Sab metade); (2) construtos e objetos recuperam 2d8+2 PV; ou (3) conjura <em>Companheiro Fiel</em> invocando aspecto de São Bernardo (perde magia após o fim).</p>',
    system: { tipo: 'acessorio', espacos: 5, preco: 2000, source: SOURCE_REF, ativacao: { execucao: 'full', custo: 2 }, rolls: [{ name: 'Essência / Cura', key: 'dano0', type: 'dano', parts: [['2d8+2', 'essencia', '']] }] }
  });
  sino._id = 'ghaAvEqSinoByt01';
  list.push(toItemEntry(sino));

  const giornea = buildItem({
    name: 'Giornea Prieno',
    type: 'equipamento',
    img: IC.vesteSeda,
    description: '<p>Túnica de seda de besouro de fogo acompanhada de barrete e capa à prova de fogo. Fornece RD fogo 5, +2 em Reflexos e Enganação, e –2 em Furtividade.</p>',
    system: { tipo: 'traje', espacos: 1, preco: 3000, source: SOURCE_REF }
  });
  giornea._id = 'ghaAvEqGiornea01';
  list.push(toItemEntry(giornea, [{
    _id: 'effGhaGiornea001',
    name: 'Giornea Prieno (RD Fogo 5, +2 Ref/Eng, –2 Furt)',
    changes: [
      { key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: '5', priority: 20 },
      { key: 'system.pericias.refl.bonus', mode: 2, value: '2', priority: 20 },
      { key: 'system.pericias.enga.bonus', mode: 2, value: '2', priority: 20 },
      { key: 'system.pericias.furt.bonus', mode: 2, value: '-2', priority: 20 }
    ]
  }]));

  const zimarra = buildItem({
    name: 'Zimarra Falsteri',
    type: 'equipamento',
    img: IC.mantoCerimonial,
    description: '<p>Traje longo de cendálio com luvas e máscara respiratória de linho. Fornece +5 contra venenos de contato e inaláveis, +2 em Fortitude e Furtividade.</p>',
    system: { tipo: 'traje', espacos: 1, preco: 3000, source: SOURCE_REF }
  });
  zimarra._id = 'ghaAvEqZimarra01';
  list.push(toItemEntry(zimarra, [{
    _id: 'effGhaZimarra001',
    name: 'Zimarra Falsteri (+2 Fort/Furt)',
    changes: [
      { key: 'system.pericias.fort.bonus', mode: 2, value: '2', priority: 20 },
      { key: 'system.pericias.furt.bonus', mode: 2, value: '2', priority: 20 }
    ]
  }]));

  const farsetto = buildArmorItem({
    name: 'Farsetto Mediusano',
    img: IC.mantoCamuflado,
    defesaBonus: 4,
    pda: 0,
    tipoArmor: 'leve',
    espacos: 2,
    preco: 9025,
    source: SOURCE_REF,
    description: '<p>Camisa acolchoada dos Medius com estatísticas de gibão de peles sem penalidade de armadura. Conta como trajes da corte, dá camuflagem leve urbana e +2 em Furtividade e Diplomacia. Valor: 9.025 PP.</p>'
  });
  farsetto._id = 'ghaAvEqFarsett01';
  list.push(toItemEntry(farsetto, [{
    _id: 'effGhaFarsetto01',
    name: 'Farsetto Mediusano (+2 Furt/Dipl)',
    changes: [
      { key: 'system.pericias.furt.bonus', mode: 2, value: '2', priority: 20 },
      { key: 'system.pericias.dipl.bonus', mode: 2, value: '2', priority: 20 }
    ]
  }]));

  const bruneaOuro = buildArmorItem({
    name: 'Brunea Banhada a Ouro (Sir Massimilliann)',
    img: IC.brunea,
    defesaBonus: 5,
    pda: -2,
    tipoArmor: 'pesada',
    espacos: 5,
    preco: 500,
    source: SOURCE_REF,
    description: '<p>Brunea ornamentada encontrada congelada dentro do Cubo de Gelo junto à alabarda atroz, manopla macabra e flauta fantasma de Sir Massimilliann.</p>'
  });
  bruneaOuro._id = 'ghaAvEqBruneaO01';
  list.push(toItemEntry(bruneaOuro));

  return list;
}

function buildPowersAndTattoos() {
  const items = [
    {
      _id: 'ghaAvPwSnuning01',
      name: 'Parceiro: Snúningur, o Soberano do Suíngue',
      img: IC.sortudo,
      description: '<p>Jovem aprendiz de ferreiro e dançarino dos confins de Hallegat. Atua como parceiro coreógrafo, fornecendo <strong>+2 em testes de Acrobacia</strong>.</p>',
      effects: [{ _id: 'effGhaSnunig0001', name: 'Snúningur (+2 Acrobacia)', changes: [{ key: 'system.pericias.acro.bonus', mode: 2, value: '2', priority: 20 }] }]
    },
    {
      _id: 'ghaAvPwNismel010',
      name: 'Parceira: Nismella de Fontine',
      img: IC.espadaBaronial,
      description: '<p>Espadachim zibrenesa devota de São N. Aliando-se aos Prieno: perseguidora veterana e ajudante iniciante (Religião) com <em>Luz</em>, <em>Mapear</em> e <em>Dificultar Detecção</em>. Aliando-se aos Falsteri: médica veterana com <em>Escuridão</em>, <em>Olhos nas Sombras</em> e <em>Manto de Sombras</em> (52 PM, CD 17).</p>'
    },
    {
      _id: 'ghaAvPwTatCapV01',
      name: 'Tatuagem de Marujo: Capão & Varão',
      img: IC.tatuagem,
      description: '<p><strong>Pré-requisito:</strong> Ter atravessado o Mar Ocidental. Você recebe o poder <em>Sortudo</em>; se já o possui, seu custo diminui em –1 PM.</p>'
    },
    {
      _id: 'ghaAvPwTatSerp01',
      name: 'Tatuagem de Marujo: Serpe com Âncora',
      img: IC.tatuagem,
      description: '<p><strong>Pré-requisito:</strong> Ter atravessado o Mar do Norte. Você recebe <strong>RD corte e frio 2</strong> e a CD de sufocamento muda para 10 + 1 por teste anterior.</p>',
      effects: [{
        _id: 'effGhaTatSerp001',
        name: 'Serpe com Âncora (RD Corte/Frio 2)',
        changes: [
          { key: 'system.tracos.resistencias.corte.bonus', mode: 2, value: '2', priority: 20 },
          { key: 'system.tracos.resistencias.frio.bonus', mode: 2, value: '2', priority: 20 }
        ]
      }]
    },
    {
      _id: 'ghaAvPwTatCham01',
      name: 'Tatuagem de Marujo: Santa das Chamas Cerúleas',
      img: IC.tatuagem,
      description: '<p><strong>Pré-requisito:</strong> Ter sobrevivido ao Fogo Celestial no Mar de Sammelen. Recebe o poder <em>Sortudo</em>; se já o possui, escolhe o melhor resultado.</p>'
    },
    {
      _id: 'ghaAvPwTatEsqu01',
      name: 'Tatuagem de Marujo: Tempestade de Esqualos',
      img: IC.tatuagem,
      description: '<p><strong>Pré-requisito:</strong> Ter sobrevivido à Tempestade de Esqualos no Mar Tempestuoso. Concede telepatia em alcance longo e +5 em Diplomacia com seres aquáticos ou anfíbios.</p>'
    },
    {
      _id: 'ghaAvPwTatAndo01',
      name: 'Tatuagem de Marujo: As Andorinhas',
      img: IC.tatuagem,
      description: '<p><strong>Pré-requisito:</strong> Viagem de ida e regresso pela rota Serpentária. Concede +5 em testes contra criaturas com ND menor que o seu nível e 50% de desconto na compra de navios.</p>'
    }
  ];

  return items.map(spec => {
    const pw = buildSpecialPower({
      name: spec.name,
      img: spec.img,
      execucao: 'passive',
      tipo: 'geral',
      source: SOURCE_REF,
      description: spec.description
    });
    pw._id = spec._id;
    return toItemEntry(pw, spec.effects || []);
  });
}

function buildJournal() {
  const journalId = 'pubGhaAvDiario01';
  const pageDefs = [
    {
      _id: 'pubGhaAvPg01Av10',
      name: '1. Introdução & Aventura 1: Matem Meu Monstro!',
      sort: 100000,
      content: `<h2>Matem Meu Monstro! (Nível 1 → 4)</h2>
<p><strong>Vila de Hallegat</strong> (5.120 habitantes) às margens do congelado Rio Atavir sofre com ataques aos rebanhos nos Montes Gêmeos.</p>
<ul>
  <li><strong>Parte 1 — Hallegat:</strong> Banquete de recepção, tavernas (Lanches da Ava) e @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv01IsvedN020]{Isved, a Escalda}.</li>
  <li><strong>Parte 2 — Jornada aos Montes Gêmeos:</strong> Encontros com @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv01AlceuND02]{Alceu, o Alce Furioso}, @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv01MorsaND20]{Morsa-das-Mortes}, @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv01Passaros1]{Os Pássaros}, Ermida de São Bernardo (@UUID[Compendium.compendios-para-t20.pub-gha-av-armas.Item.ghaAvWpMiseric01]{A Misericórdia de São Bernardo}, @UUID[Compendium.compendios-para-t20.pub-gha-av-equipamentos.Item.ghaAvEqSinoByt01]{O Sino de Býtovenn}, Peste Iracunda), chalé de @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv01Makron070]{Makrônanos, o Dissonante} e @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv01Paradox02]{Paradoxo} e @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAvHazAvalanch]{Avalanche (ND 2)}.</li>
  <li><strong>Parte 3 — Caverna do Troll:</strong> Confronto ou pacto com @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv01Lagann030]{Lagann, o Troll Glacial}, @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv01CuboGl020]{Cubo de Gelo} e a aparição espectral de @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv01Massim020]{Sir Massimilliann de Sammelen}.</li>
</ul>`
    },
    {
      _id: 'pubGhaAvPg02Av20',
      name: '2. Aventura 2: A Gárgula, o Feiticeiro e o Bebê',
      sort: 200000,
      content: `<h2>A Gárgula, o Feiticeiro e o Bebê (Nível 4 → 6)</h2>
<p>Ambientada no <strong>Principado de Tyráslia</strong> (1.200 habitantes) e arredores dos Montes Caprinos ao lado da companhia mercenária <em>Companhia do Tordo</em> (Miles Bellator Paralax e Sir Frederic Feralban).</p>
<ul>
  <li><strong>Parte 1 — A Batalha de Lagoalto:</strong> Perigo complexo @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAvHazForteND4]{Construir o Forte (ND 4)} e cenas de retrospectiva.</li>
  <li><strong>Parte 2 — Na Torre de Zamir:</strong> Confronto ou negociação com @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv02Elegas030]{Elegast}, @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv02ZortWt050]{Zort-Wert} e o despertar da @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv02Gargul050]{Gárgula Infernal}.</li>
  <li><strong>Bairro dos Anões & Melhorias Anãs (+9.000 PP):</strong> <em>Fortalecida</em> (+3 Defesa), <em>Letal</em> (ignora RD 10, +1 margem), <em>Robusta</em> (+1d8 dano, +1 multiplicador), <em>Rúnar</em> (RM +3, RD 5 evocação).</li>
</ul>`
    },
    {
      _id: 'pubGhaAvPg03Av30',
      name: '3. Aventura 3: Piratas do Pálido Luar',
      sort: 300000,
      content: `<h2>Piratas do Pálido Luar (Nível 6 → 9)</h2>
<p>O grupo desperta recrutado à força a bordo da galé <em>Medusa da Meia-Luz</em> junto à espadachim-clériga @UUID[Compendium.compendios-para-t20.pub-gha-av-poderes.Item.ghaAvPwNismel010]{Nismella de Fontine}.</p>
<ul>
  <li><strong>Parte 1 — A Caveira de Quaestrix:</strong> Disputas em Zibrene entre a Família Prieno (@UUID[Compendium.compendios-para-t20.pub-gha-av-equipamentos.Item.ghaAvEqGiornea01]{Giornea Prieno}, @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv03Besour020]{Besouro de Fogo}) e a Família Falsteri (@UUID[Compendium.compendios-para-t20.pub-gha-av-equipamentos.Item.ghaAvEqZimarra01]{Zimarra Falsteri}, @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv03LinhoC010]{Linho Carnívoro}).</li>
  <li><strong>Parte 2 — A Serpentária:</strong> @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv03DomUmb060]{Dom Úmbrio Medius IV}, @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAvHazFogoCe08]{Fogo Celestial (ND 8)}, @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAvHazEsqual07]{Tempestade de Esqualos (ND 7)}, @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv03Falang080]{Falange Espectral}, @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv03Harpia010]{Harpia}.</li>
  <li><strong>Parte 3 — Confederação dos Mercadores:</strong> Arena com @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv03Quimer080]{Quimera}, além de @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv03Serpe0080]{Serpe Anciã de Duas Cabeças} e @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv03Verme1800]{Verme da Areia (ND 18)}.</li>
</ul>`
    },
    {
      _id: 'pubGhaAvPg04Nav0',
      name: '4. Embarcações, Melhorias Navais & Os Quatro Mares',
      sort: 400000,
      content: `<h2>Embarcações de Ghanor (p. 95–97)</h2>
<ul>
  <li><strong>Bote (50 PP):</strong> Grande, trip. 1/4, flutuar 3m, Def 10, PV 50, RD 5.</li>
  <li><strong>Drácar (15.000 PP):</strong> Enorme, trip. 5/30, flutuar 9m, Def 15, PV 250, RD 5; inimigos ficam abalados.</li>
  <li><strong>Jangada (1.000 PP):</strong> Grande, trip. 1/6, flutuar 6m, Def 13, PV 70, RD 5.</li>
  <li><strong>Galé Ghanoriana (35.000 PP):</strong> Enorme, trip. 5/50, flutuar 9m, Def 20, PV 300, RD 10, 4 balistas.</li>
  <li><strong>Monomastro Mercante (3.000 PP):</strong> Enorme, trip. 1/10, flutuar 6m, Def 15, PV 120, RD 5.</li>
  <li><strong>Osseiro (50.000 PP):</strong> Enorme, trip. 4/20, flutuar 18m, Def 20, PV 200, RD 5, aríete (+2 em Ofício marinheiro).</li>
  <li><strong>Trirreme Tempestuoso (5.000 PP):</strong> Enorme, trip. 5/40, flutuar 9m, Def 15, PV 250, RD 5, aríete.</li>
  <li><strong>Veleiro Zibrenês (16.000 PP):</strong> Enorme, trip. 5/40, flutuar 9m, Def 15, PV 220, RD 5, 1 balista.</li>
</ul>
<p><strong>Perigo de Viagem:</strong> @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAvHazQuatrM07]{Jornada pelos Quatro Mares (ND 7)}.</p>`
    },
    {
      _id: 'pubGhaAvPg05Por0',
      name: '5. Tatuagens de Marujo & Portos dos Três Irmãos',
      sort: 500000,
      content: `<h2>Tatuagens de Marujo & Portos (p. 97–102)</h2>
<p>Recitar o batismo de Santa Hermínia dos Pescadores (escolhendo o nome de um peixe) e cruzar os mares libera as insígnias em <code>pub-gha-av-poderes</code>.</p>
<ul>
  <li><strong>Trondjen (12.560 hab.):</strong> O Farol do demônio (frasco vermelho) e Pescaria de Fim de Semana (@UUID[Compendium.compendios-para-t20.pub-gha-av-tabelas.RollTable.pubGhaAvTabPesca]{Tabela de Pescaria}).</li>
  <li><strong>Porto Branco (23.000 hab.):</strong> Basílica e Gabinete do Irmão Cicatriz (loja de deodands).</li>
  <li><strong>Valhacouto de Òcceania (8.150 hab.):</strong> Jogos de Enganação no cemitério de navios.</li>
  <li><strong>Rjuven (32.000 hab.):</strong> Branmir das Runas (+1 Vontade permanente), A Serpe Esmeralda e escambo por @UUID[Compendium.compendios-para-t20.pub-gha-av-armas.Item.ghaAvWpHarmoni01]{Harmonia Marcial}.</li>
</ul>`
    },
    {
      _id: 'pubGhaAvPg06Ban0',
      name: '6. Regras de Bando: Turbas & Pelotões (p. 110)',
      sort: 600000,
      content: `<h2>Turbas & Pelotões (p. 110)</h2>
<p>Regras para acelerar combates massivos:</p>
<ul>
  <li>Exceder a Defesa do alvo por <strong>10 ou mais</strong> dobra o dano; errar causa <strong>metade do dano</strong>.</li>
  <li>Imune a manobras de combate e efeitos de alvo único sem dano; <strong>vulnerável a dano de área (+50%)</strong>; <em>Trespassar</em> permite 1 ataque extra por turno.</li>
  <li>Fichas prontas: @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv03Turba0200]{Turba (ND 2)} e @UUID[Compendium.compendios-para-t20.pub-gha-av-ameacas.Actor.ghaAv03Pelot0300]{Pelotão (ND 3)}.</li>
</ul>`
    }
  ];

  const pages = pageDefs.map(p => ({
    _id: p._id,
    name: p.name,
    type: 'text',
    sort: p.sort,
    ownership: { default: -1 },
    text: { format: 1, content: p.content },
    _stats: statsHeader
  }));

  return {
    root: {
      _id: journalId,
      name: 'A Lenda de Ghanor — Só Aventuras (Guia & Aventuras Completas)',
      img: IC.diario,
      folder: null,
      ownership: { default: -1 },
      pages: pages.map(p => p._id),
      _stats: statsHeader
    },
    subEntries: pages.map(p => ({ key: `!journal.pages!${journalId}.${p._id}`, val: p }))
  };
}

function buildTables() {
  const mkRes = (id, range, text, img = IC.tabela) => ({
    _id: id,
    type: 'text',
    weight: 1,
    range,
    drawn: false,
    name: text.replace(/<[^>]+>/g, '').slice(0, 80),
    description: text,
    documentCollection: '',
    documentId: '',
    img,
    flags: {},
    _stats: statsHeader
  });

  return [
    {
      root: {
        _id: 'pubGhaAvTabPesca',
        name: 'Pescaria em Trondjen — Tamanho e Efeito (Só Aventuras)',
        img: IC.mar,
        folder: null,
        description: '<p>Teste de sorte com 1d20 durante a pescaria no fiorde de Trondjen (p. 101).</p>',
        formula: '1d20',
        replacement: true,
        displayRoll: true,
        results: ['pubGhaT1R0000001', 'pubGhaT1R0000002', 'pubGhaT1R0000003', 'pubGhaT1R0000004', 'pubGhaT1R0000005'],
        _stats: statsHeader
      },
      results: [
        mkRes('pubGhaT1R0000001', [1, 1], 'Faneca (Minúsculo): decepcionante! Fica frustrado até o fim da próxima cena.'),
        mkRes('pubGhaT1R0000002', [2, 10], 'Bacalhau do Norte (Pequeno): rende sopa (+1 PM por nível na próxima noite de sono).'),
        mkRes('pubGhaT1R0000003', [11, 16], 'Halibute (Médio): peixão ideal para um verdadeiro banquete.'),
        mkRes('pubGhaT1R0000004', [17, 19], 'Cação Milenar (Grande): se devolvido à água após gyotaku, concede +1 PM permanente!'),
        mkRes('pubGhaT1R0000005', [20, 20], 'Monstro! Pescou uma criatura aleatória da tabela de encontros por ND.')
      ]
    },
    {
      root: {
        _id: 'pubGhaAvTabAnas1',
        name: 'Melhorias de Ferreiros Anões de Tyráslia (Só Aventuras)',
        img: IC.marteloDoherimm,
        folder: null,
        description: '<p>Melhorias especiais forjadas no Bairro dos Anões de Tyráslia (+9.000 PP, p. 68).</p>',
        formula: '1d4',
        replacement: true,
        displayRoll: true,
        results: ['pubGhaT2R0000001', 'pubGhaT2R0000002', 'pubGhaT2R0000003', 'pubGhaT2R0000004'],
        _stats: statsHeader
      },
      results: [
        mkRes('pubGhaT2R0000001', [1, 1], 'Fortalecida (armadura e escudo): +3 na Defesa.'),
        mkRes('pubGhaT2R0000002', [2, 2], 'Letal (arma): ignora até 10 pontos de RD, +1 na margem de ameaça.'),
        mkRes('pubGhaT2R0000003', [3, 3], 'Robusta (arma): +1d8 pontos de dano, +1 no multiplicador de crítico.'),
        mkRes('pubGhaT2R0000004', [4, 4], 'Rúnar (armadura e escudo): resistência a magia +3 e RD 5 contra magias de evocação.')
      ]
    },
    {
      root: {
        _id: 'pubGhaAvTabMares',
        name: 'Singrando a Serpentária — Eventos dos Quatro Mares',
        img: IC.orbeTempestade,
        folder: null,
        description: '<p>Encontros marítimos nos mares do Norte, Sammelen e Tempestuoso (p. 96–97).</p>',
        formula: '1d6',
        replacement: true,
        displayRoll: true,
        results: ['pubGhaT3R0000001', 'pubGhaT3R0000002', 'pubGhaT3R0000003', 'pubGhaT3R0000004', 'pubGhaT3R0000005', 'pubGhaT3R0000006'],
        _stats: statsHeader
      },
      results: [
        mkRes('pubGhaT3R0000001', [1, 1], 'Mar do Norte — Iceberg (Ofício marinheiro CD 20 ou 8d6 impacto no navio) ou Rjuvkingues em drácar.'),
        mkRes('pubGhaT3R0000002', [2, 2], 'Mar do Norte — Ataque de 1d4+2 Morsas-das-Mortes.'),
        mkRes('pubGhaT3R0000003', [3, 3], 'Mar de Sammelen — Bonança (+1d4 dias) ou Nevoeiro (8d6 impacto).'),
        mkRes('pubGhaT3R0000004', [4, 4], 'Mar de Sammelen — Sargaços (3 testes CD 10 +5/teste ou encalha 2d6 dias).'),
        mkRes('pubGhaT3R0000005', [5, 5], 'Mar Tempestuoso — Revoada de 1d4+2 Harpias + 1 líder ou Serpente Marinha.'),
        mkRes('pubGhaT3R0000006', [6, 6], 'Mar Tempestuoso — Temporal de 12 rodadas (Ofício marinheiro CD 15 +2/teste; 3 falhas afundam).')
      ]
    }
  ];
}

async function run() {
  console.log('================================================================================');
  console.log('📖 PROCESSANDO PUBLICAÇÃO #4 (T20_valido): A LENDA DE GHANOR — SÓ AVENTURAS');
  console.log('================================================================================');

  const actors = buildActors();
  const weapons = buildWeapons();
  const equipments = buildEquipments();
  const powers = buildPowersAndTattoos();
  const journal = buildJournal();
  const tables = buildTables().map(t => ({
    root: t.root,
    subEntries: t.results.map(r => ({ key: `!tables.results!${t.root._id}.${r._id}`, val: r }))
  }));

  await commitHierarchicalAndPurgeLegacy({
    packsToWrite: [
      { absPath: path.join(PUB_PACKS_DIR, 'pub-gha-av-ameacas'), type: 'Actor', entries: actors },
      { absPath: path.join(PUB_PACKS_DIR, 'pub-gha-av-armas'), type: 'Item', entries: weapons },
      { absPath: path.join(PUB_PACKS_DIR, 'pub-gha-av-equipamentos'), type: 'Item', entries: equipments },
      { absPath: path.join(PUB_PACKS_DIR, 'pub-gha-av-poderes'), type: 'Item', entries: powers },
      { absPath: path.join(PUB_PACKS_DIR, 'pub-gha-av-diarios'), type: 'JournalEntry', entries: [journal] },
      { absPath: path.join(PUB_PACKS_DIR, 'pub-gha-av-tabelas'), type: 'RollTable', entries: tables }
    ],
    legacyPurges: [],
    uuidMap: new Map()
  });

  console.log(`✓ Gravados ${actors.length} atores/perigos, ${weapons.length} armas, ${equipments.length} equipamentos, ${powers.length} poderes/tatuagens, 1 diário (6 págs) e ${tables.length} tabelas.`);
}

run().catch(err => {
  console.error('❌ Erro fatal na injeção PUB-GHANOR-SO-AVENTURAS:', err);
  process.exit(1);
});
