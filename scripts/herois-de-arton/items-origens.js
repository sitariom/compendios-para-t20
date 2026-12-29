/**
 * Novas Origens (30) — PUB-HEROIS-DE-ARTON (Tormenta 20 — Heróis de Arton JdA)
 * Fonte: PDF pp. 48–55 (livro pp. 46–53)
 *
 * Regra 19 (alinhada a PUB-LIVRO-BASICO):
 * Cada origem gera 2 entradas separadas:
 *   1. "Origem: <Nome>" — Geral / Geral / Origens (com origemMeta.poderUnico e linha
 *      "<p><strong>Poder Único Exclusivo:</strong> <Nome exato> — <resumo></p>" para o linker @UUID de build.js).
 *   2. "<Nome exato do poder exclusivo>" — Geral / Origem (mecânica literal do PDF + ActiveEffects oficiais T20 1.5.015).
 */

const { ICONS, makePowerEntry, buildActiveEffect } = require('./helpers');

function fx(name, description, origin, changes, { disabled = false, transfer = true } = {}) {
  return buildActiveEffect({
    name,
    img: ICONS.origem,
    transfer,
    disabled,
    description,
    origin,
    changes: changes.map(([key, value, mode = 2]) => ({
      key,
      mode,
      value: String(value),
      priority: 20
    }))
  });
}

const ORIGENS = [
  {
    nome: 'Bacharel',
    page: 46,
    flavor:
      'Para que a justiça de Khalmyr seja cumprida, os inocentes devem ser protegidos e os culpados, punidos. Seja atuando em grandes tribunais do Reinado, seja resolvendo tumultos locais repentinos em que alguém pode acabar na forca, você foi treinado para argumentar, questionar, debater, objetar. É capaz de defender vítimas e acusar criminosos, utilizando como arma apenas argumentos, jurisprudências, filosofia e bom senso. Quando dizem que a pena é mais poderosa que a espada, estão falando sobre você.',
    itens: 'Tabardo com o símbolo de Khalmyr, uma coleção de livros a sua escolha.',
    pericias: 'Conhecimento, Diplomacia e Nobreza.',
    poderNome: 'Retórica de Tribunal',
    resumo: 'Treinamento em Conhecimento, Diplomacia e Nobreza; 1×/cena usa Diplomacia para mudar atitude como ação livre.',
    execucao: 'free',
    custo: 0,
    beneficio:
      'Você é treinado em Conhecimento, Diplomacia e Nobreza. Além disso, uma vez por cena pode usar Diplomacia para mudar atitude como uma ação livre.',
    effects: []
  },
  {
    nome: 'Boticário',
    page: 47,
    flavor:
      'Você foi aprendiz de um especialista em ervas, poções e misturas alquímicas, alguém capaz de curar doenças, fabricar elixires e até criar venenos. Na loja de seu mestre, repleta de frascos misteriosos e ingredientes exóticos, você passava os dias triturando raízes, destilando essências e consultando grimórios antigos. Seus clientes variavam de camponeses com males comuns a magos em busca de componentes raros. Seu trabalho não era livre de perigos: ao manusear substâncias exóticas, uma dosagem errada podia ser fatal. Talvez você tenha cometido um erro terrível que levou a seu banimento? Seus atuais colegas aventureiros sabem disso?',
    itens: 'Bálsamo restaurador, instrumentos de Ofício (alquimista), maleta de medicamentos.',
    pericias: 'Cura e Ofício (alquimista).',
    poderNome: 'Receituário Alquímico',
    resumo: 'Treinamento em Cura e Ofício (alquimista); fabrica poções de duas fórmulas de 1º círculo como Alquimista Iniciado.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Cura e Ofício (alquimista). Além disso, pode fabricar poções de duas fórmulas de 1º círculo a sua escolha, como se tivesse o poder Alquimista Iniciado (Tormenta20, p. 68).',
    effects: []
  },
  {
    nome: 'Caçador de Ratos',
    page: 47,
    flavor:
      'Quando o porão da taverna está infestado de ratos, morcegos ou glops, isso pode ser trabalho para heróis iniciantes — ou para um bom caçador de ratos, como você costumava ser! Recorrendo a armadilhas, venenos ou mesmo bons golpes de clava, você sempre soube como livrar seus clientes dessas pestes. Até aquele dia, quando os ratos pareciam um pouco grandes demais, com dentes demais e olhos vermelhos demais. Você escapou sem muitos pedaços faltando. Então vieram aventureiros e deram um jeito. Eram bem durões! Você resolveu que seria durão também. Nunca mais nenhum rato crescido levaria a melhor, nem pensar!',
    itens: 'Clava, um gato (um parceiro perseguidor iniciante), T$ 50 (recompensa por sua última caçada).',
    pericias: 'Furtividade, Investigação e Sobrevivência.',
    poderNome: 'Exterminador de Pragas',
    resumo: 'Treinamento em Furtividade, Investigação e Sobrevivência; +2 em perícias contra criaturas de duas categorias de tamanho menor.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Furtividade, Investigação e Sobrevivência, e recebe +2 em testes de perícias contra criaturas de duas categorias de tamanho menor que a sua (mínimo Minúsculas).',
    effects: [
      fx(
        'Exterminador de Pragas (+2 perícias vs. criaturas menores)',
        'Ative contra criaturas de duas categorias de tamanho menor que a sua (mínimo Minúsculas).',
        'Exterminador de Pragas',
        [['system.modificadores.pericias.geral', 2]],
        { disabled: true }
      )
    ]
  },
  {
    nome: 'Cão de Briga',
    page: 48,
    flavor:
      'Nem todas as lutas com plateia envolvem gladiadores glamorosos em coliseus imponentes. Existe no Reinado um vasto submundo de torneios clandestinos, com poucas ou nenhuma regra, muito mais sangrentos. São sediados em tavernas suspeitas, galpões escuros, câmaras de esgotos ou mesmo masmorras, onde capangas armados garantem acesso a um público seleto. Sem carisma suficiente para as grandes arenas, mas com brutalidade de sobra, você foi um desses lutadores. O que teria acontecido para levá-lo a abandonar essa vida, juntando-se a um grupo de aventureiros?',
    itens: 'Manoplas ou uma arma marcial.',
    pericias: 'Nenhuma perícia fixa.',
    poderNome: 'Luta Suja de Subsolo',
    resumo: 'Na primeira vez a cada cena em que faz a ação agredir, pode fazer um ataque extra.',
    execucao: 'free',
    custo: 0,
    beneficio:
      'Na primeira vez a cada cena em que você faz a ação agredir, pode fazer um ataque extra.',
    effects: []
  },
  {
    nome: 'Carcereiro',
    page: 48,
    flavor:
      'Em Arton, cuidar de calabouços e prisões não é tarefa simples. Claro que havia ladrões e capangas comuns, mas muitas vezes você precisou vigiar prisioneiros mais estranhos e perigosos: assassinos, cultistas, bruxos, monstros, seres sobrenaturais. Como quando o ogro ficou faminto e simplesmente arrebentou as grades. Ou quando você encontrou a própria Rainha-Imperatriz Shivara na cela, descobrindo tarde demais ser um duplo. Ou quando aquele sszzaazita conjurou algum encanto que o forçou a entregar as chaves. Com os diabos, se você precisa mesmo viver em masmorras escuras e lidar com bandidos e monstros, que seja com um grupo de aventureiros!',
    itens: 'Algemas, lampião, uma arma de até T$ 500 a sua escolha, que você pode ou não ter obtido de um detento.',
    pericias: 'Nenhuma perícia fixa.',
    poderNome: 'Vigilante do Calabouço',
    resumo: '+2 em testes contra efeitos mentais, Enganação, Furtividade e Intimidação.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você recebe +2 em testes contra efeitos mentais, Enganação, Furtividade e Intimidação.',
    effects: [
      fx(
        'Vigilante do Calabouço (+2 vs. Efeitos Mentais)',
        'Concede +2 em testes contra efeitos mentais. Também aplica +2 em testes opostos contra Enganação, Furtividade e Intimidação (aplicar situacionalmente).',
        'Vigilante do Calabouço',
        [['system.modificadores.pericias.resistencia', 2]],
        { disabled: true }
      )
    ]
  },
  {
    nome: 'Carpinteiro de Guilda',
    page: 48,
    flavor:
      'Você foi treinado em uma guilda especializada. Mais do que um mero faz-tudo em uma aldeia, você era um artesão versátil, responsável por construir e reparar desde simples mobílias até estruturas de madeira complexas, como pontes, navios e fortalezas. Seu dia começava com a escolha da melhor madeira, coletada nas redondezas ou proveniente das florestas mágicas de Tollon. Com serras, formões e martelos, você transformava troncos em criações duráveis e esteticamente belas. Entre fabricar um arco e flechas para um caçador e uma balestra para o navio de um bucaneiro, vez por outra você acabava envolvido com aventureiros. Até decidir se envolver ainda mais.',
    itens: 'Instrumentos de Ofício (carpinteiro), uma arma de corte a sua escolha.',
    pericias: 'Ofício (artesão).',
    poderNome: 'Mãos da Serraria',
    resumo: 'Treinamento em Ofício (artesão); redução de corte 2 e armas de corte ignoram 5 pontos de RD.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Ofício (artesão). Além disso, recebe redução de corte 2 e, em suas mãos, armas de corte ignoram 5 pontos de redução de dano.',
    effects: [
      fx(
        'Mãos da Serraria (RD Corte 2)',
        'Concede redução de corte 2. Além disso, armas de corte em suas mãos ignoram 5 pontos de redução de dano.',
        'Mãos da Serraria',
        [['system.tracos.resistencias.corte.bonus', 2]],
        { disabled: false }
      )
    ]
  },
  {
    nome: 'Catador da Catástrofe',
    page: 48,
    flavor:
      'A queda da Flecha de Fogo. As Guerras Táuricas. A invasão de Lenórienn. Todos os eventos cataclísmicos da história de Arton deixam ruínas e vítimas inocentes. Você foi uma delas. Antes de começar a caçar tesouros em masmorras cheias de monstros, você vasculhou lugares bem menos perigosos (mas igualmente sujos) em busca de sustento: terrenos devastados ou empobrecidos por alguma hecatombe. Você precisou viver dos restos deixados por um desses eventos — mantimentos nas ruínas de armazéns, comida em cozinhas palacianas devastadas, vazamentos em laboratórios de alquimia... Muitas vezes vendeu produtos de suas coletas por preços camaradas, mas o melhor você guardou para si mesmo. Talvez até tenha achado alguma coisa útil para um futuro aventureiro!',
    itens: 'Dois equipamentos de aventura de até T$ 150 cada a sua escolha.',
    pericias: 'Fortitude e Percepção.',
    poderNome: 'Faro de Escombros',
    resumo: 'Treinamento em Fortitude e Percepção; no início da aventura, teste de Percepção (CD 15 + ½ nível) acha tesouro.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Fortitude e Percepção. No início de cada aventura, pode fazer um teste de Percepção (CD 15 + metade do seu nível). Se passar, encontra um tesouro correspondente a seu próprio ND, escolhido pelo mestre ou rolado nas colunas Dinheiro e Itens da Tabela 8-1: Tesouro por Nível de Desafio (Tormenta20, p. 328).',
    effects: []
  },
  {
    nome: 'Chef Hynne',
    page: 48,
    flavor:
      'Você cozinhava em algum castelo, taverna, navio ou quartel militar, preparando refeições para nobres, guerreiros, marujos e viajantes. Mas, mais do que apenas preparar comida, você mantinha viva a tradição gastronômica de Hongari, o antigo Reino dos Hynne, engolfado por Aslothia. Mesmo que você não seja um hynne, reconhece o valor (e o sabor!) dessa culinária única em Arton. Entre caldeirões fumegantes e facas afiadas, seus pratos não apenas alimentavam, mas também revitalizavam, às vezes incluindo poções ou encantamentos sutis. Sua habilidade não apenas garantia a satisfação de seus senhores, mas também influenciava alianças e eventos — uma refeição bem servida podia selar pactos ou preparar heróis para batalhas épicas. Heróis... sim, você também poderia ser um deles!',
    itens: 'Cutelo (mesmas estatísticas de uma foice), instrumentos de cozinheiro aprimorados.',
    pericias: 'Ofício (cozinheiro).',
    poderNome: 'Tradição de Hongari',
    resumo: 'Treinamento em Ofício (cozinheiro); pratos especiais preparados por você duram mais 1 dia.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Ofício (cozinheiro). Quando prepara um prato especial, seu benefício dura mais 1 dia (se for um benefício com um uso diário, ele pode ser usado novamente nesse dia).',
    effects: []
  },
  {
    nome: 'Cirurgião-Barbeiro',
    page: 49,
    flavor:
      'Atuando em algum vilarejo, porto ou navio, além de cortar cabelos e barbas, você realizava procedimentos médicos rudimentares, como extração de dentes, tratamento de feridas e amputações. Munido de facas afiadas, ervas curativas, bebida forte (a título de anestesia) e conhecimento prático transmitido por gerações, você tratava de camponeses adoentados, feridos em acidentes ou atacados por feras. Suas habilidades misturavam medicina, alquimia e intuição, sendo a última esperança dos aflitos quando não havia curas milagrosas por perto. Grandes coisas, esses tais clérigos! Tudo se resolve cortando fora a parte que dói!',
    itens: 'Dente falso (p. 227), instrumentos de barbeiro, maleta de medicamentos.',
    pericias: 'Cura e Ofício (barbeiro).',
    poderNome: 'Amputação de Emergência',
    resumo: 'Ação completa e 2 PM para remover uma condição listada de criatura adjacente, causando perda de 1d6 PV.',
    execucao: 'full',
    custo: 2,
    beneficio:
      'Você é treinado em Cura e Ofício (barbeiro). Além disso, pode gastar uma ação completa e 2 PM para remover uma das seguintes condições de uma criatura adjacente: abalado, alquebrado, apavorado, atordoado, cego, confuso, debilitado, enjoado, envenenado, esmorecido, exausto, fascinado, fatigado, fraco, frustrado, lento, ofuscado, paralisado, pasmo e surdo. Contudo, a criatura também perde 1d6 pontos de vida.',
    effects: []
  },
  {
    nome: 'Citadino Abastado',
    page: 49,
    flavor:
      'Você nasceu em uma família rica de comerciantes ou artesãos de uma grande cidade como Valkaria, Thartann ou Tiberus. Com acesso a boa educação, cresceu com preocupações diferentes de um aldeão ou trabalhador comum. Talvez tenha sido incentivado (ou forçado) por seus pais a honrar esses privilégios, treinando duro para ser alguém melhor — ou fez isso por iniciativa própria. Seja como for, esteve sempre apenas um degrau abaixo da nobreza, mas sendo lembrado o tempo todo de que não era um nobre verdadeiro. Agora você procura provar seu valor para sua família, para aqueles que o menosprezaram, para uma pessoa importante ou para si mesmo.',
    itens: 'Uma arma, armadura, ferramenta ou vestuário no valor de até T$ 500.',
    pericias: 'Nobreza e um Ofício a sua escolha.',
    poderNome: 'Educação da Capital',
    resumo: 'Treinamento em Nobreza e um Ofício; em cidade grande, paga T$ 10 × nível para usar um poder por uma cena.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Nobreza e em um Ofício a sua escolha. Se estiver em uma cidade grande (a critério do mestre), pode gastar tibares para aprender algum conhecimento local útil. O custo é T$ 10 x seu nível. Se fizer isso, escolha um poder de combate, de destino ou de uma de suas classes cujos pré-requisitos você cumpra (o mestre determina se um poder está disponível na cidade). Até o fim da aventura, ou até usar esta habilidade novamente, você pode usar o poder escolhido por uma cena.',
    effects: []
  },
  {
    nome: 'Cocheiro',
    page: 49,
    flavor:
      'Você costumava conduzir e manter carroças, carruagens, diligências e outros veículos puxados por animais, transportando passageiros e mercadorias através dos ermos. Além de garantir que os cavalos (ou trobos, ou outras bestas) estivessem bem alimentados e cuidados, cabia-lhe saber navegar por trilhas perigosas e enfrentar desafios como bandidos ou predadores, enquanto protegia seus passageiros. Sua habilidade de manejar as rédeas e seu conhecimento das rotas tornavam-no um guia confiável, essencial para o transporte (quase sempre) seguro nos reinos. Então houve aquele dia, quando você levou um bando de esquisitos até a entrada de uma masmorra…',
    itens: 'Cavalo ou trobo, carroça.',
    pericias: 'Adestramento e Pilotagem.',
    poderNome: 'Mão Firme nas Rédeas',
    resumo: 'Treinamento em Adestramento e Pilotagem; conduzindo um veículo, você e ele recebem +2 Defesa e resistências.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Adestramento e Pilotagem e, quando está conduzindo um veículo, você e o veículo recebem +2 na Defesa e em testes de resistência.',
    effects: [
      fx(
        'Mão Firme nas Rédeas (+2 Def e Resistências no veículo)',
        'Ative enquanto estiver conduzindo um veículo.',
        'Mão Firme nas Rédeas',
        [
          ['system.attributes.defesa.outros', 2],
          ['system.modificadores.pericias.resistencia', 2]
        ],
        { disabled: true }
      )
    ]
  },
  {
    nome: 'Construtor',
    page: 49,
    flavor:
      'Nem tudo construído em Arton foi obra de algum inventor aventureiro, capaz de produzir engenhocas miraculosas que rivalizam com a própria magia. Para empreendimentos mais comuns, porém importantes — casas, castelos, estradas, pontes, muralhas... —, bastam construtores bem treinados e esforçados. Você estava satisfeito labutando com as próprias mãos ou liderando outros trabalhadores, erguendo edificações, gerenciando obras, usando suas habilidades para tornar vidas melhores. Poderia fazer isso para sempre, feliz e produtivo. O que aconteceu? Um gigante derrubou sua muralha? Um dragão destruiu seu castelo? Como você acabou em um grupo de aventureiros?',
    itens: 'Instrumentos de pedreiro ou uma ferramenta pesada (mesmas estatísticas de uma maça ou lança, a sua escolha).',
    pericias: 'Fortitude e Ofício (pedreiro).',
    poderNome: 'Olho de Arquiteto',
    resumo: 'Treinamento em Fortitude e Ofício (pedreiro); gasta 2 PM para ignorar 5 RD de criatura/objeto em alcance curto.',
    execucao: 'free',
    custo: 2,
    beneficio:
      'Você é treinado em Fortitude e Ofício (pedreiro). Além disso, sabe encontrar pontos fracos em construções e estruturas. Pode pagar 2 PM para que você ou um aliado em alcance curto ignore 5 pontos da redução de dano de uma criatura ou objeto em alcance curto por uma cena.',
    effects: []
  },
  {
    nome: 'Contrabandista',
    page: 50,
    flavor:
      'Itens mágicos malditos. Relíquias roubadas. Armas de pólvora. Monstros para a Arena de Valkaria. Matéria vermelha. No passado, você foi alguém que fez “mercadorias” como essas chegarem a seus compradores. Atravessava o continente sob disfarce, enganando ou subornando as patrulhas para ignorarem sua carga proibida. Trabalho perigoso, mas lucrativo. Um dia, as coisas não saíram como deveriam. Você, ou alguém importante, pagou um preço terrível. Então você conheceu uma carreira ainda mais perigosa e ainda mais lucrativa, mas desta vez abençoada pelos deuses.',
    itens: 'Uma arma de fogo, ou 10 doses de venenos, com preço total de até T$ 500.',
    pericias: 'Enganação e Ladinagem.',
    poderNome: 'Carga Disfarçada',
    resumo: 'Treinamento em Enganação e Ladinagem; +5 em Ladinagem para ocultar itens; +2 espaços de carga.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Enganação e Ladinagem, e recebe +5 em testes de Ladinagem para ocultar itens em si mesmo ou em veículos. Além disso, sua capacidade de carga aumenta em 2 espaços.',
    effects: [
      fx(
        'Carga Disfarçada (+2 espaços de carga)',
        'Aumenta a capacidade de carga em 2 espaços.',
        'Carga Disfarçada',
        [['system.attributes.carga.bonus', 2]],
        { disabled: false }
      ),
      fx(
        'Carga Disfarçada (+5 Ladinagem para ocultar itens)',
        'Ative ao fazer testes de Ladinagem para ocultar itens em si mesmo ou em veículos.',
        'Carga Disfarçada',
        [['system.pericias.ladi.outros', 5]],
        { disabled: true }
      )
    ]
  },
  {
    nome: 'Coureiro',
    page: 50,
    flavor:
      'Você era um artesão especializado no tratamento e modelagem de peles e couros, criando armaduras, roupas, botas e acessórios essenciais para viajantes, caçadores e nobres. Após uma atenta seleção de peles, provenientes de animais comuns ou monstros, vinha o cuidadoso processo de curtição. Você trabalhava o material com precisão, usando facas, agulhas e moldes. Além de vestimentas, também fabricava itens de uso diário como algibeiras, bolsas, selas e cintos, que combinavam durabilidade e estilo. Aquele dia, quando aventureiros trouxeram couro de lagarto-trovão para confeccionar uma armadura, foi desafiador. E também interessante…',
    itens: 'Faca de corte (como uma adaga, mas com dano de corte), instrumentos de coureiro, T$ 100 em itens alquímicos.',
    pericias: 'Fortitude e Ofício (coureiro).',
    poderNome: 'Curtume Mestre',
    resumo: 'Treinamento em Fortitude e Ofício (coureiro); 10 min e T$ 10 concedem +1 Def e –2 PDA em armadura de couro por 1 dia.',
    execucao: 'special',
    custo: 0,
    beneficio:
      'Você é treinado em Fortitude e Ofício (coureiro). Além disso, pode gastar 10 minutos e T$ 10 para trabalhar em uma armadura de couro (incluindo couro batido, gibão de peles e brunea), aumentar a Defesa dela em +1 e reduzir sua penalidade de armadura em –2 por um dia.',
    effects: []
  },
  {
    nome: 'Escriba',
    page: 50,
    flavor:
      'Seu antigo trabalho era copiar documentos para preservar textos religiosos, literários, científicos e legais — em Arton, escribas são essenciais para a disseminação de conhecimento e cultura, incentivados pela Igreja de Tanna-Toh. Trabalhando em um mosteiro, uma biblioteca ou na corte de um nobre, você transcrevia manuscritos com precisão e habilidade, além de embelezá-los com iluminuras e decorações. Você também tratava pergaminhos e papiros, corrigia erros e traduzia obras para diferentes línguas, mostrando atenção aos detalhes, paciência e profundo conhecimento de língua e caligrafia. Um dia, após ler muitas histórias de aventura, decidiu ser protagonista em vez de apenas um figurante.',
    itens: 'Instrumentos de escriba, organizador de pergaminhos, uma coleção de livros a sua escolha.',
    pericias: 'Conhecimento e Ofício (escriba).',
    poderNome: 'Arquivo Vivo',
    resumo: 'Treinamento em Conhecimento e Ofício (escriba); recebe o poder de bardo Lendas e Histórias.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Conhecimento e Ofício (escriba) e recebe o poder de bardo Lendas e Histórias (Tormenta20, p. 45). Se receber esse poder novamente, em seu lugar recebe um bônus de +5 ao rolar novamente um teste usando seu efeito.',
    effects: []
  },
  {
    nome: 'Espião',
    page: 50,
    flavor:
      'No passado, sua lealdade pertencia secretamente a algum governo, exército, igreja, culto, guilda ou patrono poderoso, talvez até mesmo um vilão. Você fingia ser aliado daqueles que espionava, enviando relatórios regulares sobre suas atividades e segredos. Fazia isso por acreditar ser a coisa certa, ou por dinheiro, ou forçado por seu patrono — através de controle mental, chantagem ou um refém. Um dia foi desmascarado, ou traído por seu patrono, ou apenas desistiu. Não voltaria a confiar em ninguém por muito tempo, até acabar viajando com aventureiros. São seus primeiros amigos leais. Mas eles sabem sobre seu passado?',
    itens: 'Estojo de disfarces, gazua, luneta, três doses de cosmético.',
    pericias: 'Enganação e Ladinagem.',
    poderNome: 'Identidade Dupla',
    resumo: 'Treinamento em Enganação e Ladinagem; escolhe uma perícia (exceto Luta/Pontaria) para usar Carisma.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Enganação e Ladinagem. Além disso, escolha uma de suas perícias (exceto Luta ou Pontaria). Você pode usar Carisma como atributo-chave dessa perícia (em vez do atributo original).',
    effects: []
  },
  {
    nome: 'Ferreiro Militar',
    page: 51,
    flavor:
      'Você participou de uma das guerras na história recente de Arton, mas não como combatente. Você forjava armas e armaduras para soldados e oficiais. Sua rotina começava antes de o sol nascer, acendendo a forja e moldando o metal incandescente com golpes precisos de seu martelo. Às vezes você lidava com materiais raros, como adamante, mitral ou aço-rubi. Entre faíscas e o som do metal sendo trabalhado, você não produzia apenas instrumentos de combate, mas também itens cotidianos como ferraduras e pregos, que também salvam vidas e podem decidir batalhas. Muitas vezes também foi visitado por heróis, que pediam informações sobre armas lendárias ou reparos em seus equipamentos. Até que, um dia, decidiu acompanhá-los.',
    itens: 'Instrumentos de armeiro, martelo leve (p. 221).',
    pericias: 'Ofício (armeiro).',
    poderNome: 'Forja de Campanha',
    resumo: 'Treinamento em Ofício (armeiro); +2 em rolagens de dano com martelos e marretas de qualquer tipo.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Ofício (armeiro). Além disso, recebe +2 em rolagens de dano com martelos e marretas de qualquer tipo.',
    effects: [
      fx(
        'Forja de Campanha (+2 dano com martelos e marretas)',
        'Ative ao atacar com martelos ou marretas de qualquer tipo.',
        'Forja de Campanha',
        [['system.modificadores.dano.cac', 2]],
        { disabled: true }
      )
    ]
  },
  {
    nome: 'Freira',
    page: 51,
    flavor:
      'Mesmo sem os milagres dos clérigos e frades, você se dedicava ao serviço espiritual, à caridade e à proteção dos vulneráveis. Vivendo em um convento isolado ou abadia fortificada, mantinha uma rotina de orações, cultivo de ervas medicinais, preparo de remédios e cuidado de enfermos. Muitas vezes também atuava como conselheira para heróis em busca de redenção ou orientação. E, em tempos de crise, chegava a defender o convento contra ameaças, até recorrendo a relíquias sagradas e antigos rituais para proteger os inocentes. Considerando sua vocação, bastou um pequeno passo para você se reunir a aventureiros e se tornar uma campeã do bem.',
    itens: 'Maleta de medicamentos, manto eclesiástico, símbolo sagrado.',
    pericias: 'Cura.',
    poderNome: 'Zelo do Convento',
    resumo: 'Treinamento em Cura; gasta 1 PM para aumentar bônus de ajuda em +1d4 ou efeito de cura em +1 dado.',
    execucao: 'free',
    custo: 1,
    beneficio:
      'Você é treinada em Cura. Quando faz um teste para ajudar, você pode gastar 1 PM para aumentar o bônus da ajuda em +1d4 e, quando usa um efeito de cura, pode gastar 1 PM para aumentar esse efeito em +1 dado do mesmo tipo.',
    effects: []
  },
  {
    nome: 'Goradista',
    page: 51,
    flavor:
      'Você tinha talento para preparar e decorar bolos e doces. Foi treinado por grandes mestres confeiteiros de Tragematum (a província do Império de Tauron antes conhecida como Hershire) ou talvez tenha vindo de lá! Você pode ter tido uma bela confeitaria em Valkaria ou Vectora, ou atuado em alguma cozinha palaciana, preparando as mais belas sobremesas para jantares da nobreza. Tudo com base no mais saboroso e insubstituível ingrediente: gorad. Você era feliz, sempre buscando a excelência em cada gulodice, alegrando-se com a satisfação de seus convidados? Ou vivia frustrado, acreditando ser destinado a algo maior, mais importante? Talvez por isso, quando aqueles heróis foram recompensados com um banquete e ficaram maravilhados com suas guloseimas, você tenha ficado tentado a lhes servir mais vezes…',
    itens: 'Instrumentos de cozinheiro, T$ 36 em ingredientes para produzir gorad quente.',
    pericias: 'Ofício (cozinheiro).',
    poderNome: 'Cobertura de Gorad',
    resumo: 'Treinamento em Ofício (cozinheiro); +T$ 10 em prato especial fornece 2 PM temporários por patamar.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Ofício (cozinheiro) e, quando prepara um prato especial, pode gastar T$ 10 a mais para adicionar cobertura de gorad a ele. Além de seus benefícios normais, um prato especial com cobertura de gorad fornece 2 PM temporários por patamar do comensal.',
    effects: []
  },
  {
    nome: 'Insciente',
    page: 51,
    flavor:
      'Você nasceu em Wynlla, mas sem nenhuma capacidade de conjurar — um grande problema para aqueles que vivem no Reino da Magia. Considerado cidadão de segunda categoria por alguns (e menos que isso por muitos outros), você costumava viver na parte baixa da capital Sophand ou em guetos similares de outras cidades, ou ainda arriscando a sorte nos ermos infestados de elementais. De qualquer modo, você teve que aprender a viver sem qualquer auxílio mágico. Mas e depois? Seria um insciente para sempre, brandindo aço ou criando inventos? Ou superou essa limitação e agora sabe conjurar?',
    itens: 'Uma arma simples ou ferramenta a sua escolha de até T$ 100.',
    pericias: 'Sobrevivência.',
    poderNome: 'Resiliência de Wynlla',
    resumo: 'Treinamento em Sobrevivência e resistência a magia +5.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Sobrevivência e recebe resistência a magia +5.',
    effects: [
      fx(
        'Resiliência de Wynlla (Resistência a Magia +5)',
        'Concede resistência a magia +5.',
        'Resiliência de Wynlla',
        [['system.modificadores.pericias.resistencia', 5]],
        { disabled: true }
      )
    ]
  },
  {
    nome: 'Interrogador',
    page: 51,
    flavor:
      'Na verdade, você foi algo bem pior — e fez coisas bem piores — que um simples “interrogador”. Coisas cruéis que tiram seu sono à noite, coisas que você gostaria de deixar no passado, mas que sempre voltam para assombrá-lo. Você serviu a um dos poderes malignos de Arton, como os finntroll, os sszzaazitas ou mesmo a Tormenta. Ser um aventureiro heroico, proteger os reinos, salvar o mundo... talvez isso ajude a compensar todos aqueles atos terríveis perante os deuses. Você ora a esses mesmos deuses para nunca reencontrar alguém que tenha “interrogado”, ainda que muitos não estejam mais neste mundo. Mas, pensando bem, existem os osteon…',
    itens: 'Um ou mais itens somando T$ 100 que pertenciam a antigas vítim... ahem, interrogados.',
    pericias: 'Intimidação e Investigação.',
    poderNome: 'Tortura Calculada',
    resumo: 'Treinamento em Intimidação e Investigação; +1 na margem de ameaça contra criaturas feridas.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Intimidação e Investigação, e recebe +1 na margem de ameaça contra criaturas feridas (PV abaixo do total), pois aprendeu a bater onde mais dói.',
    effects: []
  },
  {
    nome: 'Ladrão de Túmulos',
    page: 52,
    flavor:
      'Não a mais digna das profissões, mas se tornaria especialmente popular no pós-guerra. Você percorreu antigos campos de batalha e outros lugares de grande morticínio, coletando pertences daqueles que não precisavam mais. Ou ainda, você ousou literalmente saquear sepulturas consagradas aos deuses — ou seja, não apenas perturbou os mortos, mas também certos espíritos muito mais poderosos! Ainda bem que escolheu se tornar aventureiro, com certeza uma vida bem menos arriscada. Chega a ser surpresa você nunca ter sido assombrado ou amaldiçoado. Ainda.',
    itens: 'Pá (mesmas estatísticas de uma lança), pé de cabra.',
    pericias: 'Ladinagem e Sobrevivência.',
    poderNome: 'Profanador de Sepulturas',
    resumo: 'Treinamento em Ladinagem e Sobrevivência; +2 Defesa e perícias vs. mortos-vivos; RD trevas 5.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Ladinagem e Sobrevivência, e recebe +2 na Defesa e em testes de perícia contra mortos-vivos. Além disso, recebe redução de trevas 5 (ou, se for um morto-vivo, recupera +1 PV por dado de dano de trevas).',
    effects: [
      fx(
        'Profanador de Sepulturas (RD Trevas 5)',
        'Concede redução de trevas 5 (ou, se morto-vivo, recupera +1 PV por dado de dano de trevas).',
        'Profanador de Sepulturas',
        [['system.tracos.resistencias.trevas.bonus', 5]],
        { disabled: false }
      ),
      fx(
        'Profanador de Sepulturas (+2 Def e perícias vs. mortos-vivos)',
        'Ative contra mortos-vivos.',
        'Profanador de Sepulturas',
        [
          ['system.attributes.defesa.outros', 2],
          ['system.modificadores.pericias.geral', 2]
        ],
        { disabled: true }
      )
    ]
  },
  {
    nome: 'Menestrel',
    page: 52,
    flavor:
      'Nem todo aquele disposto a cantar e dedilhar instrumentos está também disposto a viajar aos confins de Arton, rastejar em masmorras perigosas e receber baforadas de dragões. Muitos ficam mais que satisfeitos ao alegrar trabalhadores cansados em tavernas, animar festividades coloridas ou entreter nobres entediados, sem riscos maiores do que uma ocasional fruta ou caneca arremessada. Isso é, assim você acreditava. Antes de conhecer aquele grupo de aventureiros, empolgar-se com suas histórias, encantar-se com a arcanista élfica de cabelos dourados como — ahem, enfim, você encontrou motivação para acompanhá-los. Como bardo? Talvez, talvez não. Brandir aquele machado não parece tão difícil…',
    itens: 'Um instrumento musical de até T$ 35 a sua escolha.',
    pericias: 'Atuação.',
    poderNome: 'Repertório de Taverna',
    resumo: 'Treinamento em Atuação e recebe um poder de Música de bardo (Balada Fascinante, Canção Assustadora ou Melodia Curativa).',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Atuação e recebe um poder de Música de bardo, escolhido entre Balada Fascinante, Canção Assustadora e Melodia Curativa.',
    effects: []
  },
  {
    nome: 'Mensageiro',
    page: 52,
    flavor:
      'Sempre que meios mágicos não estavam disponíveis, você assumia a tarefa de transportar informações vitais entre reinos, cidades e vilarejos, muitas vezes arriscando a vida em territórios perigosos. Levando cartas, pergaminhos, mensagens verbais, você percorria longas distâncias em embarcações, a cavalo ou a pé. Precisava ser rápido, discreto e corajoso, enfrentando criaturas hostis, bandidos e terrenos traiçoeiros — garantindo que ordens de guerra, tratados de paz e pedidos de socorro chegassem ao destino, preservando alianças e evitando desastres. Pensando bem, isso não é muito diferente de ser um aventureiro…',
    itens: 'Cavalo com sela, mochila de aventureiro, traje de viajante.',
    pericias: 'Nenhuma perícia fixa.',
    poderNome: 'Passo Postal',
    resumo: '+3m em seu deslocamento e +2 em testes de resistência.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você recebe +3m em seu deslocamento e +2 em testes de resistência.',
    effects: [
      fx(
        'Passo Postal (+3m Deslocamento / +2 Resistências)',
        'Concede +3m em deslocamento e +2 em testes de resistência.',
        'Passo Postal',
        [
          ['system.attributes.movement.walk.bonus', 3],
          ['system.modificadores.pericias.resistencia', 2]
        ],
        { disabled: false }
      )
    ]
  },
  {
    nome: 'Náufrago',
    page: 52,
    flavor:
      'Você foi passageiro, tripulante ou capitão a bordo de uma embarcação — até que, durante uma longa viagem, ela naufragou. Teria sido uma tempestade, abordagem de piratas, ataque de elfos-do-mar, ou mesmo um kaiju? Você sobreviveu, mas acabou isolado em alguma terra remota. Praticamente sem recursos exceto por alguns detritos do naufrágio, precisou achar maneiras de obter sustento e abrigo, além de evitar predadores e bandos selvagens. Não foram tempos fáceis, mas você viveu o bastante para ser encontrado e resgatado. Graças aos deuses, aqueles aventureiros apareceram! Quem sabe, usando as habilidades que aprendeu, você também poderia ser um...?',
    itens: 'Arco curto, 20 flechas, uma bola (ou outro objeto simples) com uma cara pintada e nome de gente.',
    pericias: 'Nenhuma perícia fixa.',
    poderNome: 'Instinto de Ilha Deserta',
    resumo: '+5 PV e +2 PM; 1×/cena gasta 2 PM por treinamento em perícia, proficiência ou substituição de ferramenta.',
    execucao: 'free',
    custo: 2,
    beneficio:
      'Você recebe +5 PV e +2 PM. Além disso, uma vez por cena pode gastar 2 PM para receber um dos seguintes benefícios até o fim da cena: treinamento em uma perícia; proficiência com uma arma, armadura ou escudo; usar uma ferramenta no lugar de outra.',
    effects: [
      fx(
        'Instinto de Ilha Deserta (+5 PV / +2 PM)',
        'Concede +5 pontos de vida e +2 pontos de mana.',
        'Instinto de Ilha Deserta',
        [
          ['system.attributes.pv.bonus.total', 5],
          ['system.attributes.pm.bonus.total', 2]
        ],
        { disabled: false }
      )
    ]
  },
  {
    nome: 'Padeiro',
    page: 52,
    flavor:
      'Você começava sua jornada ainda antes do amanhecer, acendendo o forno de pedra com madeira encantada para assar pães, bolos e tortas que alimentavam a comunidade. Amassava farinhas com trigo dourado de campos abençoados por Azgher ou frutas colhidas sob as estrelas de Tenebra. Em sua padaria, moradores e aventureiros se reuniam para comprar suas delícias e compartilhar notícias. Você também preparava iguarias especiais para festivais, ou até encomendas secretas, como pães encantados para fortalecer guerreiros, ou aquela torta destinada a envenenar um inimigo... Ah sim, foi por isso que acabou fugindo e virando aventureiro!',
    itens: 'Instrumentos de Ofício (cozinheiro), rolo de massa (mesmas estatísticas de uma clava).',
    pericias: 'Ofício (cozinheiro).',
    poderNome: 'Braços de Amassar',
    resumo: 'Treinamento em Ofício (cozinheiro); +1 dano com armas de impacto e substitui Atletismo por Ofício (cozinheiro).',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Ofício (cozinheiro). Além disso, sua profissão fortificou seus braços! Você recebe +1 em rolagens de dano com armas de impacto e pode substituir testes de Atletismo por testes de Ofício (cozinheiro).',
    effects: [
      fx(
        'Braços de Amassar (+1 dano com armas de impacto)',
        'Ative ao atacar com armas de impacto.',
        'Braços de Amassar',
        [['system.modificadores.dano.cac', 1]],
        { disabled: true }
      )
    ]
  },
  {
    nome: 'Pedinte',
    page: 53,
    flavor:
      'Você sobrevivia às margens da sociedade, perambulando por ruas movimentadas em cidades como Valkaria, Crovandir ou Zakharin. Muitas vezes ignorado ou desprezado, dependia da caridade de transeuntes e sobras de festividades locais para obter comida e abrigo. Sua rotina era marcada pela incerteza, enfrentando mau tempo, fome e, às vezes, criaturas que espreitavam nas ruas sombrias. Mas você era astuto, ouvia segredos murmurados nas tavernas e becos, testemunhava eventos cruciais despercebido pelos outros. Um dia, acabou obtendo alguma informação valiosa que mudou sua vida, levando a sua transformação em aventureiro.',
    itens: 'Andrajos, esmolas que guardou (1 bálsamo restaurador e 1 essência de mana).',
    pericias: 'Nenhuma perícia fixa.',
    poderNome: 'Discrição de Sarjeta',
    resumo: '+2 em Enganação e Furtividade; rola 2×/melhor ou divide alimento, alquímico ou poção com aliado adjacente.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é muito discreto, recebendo +2 em Enganação e Furtividade. Além disso, aprendeu a aproveitar o máximo de cada recurso e a partilhar do pouco que tinha com seus companheiros em dificuldades. Quando você usa um alimento, preparado alquímico ou poção, pode rolar seu efeito duas vezes e usar o melhor resultado (se o efeito for aleatório), ou pode dividir o item com um aliado adjacente (ele também gasta a ação para consumi-lo e recebe o benefício normal, mas você gasta apenas um item).',
    effects: [
      fx(
        'Discrição de Sarjeta (+2 Enganação / +2 Furtividade)',
        'Concede +2 em Enganação e Furtividade.',
        'Discrição de Sarjeta',
        [
          ['system.pericias.enga.outros', 2],
          ['system.pericias.furt.outros', 2]
        ],
        { disabled: false }
      )
    ]
  },
  {
    nome: 'Pescador',
    page: 53,
    flavor:
      'Ofício muito comum nas áreas costeiras de Arton, bem como nas muitas regiões cortadas pelo Rio dos Deuses e outros grandes cursos d’água. Utilizando redes, linhas e anzóis de materiais naturais, você pescava para consumo próprio, para sua família ou para comércio. Enfrentava longas horas em condições adversas nas margens ou embarcado. Dizem que pescadores têm muita paciência, mas a sua talvez tenha se esgotado quando aqueles elfos-do-mar roubaram sua pesca, ou quando os homens-piranhas afundaram seu barco, ou quando os lursh-lyin destruíram sua aldeia. Chega, para tudo há limite!',
    itens: 'Bolsa cheia de minhocas, instrumentos de pescador.',
    pericias: 'Ofício (pescador) e Sobrevivência.',
    poderNome: 'Paciência no Anzol',
    resumo: 'Treinamento em Ofício (pescador) e Sobrevivência; +2 em Iniciativa e +2 ao executar ação preparada.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Ofício (pescador) e Sobrevivência. Além disso, você sabe aguardar o instante exato de puxar o anzol. Recebe +2 em Iniciativa e, sempre que prepara uma ação (Tormenta20, p. 234), recebe +2 em testes para executá-la.',
    effects: [
      fx(
        'Paciência no Anzol (+2 Iniciativa)',
        'Concede +2 em Iniciativa.',
        'Paciência no Anzol',
        [['system.pericias.inic.outros', 2]],
        { disabled: false }
      ),
      fx(
        'Paciência no Anzol (+2 em ação preparada)',
        'Ative ao executar uma ação preparada (Tormenta20, p. 234).',
        'Paciência no Anzol',
        [['system.modificadores.pericias.geral', 2]],
        { disabled: true }
      )
    ]
  },
  {
    nome: 'Servo',
    page: 53,
    flavor:
      'Você foi um servo em algum castelo ou palácio nas áreas mais tradicionais de Arton, atendendo às necessidades de nobres, magos e cavaleiros. Suas funções variavam desde a limpeza e manutenção dos aposentos até a preparação de refeições e o cuidado com animais. Mas houve vezes em que você foi incumbido de missões mais perigosas, como acompanhar seu senhor em viagens ou buscar ingredientes raros em florestas. Também era frequentemente o primeiro a perceber intrigas, segredos e perigos iminentes, assim protegendo seus mestres. Então esses tais aventureiros pensam que são muito fortes? Hora de mostrar a eles!',
    itens: 'Balde e vassoura (mesmas estatísticas de um bordão), tabardo de seu patrono.',
    pericias: 'Diplomacia e Ofício (serviçal).',
    poderNome: 'Cortesia de Criado',
    resumo: 'Treinamento em Diplomacia e Ofício (serviçal); +2 Diplomacia/Enganação vs. status superior; substitui Nobreza por Ofício (serviçal).',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Você é treinado em Diplomacia e Ofício (serviçal). Além disso, recebe +2 em testes de Diplomacia e Enganação contra alvos que tenham status ou posição superior à sua (ou que acreditam ter), e pode substituir testes de Nobreza por testes de Ofício (serviçal).',
    effects: [
      fx(
        'Cortesia de Criado (+2 Diplomacia e Enganação vs. status superior)',
        'Ative contra alvos de status ou posição superior à sua (ou que acreditam ter).',
        'Cortesia de Criado',
        [
          ['system.pericias.dipl.outros', 2],
          ['system.pericias.enga.outros', 2]
        ],
        { disabled: true }
      )
    ]
  },
  {
    nome: 'Suporte de Tropas',
    page: 53,
    flavor:
      'Exércitos em marcha não são formados apenas por combatentes. Muitas vezes são seguidos por grupos de mercadores, cozinheiros, costureiros, curandeiros, até coveiros que lidam com (ou saqueiam) os cadáveres. Estes seguidores são apreciados pelos soldados, por seu apoio às tropas no campo de batalha — mas podem ser desprezados pelos oficiais, considerados parasitas oportunistas. Em menor escala, também existem aqueles que acompanham aventureiros à distância, esperando colher seus espólios ou ajudar quando houver oportunidade. Você foi alguém assim, até se cansar de seguir e resolver se juntar ao grupo.',
    itens: 'Equipamento de viagem, instrumentos de ofício, maleta de medicamentos.',
    pericias: 'Nenhuma perícia fixa.',
    poderNome: 'Auxílio de Campanha',
    resumo: 'Bônus de teste para ajudar aumenta em +2; flanquear concede +4 em testes de ataque.',
    execucao: 'passive',
    custo: 0,
    beneficio:
      'Sempre que você faz um teste para ajudar, o bônus que fornece aumenta em +2. Além disso, quando flanqueia um inimigo, o bônus que você e seus aliados recebem em testes de ataque aumenta para +4.',
    effects: []
  }
];

function buildOrigens() {
  const entries = [];

  for (const o of ORIGENS) {
    const origemDesc = [
      `<p>${o.flavor}</p>`,
      `<p><strong>Itens:</strong> ${o.itens}</p>`,
      `<p><strong>Perícias:</strong> ${o.pericias}</p>`,
      `<p><strong>Poderes da Origem:</strong> ${o.poderNome} (benefício único exclusivo; se já for treinado em uma perícia concedida, escolha outra perícia de classe).</p>`,
      `<p><strong>Poder Único Exclusivo:</strong> ${o.poderNome} — <em>${o.resumo}</em></p>`
    ].join('');

    entries.push(
      makePowerEntry({
        name: `Origem: ${o.nome}`,
        tipo: 'geral',
        subtipo: 'geral',
        tags: ['Origem'],
        folderPath: ['Geral', 'Geral', 'Origens'],
        page: o.page,
        img: ICONS.origem,
        origemMeta: {
          nomeOrigem: o.nome,
          poderUnico: o.poderNome
        },
        description: origemDesc,
        effects: []
      })
    );

    entries.push(
      makePowerEntry({
        name: o.poderNome,
        tipo: 'geral',
        subtipo: 'origem',
        execucao: o.execucao,
        custo: o.custo,
        tags: ['Poder de Origem', o.nome],
        folderPath: ['Geral', 'Origem'],
        page: o.page,
        img: ICONS.origem,
        requisitos: `Origem: ${o.nome}`,
        description: `<p>${o.beneficio}</p>`,
        effects: o.effects
      })
    );
  }

  return entries;
}

const { enrichPowerEntries } = require('./power-enrichment');
module.exports = () => enrichPowerEntries(buildOrigens());
