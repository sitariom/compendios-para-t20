#!/usr/bin/env node
/**
 * Devoções, Crenças & Objetivos, Obrigações & Restrições e Ordens & Clero
 * — PUB-DEUSES-DE-ARTON (Tormenta 20 — Deuses de Arton JdA)
 *
 * Total: 120 itens standalone `Item:poder` (`tipo: 'geral'`, `subtipo: 'geral'`,
 * `execucao: 'passive'`, `custo: 0`, `chatFlavor: ''`, zero `icons/svg/*`):
 *  - 20 Deuses Maiores × 3 (60):
 *      - `Devoção: <Deus>`                 -> ['Geral', 'Geral', 'Devoções', 'Deuses Maiores']
 *      - `Crenças & Objetivos: <Deus>`     -> ['Geral', 'Geral', 'Devoções', 'Crenças & Objetivos']
 *      - `Obrigações & Restrições: <Deus>` -> ['Geral', 'Geral', 'Devoções', 'Obrigações & Restrições']
 *  - 3 Deuses Menores em destaque × 3 (9): Gwendolynn, Mauziell, Tibar
 *      -> ['Geral', 'Geral', 'Devoções', 'Deuses Menores']
 *  - 5 Antigos Deuses × 3 (15): Glórienn, Keenn, Ragnar, Tauron, Tilliann
 *      -> ['Geral', 'Geral', 'Devoções', 'Antigos Deuses']
 *  - 21 Sacerdotes (20 Maiores + Sacerdote do Panteão)
 *      -> ['Geral', 'Geral', 'Ordens & Clero', 'Sacerdotes']
 *  - 6 Druidas (Aharadak, Allihanna, Megalokk, Oceano, Tenebra, Arton)
 *      -> ['Geral', 'Geral', 'Ordens & Clero', 'Druidas']
 *  - 9 Paladinos (Azgher, Khalmyr, Lena, Lin-Wu, Marah, Tanna-Toh, Thyatis, Valkaria, do Bem)
 *      -> ['Geral', 'Geral', 'Ordens & Clero', 'Paladinos']
 *
 * Nota de fonte: Em Deuses de Arton (Cap. 3, pp. 148–226), as divindades maiores trazem
 * lore expandido, Outros Nomes, Áreas de Influência, Símbolo Sagrado, Canalizar Energia,
 * Arma Preferida, Cores Significativas e Lema, enquanto as Crenças & Objetivos e Obrigações
 * & Restrições canônicas são definidas no Livro Básico (Tormenta20 JdA, pp. 96–105).
 * As listas atualizadas de raças e classes permitidas (Outros Devotos) vêm de DA pp. 34–35.
 */

const { makePowerEntry, deityIcon, ICONS, safeIcon } = require('./helpers');

const DEUSES_MAIORES = [
  {
    name: 'Aharadak',
    titulo: 'Deus da Tormenta',
    page: 148,
    lbPage: 96,
    outrosNomes: 'O Devorador; o Deus Rubro; o Lorde da Tormenta; o Redentor, entre alguns cultistas.',
    areas: 'Tormenta, devassidão, dor, loucura, fome, servidão, corrupção, evolução.',
    simbolo: 'Um olho macabro de pupila vertical e cercado de espinhos. Cultistas enlouquecidos podem usar quase qualquer objeto ou imagem repugnante como símbolo sagrado, incluindo partes de seus próprios corpos.',
    energia: 'Negativa',
    arma: 'Corrente de espinhos',
    cores: 'Vermelho',
    lema: '“Tudo é lefeu.”',
    racas: 'Todas.',
    classes: 'Todas.',
    resumo: 'Outrora um dos terríveis Lordes da Tormenta, Aharadak matou Tauron e ascendeu ao Panteão como o Deus da Tormenta. Sua motivação é a transformação total de Arton na Anticriação — onde tudo é lefeu.',
    crencas: 'Reverenciar a Tormenta, apregoar a inevitabilidade de sua chegada ao mundo. Praticar a devassidão e a perversão. Deturpar tudo que é correto, desfigurar tudo que é normal. Abraçar a agonia, crueldade e loucura.',
    obrigacoes: 'Quase todos os cultistas de Aharadak são maníacos insanos, compelidos a praticar os atos mais abomináveis. Alguns devotos conseguem preservar sua humanidade, abstendo-se de cometer crimes ou profanações, mas ainda pagam um preço: no início de qualquer cena de ação, role 1d6. Com um resultado ímpar, você fica fascinado na primeira rodada, perdido em devaneios sobre a futilidade da vida (mesmo que seja imune a esta condição).'
  },
  {
    name: 'Allihanna',
    titulo: 'Deusa da Natureza',
    page: 152,
    lbPage: 97,
    outrosNomes: 'Allihannantala, entre os elfos; Oghalla, entre os minotauros; Grande Nagah, entre as nagahs; Dama Altiva, entre os moreau; Divina Serpente, entre as voracis; Xalakam, entre os anões; Mãe Natureza ou apenas Deusa, entre os druidas; Deus Macaco, Grande Leão, Urso Dourado, Mãe Águia e centenas de outros, entre bárbaros e tribos variadas.',
    areas: 'Natureza, animais, plantas, povos bárbaros, terra.',
    simbolo: 'Para druidas, uma pequena árvore; para bárbaros e outros adoradores de animais, corresponde à imagem do respectivo animal.',
    energia: 'Positiva',
    arma: 'Bordão',
    cores: 'Verde-folha, verde-musgo, marrom',
    lema: '“O caminho da natureza leva à pureza primordial.”',
    racas: 'Centauro, ceratops, dahllan, duende, eiradaan, elfo, elfo-do-mar, galokk, gnoll, nagah, ogro, orc, pteros, sátiro, sílfide, tabrachi, velocis, voracis.',
    classes: 'Bárbaro, caçador, druida, treinador.',
    resumo: 'Governa toda a vida selvagem de Arton — animais, plantas e o Grande Ciclo natural. Gentil e dadivosa, mas irascível e feroz quando suas crias são hostilizadas ou sua generosidade sofre abusos.',
    crencas: 'Reverenciar os seres da natureza. Proteger a vida selvagem. Promover harmonia entre a natureza e a civilização. Combater monstros, mortos-vivos e outras criaturas que perturbam o equilíbrio natural.',
    obrigacoes: 'Devotos de Allihanna não podem usar armaduras e escudos feitos de metal (só podem usar armadura acolchoada, de couro, gibão de peles e escudo leve, ou itens feitos de materiais especiais não metálicos). Também não podem descansar em nenhuma comunidade maior que uma aldeia — não perdem seus poderes, mas também não recuperam pontos de vida ou mana.'
  },
  {
    name: 'Arsenal',
    titulo: 'Deus da Guerra',
    page: 156,
    lbPage: 98,
    outrosNomes: 'Mestre Arsenal; Senhor da Guerra; Mestre das Armas, durante sua jornada através dos reinos dos deuses; Cavaleiro de Máquina, em seu mundo natal.',
    areas: 'Guerra, estratégia, armas, vitória.',
    simbolo: 'Duas armas cruzadas: o Martelo dos Trovões e a espada Holy Avenger.',
    energia: 'Qualquer',
    arma: 'Martelo de guerra',
    cores: 'Púrpura, verde escuro',
    lema: '“SE NÃO EXISTE MEIO DE VENCER, CRIE UM MEIO.”',
    racas: 'Anão, bugbear, ceratops, elfo-do-mar, galokk, hobgoblin, kallyanach, kaijin, minotauro, nezumi, ogro, orc, tengu, voracis, yidishan.',
    classes: 'Bárbaro, cavaleiro, guerreiro, lutador.',
    resumo: 'Primeiro ser humano a derrotar um deus maior e tomar seu posto no Panteão, o antigo sumo-sacerdote de Keenn hoje busca fortalecer Arton através da guerra, da estratégia e da superação constante.',
    crencas: 'Promover a guerra e o conflito. Vencer a qualquer custo, pela força ou estratégia. Jamais oferecer ou aceitar rendição. Eliminar as próprias fraquezas. Conhecer o inimigo como a si mesmo. Sempre encontrar condições de vitória; quando não existirem, criá-las.',
    obrigacoes: 'Um devoto de Arsenal é proibido de ser derrotado em qualquer tipo de combate ou disputa (como um teste oposto para ver quem é mais forte). Caso seu grupo seja derrotado, isso também constitui uma violação das obrigações.'
  },
  {
    name: 'Azgher',
    titulo: 'Deus-Sol',
    page: 160,
    lbPage: 98,
    outrosNomes: 'Deus do Sol; o Vigilante; Aquele-que-Tudo-Vê; Bhastall, entre os elfos; Tuvath, entre os qareen; Mirann, entre os hynne; Seolloes, entre os minotauros; Astar, o Sorridente, entre as fadas; Berzul, entre os anões.',
    areas: 'Dia, vigilância, proteção, deserto, bom tempo, fogo, luz.',
    simbolo: 'Um sol dourado.',
    energia: 'Positiva',
    arma: 'Cimitarra',
    cores: 'Branco, dourado',
    lema: '“Todo ouro veio de Azgher, todo ouro deve retornar a Azgher.”',
    racas: 'Aggelus, ceratops, qareen.',
    classes: 'Arcanista, bárbaro, caçador, cavaleiro, guerreiro, nobre, paladino.',
    resumo: 'Venerado em Halak-Tûr e em todo o Reinado, Azgher é o olho vigilante dos céus que derrama calor, verdade e proteção, opondo-se eternamente às trevas de Tenebra.',
    crencas: 'Praticar a gratidão pela proteção e generosidade do sol. Promover a honestidade, expor embustes e mentiras. Praticar a caridade e o altruísmo. Proteger os necessitados. Oferecer clemência, perdão e redenção. Combater o mal.',
    obrigacoes: 'O devoto de Azgher deve manter o rosto sempre coberto (com uma máscara, capuz ou trapos); sua face só pode ser revelada ao sumo-sacerdote ou em seu funeral. Também deve doar para a igreja de Azgher 20% de qualquer tesouro obtido, em ouro (na forma de moedas ou itens).'
  },
  {
    name: 'Hyninn',
    titulo: 'Deus da Trapaça',
    page: 164,
    lbPage: 98,
    outrosNomes: 'Deus da Trapaça e dos Ladrões; Mith-Allinnor, entre os anões; Quindallas, entre os elfos; o Brincalhão, entre os hynne e as fadas; Wang-Ho, entre os tamuranianos.',
    areas: 'Ladrões, armadilhas, mentira, ilusão, hynne, disfarces, furtividade, esperteza, crime, masmorras.',
    simbolo: 'Uma adaga atravessando uma máscara, ou uma raposa.',
    energia: 'Qualquer',
    arma: 'Adaga',
    cores: 'Vermelho, cinza, preto',
    lema: '“Hyninn? Nunca ouvi falar.”',
    racas: 'Duende, elfo-do-mar, gnoll, goblin, harpia, hynne, kappa, nagah, naidora, sátiro, sílfide.',
    classes: 'Bardo, bucaneiro, ladino, inventor, nobre.',
    resumo: 'O ardiloso deus da trapaça, das brincadeiras, dos quebra-cabeças, das armadilhas, das masmorras e dos ladrões. Prefere ser subestimado nas sombras até que uma de suas mentiras mude a Criação.',
    crencas: 'Praticar a astúcia e a esperteza. Demonstrar que honestidade e sinceridade levam ao fracasso. Desafiar a lei e a ordem. Ser vitorioso sem seguir regras. Fazer aos outros antes que façam a você. Levar vantagem em tudo.',
    obrigacoes: 'Um devoto de Hyninn não recusa participação em um golpe, trapaça ou artimanha (inclusive missões para roubar ou resgatar tesouros), exceto quando prejudica seus próprios aliados. Também deve realizar um ato furtivo, ousado ou proibido por dia (ou por sessão de jogo, o que demorar mais) como oferenda a Hyninn — em termos de jogo, uma ação exigindo um teste de Enganação ou Ladinagem com CD mínima 15 + metade do seu nível.'
  },
  {
    name: 'Kallyadranoch',
    titulo: 'Deus dos Dragões',
    page: 168,
    lbPage: 99,
    outrosNomes: 'Deus dos Dragões e do Poder; Deus dos Magos; Dragão Tirano; o Terceiro; Kally, corruptela entre não devotos; Lathsidhien, o Arcano Opressor, entre os elfos; Efreetarhd, entre os qareen; Korka-Dum, entre os anões.',
    areas: 'Tirania, magia, dragões.',
    simbolo: 'A figura de um dragão, ou escamas de cinco cores.',
    energia: 'Negativa',
    arma: 'Lança',
    cores: 'Vermelho, verde, azul, branco, preto',
    lema: '“Você pode servir a Kallyadranoch como servo ou iguaria. Será a última escolha de sua vida.”',
    racas: 'Elfo, finntroll, kallyanach, kobolds, medusa, nagah, naidora, sulfure.',
    classes: 'Arcanista, cavaleiro, guerreiro, lutador, nobre.',
    resumo: 'Esquecido como punição após a Revolta dos Três e restaurado ao Panteão com a queda de Glórienn, Kallyadranoch vê Arton e seus habitantes como tesouro a ser dominado pela soberania dos dragões e da tirania.',
    crencas: 'Praticar a soberania. Demonstrar orgulho, superioridade, majestade. Praticar o acúmulo de riquezas. Proteger suas posses e sua dignidade. Ser implacável com seus inimigos. Reverenciar os dragões e suas crias.',
    obrigacoes: 'Para subir de nível, além de acumular XP suficiente, o devoto de Kallyadranoch deve realizar uma oferenda em tesouro igual a 20% da diferença do dinheiro inicial do nível que vai alcançar para o nível atual (por exemplo, T$ 80 para subir para o 4º nível). Devotos malignos sacrificam vítimas ao deus (não permitido para personagens jogadores).'
  },
  {
    name: 'Khalmyr',
    titulo: 'Deus da Justiça',
    page: 172,
    lbPage: 99,
    outrosNomes: 'Deus da Ordem; Hedryl, em Lamnor; Dhayanor, entre os minotauros; Heredrimm, entre os anões; o Juiz Supremo.',
    areas: 'Justiça, ordem, guerra justa, lei, paladinos, anões, luz, defesa, cavalaria, altruísmo, heroísmo, simetria.',
    simbolo: 'Espada sobreposta a uma balança.',
    energia: 'Positiva',
    arma: 'Espada longa',
    cores: 'Azul, branco, cinza',
    lema: '“Justiça seja feita.”',
    racas: 'Aggelus, anão, kobolds, tengu.',
    classes: 'Cavaleiro, guerreiro, nobre, paladino.',
    resumo: 'Antigo líder do Panteão, patrono das leis, da ordem, das ordens de cavalaria (Ordem de Khalmyr e Ordem da Luz) e criador dos anões ao lado de Tenebra. Agora atua de modo ainda mais militante contra o mal e a Tormenta.',
    crencas: 'Praticar a caridade e o altruísmo. Defender a lei, a ordem e os necessitados. Combater a mentira, o crime e o mal. Oferecer clemência, perdão e redenção. Lutar o bom combate.',
    obrigacoes: 'Devotos de Khalmyr não podem recusar pedidos de ajuda de pessoas inocentes. Também devem cumprir as ordens de superiores na hierarquia da igreja (devotos do Deus da Justiça de nível maior) e só podem usar itens mágicos permanentes criados por devotos do mesmo deus.'
  },
  {
    name: 'Lena',
    titulo: 'Deusa da Vida',
    page: 176,
    lbPage: 99,
    outrosNomes: 'Deusa da Cura; Deusa da Fertilidade; Deusa Criança; Deusa Mãe; Luna ou Lunarianna, na antiga Lamnor; Nanateallah, entre os elfos; Duenna, entre os hynne; Oghana, entre os anões; Ooniemma, entre os suraggel.',
    areas: 'Vida, cura, fertilidade, luz, mulheres, pessoas grávidas.',
    simbolo: 'Lua crescente prateada.',
    energia: 'Positiva',
    arma: 'Nenhuma (servos desta deusa não podem lançar a magia Arma Espiritual e similares).',
    cores: 'Verde, amarelo, branco',
    lema: '“Antes perder a própria vida que tomá-la de alguém.”',
    racas: 'Ceratops, dahllan, eiradaan, qareen, kappa, kobolds, pteros, velocis.',
    classes: 'Nobre, paladino.',
    resumo: 'Deusa da vida, da cura, da fertilidade e do sustento. Respeitada até pelas divindades mais cruéis, almeja uma Arton vibrante, livre de dor e violência, oferecendo os mais poderosos milagres de cura.',
    crencas: 'Reverenciar e proteger a vida em todas as suas formas. Reverenciar a fertilidade, a fecundidade, a maternidade e a infância. Praticar a caridade e o altruísmo. Oferecer clemência, perdão e redenção. Aliviar a dor e o sofrimento físico, mental ou espiritual.',
    obrigacoes: 'Devotos de Lena não podem causar dano letal ou perda de PV a criaturas vivas (fornecer bônus em dano letal também é proibido); podem causar dano não letal e impor condições. Apenas mulheres podem ser devotas de Lena, e uma clériga precisa dar à luz pelo menos uma vez antes de receber seus poderes divinos (incluindo adoção ou meios mágicos conforme Deuses de Arton, p. 15). Paladinos de Lena podem ser homens — os únicos devotos masculinos permitidos — ou mulheres.'
  },
  {
    name: 'Lin-Wu',
    titulo: 'Deus da Honra',
    page: 180,
    lbPage: 100,
    outrosNomes: 'Deus da Honra e de Tamu-ra; Deus Dragão; Deus Samurai; Samurai de Sangue; o Mais Honrado; Portador da Honra; Espadachim Trovejante.',
    areas: 'Honra, dignidade, honestidade, nobreza, Tamu-ra.',
    simbolo: 'Um dragão celestial (placa de metal com a silhueta de um dragão-serpente celestial).',
    energia: 'Qualquer',
    arma: 'Katana',
    cores: 'Vermelho, verde, dourado',
    lema: '“A honra é mais valiosa que a vida. Antes perder a vida que perder a honra.”',
    racas: 'Anão, kaijin, kappa, mashin, tengu.',
    classes: 'Cavaleiro, guerreiro, nobre, paladino.',
    resumo: 'O honrado Deus Dragão de Tamu-ra. Mesmo após a quase extinção do Império de Jade pela Tormenta, manteve sua dignidade inabalável e agora recompensa a lealdade e a gratidão junto ao Reinado.',
    crencas: 'Promover a honra acima de tudo. Proteger Tamu-ra e o Reinado de Arton. Praticar honestidade, coragem, cortesia e compaixão. Demonstrar integridade e dignidade. Ser leal a seus companheiros. Buscar redenção após cometer desonra.',
    obrigacoes: 'Antigas proibições quanto a devotos estrangeiros ou do gênero feminino não mais se aplicam. Contudo, devotos de Lin-Wu ainda devem demonstrar comportamento honrado, jamais recorrendo a mentiras e subterfúgios: são proibidos de tentar qualquer ação que exigiria um teste de Enganação, Furtividade ou Ladinagem.'
  },
  {
    name: 'Marah',
    titulo: 'Deusa da Paz e do Amor',
    page: 184,
    lbPage: 101,
    outrosNomes: 'Deusa da Paz; a Dama Branca; a Donzela Deslumbrante; o Deleite do Panteão; Lyon-na, entre os elfos; Haya, entre as fadas; Verticordia, entre os minotauros; Kijah, entre os anões.',
    areas: 'Paz, amor, paixão, alegria, festas, beleza.',
    simbolo: 'Uma pena sobre um coração (ou coração vermelho).',
    energia: 'Positiva',
    arma: 'Nenhuma (devotos desta deusa não podem lançar a magia Arma Espiritual e similares).',
    cores: 'Branco',
    lema: '“A paz deve ser celebrada com alegria e amor, não com solenidade!”',
    racas: 'Aggelus, elfo, gnoll, hynne, qareen, pteros, sátiro, velocis.',
    classes: 'Bardo, nobre, paladino.',
    resumo: 'A única entre os vinte deuses que se recusa a lutar. Almeja um mundo sem violência, dor ou tristeza, preenchendo Arton com amor, beleza, alegria e festas para que o desejo de guerrear desapareça.',
    crencas: 'Praticar o amor e a gratidão pela vida e pela bondade. Promover a paz, harmonia e felicidade. Aliviar a dor e o sofrimento, trazer conforto aos aflitos. Praticar a caridade e o altruísmo. Oferecer clemência, perdão e redenção.',
    obrigacoes: 'Devotos de Marah não podem causar dano, perda de PV e condições a criaturas, exceto enfeitiçado, fascinado e pasmo (fornecer bônus em dano também é proibido). Em combate, só podem proteger, curar, fugir, render-se ou aceitar a morte. Jamais causam violência, nem mesmo para se salvar.'
  },
  {
    name: 'Megalokk',
    titulo: 'Deus dos Monstros',
    page: 188,
    lbPage: 101,
    outrosNomes: 'Fin-Horak, entre os dragões; o Destruidor, entre os centauros; Typhon, entre as nagahs; Sugora, entre os tamuranianos; o Indomável, entre os moreau; Makalax, entre os anões; Troldhaugen, entre os finntroll; Monstro-Pai, entre quase todos os monstros.',
    areas: 'Monstros, morte, fúria, destruição.',
    simbolo: 'Figura de uma garra ou monstro.',
    energia: 'Negativa',
    arma: 'Maça',
    cores: 'Nenhuma',
    lema: '“Humanos, elfos, anões… Todos devem morrer.”',
    racas: 'Bugbear, centauro, ceratops, elfo-do-mar, finntroll, galokk, gnoll, goblin, harpia, hobgoblin, kallyanach, kobolds, medusa, minotauro, nagah, nezumi, ogro, orc, sulfure, tabrachi, trog, voracis, yidishan.',
    classes: 'Bárbaro, caçador, druida, lutador, treinador.',
    resumo: 'Mais uma entidade primordial do que um deus convencional, Megalokk encarna a selvageria, a fúria e o descontrole absoluto das criaturas que desafiam o Grande Ciclo e a civilização.',
    crencas: 'Praticar a violência, a soberania do mais forte. Jamais reprimir os próprios instintos e desejos. Jamais ser domado, desafiar qualquer forma de controle. Jamais oferecer perdão ou rendição. Eliminar os fracos. Destruir seus inimigos.',
    obrigacoes: 'Devotos de Megalokk devem rejeitar os modos civilizados e se entregar à ferocidade, descontrole e impaciência. Você é proibido de usar perícias baseadas em Inteligência ou Carisma (exceto Adestramento e Intimidação) e não pode preparar uma ação, escolher 10 ou 20 em testes e sustentar efeitos (pois são ações que exigem foco e paciência).'
  },
  {
    name: 'Nimb',
    titulo: 'Deus do Caos',
    page: 192,
    lbPage: 102,
    outrosNomes: 'Deus do Caos, da Sorte e do Azar; Provedor da Sorte; Sábio Insano; o Instável; Agente da Mudança; Jajax, entre os anões.',
    areas: 'Caos, sorte, azar, loucura, coragem, destino, mudanças.',
    simbolo: 'Um dado de seis faces, com símbolos imprevisíveis em cada uma.',
    energia: 'Qualquer',
    arma: 'Nenhuma e todas; sua arma muda constantemente, adaptando-se ao momento, ou não.',
    cores: 'Preto, branco, vermelho, púrpura',
    lema: '“Khalmyr tem o tabuleiro, mas quem move as peças é Nimb.”',
    racas: 'Duende, gnoll, goblin, naidora, orc, qareen, sátiro, sílfide, tabrachi, yidishan.',
    classes: 'Arcanista, bárbaro, bardo, bucaneiro, inventor, ladino, treinador.',
    resumo: 'Personificação da aleatoriedade, da sorte, do azar e da mudança incessante. Mais temido do que venerado, ensina que nada está escrito e que o caos é a única verdade por trás da ilusão de ordem.',
    crencas: 'Reverenciar o caos, a aleatoriedade, a sorte e o azar. Praticar a ousadia e a rebeldia, desafiar regras e leis. Rejeitar o bom senso. Tornar o mundo mais interessante. Ou divertido. Ou terrível. Ou não.',
    obrigacoes: 'Por serem incapazes de seguir regras, devotos de Nimb não têm “obrigações” verdadeiras (portanto, nunca perdem PM por descumprirem suas O&amp;R). Contudo, sofrem restrições que não podem ignorar: –5 em testes de perícias baseadas em Carisma e, no início de cada cena de ação, role 1d6 — com resultado 1, você fica confuso (mesmo que seja imune a esta condição).'
  },
  {
    name: 'Oceano',
    titulo: 'Deus dos Mares',
    page: 196,
    lbPage: 102,
    outrosNomes: 'Grande Oceano; Ronn-Tirk, entre os elfos terrestres; Capitão Jor, entre os marinheiros; Midrinn, entre os anões.',
    areas: 'Mares, criaturas marinhas, marinheiros, água, tempestades.',
    simbolo: 'Uma concha.',
    energia: 'Qualquer',
    arma: 'Tridente',
    cores: 'Azul-marinho, verde-água',
    lema: '“Somente vivendo em comunhão com o Oceano podemos receber a graça divina.”',
    racas: 'Dahllan, elfo-do-mar, hynne, kappa, minotauro, sereia/tritão.',
    classes: 'Bárbaro, bucaneiro, caçador, druida, treinador.',
    resumo: 'Entidade serena, imensa e misteriosa — hoje aparentemente desaparecida de seu reino divino, embora seus clérigos ainda conjurem milagres e suas Obrigações &amp; Restrições permaneçam em vigor.',
    crencas: 'Reverenciar os mares, o oceano e os seres que ali habitam. Promover harmonia entre o oceano e o mundo seco. Proteger os seres marinhos, mas também os seres do mundo seco que se aventuram sobre as ondas. Demandar devido respeito ao mar e seu poder.',
    obrigacoes: 'As únicas armas permitidas para devotos do Oceano são a azagaia, a lança, o tridente e a rede. Podem usar apenas armaduras leves. O devoto também não pode se manter afastado do oceano por mais de um mês.'
  },
  {
    name: 'Sszzaas',
    titulo: 'Deus da Traição',
    page: 200,
    lbPage: 103,
    outrosNomes: 'Deus da Traição, do Mistério e do Conhecimento Oculto; o Senhor dos Segredos; o Mestre dos Mistérios; o Deus Serpente; o Corruptor; Khassir-Thalier, entre os elfos; Lacertos, entre as nagahs; o Vizir Negro, entre os sar-allan; Zhariesk, entre os dragões; Sargos, entre os anões.',
    areas: 'Conhecimento proibido, segredos, manipulação, traição, veneno, serpentes.',
    simbolo: 'Uma naja vertendo veneno pelas presas.',
    energia: 'Negativa',
    arma: 'Adaga',
    cores: 'Verde, preto, cinza, marrom, vermelho',
    lema: '“Seu segredo está seguro comigo.”',
    racas: 'Finntroll, medusa, nagah, tabrachi.',
    classes: 'Arcanista, bardo, bucaneiro, inventor, ladino, nobre.',
    resumo: 'O mais enigmático, sagaz e perigoso entre os deuses. Senhor dos segredos proibidos e da traição, acredita que lealdade é fraqueza e que a astúcia sempre triunfa sobre a força bruta.',
    crencas: 'Praticar a mentira e a trapaça. Buscar sempre a solução mais inteligente. Demonstrar que lealdade e confiança são fraquezas e devem ser eliminadas. Promover competição, rivalidade, desconfiança. Usar os recursos do inimigo para alcançar seus objetivos. Levar outros a se sacrificarem em seu lugar.',
    obrigacoes: 'O devoto deve realizar um ato de traição, intriga ou corrupção por dia (ou por sessão de jogo, o que demorar mais) como oferenda a Sszzaas — pouco importa se o alvo é aliado ou inimigo. Em termos de jogo, trata-se de uma ação exigindo um teste de Enganação com CD mínima 15 + metade do seu nível.'
  },
  {
    name: 'Tanna-Toh',
    titulo: 'Deusa do Conhecimento',
    page: 204,
    lbPage: 103,
    outrosNomes: 'Mãe da Palavra; Guardiã da Mente; Mestra do Saber; Patrona do Pensar; Gilmek, entre os anões.',
    areas: 'Verdade, descobertas, escrita, artes, investigação, ensino, bardos, povos civilizados, cultura, ciência, livros, progresso.',
    simbolo: 'Rolo de pergaminho e pena.',
    energia: 'Qualquer',
    arma: 'Bordão',
    cores: 'Branco, amarelo, cinza claro',
    lema: '“Nenhum conhecimento é proibido. Pergunte o que quiser.”',
    racas: 'Golem, kliren, mashin, tengu.',
    classes: 'Arcanista, bardo, inventor, nobre, paladino.',
    resumo: 'Padroeira de professores, cientistas, escritores, inventores e pesquisadores. Leva educação e cultura para todo o Reinado, opondo-se à ignorância, às mentiras e ao ocultamento de verdades.',
    crencas: 'Reverenciar a mente racional, o conhecimento, a civilização e a verdade. Proteger o progresso e o avanço dos povos civilizados. Promover o ensino e a prática das artes e das ciências. Solucionar todos os mistérios, revelar todas as mentiras. Buscar novo conhecimento. Não tolerar a ignorância.',
    obrigacoes: 'Devotos de Tanna-Toh jamais podem recusar uma missão que envolva a busca por um novo conhecimento ou informação. Além disso, o devoto sempre deve dizer a verdade e nunca pode se recusar a responder uma pergunta direta, pouco importando as consequências. É proibido para ele esconder qualquer conhecimento.'
  },
  {
    name: 'Tenebra',
    titulo: 'Deusa das Trevas',
    page: 208,
    lbPage: 104,
    outrosNomes: 'Deusa das Trevas e dos Mortos-Vivos; Lulna, entre os minotauros; Luah-Kai, entre os trogloditas; Ayrelynn, entre os anões; Mãe Noite, entre os mortos-vivos.',
    areas: 'Noite, anões, mortos-vivos, licantropos, desobediência, criaturas noturnas ou subterrâneas, necromantes, tentação, trevas, pólvora.',
    simbolo: 'Estrela de cinco pontas.',
    energia: 'Negativa',
    arma: 'Adaga',
    cores: 'Preto, roxo, azul escuro',
    lema: '“Algo tão belo quanto a noite não pode ser maligno.”',
    racas: 'Anão, bugbear, finntroll, gnoll, harpia, hobgoblin, kobolds, medusa, nagah, nezumi, qareen, ogro, orc, osteon, sulfure, tabrachi, trog.',
    classes: 'Arcanista, bardo, druida, ladino, treinador.',
    resumo: 'Grande rival de Azgher e co-criadora dos anões ao lado de Khalmyr. Mãe de tudo que anda e rasteja na escuridão — dos nobres anões aos mortos-vivos —, sedutora, misteriosa e insondável.',
    crencas: 'Reverenciar a noite, a escuridão, a lua e as estrelas. Proteger segredos e mistérios, proteger tudo que é oculto e invisível. Reverenciar a não vida e os mortos-vivos, propagar a prática da necromancia. Rejeitar o sol e a luz.',
    obrigacoes: 'Tenebra proíbe que seus devotos sejam tocados por Azgher, o odiado rival. O devoto deve se cobrir inteiramente durante o dia, sem expor ao sol nenhum pedaço de pele.'
  },
  {
    name: 'Thwor',
    titulo: 'Deus dos Goblinoides',
    page: 212,
    lbPage: 104,
    outrosNomes: 'Thwor Khoshkothruk; Thwor Ironfist, entre os povos do norte; o Ayrrak.',
    areas: 'Duyshidakk, liberdade, guerra, vida, morte, anarquia, eclipses, lealdade, mudança, destino, superação, vingança, Akzath.',
    simbolo: 'Um grande punho fechado.',
    energia: 'Qualquer',
    arma: 'Machado de guerra',
    cores: 'Verde, vermelho, marrom, negro',
    lema: '“O Mundo Como Deve Ser.”',
    racas: 'Todas duyshidakk (exceto aquelas com devoção específica que não inclui Thwor).',
    classes: 'Todas duyshidakk (exceto aquelas com devoção específica que não inclui Thwor).',
    resumo: 'Nascido durante um eclipse, o general bugbear uniu os goblinoides nos duyshidakk, encerrou a Infinita Guerra e derrotou o antigo Deus da Morte Ragnar para ascender ao Panteão.',
    crencas: 'Reverenciar a lealdade, a força e a coragem. Promover a união entre goblins, hobgoblins, bugbears, orcs, ogros e outros povos humanoides. Reverenciar o caos, a mutação, a vida sempre em movimento. Proteger a cultura e o modo de vida goblinoide. Destruir os elfos.',
    obrigacoes: 'Não importando sua raça, o devoto de Thwor deve ser duyshidakk — aceito como membro do povo goblinoide. Também deve se esforçar para que “O Mundo Como Deve Ser” tome o continente. Deve sempre procurar fazer alianças com goblinoides e só lutar contra eles em último caso.'
  },
  {
    name: 'Thyatis',
    titulo: 'Deus da Ressurreição e da Profecia',
    page: 216,
    lbPage: 104,
    outrosNomes: 'Deus da Ressurreição, da Profecia e das Segundas Chances (Thyatis não é conhecido por outros nomes).',
    areas: 'Ressurreição, profecia, segundas chances, redenção, aventureiros, coragem, fogo.',
    simbolo: 'Uma ave fênix.',
    energia: 'Positiva',
    arma: 'Espada longa',
    cores: 'Laranja, ouro, amarelo',
    lema: '“Todos merecem uma segunda chance.”',
    racas: 'Aggelus, eiradaan.',
    classes: 'Cavaleiro, guerreiro, inventor, lutador, paladino.',
    resumo: 'Movido por otimismo e coragem inabalável, Thyatis concede profecias, ressurreições e segundas chances — pois para a Fênix todos os erros podem ser corrigidos e o futuro pode ser mudado para melhor.',
    crencas: 'Proteger a vida e aqueles necessitados de novas chances. Renegar a morte e a mentira. Ajudar os perdidos a encontrar seus caminhos e alcançar seus destinos. Oferecer clemência, perdão e redenção.',
    obrigacoes: 'Devotos de Thyatis são proibidos de matar criaturas inteligentes (Int –3 ou maior). Podem atacar e causar dano, mas jamais levar à morte — preferindo armas e ataques que apenas incapacitam ou causam dano não letal.'
  },
  {
    name: 'Valkaria',
    titulo: 'Deusa da Humanidade, da Ambição e da Aventura',
    page: 220,
    lbPage: 105,
    outrosNomes: 'Deusa da Humanidade, da Ambição e da Aventura; Deusa da Ambição; Mãe da Humanidade.',
    areas: 'Humanos, ambição, ousadia, evolução, conquista, aventuras.',
    simbolo: 'A Estátua de Valkaria, ou seis faixas entrelaçadas.',
    energia: 'Positiva',
    arma: 'Mangual',
    cores: 'Vermelho, púrpura',
    lema: '“Valkaria não criou os humanos para se ajoelharem perante os deuses. Ela os criou para superá-los.”',
    racas: 'Todas.',
    classes: 'Todas, exceto aquelas com devoção específica que não inclui Valkaria (como druida).',
    resumo: 'Atual líder do Panteão. Deusa mais ousada e imperfeita, libertada de seu antigo cativeiro por aventureiros e exaltada quando Mestre Arsenal — um humano — superou Keenn.',
    crencas: 'Praticar o otimismo, a evolução e a rebeldia. Desafiar limites, almejar o impossível. Combater o mal, a opressão e a tirania. Proteger a liberdade. Aceitar o novo e diferente e adaptar-se a ele. Demonstrar ambição, paixão e coragem. Desfrutar e amar a vida.',
    obrigacoes: 'Valkaria odeia o conformismo. Seus devotos são proibidos de fixar moradia em um mesmo lugar, não podendo permanecer mais de 2d10+10 dias na mesma cidade (ou vila, aldeia, povoado…) ou 1d4+2 meses no mesmo reino. Também são proibidos de se casar ou formar qualquer união estável.'
  },
  {
    name: 'Wynna',
    titulo: 'Deusa da Magia',
    page: 224,
    lbPage: 105,
    outrosNomes: 'Dallia, entre os elfos.',
    areas: 'Magia, arcanistas, gênios.',
    simbolo: 'Anel metálico, com ou sem runas.',
    energia: 'Qualquer',
    arma: 'Adaga',
    cores: 'Cinza, ou as seis cores da magia combinadas: verde azulado, vermelho, azul, verde, branco, preto',
    lema: '“A magia é mais preciosa que a vida. Como tal, não deve ser negada a ninguém.”',
    racas: 'Duende, elfo, eiradaan, golem, kallyanach, mashin, nagah, pteros, qareen, sátiro, sílfide, tengu.',
    classes: 'Arcanista, bardo, treinador.',
    resumo: 'A exuberante e generosa Deusa da Magia. Concede magia a todos que a pedem, pois acredita que o dom arcano é mais precioso que a vida e jamais deve ser negado a ninguém.',
    crencas: 'Reverenciar a magia arcana e seus praticantes. Promover o ensino da magia. Usar a magia para proteger os necessitados e trazer felicidade ao mundo.',
    obrigacoes: 'Devotos de Wynna devem praticar a bondade e a generosidade de sua deusa, jamais recusando um pedido de ajuda de alguém inocente. Além disso, são proibidos de matar seres mágicos (elfos, qareen, sílfides e outros a critério do mestre) e conjuradores arcanos.'
  }
];

const DEUSES_MENORES = [
  {
    name: 'Gwendolynn',
    titulo: 'A Deusa da Liberdade',
    natureza: 'Mortal ascendida, status divino 3',
    page: 231,
    img: ICONS.abencoado,
    simbolo: 'Um elo de corrente partido ao meio.',
    energia: 'Positiva',
    arma: 'Cajado de batalha (Guia de NPCs, p. 17).',
    devotos: 'Dahllan, duendes, elfos, elfos-do-mar, eiradaan, galokk, goblins, lefou, minotauros, qareen, kliren, sátiros, sílfides, velocis, bardos, bucaneiros, inventores, ladinos, paladino (único).',
    poderConcedido: 'Liberdade Irrestrita',
    resumo: 'Ex-aventureira elfa e antiga clériga de Tanna-Toh, participou da Revolta da Lavoura para encerrar o escravagismo no Império de Tauron, expôs a traição de Glórienn e ascendeu a deusa menor protegendo Tiberus da Tormenta. Prega liberdade contra qualquer escravidão física ou mental.',
    crencas: 'Libertar escravos. Libertar mentes. Transformar sistemas rígidos e antiquados. Lutar contra qualquer submissão involuntária. Pregar a independência.',
    obrigacoes: 'Devotos de Gwendolynn jamais podem recusar uma missão que envolva a libertação de escravos, exceto quando isso significa a morte ou a ruína de seus próprios aliados.'
  },
  {
    name: 'Mauziell',
    titulo: 'A Deusa das Avós',
    natureza: 'Entidade primordial, status divino 4',
    page: 231,
    img: ICONS.amuleto,
    simbolo: 'Uma cesta de piquenique.',
    energia: 'Positiva',
    arma: 'Bengala (conta como uma clava; Tormenta20, p. 147).',
    devotos: 'Anões, centauros, duendes, elfos, gnolls, lefou, qareen, hynne, sátiros, tengu, arcanistas, bardos, caçadores, cavaleiros, guerreiros, nobres, paladino (único).',
    poderConcedido: 'Guardei para Você',
    resumo: 'Uma velhinha enrugada que vive em uma cabana inalcançável por magia na floresta de Tollon, com idade para ser avó de deuses e mortais. Guardiã de memórias e objetos esquecidos, teve papel decisivo na libertação de Tamu-ra ao derrotar Andaluzia, a Bruxa sem Rosto.',
    crencas: 'Cuidar dos outros como se fossem netos. Guardar coisas para que não se percam. Instigar pessoas a agir de forma adequada. Servir como exemplo.',
    obrigacoes: 'Um devoto de Mauziell é, para todos os efeitos, uma avó, e precisa da ajuda de seus “netos” para realizar tarefas cotidianas. Deve pedir a ajuda de uma criatura para realizar alguma tarefa pelo menos uma vez por dia (ou por sessão de jogo, o que demorar mais); a criatura deve passar em um teste de perícia aplicável ao pedido com CD mínima 15 + metade do seu nível.'
  },
  {
    name: 'Tibar',
    titulo: 'O Deus do Comércio',
    natureza: 'Mortal ascendido, status divino 5',
    page: 233,
    img: ICONS.gema,
    simbolo: 'Um tibar.',
    energia: 'Qualquer',
    arma: 'Não há (devotos deste deus não podem usar a magia Arma Espiritual e similares).',
    devotos: 'Anões, elfos, golens, hynne, kallyanach, kliren, minotauros, nagahs, qareen, arcanistas, bardos, bucaneiros, caçadores, guerreiros, inventores, nobres.',
    poderConcedido: 'Incentivador da Economia',
    resumo: 'Cerca de 400 anos atrás, o conselheiro real Quindogar Tolliannor cunhou a moeda de prata de 1,5 cm que regulamentou o comércio em Arton e acabou ascendendo como Tibar, tomando para si a face da própria moeda. Toda troca ou escambo é seu domínio.',
    crencas: 'Realizar negócios. Completar transações comerciais. Incentivar a troca de bens e mercadorias. Criar e proteger caravanas comerciais. Vender e comprar itens. Fomentar a prosperidade.',
    obrigacoes: 'Um devoto de Tibar nunca pode deixar de comercializar! Ele sempre deve barganhar em qualquer transação financeira de que participar e, uma vez a cada semana, deve gastar pelo menos T$ 50 por patamar em itens ou serviços.'
  }
];

const ANTIGOS_DEUSES = [
  {
    name: 'Glórienn',
    titulo: 'Antiga Deusa dos Elfos e da Perfeição (Mortal / Deposta)',
    page: 238,
    img: ICONS.arcoLongo,
    status: 'Caída — hoje mortal (sem concessão de poderes divinos em 1420).',
    outrosNomes: 'Deusa dos Elfos e da Perfeição; Sylvara, entre as fadas; Nimriel, a Dama de Olhos Tristes, entre os elfos-do-mar; Vaelyndra, a Princesa dos Cânticos, entre os dragões; Elariel, entre os gnolls; Thutrialda, entre os hobgoblins.',
    simbolo: 'Um arco e uma flecha dourados.',
    armaHistorica: 'Espada e arco.',
    resumo: 'Antiga criadora dos elfos e de Nivenciuén, caiu em desespero após a queda de Lenórienn e sua derrota para Thwor. Buscou uma arma contra os goblinoides, inadvertidamente abrindo caminho à Tormenta; fugiu de seu próprio reino divino, tornou-se deusa menor escrava de Tauron, traiu-o no combate contra Aharadak e perdeu até o status de deusa menor. Hoje é mortal e seu paradeiro é desconhecido.',
    crencas: 'Preservar a memória e a glória passada dos elfos; cultuar a perfeição, a arte, a magia e a graciosidade élficas. Muitos remanescentes e autoproclamados “últimos paladinos” acreditam que Glórienn foi vítima de conspiração, sonham em restaurá-la ao Panteão e nutrem profundo ódio por goblinoides e duyshidakk.',
    obrigacoes: 'Na época atual (1420), Glórienn não concede mais poderes divinos; regras para devotos de épocas anteriores constam em <em>Guerra Artoniana</em> e <em>A Libertação de Valkaria</em> (DA, p. 245). Historicamente — ou em campanhas alternativas / resquícios divinos — espera-se lealdade inabalável aos elfos, proteção ao povo élfico acima de tudo e rejeição à inferioridade diante dos demais povos.'
  },
  {
    name: 'Keenn',
    titulo: 'Antigo Deus da Guerra (Morto)',
    page: 240,
    img: ICONS.machadoGuerra,
    status: 'Morto — derrotado por Mestre Arsenal em torneio planar (sucedido por Arsenal).',
    outrosNomes: 'Hullaim, entre os anões; Glada, entre os minotauros; Hrumork, entre os orcs; Gorak, entre certos povos bárbaros.',
    simbolo: 'Escudo ou armas de guerra (emblemático do antigo culto de Yudennach; hoje superado pelo símbolo de Arsenal).',
    armaHistorica: 'Machado de guerra / armas marciais.',
    resumo: 'Violento e selvagem, antigo patrono de nações militaristas como Yudennach, Keenn deleitava-se na guerra pela guerra e negava curas mágicas a seus fiéis. Foi desafiado e morto por seu sumo-sacerdote, Mestre Arsenal, armado com a <em>Holy Avenger</em> — embora escrituras de Arsenal afirmem que Keenn orquestrou a própria derrota por saber-se incapaz de enfrentar o perigo futuro que se aproximava.',
    crencas: 'Inflamar a guerra e os conflitos como parte indispensável do amadurecimento dos povos. Honrar a coragem brutal no campo de batalha, desprezar a covardia e reverenciar o combate direto. Entre os poucos fiéis remanescentes que não se converteram a Arsenal, muitos cultivam rivalidade ou inveja contra o novo Deus da Guerra.',
    obrigacoes: 'Na época atual (1420), Keenn está morto e não concede mais poderes divinos; regras para devotos históricos constam em <em>Guerra Artoniana</em> e <em>A Libertação de Valkaria</em> (DA, p. 245). Historicamente, não permitia recuo ou covardia e negava aos fiéis o uso de curas mágicas.'
  },
  {
    name: 'Ragnar',
    titulo: 'Antigo Deus da Morte e dos Goblinoides (Morto)',
    page: 241,
    img: ICONS.foice,
    status: 'Morto — destruído por Thwor Khoshkothruk e pela Flecha de Fogo (sucedido por Thwor).',
    outrosNomes: 'Deus dos Bugbears; Deus da Morte dos Goblinoides; Leen, entre os humanos; Krogathar, entre os elfos; Rakur, entre os anões; Morkhul, entre os gnolls; Maz’korak, entre os trogs.',
    simbolo: 'Foice (aspecto Leen) ou emblemas sombrios da Morte e dos bugbears.',
    armaHistorica: 'Foice / maça.',
    resumo: 'Antigo Deus Menor dos bugbears, ascendeu após a Revolta dos Três como Deus da Morte — também venerado em segredo por humanos como o sutil e cruel Leen. Conspirou com uma profecia de Thyatis para sacrificar Lamnor inteiro com a Flecha de Fogo, mas Thwor virou o jogo: encarnado como humano, Ragnar tombou sob um fragmento do cometa enquanto Thwor ascendia. Seus destroços formam a Ossada de Ragnar.',
    crencas: 'Venerar a Morte como força suprema e inevitável da Criação (aspecto Leen) ou a supremacia e conquista dos goblinoides sobre os demais povos (aspecto Ragnar). Algumas seitas bugbears recusam-se a aceitar sua morte e aguardam uma nova profecia que derrube Thwor; antigos cultistas de Leen frequentemente migraram para Tenebra ou Kallyadranoch.',
    obrigacoes: 'Na época atual (1420), Ragnar está morto e não concede mais poderes divinos; regras históricas constam em suplementos de eras anteriores (DA, p. 245). Historicamente, os Ceifeiros de Leen realizavam rituais de autoflagelação, tortura e sacrifício, e os fiéis goblinoides dedicavam-se à destruição das raças não goblinoides.'
  },
  {
    name: 'Tauron',
    titulo: 'Antigo Deus da Força e dos Minotauros (Morto)',
    page: 242,
    img: ICONS.martelo,
    status: 'Morto — abatido por Aharadak após traição de Glórienn em Tiberus (sucedido por Aharadak).',
    outrosNomes: 'Deus dos Minotauros; Deus da Coragem; Grande Rei Horkkon, entre os orcs e os gigantes; Li-Chak, entre os trogs.',
    simbolo: 'Cabeça de touro / emblemas táuricos de Tapista.',
    armaHistorica: 'Machado táurico / armas corpo a corpo (minotauros tradicionalmente desprezam armas de projéteis).',
    resumo: 'Criador dos minotauros e fundador espiritual de Tapista e do Império de Tauron. Chegou a liderar o Panteão após a abdicação de Khalmyr durante as Guerras Táuricas, mas morreu em Tiberus defendendo seu povo da Tormenta, traído por uma flechada de Glórienn. Seu corpo gigantesco ainda jaz nos escombros de Tiberus, e aparições conhecidas como <em>fúrias de Tauron</em> rondam o local.',
    crencas: 'Honrar a força física e interior, a coragem e a determinação. Os fortes dominam os fracos e, em contrapartida, têm o dever de proteger os fracos. Filósofos estoicos sustentam que adorar Tauron sem receber recompensas divinas é a prova máxima de força e lealdade.',
    obrigacoes: 'Na época atual (1420), Tauron está morto e não concede mais poderes divinos; regras históricas constam em <em>Guerra Artoniana</em> e <em>A Libertação de Valkaria</em> (DA, p. 245). Historicamente, exigia bravura, honra marcial, proteção aos fracos sob sua guarda e desprezo à covardia ou dependência alheia.'
  },
  {
    name: 'Tilliann',
    titulo: 'Antigo Deus da Criatividade e dos Gnomos (Deposto / Quase Mortal)',
    page: 243,
    img: ICONS.ferramenta,
    status: 'Deposto — destituído após a Revolta dos Três; vaga como mendigo louco próximo à estátua de Valkaria.',
    outrosNomes: 'Deus da Criatividade; o Primeiro Rebelde; Fizzlawack, entre os gnomos de outros mundos; Craere-Thei-Otita, entre os kliren.',
    simbolo: 'Não possui culto formal conhecido em Arton (associado ao cristal rosado e às invenções de Skerry).',
    armaHistorica: 'Nenhuma registrada.',
    resumo: 'O mais inquisitivo dos vinte deuses originais, criador dos gnomos em Skerry (cujos descendentes sobrevivem nos kliren). Descobriu a Anticriação e, com Valkaria e Kallyadranoch, criou os lefeu — enlouquecendo ao vê-los destruir seus deuses falsos. Derrotado na Revolta dos Três, teve sua essência divina drenada para erguer a barreira entre Criação e Anticriação, e vagueou por Arton como o “Herói Louco”. Nas últimas décadas, recuperou parte de sua sanidade, memória e centelha divina.',
    crencas: 'Cultivar a curiosidade incansável, o amor pelas perguntas e possibilidades infinitas, a engenhosidade mecânica e a criatividade sem fronteiras — lembrando o preço terrível da criação sem ética ou reflexão.',
    obrigacoes: 'Nunca houve devotos formais de Tilliann no mundo material (DA, p. 245), embora aventureiros com conexão especial possam interagir com ele (como em <em>Fim dos Tempos Arco 2: Valkaria</em>). Seu legado inspira inventores e kliren a buscar sempre aprimoramentos, testes e novas ideias.'
  }
];

const SACERDOTES = [
  {
    deus: 'Aharadak', page: 12,
    desc: 'Vistos como cultistas profanos, consideram-se arautos da chegada inevitável da Tormenta e mediadores entre lefeu e artonianos. Pregam que a Anticriação elimina guerras, preconceitos e diferenças — e, sendo Aharadak o único deus sem restrição de devotos, alguns acolhem refugiados lefou enquanto outros atuam até ao lado de grupos que combatem a Tormenta (talvez como isca de corrupção).',
    indumentaria: 'Muitos vestem mantos rústicos por desprezo à individualidade; outros ostentam trajes elaborados, invariavelmente em vermelho vivo.',
    fund: 'Fundamentalista: Sacerdote de Aharadak'
  },
  {
    deus: 'Allihanna', page: 12,
    desc: 'Conhecidos como xamãs, atuam como guias espirituais e conselheiros em pequenas comunidades ou tribos. Tratam doenças, concedem bênçãos, realizam adivinhações e intermediam contatos com forasteiros — frequentemente cultuando Allihanna por meio de animais totêmicos como a Divina Serpente das voracis ou o Urso Dourado das Sanguinárias.',
    indumentaria: 'Trajes cerimoniosos em tons naturais e sóbrios de verde e marrom, adornados com amuletos, pinturas ritualísticas e símbolos sagrados.',
    fund: 'Fundamentalista: Sacerdote de Allihanna'
  },
  {
    deus: 'Arsenal', page: 13,
    desc: 'Ocupam os antigos papéis dos sacerdotes de Keenn como chefes de guerra e conselheiros militares em ambos os lados de grandes batalhas. Não fazem guerra pela guerra, mas para fortalecer Arton e conquistar a vitória — são guerreiros perspicazes, pragmáticos e estratégicos que estudam o inimigo e criam meios para vencer.',
    indumentaria: 'Tantas camadas de metal quanto puderem vestir, emulando a forma blindada de Arsenal, preferencialmente em verde e púrpura.',
    fund: 'Fundamentalista: Sacerdote de Arsenal'
  },
  {
    deus: 'Azgher', page: 13,
    desc: 'Guias e líderes espirituais em Halak-Tûr e em todo o Reinado, conduzem cerimônias ao nascer e pôr do sol. Seu aspecto vigilante atrai caçadores de bandidos e monstros — inclusive membros de raças improváveis como osteon e trogs — e glorifica o bom tempo, a beleza e a segurança da luz.',
    indumentaria: 'Trajes brancos com detalhes dourados e rosto sempre oculto por lenços ou máscaras douradas gravadas com o sol.',
    fund: 'Fundamentalista: Sacerdote de Azgher'
  },
  {
    deus: 'Hyninn', page: 14,
    desc: 'Não há ordem formal: um candidato precisa encontrar um clérigo e passar na prova final — enganar o próprio mestre. Atuam como conselheiros ou chefes de guildas criminosas (seus templos são sagrados e livres de crimes) e, em grupos de aventureiros, costumam ocupar o papel de especialistas em masmorras, armadilhas e portas trancadas.',
    indumentaria: 'Quando não estão disfarçados, vestem trajes comuns com instrumentos de ofício em cintos e bolsas, muitos cobrindo o rosto com lenços ou máscaras e ocultando o símbolo sagrado sob a roupa.',
    fund: 'Fundamentalista: Sacerdote de Hyninn'
  },
  {
    deus: 'Kallyadranoch', page: 14,
    desc: 'Tiranos orgulhosos e territoriais que enxergam demais criaturas como inferiores e desprezam a corruptela “Kally”. Diferente dos sszzaazitas, agem abertamente ostentando poder e majestade. Não se organizam em cultos (não há espaço para iguais), mas buscam servir dragões verdadeiros e venerar sua grandeza.',
    indumentaria: 'Vestimentas chamativas e coloridas com motivos dracônicos — armaduras decoradas com escamas, garras e presas, ou mantos e robes majestosos.',
    fund: 'Fundamentalista: Sacerdote de Kallyadranoch'
  },
  {
    deus: 'Khalmyr', page: 14,
    desc: 'Outrora os sacerdotes mais influentes de Arton, ainda atuam como conselheiros espirituais e magistrados nos tribunais do Reinado (muitos trazem o símbolo de Khalmyr gravado na tribuna). Como aventureiros, são valorosos em batalha e tão inflexíveis quanto paladinos na exigência de retidão.',
    indumentaria: 'Mantos azul-escuros exibindo em branco o símbolo sagrado de Khalmyr.',
    fund: 'Fundamentalista: Sacerdote de Khalmyr'
  },
  {
    deus: 'Lena', page: 15,
    desc: 'Quase exclusivamente mulheres — embora a recente adesão de golens e osteon mostre que a maternidade pode se dar também por adoção ou meios mágicos. Atuam como curandeiras em aldeias, templos-clínicas e campos de batalha (protegidas pelo costume de não agressão quando não lutam), sempre preferindo capturar inimigos com vida.',
    indumentaria: 'Cores brilhantes como verde, amarelo e branco, com rigorosa higiene e banhos constantes (que salvam pacientes de infecções).',
    fund: 'Fundamentalista: Sacerdote de Lena'
  },
  {
    deus: 'Lin-Wu', page: 15,
    desc: 'Conhecidos como <em>shugenja</em> em Tamu-ra, dedicam-se à reconstrução do Império de Jade e atuam no continente em dívida de honra com o Reinado. Considerados alta nobreza arcano-divina em sua terra, buscam unir magia e aço ao lado de combatentes, resgatar tesouros tamuranianos e combater os <em>akumushi</em> (lefeu).',
    indumentaria: 'Trajes de seda nas cores brilhantes do Deus Samurai: vermelho, verde e dourado.',
    fund: 'Fundamentalista: Sacerdote de Lin-Wu'
  },
  {
    deus: 'Marah', page: 16,
    desc: 'Defensores convictos da paz, atuam como diplomatas, conselheiros e embaixadores — seus templos são magicamente protegidos contra qualquer ato violento. Acolhem vítimas de tragédias (como elfos e refugiados da Guerra Artoniana), mas celebram a vida com alegria, canto, dança, festas, casamentos e amor.',
    indumentaria: 'Branco no cotidiano, adotando cores festivas em celebrações e trajes mais insinuantes que outros cleros.',
    fund: 'Fundamentalista: Sacerdote de Marah'
  },
  {
    deus: 'Megalokk', page: 16,
    desc: 'Xamãs que lideram ou aconselham comunidades de monstros (orcs, trogs, gigantes ou povos selvagens), protegendo a espécie e lutando por sua supremacia na cadeia alimentar. Guardiões dos costumes da tribo e mediadores temidos com forasteiros — inclusive aventureiros com oferendas generosas.',
    indumentaria: 'Quase nunca usam roupas (confiando em pelagem, escamas ou carapaças), mas ostentam muitos amuletos de ossos e troféus.',
    fund: 'Fundamentalista: Sacerdote de Megalokk'
  },
  {
    deus: 'Nimb', page: 17,
    desc: '“Khalmyr tem o tabuleiro, mas quem move as peças é Nimb.” Excêntricos, lunáticos ou perigosamente racionais, pregam que tudo é acaso e nada é inevitável. Embora evitem planos extensos, sua prontidão para o inesperado os torna aventureiros surpreendentemente eficazes.',
    indumentaria: 'Sem padrão — de trajes clericais raros a vestes absurdas. A única constante são símbolos de dados ou jogos.',
    fund: 'Fundamentalista: Sacerdote de Nimb'
  },
  {
    deus: 'Oceano', page: 17,
    desc: 'Embaixadores entre o mundo submarino e o mundo seco, hoje também investigam o misterioso desaparecimento do Deus dos Mares (cujas magias e obrigações ainda funcionam). Protegem povos aquáticos, vilas costeiras e embarcações — muitos carregam a <em>sagna</em>, prancha usada para cavalgar ondas e também como escudo em combate.',
    indumentaria: 'Roupas sumárias próprias para natação ou mantos adornados com âncoras, barcos, peixes e estrelas-do-mar.',
    fund: 'Fundamentalista: Sacerdote de Oceano'
  },
  {
    deus: 'Sszzaas', page: 18,
    desc: 'Pregam que o mundo pertence aos astutos e vivem por pura meritocracia: mente sobre emoção, lógica e pragmatismo acima de tudo. Muitos são vilões, mas alguns usam manipulação para frustrar crimes e salvar inocentes. Como guardiões de segredos, protegem verdades perigosas até a morte.',
    indumentaria: 'Trajes ornamentados com serpentes quando não estão disfarçados; caso contrário, o que melhor servir ao disfarce atual.',
    fund: 'Fundamentalista: Sacerdote de Sszzaas'
  },
  {
    deus: 'Tanna-Toh', page: 18,
    desc: 'Professores, historiadores e guardiões do saber — seus templos servem como escolas, universidades, bibliotecas e museus. Basicamente pacifistas, mas treinados para proteger relíquias e conhecimento perdido; curiosos incansáveis que exploram cada câmara de masmorra e precisam de desenvoltura para lidar com a proibição de mentir.',
    indumentaria: 'Branco, amarelo e/ou cinza claro, cultivando elegância acadêmica com óculos, monóculos, boinas, cachecóis e joias delicadas.',
    fund: 'Fundamentalista: Sacerdote de Tanna-Toh'
  },
  {
    deus: 'Tenebra', page: 19,
    desc: 'Altamente venerados em Doherimm (onde Tenebra é cultuada ao lado de Khalmyr), além de comunidades subterrâneas, noturnas e de arcanistas necromantes. Empenham-se em mostrar a Mãe Noite como deusa de mistério, esperança e conforto sob o manto protetor da escuridão.',
    indumentaria: 'Mantos e armaduras negras, exibindo no peito a estrela da deusa, frequentemente com elegância e sofisticação.',
    fund: 'Fundamentalista: Sacerdote de Tenebra'
  },
  {
    deus: 'Thwor', page: 20,
    desc: 'Majoritariamente goblinoides, mas hoje também surgem “profetas de Thwor” humanos em aldeias que abraçam os modos duyshidakk. Buscam “O Mundo Como Deve Ser” — uma liberdade anárquica nascida após a queda de Ragnar na Flecha de Fogo.',
    indumentaria: 'Trajes típicos da cultura duyshidakk, frequentemente coloridos e cheios de adornos, variando amplamente.',
    fund: 'Fundamentalista: Sacerdote de Thwor'
  },
  {
    deus: 'Thyatis', page: 20,
    desc: 'Famosos por dons de profecia e ressurreição milagrosa, não costumam cobrar ouro por milagres — em vez disso, transmitem missões reveladas em visões ao ressuscitado (cuja recusa faz a vítima definhar até cinzas). Por respeito à vida, rejeitam matar seres inteligentes e preferem manobras e magias incapacitantes.',
    indumentaria: 'Tons chamativos de laranja, dourado e amarelo, emulando as chamas da fênix.',
    fund: 'Fundamentalista: Sacerdote de Thyatis'
  },
  {
    deus: 'Valkaria', page: 21,
    desc: 'Aventureiros por vocação! Hoje livres das antigas fronteiras de Deheon, incorporam o clérigo heroico clássico: exploram masmorras, apoiam aliados, buscam desafios cada vez maiores e enfrentam o dilema da proibição de uniões estáveis.',
    indumentaria: 'Efígie da estátua de Valkaria na veste, escudo ou peitoral (às vezes em miniatura metálica usada como maça ou martelo de guerra), em vermelho e púrpura.',
    fund: 'Fundamentalista: Sacerdote de Valkaria'
  },
  {
    deus: 'Wynna', page: 21,
    desc: 'Abençoados com magia divina e arcana, pregam que toda magia provém de Wynna e é tão ou mais preciosa que a vida — nunca devendo ser negada. Ocupam cargos políticos importantes em Wynlla e atuam como conselheiros arcanos reais ou aventureiros generosos.',
    indumentaria: 'Mantos de mago ou trajes exóticos ligados às magias preferidas, sempre incluindo os anéis metálicos de Wynna.',
    fund: 'Fundamentalista: Sacerdote de Wynna'
  },
  {
    deus: 'Panteão', page: 21,
    label: 'Sacerdote do Panteão',
    desc: 'Servem aos vinte deuses como um todo, reconhecendo suas imperfeições e invocando cada divindade conforme a necessidade. Mente aberta e compassivos, são muito comuns em vilas e comunidades isoladas. <strong>Devoção Ampla (p. 11):</strong> clérigos e frades do Panteão não recebem poderes concedidos, mas em compensação recebem <strong>+2 PM por patamar</strong>.',
    indumentaria: 'Mantos ou batinas simples. Quando aventureiros, usam qualquer armadura, mas evitam armas cortantes ou perfurantes (que derramam sangue).',
    fund: 'Fundamentalista: Sacerdote do Panteão'
  }
];

const DRUIDAS = [
  {
    deus: 'Aharadak', page: 24,
    label: 'Druida de Aharadak',
    desc: '<em>(Nova opção de druida em Deuses de Arton.)</em> Acreditam em uma suposta harmonia entre Arton e a Tormenta, tratando os lefeu como parte natural da vida e adotando formas selvagens horrendas com poderes rubros. Odiados por druidas de Allihanna e Megalokk, às vezes se unem a aventureiros com quem compartilham tolerância a lefou.',
    extra: '<p><strong>Obrigações &amp; Restrições:</strong> Mesmas do devoto de Aharadak.</p><p><strong>Considerações Mecânicas:</strong> Como outros devotos, tem acesso aos poderes concedidos de Aharadak.</p>',
    indumentaria: 'Invariavelmente veste vermelho, de preferência trajes rústicos feitos com materiais de áreas de Tormenta.',
    fund: 'Fundamentalista: Druida de Aharadak'
  },
  {
    deus: 'Allihanna', page: 24,
    label: 'Druida de Allihanna',
    desc: 'Campeões selvagens da Deusa da Natureza que vivem entre as feras e protegem o mundo natural. Recebem seu chamado em sonhos com Allihanna ou por animais sagrados; alguns evitam ferir qualquer ser vivo, enquanto outros aceitam o Grande Ciclo mas repudiam mortes sem propósito.',
    extra: '',
    indumentaria: 'Trapos simples ou materiais criativos: couro descamado de grandes répteis, membranas de ovos, seda de casulos, conchas, folhas, flores e plumas.',
    fund: 'Fundamentalista: Druida de Allihanna'
  },
  {
    deus: 'Megalokk', page: 25,
    label: 'Druida de Megalokk',
    desc: 'Ao contrário dos xamãs, rejeitam os próprios conceitos de “civilização” e “povo”. Buscam ser mais monstruosos que os próprios monstros através de formas selvagens terríveis e violência irrestrita — aliados poderosos, mas quase impossíveis de controlar.',
    extra: '',
    indumentaria: 'Quase nunca se incomodam em vestir algo (suas formas destroem roupas); no máximo usam peles ou carapaças rústicas de presas.',
    fund: 'Fundamentalista: Druida de Megalokk'
  },
  {
    deus: 'Oceano', page: 25,
    label: 'Druida do Oceano',
    desc: 'Guardiões das profundezas que se mantêm imparciais entre animais e monstros marinhos, vendo como verdadeiros inimigos os invasores do Mundo Seco. Desde o sumiço do Oceano agem ainda mais obstinados — maioria sereias, tritões e elfos-do-mar, mas também osteon e golens resgatados de naufrágios.',
    extra: '',
    indumentaria: 'Tangas simples ou algas marinhas; evitam armas, armaduras e ferramentas que se deteriorem na água salgada.',
    fund: 'Fundamentalista: Druida do Oceano'
  },
  {
    deus: 'Tenebra', page: 26,
    label: 'Druida de Tenebra',
    desc: '<em>(Nova opção de druida em Deuses de Arton.)</em> Defendem que os mortos-vivos também existem e sentem, protegendo-os tanto de perseguidores quanto evitando que deixem seus sítios assombrados para aterrorizar cidades (muito comuns em Aslothia). Seus companheiros animais costumam ser versões esqueléticas ou zumbis de feras naturais.',
    extra: '<p><strong>Obrigações &amp; Restrições:</strong> Mesmas do devoto de Tenebra.</p><p><strong>Considerações Mecânicas:</strong> Como outros devotos, tem acesso aos poderes concedidos de Tenebra.</p>',
    indumentaria: 'Preferem trajes negros; muitos usam armaduras ou ornamentos de ossos feitos com partes de mortos-vivos destruídos.',
    fund: 'Fundamentalista: Druida de Tenebra'
  },
  {
    deus: 'Arton', page: 27,
    label: 'Druida de Arton',
    desc: '<em>(Nova opção de druida em Deuses de Arton.)</em> Consideram toda forma de vida sagrada — animais, plantas, monstros, construtos, espíritos, mortos-vivos e até aberrações da Tormenta — e cultivam ligação especial com elementais, recorrendo à forma selvagem elemental. Lutam contra exterminadores, assassinos sem sentido e cultistas sacrificiais. <strong>Devoção Ampla (p. 11):</strong> não recebe poderes concedidos, mas recebe <strong>+2 PM por patamar</strong>.',
    extra: '<p><strong>Obrigações &amp; Restrições:</strong> Nunca matar ou destruir seres que não ameaçam sua própria sobrevivência ou a de seus aliados.</p><p><strong>Considerações Mecânicas:</strong> Conta como uma devoção, não tem acesso a poderes concedidos e sua arma preferida é a <strong>foice</strong>.</p>',
    indumentaria: 'Apenas materiais que não exigem sacrifícios desnecessários: lã tosquiada, seda de casulos/teias, membranas de ovos e couro descamado de répteis.',
    fund: 'Fundamentalista: Druida de Arton'
  }
];

const PALADINOS = [
  {
    deus: 'Azgher', page: 28,
    label: 'Paladino de Azgher',
    desc: 'Soldados santos do Deus-Sol treinados para entrar na escuridão e purificar sítios profanos. Perseguidores incansáveis de mortos-vivos e da memória da traição de Raz-Al-Baddinn, atual sumo-sacerdote de Tenebra.',
    extra: '',
    indumentaria: 'Trajes brancos que dispersam calor com detalhes dourados, rosto sempre oculto e símbolo solar em escudos pequenos.',
    fund: 'Fundamentalista: Paladino de Azgher'
  },
  {
    deus: 'Khalmyr', page: 28,
    label: 'Paladino de Khalmyr',
    desc: 'Os maiores campeões clássicos do bem e da ordem em Arton, ligados em sua maioria à Ordem de Khalmyr (Montanhas Lannestul) ou à Ordem da Luz (Norm, Bielefeld). Fazem cumprir leis mortais e divinas com absoluta retidão.',
    extra: '',
    indumentaria: 'Azul e branco, ostentando com orgulho o símbolo sagrado de Khalmyr na armadura, escudo ou flâmula.',
    fund: 'Fundamentalista: Paladino de Khalmyr'
  },
  {
    deus: 'Lena', page: 29,
    label: 'Paladino de Lena',
    desc: 'Entre os poucos homens capazes de receber poder divino da Deusa da Vida — frequentemente filhos de sacerdotisas atuando como guarda-costas. Protegem a vida com poder de cura superior, limitando-se em combate a manobras, imobilizações, esquiva e desarme.',
    extra: '',
    indumentaria: 'Verde, amarelo e branco, exibindo a lua prateada, símbolo de Lena.',
    fund: 'Fundamentalista: Paladino de Lena'
  },
  {
    deus: 'Lin-Wu', page: 30,
    label: 'Paladino de Lin-Wu',
    desc: 'Samurais sagrados atuando longe de Tamu-ra que adotam o próprio Deus da Honra como lorde absoluto (e os shugenja como seus representantes). Consideram-se em dívida de honra com o Reinado e combatem especialmente a Tormenta.',
    extra: '',
    indumentaria: 'Vermelho, verde e/ou dourado em tons brilhantes, preferindo armaduras tradicionais de Tamu-ra quando disponíveis.',
    fund: 'Fundamentalista: Paladino de Lin-Wu'
  },
  {
    deus: 'Marah', page: 30,
    label: 'Paladino de Marah',
    desc: 'Muralhas protetoras vivas que atraem ataques, perseveram e curam enquanto buscam apaziguar conflitos sem violência. Defendem a paz e a felicidade, levando amor e consolo a quem sofre.',
    extra: '<p><strong>Adaptação de Classe (p. 30):</strong> Pode substituir Luta por Diplomacia em suas perícias iniciais e inclui Atuação e Luta em suas perícias de classe. Pode substituir <em>Golpe Divino</em> por <strong>Mensagem de Paz</strong> (ação padrão, 1 PM): teste de Diplomacia oposto à Vontade de uma criatura em alcance curto; se vencer, penalidade cumulativa de –1 em ataque e dano (lacaio também fica pasmo por 1 rodada, 1x/cena). Cada +10 na diferença ou condição <em>enfeitiçado</em>, <em>fascinado</em> ou <em>pasmo</em> aumenta a penalidade em 1; ela reduz em 1 por rodada. A cada 4 níveis, +1 PM dá +5 em Diplomacia. A partir do 5º nível, +2 PM afeta todas as criaturas à escolha em alcance curto. <em>Mental.</em></p>',
    indumentaria: 'Branco — mas, pelo papel de protetores, costumam vestir as armaduras mais pesadas que conseguem.',
    fund: 'Fundamentalista: Paladino de Marah'
  },
  {
    deus: 'Tanna-Toh', page: 31,
    label: 'Paladino de Tanna-Toh',
    desc: 'Especializados em resgatar e proteger tesouros culturais, relíquias e a própria verdade. Combatem mentiras e intrigas em cortes e expedições da Academia Arcana, preferindo vencer obstáculos com sagacidade e astúcia.',
    extra: '',
    indumentaria: 'Armaduras mais leves que outros paladinos, nas cores cinza, branco e/ou amarelo.',
    fund: 'Fundamentalista: Paladino de Tanna-Toh'
  },
  {
    deus: 'Thyatis', page: 31,
    label: 'Paladino de Thyatis',
    desc: 'Guerreiros raros que provam que o bem e a justiça nunca morrem — muitos recebem o dom da imortalidade, renascendo das cinzas em 3d6 dias até encontrar sua secreta <em>Morte Verdadeira</em>. Proibidos de matar seres inteligentes, lutam com bravura e misericórdia.',
    extra: '<p><strong>Imortais (p. 31):</strong> Paladinos com <em>Dom da Imortalidade</em> que morram retornam em 3d6 dias. A cada morte, role 1d20: em <strong>1</strong>, foi a Morte Verdadeira (permanente); qualquer outro resultado é uma morte comum (números já rolados antes são rolados novamente, exceto 20 natural, que sempre pode repetir). Não recebem XP por sessões nas quais tenham morrido.</p>',
    indumentaria: 'Armaduras vistosas para atrair ataques, adornadas com a ave fênix em amarelo, laranja e dourado.',
    fund: 'Fundamentalista: Paladino de Thyatis'
  },
  {
    deus: 'Valkaria', page: 32,
    label: 'Paladino de Valkaria',
    desc: 'Os segundos mais numerosos em Arton, incorporam determinação, ousadia e espírito aventureiro. Defensores irredutíveis da liberdade que combatem déspotas, tiranos e escravagistas, agora livres das fronteiras de Deheon.',
    extra: '',
    indumentaria: 'Placa peitoral, escudo ou flâmula com a imagem da estátua de Valkaria.',
    fund: 'Fundamentalista: Paladino de Valkaria'
  },
  {
    deus: 'Bem', page: 32,
    label: 'Paladino do Bem',
    desc: 'Reconhecem todos os vinte deuses sem se prender a um único, respeitando outros cleros mas combatendo sszzaazitas e forças malignas em nome da soberania do bem. Seguem o código dos paladinos sem Obrigações &amp; Restrições. <strong>Devoção Ampla (p. 11):</strong> não recebe poderes concedidos, mas recebe <strong>+2 PM por patamar</strong>.',
    extra: '',
    indumentaria: 'Armaduras brilhantes no estilo clássico (ou vestimentas livres), às vezes com diversos símbolos sagrados dos deuses bondosos.',
    fund: 'Fundamentalista: Paladino do Bem'
  }
];

function buildDeusesDevocao() {
  const entries = [];

  // 1. 20 Deuses Maiores × 3 = 60
  for (const d of DEUSES_MAIORES) {
    const icon = deityIcon(d.name);
    const commonTags = ['Deuses de Arton', 'JdA', 'Devoção', 'Deus Maior', d.name];

    entries.push(makePowerEntry({
      name: `Devoção: ${d.name}`,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: d.page,
      img: icon,
      tags: commonTags,
      folderPath: ['Geral', 'Geral', 'Devoções', 'Deuses Maiores'],
      description: [
        `<p><strong>${d.name} — ${d.titulo}</strong></p>`,
        `<p>${d.resumo}</p>`,
        `<p><strong>Lema:</strong> <em>${d.lema}</em></p>`,
        `<p><strong>Outros Nomes:</strong> ${d.outrosNomes}</p>`,
        `<p><strong>Áreas de Influência:</strong> ${d.areas}</p>`,
        `<p><strong>Símbolo Sagrado:</strong> ${d.simbolo}</p>`,
        `<p><strong>Canalizar Energia:</strong> ${d.energia}.</p>`,
        `<p><strong>Arma Preferida:</strong> ${d.arma}.</p>`,
        `<p><strong>Cores Significativas:</strong> ${d.cores}.</p>`,
        `<p><strong>Devotos Permitidos (DA, pp. 34–35):</strong> <em>Raças:</em> ${d.racas} <em>Classes:</em> ${d.classes} (Humanos, meios-elfos, meios-orcs, minauros, moreau, finntroll, clérigos e frades podem escolher qualquer divindade maior; suraggel podem escolher a divindade de sua herança planar; feiticeiros abençoados podem escolher a de sua linhagem.)</p>`,
        `<p><strong>Regra de Devoção:</strong> Ao se tornar devoto de ${d.name}, você segue suas <em>Obrigações &amp; Restrições</em> e recebe poderes concedidos conforme sua classe. Consulte também <em>Crenças &amp; Objetivos: ${d.name}</em> e <em>Obrigações &amp; Restrições: ${d.name}</em> (Tormenta20 JdA, p. ${d.lbPage}; DA, p. ${d.page}).</p>`
      ].join('')
    }));

    entries.push(makePowerEntry({
      name: `Crenças & Objetivos: ${d.name}`,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: d.page,
      img: icon,
      tags: [...commonTags, 'Crenças & Objetivos'],
      folderPath: ['Geral', 'Geral', 'Devoções', 'Crenças & Objetivos'],
      description: [
        `<p><strong>Crenças &amp; Objetivos — ${d.name} (${d.titulo}):</strong> ${d.crencas}</p>`,
        `<p><strong>Lema:</strong> <em>${d.lema}</em></p>`,
        `<p><strong>Fonte Canônica:</strong> Tormenta20 — Livro Básico (JdA), p. ${d.lbPage}; lore expandido em Deuses de Arton, p. ${d.page}.</p>`
      ].join('')
    }));

    entries.push(makePowerEntry({
      name: `Obrigações & Restrições: ${d.name}`,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: d.page,
      img: icon,
      tags: [...commonTags, 'Obrigações & Restrições'],
      folderPath: ['Geral', 'Geral', 'Devoções', 'Obrigações & Restrições'],
      description: [
        `<p><strong>Obrigações &amp; Restrições — ${d.name} (${d.titulo}):</strong> ${d.obrigacoes}</p>`,
        '<p><strong>Penalidade por Violação:</strong> Se violar suas Obrigações &amp; Restrições, você perde todos os seus PM e só pode recuperá-los a partir do próximo dia. Se violá-las novamente na mesma aventura, perde todos os seus PM até cumprir uma penitência (veja a perícia Religião).</p>',
        `<p><strong>Fonte Canônica:</strong> Tormenta20 — Livro Básico (JdA), p. ${d.lbPage}; referência complementar em Deuses de Arton, p. ${d.page}.</p>`
      ].join('')
    }));
  }

  // 2. 3 Deuses Menores em destaque × 3 = 9
  for (const d of DEUSES_MENORES) {
    const icon = safeIcon(d.img, ICONS.concedido);
    const commonTags = ['Deuses de Arton', 'JdA', 'Devoção', 'Deus Menor', d.name];
    const fp = ['Geral', 'Geral', 'Devoções', 'Deuses Menores'];

    entries.push(makePowerEntry({
      name: `Devoção: ${d.name}`,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: d.page,
      img: icon,
      tags: commonTags,
      folderPath: fp,
      description: [
        `<p><strong>${d.name} — ${d.titulo}</strong> (<em>${d.natureza}</em>)</p>`,
        `<p>${d.resumo}</p>`,
        `<p><strong>Símbolo Sagrado:</strong> ${d.simbolo}</p>`,
        `<p><strong>Canalizar Energia:</strong> ${d.energia}.</p>`,
        `<p><strong>Arma Preferida:</strong> ${d.arma}</p>`,
        `<p><strong>Devotos Permitidos:</strong> ${d.devotos}</p>`,
        `<p><strong>Poder Concedido:</strong> ${d.poderConcedido} (devotos de classes divinas que teriam 2 poderes concedidos recebem 1 + status divino em PM adicionais, limitado pelo nível; DA, p. 231).</p>`,
        '<p><strong>Círculos de Magia:</strong> Conjuradores divinos devotos de deuses menores só podem lançar magias divinas até o círculo máximo oferecido pelo status divino do deus (DA, p. 230).</p>'
      ].join('')
    }));

    entries.push(makePowerEntry({
      name: `Crenças & Objetivos: ${d.name}`,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: d.page,
      img: icon,
      tags: [...commonTags, 'Crenças & Objetivos'],
      folderPath: fp,
      description: `<p><strong>Crenças &amp; Objetivos — ${d.name} (${d.titulo}):</strong> ${d.crencas}</p>`
    }));

    entries.push(makePowerEntry({
      name: `Obrigações & Restrições: ${d.name}`,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: d.page,
      img: icon,
      tags: [...commonTags, 'Obrigações & Restrições'],
      folderPath: fp,
      description: [
        `<p><strong>Obrigações &amp; Restrições — ${d.name} (${d.titulo}):</strong> ${d.obrigacoes}</p>`,
        '<p><strong>Penalidade por Violação:</strong> Segue as regras padrão de devoção (perda de PM até o próximo dia; reincidência na mesma aventura exige penitência).</p>'
      ].join('')
    }));
  }

  // 3. 5 Antigos Deuses × 3 = 15
  for (const d of ANTIGOS_DEUSES) {
    const icon = safeIcon(d.img, ICONS.coroa);
    const commonTags = ['Deuses de Arton', 'JdA', 'Devoção', 'Antigo Deus', d.name];
    const fp = ['Geral', 'Geral', 'Devoções', 'Antigos Deuses'];

    entries.push(makePowerEntry({
      name: `Devoção: ${d.name}`,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: d.page,
      img: icon,
      tags: commonTags,
      folderPath: fp,
      description: [
        `<p><strong>${d.name} — ${d.titulo}</strong></p>`,
        `<p><strong>Status em 1420:</strong> ${d.status}</p>`,
        `<p>${d.resumo}</p>`,
        `<p><strong>Outros Nomes:</strong> ${d.outrosNomes}</p>`,
        `<p><strong>Símbolo Histórico:</strong> ${d.simbolo}</p>`,
        `<p><strong>Arma Histórica:</strong> ${d.armaHistorica}</p>`,
        '<p><strong>Uso em Jogo:</strong> Estes antigos deuses não pertencem mais ao Panteão ativo em 1420. Para campanhas em épocas anteriores ou linhas alternativas (ou últimos campeões de vestígios divinos), consulte <em>Deuses de Arton</em>, p. 245, <em>Guerra Artoniana</em> e <em>A Libertação de Valkaria</em>.</p>'
      ].join('')
    }));

    entries.push(makePowerEntry({
      name: `Crenças & Objetivos: ${d.name}`,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: d.page,
      img: icon,
      tags: [...commonTags, 'Crenças & Objetivos'],
      folderPath: fp,
      description: [
        `<p><strong>Crenças &amp; Objetivos Históricos — ${d.name}:</strong> ${d.crencas}</p>`,
        `<p><strong>Status em 1420:</strong> ${d.status}</p>`
      ].join('')
    }));

    entries.push(makePowerEntry({
      name: `Obrigações & Restrições: ${d.name}`,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: d.page,
      img: icon,
      tags: [...commonTags, 'Obrigações & Restrições'],
      folderPath: fp,
      description: [
        `<p><strong>Obrigações &amp; Restrições Históricas — ${d.name}:</strong> ${d.obrigacoes}</p>`,
        '<p><strong>Nota:</strong> Mesmo para divindades caídas ou mortas, manter fidelidade sincera aos seus ideais originais faz parte do conceito de devoção (DA, p. 245).</p>'
      ].join('')
    }));
  }

  // 4. Sacerdotes (21)
  for (const s of SACERDOTES) {
    const name = s.label || `Sacerdote de ${s.deus}`;
    const icon = deityIcon(s.deus, ICONS.clerigo);
    entries.push(makePowerEntry({
      name,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: s.page,
      img: icon,
      tags: ['Deuses de Arton', 'JdA', 'Ordens & Clero', 'Sacerdote', s.deus],
      folderPath: ['Geral', 'Geral', 'Ordens & Clero', 'Sacerdotes'],
      description: [
        `<p><strong>${name} (Clérigo ou Frade):</strong> ${s.desc}</p>`,
        `<p><strong>Indumentária:</strong> ${s.indumentaria}</p>`,
        `<p><strong>Dogma Fundamentalista:</strong> Consulte <em>${s.fund}</em> (DA, p. ${s.page}).</p>`
      ].join('')
    }));
  }

  // 5. Druidas (6)
  for (const dr of DRUIDAS) {
    const icon = deityIcon(dr.deus, ICONS.druida);
    entries.push(makePowerEntry({
      name: dr.label,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: dr.page,
      img: icon,
      tags: ['Deuses de Arton', 'JdA', 'Ordens & Clero', 'Druida', dr.deus],
      folderPath: ['Geral', 'Geral', 'Ordens & Clero', 'Druidas'],
      description: [
        `<p><strong>${dr.label}:</strong> ${dr.desc}</p>`,
        dr.extra,
        `<p><strong>Indumentária:</strong> ${dr.indumentaria}</p>`,
        `<p><strong>Dogma Fundamentalista:</strong> Consulte <em>${dr.fund}</em> (DA, p. ${dr.page}).</p>`
      ].join('')
    }));
  }

  // 6. Paladinos (9)
  for (const p of PALADINOS) {
    const icon = deityIcon(p.deus, ICONS.paladino);
    entries.push(makePowerEntry({
      name: p.label,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: p.page,
      img: icon,
      tags: ['Deuses de Arton', 'JdA', 'Ordens & Clero', 'Paladino', p.deus],
      folderPath: ['Geral', 'Geral', 'Ordens & Clero', 'Paladinos'],
      description: [
        `<p><strong>${p.label}:</strong> ${p.desc}</p>`,
        p.extra,
        `<p><strong>Indumentária:</strong> ${p.indumentaria}</p>`,
        `<p><strong>Dogma Fundamentalista:</strong> Consulte <em>${p.fund}</em> (DA, p. ${p.page}).</p>`
      ].join('')
    }));
  }

  return entries;
}

module.exports = buildDeusesDevocao;
