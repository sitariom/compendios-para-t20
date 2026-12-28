#!/usr/bin/env node
/**
 * Devoções, Crenças & Objetivos e Obrigações & Restrições dos 20 Deuses Maiores
 * — PUB-LIVRO-BASICO (Tormenta 20 — Livro Básico JdA, pp. 96–105; PDF pp. 102–111)
 *
 * Total: 60 itens standalone `Item:poder` (`tipo: 'geral'`, `subtipo: 'geral'`,
 * `execucao: 'passive'`, `custo: 0`, `chatFlavor: ''`, zero `icons/svg/*`):
 *  - 20 `Devoção: <Deus>`                 -> ['Geral', 'Geral', 'Devoções', 'Deuses Maiores']
 *  - 20 `Crenças & Objetivos: <Deus>`     -> ['Geral', 'Geral', 'Devoções', 'Crenças & Objetivos']
 *  - 20 `Obrigações & Restrições: <Deus>` -> ['Geral', 'Geral', 'Devoções', 'Obrigações & Restrições']
 */

const { makePowerEntry, safeIcon } = require('./helpers');

const DEITY_ICONS = {
  Aharadak: 'systems/tormenta20/icons/poderes/concedidos-tormenta.webp',
  Allihanna: 'systems/tormenta20/icons/poderes/concedidos-natureza.webp',
  Arsenal: 'systems/tormenta20/icons/poderes/concedidos-guerra.webp',
  Azgher: 'systems/tormenta20/icons/poderes/concedidos-deus-sol.webp',
  Hyninn: 'systems/tormenta20/icons/poderes/concedidos-trapaca.webp',
  Kallyadranoch: 'systems/tormenta20/icons/poderes/concedidos-dragoes.webp',
  Khalmyr: 'systems/tormenta20/icons/poderes/concedidos-justica.webp',
  Lena: 'systems/tormenta20/icons/poderes/concedidos-vida.webp',
  'Lin-Wu': 'systems/tormenta20/icons/poderes/concedidos-samurai.webp',
  Marah: 'systems/tormenta20/icons/poderes/concedidos-paz.webp',
  Megalokk: 'systems/tormenta20/icons/poderes/concedidos-monstros.webp',
  Nimb: 'systems/tormenta20/icons/poderes/concedidos-sorte.webp',
  Oceano: 'systems/tormenta20/icons/poderes/concedidos-mares.webp',
  Sszzaas: 'systems/tormenta20/icons/poderes/concedidos-traicao.webp',
  'Tanna-Toh': 'systems/tormenta20/icons/poderes/concedidos.webp',
  Tenebra: 'systems/tormenta20/icons/poderes/concedidos-trevas.webp',
  Thwor: 'systems/tormenta20/icons/poderes/concedidos-goblinoides.webp',
  Thyatis: 'systems/tormenta20/icons/poderes/concedidos-ressurreicao.webp',
  Valkaria: 'systems/tormenta20/icons/poderes/concedidos-ambicao.webp',
  Wynna: 'systems/tormenta20/icons/poderes/concedidos-magia.webp'
};

const DEFAULT_WEBP = 'systems/tormenta20/icons/poderes/concedidos.webp';

function deityIcon(name) {
  return safeIcon(DEITY_ICONS[name], DEFAULT_WEBP);
}

const DEUSES_LB = [
  {
    name: 'Aharadak',
    page: 96,
    intro: 'Outrora um dos terríveis Lordes da Tormenta, esta aberração monstruosa ambicionava o grande poder divino oferecido pelos devotos de Arton. Após anos liderando seu próprio culto profano, Aharadak matou Tauron, o Deus da Força, e ascendeu como o novo e macabro Deus da Tormenta. Agora ocupando uma posição importante no Panteão, os invasores lefeu avançam mais uma etapa em seus planos para corromper Arton. Apenas os devotos mais depravados ousam cultuar esta divindade de escatologia e sadismo.',
    crencas: 'Reverenciar a Tormenta, apregoar a inevitabilidade de sua chegada ao mundo. Praticar a devassidão e a perversão. Deturpar tudo que é correto, desfigurar tudo que é normal. Abraçar a agonia, crueldade e loucura.',
    simbolo: 'Um olho macabro de pupila vertical e cercado de espinhos.',
    energia: 'Negativa',
    arma: 'Corrente de espinhos.',
    devotos: 'Quaisquer. A Tormenta aceita tudo e todos.',
    poderes: 'Afinidade com a Tormenta, Êxtase da Loucura, Percepção Temporal, Rejeição Divina.',
    obrigacoes: 'Quase todos os cultistas de Aharadak são maníacos insanos, compelidos a praticar os atos mais abomináveis. No entanto, talvez devido à natureza alienígena e incompreensível deste deus, alguns devotos conseguem se resguardar. Preservam sua humanidade, abstendo-se de cometer crimes ou profanações. Ainda assim, o devoto paga um preço. No início de qualquer cena de ação, role 1d6. Com um resultado ímpar, você fica fascinado na primeira rodada, perdido em devaneios sobre a futilidade da vida (mesmo que seja imune a esta condição).'
  },
  {
    name: 'Allihanna',
    page: 97,
    intro: 'A Deusa da Natureza representa a bondade inerente ao mundo natural, a pureza das plantas e animais. Mesmo os animais predadores são considerados puros, inocentes — pois matam apenas para sobreviver, ao contrário dos monstros e seres civilizados. A divindade principal dos druidas, Allihanna também é cultuada por povos bárbaros. Estes veneram faces variadas desta deusa, que pode se manifestar como um majestoso animal (diferente para cada culto) ou uma criatura quimérica de muitas cabeças.',
    crencas: 'Reverenciar os seres da natureza. Proteger a vida selvagem. Promover harmonia entre a natureza e a civilização. Combater monstros, mortos-vivos e outras criaturas que perturbam o equilíbrio natural.',
    simbolo: 'Para bárbaros e outros adoradores de animais, o símbolo corresponde ao respectivo animal. Para outros, uma pequena árvore.',
    energia: 'Positiva',
    arma: 'Bordão.',
    devotos: 'Dahllan, elfos, sílfides, bárbaros, caçadores, druidas.',
    poderes: 'Compreender os Ermos, Dedo Verde, Descanso Natural, Voz da Natureza.',
    obrigacoes: 'Devotos de Allihanna não podem usar armaduras e escudos feitos de metal. Assim, você só pode usar armadura acolchoada, de couro, gibão de peles e escudo leve, ou itens feitos de materiais especiais não metálicos. Devotos de Allihanna não podem descansar em nenhuma comunidade maior que uma aldeia (não perdem seus poderes, mas também não recuperam pontos de vida ou mana). Por isso, sempre preferem o relento a um quarto de estalagem.'
  },
  {
    name: 'Arsenal',
    page: 98,
    intro: 'Outrora um infame clérigo guerreiro, o vilão conhecido apenas como Mestre Arsenal se tornou sumo-sacerdote do violento deus Keenn. No entanto, após uma longa campanha que envolveu a conquista da mais poderosa espada mágica de Arton, o clérigo derrotou seu próprio patrono em combate durante um torneio épico, ascendendo ao Panteão como o novo Deus da Guerra. Com o objetivo de tornar Arton mais forte, capaz de confrontar qualquer inimigo, Arsenal e seus devotos seguem deflagrando conflitos por todo o Reinado e além.',
    crencas: 'Promover a guerra e o conflito. Vencer a qualquer custo, pela força ou estratégia. Jamais oferecer ou aceitar rendição. Eliminar as próprias fraquezas. Conhecer o inimigo como a si mesmo. Sempre encontrar condições de vitória; quando não existirem, criá-las.',
    simbolo: 'Um martelo de guerra e uma espada longa cruzados sobre um escudo.',
    energia: 'Qualquer',
    arma: 'Martelo de guerra.',
    devotos: 'Anões, minotauros, bárbaros, cavaleiros, guerreiros, lutadores.',
    poderes: 'Conjurar Arma, Coragem Total, Fé Guerreira, Sangue de Ferro.',
    obrigacoes: 'Um devoto de Arsenal é proibido de ser derrotado em qualquer tipo de combate ou disputa (como um teste oposto para ver quem é mais forte). Caso seu grupo seja derrotado, isso também constitui uma violação das obrigações.'
  },
  {
    name: 'Azgher',
    page: 98,
    intro: 'Venerado pelos povos do Deserto da Perdição, o Deus-Sol é também cultuado por viajantes, mercadores honestos e todos aqueles que combatem as trevas. É um deus generoso; sua jornada diária derrama calor e conforto sobre Arton. Azgher é como um pai severo: responsável, provedor, mas que também exige respeito de seus filhos. Como um olho sempre vigilante nos céus, nada acontece à luz do dia sem que Azgher perceba.',
    crencas: 'Praticar a gratidão pela proteção e generosidade do sol. Promover a honestidade, expor embustes e mentiras. Praticar a caridade e o altruísmo. Proteger os necessitados. Oferecer clemência, perdão e redenção. Combater o mal.',
    simbolo: 'Um sol dourado.',
    energia: 'Positiva',
    arma: 'Cimitarra.',
    devotos: 'Aggelus, qareen, arcanistas, bárbaros, caçadores, cavaleiros, guerreiros, nobres, paladinos.',
    poderes: 'Espada Solar, Fulgor Solar, Habitante do Deserto, Inimigo de Tenebra.',
    obrigacoes: 'O devoto de Azgher deve manter o rosto sempre coberto (com uma máscara, capuz ou trapos). Sua face pode ser revelada apenas ao sumo-sacerdote ou em seu funeral. Devotos do Sol também devem doar para a igreja de Azgher 20% de qualquer tesouro obtido. Essa doação deve ser feita em ouro, seja na forma de moedas ou itens.'
  },
  {
    name: 'Hyninn',
    page: 98,
    intro: 'Capaz de enganar até mesmo outros deuses, o ardiloso Deus da Trapaça é uma divindade favorita de foras da lei — seus clérigos atuam como conselheiros, ou até mesmo líderes, em guildas criminosas ou navios piratas. Também é louvado por regentes e mercadores não muito honestos, orando por vantagens ilícitas. No entanto, mesmo pessoas honradas eventualmente simpatizam com Hyninn por sua esperteza, despreocupação e ousadia.',
    crencas: 'Praticar a astúcia e a esperteza. Demonstrar que honestidade e sinceridade levam ao fracasso. Desafiar a lei e a ordem. Ser vitorioso sem seguir regras. Fazer aos outros antes que façam a você. Levar vantagem em tudo.',
    simbolo: 'Uma adaga atravessando uma máscara, ou uma raposa.',
    energia: 'Qualquer',
    arma: 'Adaga.',
    devotos: 'Hynne, goblins, sílfides, bardos, bucaneiros, ladinos, inventores, nobres.',
    poderes: 'Apostar com o Trapaceiro, Farsa do Fingidor, Forma de Macaco, Golpista Divino.',
    obrigacoes: 'Um devoto de Hyninn não recusa participação em um golpe, trapaça ou artimanha (o que muitas vezes inclui missões para roubar… hã, resgatar tesouros), exceto quando prejudica seus próprios aliados. O devoto também deve fazer um ato furtivo, ousado ou proibido por dia (ou por sessão de jogo, o que demorar mais), como oferenda a Hyninn. Roubar uma bolsa, enganar um miliciano, invadir o quarto de um nobre… Em termos de jogo, uma ação exigindo um teste de Enganação ou Ladinagem com CD mínima 15 + metade do seu nível.'
  },
  {
    name: 'Kallyadranoch',
    page: 99,
    intro: 'Como punição imposta por Khalmyr pelo crime de criar a Tormenta, o Deus dos Dragões estava esquecido até poucos anos atrás, conhecido apenas como “o Terceiro”. Restaurado em tempos recentes durante um combate épico contra os invasores aberrantes, Kallyadranoch agora governa não apenas os dragões, mas todos que cultuam o poder elemental das grandes feras. Além disso, enquanto Wynna representa o lado bondoso e generoso da magia arcana, Kally é cultuado por arcanistas malignos.',
    crencas: 'Praticar a soberania. Demonstrar orgulho, superioridade, majestade. Praticar o acúmulo de riquezas. Proteger suas posses e sua dignidade. Ser implacável com seus inimigos. Reverenciar os dragões e suas crias.',
    simbolo: 'Escamas de cinco cores diferentes.',
    energia: 'Negativa',
    arma: 'Lança.',
    devotos: 'Elfos, medusas, sulfure, arcanistas, cavaleiros, guerreiros, lutadores, nobres.',
    poderes: 'Aura de Medo, Escamas Dracônicas, Presas Primordiais, Servos do Dragão.',
    obrigacoes: 'Para subir de nível, além de acumular XP suficiente, o devoto de Kally deve realizar uma oferenda em tesouro. O valor é igual a 20% da diferença do dinheiro inicial do nível que vai alcançar para o nível atual (por exemplo, T$ 80 para subir para o 4º nível). Sabe-se, também, de devotos malignos que sacrificam vítimas a Kally (não permitido para personagens jogadores).'
  },
  {
    name: 'Khalmyr',
    page: 99,
    intro: 'Antigo líder do Panteão, o Deus da Justiça já foi considerado a divindade mais popular no Reinado. Isso mudaria com a vitória dos minotauros nas Guerras Táuricas, bem como a recente ascensão de Valkaria como nova líder dos deuses. Mesmo assim, Khalmyr ainda é louvado por aqueles que lutam pela ordem e justiça. As duas maiores ordens de cavaleiros em Arton foram criadas em sua honra: a Ordem da Luz e a Ordem de Khalmyr. Esta é também uma das divindades principais dos anões, junto de Tenebra — conforme a crença, ambos teriam gerado juntos a raça anã.',
    crencas: 'Praticar a caridade e o altruísmo. Defender a lei, a ordem e os necessitados. Combater a mentira, o crime e o mal. Oferecer clemência, perdão e redenção. Lutar o bom combate.',
    simbolo: 'Espada sobreposta a uma balança.',
    energia: 'Positiva',
    arma: 'Espada longa.',
    devotos: 'Aggelus, anões, cavaleiros, guerreiros, nobres, paladinos.',
    poderes: 'Coragem Total, Dom da Verdade, Espada Justiceira, Reparar Injustiça.',
    obrigacoes: 'Devotos de Khalmyr não podem recusar pedidos de ajuda de pessoas inocentes. Também devem cumprir as ordens de superiores na hierarquia da igreja (devotos do Deus da Justiça de nível maior) e só podem usar itens mágicos permanentes criados por devotos do mesmo deus.'
  },
  {
    name: 'Lena',
    page: 99,
    intro: 'Mesmo os deuses mais violentos e cruéis são respeitosos com a Deusa Criança, provedora da fertilidade, do sustento, da própria vida. Lena não é venerada apenas por aventureiros necessitados de curas mágicas, mas também por fazendeiros que imploram por colheitas fartas, criadores desejosos de saúde para seus animais e cada grávida prestes a dar à luz. Servida quase exclusivamente por mulheres, a Deusa da Vida oferece os mais poderosos milagres de cura presenciados em Arton.',
    crencas: 'Reverenciar e proteger a vida em todas as suas formas. Reverenciar a fertilidade, a fecundidade, a maternidade e a infância. Praticar a caridade e o altruísmo. Oferecer clemência, perdão e redenção. Aliviar a dor e o sofrimento físico, mental ou espiritual.',
    simbolo: 'Lua crescente prateada.',
    energia: 'Positiva',
    arma: 'Não há. Servos desta deusa não podem lançar a magia Arma Espiritual e similares.',
    devotos: 'Dahllan, qareen, nobres, paladinos.',
    poderes: 'Ataque Piedoso, Aura Restauradora, Cura Gentil, Curandeira Perfeita.',
    obrigacoes: 'Devotos de Lena não podem causar dano letal ou perda de PV a criaturas vivas (fornecer bônus em dano letal também é proibido). Podem causar dano não letal e prejudicar seus inimigos (em termos de jogo, impondo condições), desde que não causem dano letal ou perda de PV. Para um devoto de Lena, é preferível perder a própria vida a tirá-la de outros. Apenas mulheres podem ser devotas de Lena. Uma clériga precisa dar à luz pelo menos uma vez antes de receber seus poderes divinos. A fecundação é um mistério bem guardado pelas sacerdotisas; conta-se que a própria deusa vem semear suas discípulas. Paladinos de Lena podem ser homens (são os únicos devotos masculinos permitidos) ou mulheres.'
  },
  {
    name: 'Lin-Wu',
    page: 100,
    intro: 'Mesmo com a quase extinção de seu povo pela Tormenta, o honrado Deus Samurai nunca fraquejou, nunca perdeu sua dignidade. Hoje, o Império de Jade está livre da tempestade, seus habitantes retornam para a grande reconstrução. Lin-Wu e seu povo sempre serão gratos aos campeões gaijin, por sua amizade e suporte durante os anos de pesadelo. Talvez por esse motivo, conforme especulam seus servos shugenja, devotos de Lin-Wu atuando longe de Tamu-ra recebem poderes diferentes, mais convenientes para suas missões.',
    crencas: 'Promover a honra acima de tudo. Proteger Tamu-ra e o Reinado de Arton. Praticar honestidade, coragem, cortesia e compaixão. Demonstrar integridade e dignidade. Ser leal a seus companheiros. Buscar redenção após cometer desonra.',
    simbolo: 'Placa de metal com a silhueta de um dragão-serpente celestial.',
    energia: 'Qualquer',
    arma: 'Katana.',
    devotos: 'Anões, cavaleiros, guerreiros, nobres, paladinos.',
    poderes: 'Coragem Total, Kiai Divino, Mente Vazia, Tradição de Lin-Wu.',
    obrigacoes: 'Antigas proibições quanto a devotos estrangeiros ou do gênero feminino não mais se aplicam. No entanto, devotos de Lin-Wu ainda devem demonstrar comportamento honrado, jamais recorrendo a mentiras e subterfúgios. Em termos de jogo, são proibidos de tentar qualquer ação que exigiria um teste de Enganação, Furtividade ou Ladinagem.'
  },
  {
    name: 'Marah',
    page: 101,
    intro: 'Neste mundo sempre em guerra, devotos da Deusa da Paz talvez sejam os mais corajosos e perseverantes, buscando inspiração em sua padroeira para proteger Arton sem usar de violência. Marah ensina a suportar qualquer provação, demonstrar que brutalidade nunca é a única resposta. Ainda assim, esta não é apenas uma divindade de placidez e indolência; devotos de Marah costumam ser plenos de bom humor e atitude positiva, sempre prontos para uma nova celebração ou romance…',
    crencas: 'Praticar o amor e a gratidão pela vida e pela bondade. Promover a paz, harmonia e felicidade. Aliviar a dor e o sofrimento, trazer conforto aos aflitos. Praticar a caridade e o altruísmo. Oferecer clemência, perdão e redenção.',
    simbolo: 'Um coração vermelho.',
    energia: 'Positiva',
    arma: 'Não há. Devotos desta deusa não podem lançar a magia Arma Espiritual e similares.',
    devotos: 'Aggelus, elfos, hynne, qareen, bardos, nobres, paladinos.',
    poderes: 'Aura de Paz, Dom da Esperança, Palavras de Bondade, Talento Artístico.',
    obrigacoes: 'Devotos de Marah não podem causar dano, perda de PV e condições a criaturas, exceto enfeitiçado, fascinado e pasmo (fornecer bônus em dano também é proibido). Em combate, só podem recorrer a ações como proteger ou curar — ou fugir, render-se ou aceitar a morte. Um devoto de Marah jamais vai causar violência, nem mesmo para se salvar.'
  },
  {
    name: 'Megalokk',
    page: 101,
    intro: 'O Deus dos Monstros é uma divindade de selvageria e descontrole — quando bárbaros entram em fúria, diz-se que estão apenas canalizando seu rancor primordial. Enquanto servos de Allihanna promovem harmonia entre a natureza e os povos civilizados, devotos de seu irmão sanguinário buscam apenas o extermínio de seus inimigos. E, para um servo do Deus dos Monstros, quase tudo que se move é um inimigo…',
    crencas: 'Praticar a violência, a soberania do mais forte. Jamais reprimir os próprios instintos e desejos. Jamais ser domado, desafiar qualquer forma de controle. Jamais oferecer perdão ou rendição. Eliminar os fracos. Destruir seus inimigos.',
    simbolo: 'A garra de um monstro.',
    energia: 'Negativa',
    arma: 'Maça.',
    devotos: 'Goblins, medusas, minotauros, sulfure, trogs, bárbaros, caçadores, druidas, lutadores.',
    poderes: 'Olhar Amedrontador, Presas Primordiais, Urro Divino, Voz dos Monstros.',
    obrigacoes: 'Devotos de Megalokk devem rejeitar os modos civilizados e se entregar à ferocidade, descontrole e impaciência. Você é proibido de usar perícias baseadas em Inteligência ou Carisma (exceto Adestramento e Intimidação) e não pode preparar uma ação, escolher 10 ou 20 em testes e sustentar efeitos (pois são ações que exigem foco e paciência).'
  },
  {
    name: 'Nimb',
    page: 102,
    intro: '“Khalmyr tem o tabuleiro, mas quem move as peças é Nimb” — provérbio dos tempos em que o Deus da Justiça governava o Panteão, sua liderança sempre desafiada pelo insano Deus do Caos. Nada é certo sobre esta entidade do acaso, sorte e azar. Teria Nimb cuidadosamente tramado a queda de Khalmyr, enfim derrotando o eterno rival? Seria ele capaz de um plano tão louco e brilhante? Ou não? Nimb é mais temido do que venerado pelos artonianos, cautelosos quanto às suas constantes mudanças de humor. Muitos desejam que ele lhes sorria, mas poucos escolhem ser seus devotos. Ainda assim, há quem abrace sua loucura libertadora.',
    crencas: 'Reverenciar o caos, a aleatoriedade, a sorte e o azar. Praticar a ousadia e a rebeldia, desafiar regras e leis. Rejeitar o bom senso. Tornar o mundo mais interessante. Ou divertido. Ou terrível. Ou não.',
    simbolo: 'Um dado de seis faces.',
    energia: 'Qualquer',
    arma: 'Nenhuma e todas! Ao usar um efeito que dependa de arma preferida, qualquer arma (ou outro objeto!) pode aparecer, de acordo com o mestre.',
    devotos: 'Goblins, qareen, sílfides, arcanistas, bárbaros, bardos, bucaneiros, inventores, ladinos.',
    poderes: 'Êxtase da Loucura, Poder Oculto, Sorte dos Loucos, Transmissão da Loucura.',
    obrigacoes: 'Por serem incapazes de seguir regras, estes devotos não têm “obrigações” verdadeiras (portanto, nunca perdem PM por descumprirem suas O&amp;R). No entanto, sofrem certas restrições que não podem ignorar. Devotos de Nimb são loucos (ou agem como se fossem), não conseguindo convencer ninguém de coisa alguma. Você sofre –5 em testes de perícias baseadas em Carisma. Além disso, no início de cada cena de ação, role 1d6. Com um resultado 1, você fica confuso (mesmo que seja imune a esta condição).'
  },
  {
    name: 'Oceano',
    page: 102,
    intro: 'Nestes tempos de grande tumulto no plano divino, em meio a deuses caindo e ascendendo, o Deus dos Mares está entre os poucos ainda imutáveis. Sua época de fúria, quando arrasava civilizações inteiras, foi quase esquecida. Hoje o Oceano é sereno, pleno em si mesmo, alienado dos conflitos no Panteão — acha os outros deuses mesquinhos, disputando ninharias, frente à vastidão de seus domínios. Ainda assim, recebe preces de marinheiros, piratas e povos marinhos, orando por sua tranquilidade, rogando que suas tempestades sejam breves.',
    crencas: 'Reverenciar os mares, o oceano e os seres que ali habitam. Promover harmonia entre o oceano e o mundo seco. Proteger os seres marinhos, mas também os seres do mundo seco que se aventuram sobre as ondas. Demandar devido respeito ao mar e seu poder.',
    simbolo: 'Uma concha.',
    energia: 'Qualquer',
    arma: 'Tridente.',
    devotos: 'Dahllan, hynne, minotauros, sereias/tritões, bárbaros, bucaneiros, caçadores, druidas.',
    poderes: 'Anfíbio, Arsenal das Profundezas, Mestre dos Mares, Sopro do Mar.',
    obrigacoes: 'As únicas armas permitidas para devotos do Oceano são a azagaia, a lança, o tridente e a rede. Podem usar apenas armaduras leves. O devoto também não pode se manter afastado do oceano por mais de um mês.'
  },
  {
    name: 'Sszzaas',
    page: 103,
    intro: 'O sibilante Deus da Traição não é apenas o mais inteligente entre os deuses, mas também o mais perigoso. Tão perigoso que, certa vez, tentou reunir os Rubis da Virtude — vinte gemas de poder contendo a essência de todos os deuses. Chegou a ser expulso do Panteão por esse crime, mas sua astúcia não conhecia limites; Sszzaas conseguiu tramar um novo plano para ser aceito de volta. Hoje, mesmo após a quase extinção de seu culto, os sszzaazitas voltam a se espalhar sobre Arton, agindo em nome do Grande Corruptor. Mas será prudente devotar-se a um Deus da Traição? Apenas os mais ousados e astutos acreditam que sim.',
    crencas: 'Praticar a mentira e a trapaça. Buscar sempre a solução mais inteligente. Demonstrar que lealdade e confiança são fraquezas, devem ser eliminadas. Promover competição, rivalidade, desconfiança. Usar os recursos do inimigo para alcançar seus objetivos. Levar outros a se sacrificarem em seu lugar.',
    simbolo: 'Uma naja vertendo veneno pelas presas.',
    energia: 'Negativa',
    arma: 'Adaga.',
    devotos: 'Medusas, arcanistas, bardos, bucaneiros, inventores, ladinos, nobres.',
    poderes: 'Astúcia da Serpente, Familiar Ofídico, Presas Venenosas, Sangue Ofídico.',
    obrigacoes: 'O devoto deve fazer um ato de traição, intriga ou corrupção por dia (ou por sessão de jogo, o que demorar mais) como oferenda a Sszzaas. Pouco importa se o alvo é aliado ou inimigo — uns poucos sszzaazitas usam seus métodos torpes para ajudar colegas aventureiros em suas missões, às vezes sem que eles próprios saibam. Sugerir a alguém que foi traído pelo cônjuge, influenciar um guarda a aceitar suborno, instruir um mercador a roubar nos preços, incriminar alguém por um crime que não cometeu, enganar um guerreiro para que mate um oponente rendido e inofensivo… Em termos de jogo, uma ação exigindo um teste de Enganação com CD mínima 15 + metade do seu nível.'
  },
  {
    name: 'Tanna-Toh',
    page: 103,
    intro: 'Em uma sociedade medieval típica, apenas membros do clero ou da nobreza teriam acesso a boa educação — camponeses jamais saberiam ler e escrever. Não é assim no Reinado de Arton, graças ao empenho da igreja de Tanna-Toh. Devotos da Deusa do Conhecimento atuam como professores, catequistas e pesquisadores, tomando a missão sagrada de levar educação e cultura para todos. Tanna-Toh é amplamente venerada pelos povos civilizados, amada por aqueles que se devotam aos estudos ou artes. Ainda assim, esta deusa é inimiga de povos bárbaros que escolhem permanecer ignorantes e selvagens.',
    crencas: 'Reverenciar a mente racional, o conhecimento, a civilização, a verdade. Proteger o progresso, o avanço dos povos civilizados. Promover o ensino e a prática das artes e das ciências. Solucionar todos os mistérios, revelar todas as mentiras. Buscar novo conhecimento. Não tolerar a ignorância.',
    simbolo: 'Pergaminho e pena.',
    energia: 'Qualquer',
    arma: 'Bordão.',
    devotos: 'Golens, kliren, arcanistas, bardos, inventores, nobres, paladinos.',
    poderes: 'Conhecimento Enciclopédico, Mente Analítica, Pesquisa Abençoada, Voz da Civilização.',
    obrigacoes: 'Devotos de Tanna-Toh jamais podem recusar uma missão que envolva a busca por um novo conhecimento ou informação; investigar rumores sobre um livro perdido, procurar uma aldeia lendária, pesquisar os hábitos de uma criatura desconhecida… Além disso, o devoto sempre deve dizer a verdade e nunca pode se recusar a responder uma pergunta direta, pouco importando as consequências. É proibido para ele esconder qualquer conhecimento.'
  },
  {
    name: 'Tenebra',
    page: 104,
    intro: 'Assim como seu inimigo Azgher vigia e protege Arton durante o dia, Tenebra é atenta sob as estrelas; nada acontece na noite sem seu conhecimento. A sedutora e misteriosa Deusa das Trevas é mãe de tudo que anda e rasteja no escuro, dos nobres anões aos sinistros mortos-vivos e trogloditas. Ainda que muitas vezes temida, Tenebra sempre protegeu as criaturas noturnas e subterrâneas, bondosas ou malignas. No entanto, com a recente destruição de Ragnar, antigo Deus da Morte, cada vez mais cultos necromantes começam a oferecer sacrifícios à Mãe Noite.',
    crencas: 'Reverenciar a noite, a escuridão, a lua e as estrelas. Proteger segredos e mistérios, proteger tudo que é oculto e invisível. Reverenciar a não vida e os mortos-vivos, propagar a prática da necromancia. Rejeitar o sol e a luz.',
    simbolo: 'Estrela negra de cinco pontas.',
    energia: 'Negativa',
    arma: 'Adaga.',
    devotos: 'Anões, medusas, qareen, osteon, sulfure, trogs, arcanistas, bardos, ladinos.',
    poderes: 'Carícia Sombria, Manto da Penumbra, Visão nas Trevas, Zumbificar.',
    obrigacoes: 'Tenebra proíbe que seus devotos sejam tocados por Azgher, o odiado rival. O devoto deve se cobrir inteiramente durante o dia, sem expor ao sol nenhum pedaço de pele.'
  },
  {
    name: 'Thwor',
    page: 104,
    intro: 'A Flecha de Fogo foi disparada, rompendo o coração das trevas. A antiga profecia foi cumprida. No entanto, o que muitos pensavam significar o fim da Aliança Negra dos goblinoides resultou em algo totalmente diferente, totalmente novo. Ao enfrentar e derrotar o próprio Ragnar, antigo Deus da Morte, o imperador bugbear Thwor Khoshkothruk ascendeu ao Panteão como o Deus dos Goblinoides. Agora protegidos e governados por uma poderosa divindade, os povos duyshidakk erguem sua própria civilização no continente de Lamnor, e o Reinado de Arton deverá lidar com o futuro que surgir disso.',
    crencas: 'Reverenciar a lealdade, a força e a coragem. Promover a união entre goblins, hobgoblins, bugbears, orcs, ogros e outros povos humanoides. Reverenciar o caos, a mutação, a vida sempre em movimento. Proteger a cultura e o modo de vida goblinoide. Destruir os elfos.',
    simbolo: 'Um grande punho fechado.',
    energia: 'Qualquer',
    arma: 'Machado de guerra.',
    devotos: 'Qualquer duyshidakk.',
    poderes: 'Almejar o Impossível, Fúria Divina, Olhar Amedrontador, Tropas Duyshidakk.',
    obrigacoes: 'Não importando sua raça, o devoto de Thwor deve ser duyshidakk — ou seja, aceito como membro do povo goblinoide. Também deve se esforçar para que o “Mundo Como Deve Ser” tome o continente (Tormenta20 JdA, p. 386). Deve sempre procurar fazer alianças com goblinoides e só lutar contra eles em último caso.'
  },
  {
    name: 'Thyatis',
    page: 104,
    intro: 'O generoso Deus da Ressurreição e Profecia representa o perdão, a tolerância, as segundas chances. Seu dom maior é a prevenção ou correção dos erros — através de predições que evitam esses erros ou reversão das mortes que tenham causado. Para Thyatis, ninguém deve ser castigado por errar e todos merecem a chance de aprender com suas falhas, em vez de morrer por elas. Dizem que seus clérigos são contemplados com poderosos dons de profecia e ressurreição, e seus paladinos nunca morrem!',
    crencas: 'Proteger a vida e aqueles necessitados de novas chances. Renegar a morte e a mentira. Ajudar os perdidos a encontrar seus caminhos e alcançar seus destinos. Oferecer clemência, perdão e redenção.',
    simbolo: 'Uma ave fênix.',
    energia: 'Positiva',
    arma: 'Espada longa.',
    devotos: 'Aggelus, cavaleiros, guerreiros, inventores, lutadores, paladinos.',
    poderes: 'Ataque Piedoso, Dom da Imortalidade, Dom da Profecia, Dom da Ressurreição.',
    obrigacoes: 'Devotos de Thyatis são proibidos de matar criaturas inteligentes (Int –3 ou maior). Podem atacar e causar dano, mas jamais levar à morte. Por esse motivo, devotos de Thyatis preferem armas e ataques que apenas incapacitam seus oponentes ou causam dano não letal.'
  },
  {
    name: 'Valkaria',
    page: 105,
    intro: 'A Deusa da Ambição sempre foi a mais ousada entre os seus. Ajudaria a criar os lefeu, a própria Tormenta. Criaria os seres humanos, povo mais impetuoso e beligerante de todos. Acabaria condenada ao cativeiro, até ser resgatada por seus próprios protegidos, elevando ainda mais sua glória (ou teria assim planejado desde o início?). Mas, quando Mestre Arsenal derrotou Keenn para tomar seu lugar como Deus da Guerra, o maior objetivo de Valkaria foi enfim alcançado: um humano superou um deus. Esse evento, e também a morte do antigo líder Tauron, levou os deuses a reconhecerem Valkaria como a nova liderança do Panteão.',
    crencas: 'Praticar o otimismo, a evolução, a rebeldia. Desafiar limites, almejar o impossível. Combater o mal, a opressão e a tirania. Proteger a liberdade. Aceitar o novo e diferente e adaptar-se a ele. Demonstrar ambição, paixão e coragem. Desfrutar e amar a vida.',
    simbolo: 'A Estátua de Valkaria ou seis faixas entrelaçadas.',
    energia: 'Positiva',
    arma: 'Mangual.',
    devotos: 'Aventureiros; membros de todas as classes podem ser devotos de Valkaria.',
    poderes: 'Almejar o Impossível, Armas da Ambição, Coragem Total, Liberdade Divina.',
    obrigacoes: 'Valkaria odeia o conformismo. Seus devotos são proibidos de fixar moradia em um mesmo lugar, não podendo permanecer mais de 2d10+10 dias na mesma cidade (ou vila, aldeia, povoado…) ou 1d4+2 meses no mesmo reino. Devotos de Valkaria também são proibidos de se casar ou formar qualquer união estável.'
  },
  {
    name: 'Wynna',
    page: 105,
    intro: 'Depois de abandonados por Glórienn, a antiga Deusa dos Elfos, muitos membros desta raça estão oferecendo sua devoção à bondosa Wynna. Ela é a exuberante Deusa da Magia, louvada por fadas, qareen, gênios e todos aqueles que empregam poder arcano. Generosa e liberal além dos limites, Wynna concede mágica a todos que pedem, não importando se usada para o bem ou para o mal — pois a magia é mais importante que a vida e nunca deve ser negada a ninguém. Talvez por esse motivo Arton seja um mundo tão intenso em energias mágicas e tão povoado por arcanistas.',
    crencas: 'Reverenciar a magia arcana e seus praticantes. Promover o ensino da magia. Usar a magia para proteger os necessitados e trazer felicidade ao mundo.',
    simbolo: 'Um anel metálico.',
    energia: 'Qualquer',
    arma: 'Adaga.',
    devotos: 'Elfos, golens, qareen, sílfides, arcanistas, bardos.',
    poderes: 'Bênção do Mana, Centelha Mágica, Escudo Mágico, Teurgista Místico.',
    obrigacoes: 'Assim como a magia jamais deve ser negada para quem a busca, devotos de Wynna devem praticar a bondade e a generosidade de sua deusa, jamais recusando um pedido de ajuda de alguém inocente. Além disso, devotos de Wynna são proibidos de matar seres mágicos (elfos, qareen, sílfides e outros a critério do mestre) e conjuradores arcanos.'
  }
];

function buildDeusesDevocaoLB() {
  const entries = [];

  for (const d of DEUSES_LB) {
    const icon = deityIcon(d.name);

    const devEntry = makePowerEntry({
      name: `Devoção: ${d.name}`,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: d.page,
      img: icon,
      description: [
        `<p><strong>${d.name}</strong></p>`,
        `<p>${d.intro}</p>`,
        `<p><strong>Símbolo Sagrado:</strong> ${d.simbolo}</p>`,
        `<p><strong>Canalizar Energia:</strong> ${d.energia}.</p>`,
        `<p><strong>Arma Preferida:</strong> ${d.arma}</p>`,
        `<p><strong>Devotos:</strong> ${d.devotos}</p>`,
        `<p><strong>Poderes Concedidos:</strong> ${d.poderes}</p>`,
        `<p><strong>Regra de Devoção (p. 96):</strong> Humanos e clérigos podem ser devotos de qualquer divindade. Ao se tornar devoto, você recebe um poder concedido da lista do deus e passa a seguir suas Obrigações &amp; Restrições. Consulte <em>Crenças &amp; Objetivos: ${d.name}</em> e <em>Obrigações &amp; Restrições: ${d.name}</em>.</p>`
      ].join('')
    });
    devEntry.item.system.tags = ['Livro Básico', 'JdA', 'Devoção', 'Deus Maior', d.name];
    devEntry.folderPath = ['Geral', 'Geral', 'Devoções', 'Deuses Maiores'];
    entries.push(devEntry);

    const crencasEntry = makePowerEntry({
      name: `Crenças & Objetivos: ${d.name}`,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: d.page,
      img: icon,
      description: `<p><strong>Crenças &amp; Objetivos — ${d.name}:</strong> ${d.crencas}</p>`
    });
    crencasEntry.item.system.tags = ['Livro Básico', 'JdA', 'Devoção', 'Crenças & Objetivos', d.name];
    crencasEntry.folderPath = ['Geral', 'Geral', 'Devoções', 'Crenças & Objetivos'];
    entries.push(crencasEntry);

    const obrigEntry = makePowerEntry({
      name: `Obrigações & Restrições: ${d.name}`,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: d.page,
      img: icon,
      description: [
        `<p><strong>Obrigações &amp; Restrições — ${d.name}:</strong> ${d.obrigacoes}</p>`,
        '<p><strong>Penalidade por Violação (p. 96):</strong> Se violá-las, perde todos os seus PM e só pode recuperá-los a partir do próximo dia. Se violá-las de novo na mesma aventura, perde todos os seus PM e não pode recuperá-los até fazer uma penitência (veja a perícia Religião).</p>'
      ].join('')
    });
    obrigEntry.item.system.tags = ['Livro Básico', 'JdA', 'Devoção', 'Obrigações & Restrições', d.name];
    obrigEntry.folderPath = ['Geral', 'Geral', 'Devoções', 'Obrigações & Restrições'];
    entries.push(obrigEntry);
  }

  return entries;
}

module.exports = buildDeusesDevocaoLB;
