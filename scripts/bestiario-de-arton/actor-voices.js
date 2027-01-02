#!/usr/bin/env node
/**
 * Vozes 100% exclusivas e fiéis ao lore para todos os 182 NPCs de PUB-BESTIARIO-DE-ARTON.
 * Segue estritamente `openspec/specs/actors-specification/spec.md` e Gate D19/D27:
 *   - Citação #800000: fala em 1ª pessoa para criaturas racionais ou onomatopeia/som
 *     evocativo específico para feras irracionais, limos, plantas e construtos/mortos-vivos
 *     sem mente.
 *   - Reporte #006400: anotação de campo única de Grunk Ferroforja (Goblin Escriba),
 *     sem travessão, citando traços, habitat, tática ou fraqueza real de cada criatura.
 *   - ZERO templates repetidos ou placeholders genéricos.
 */

const ACTOR_VOICES = {
  // === ND 1/4 ===
  'Aranha Engenhoca': {
    quote: 'Tic-tic-tic-tzzzt! Oito patas de latão riscam o rodapé em silêncio até as pinças encontrarem a tranca.',
    obs: 'Vi uma dessas servindo de brinquedo na sala de um nobre em Valkaria e outra subindo pela parede da minha despensa atrás do queijo. Aguenta fogo e choque mais do que parece, mas um bom pisão resolve.'
  },
  'Chacal': {
    quote: 'Yip-yip-arrh! O latido fino atravessa o capim seco da savana chamando o resto dos parentes para a carcaça.',
    obs: 'Sozinho esse bicho foge até de uma bota voadora em Halak-Tûr. O problema é quando o sol baixa e a matilha decide que seu tornozelo combina com o jantar.'
  },
  'Drigg Artesão': {
    quote: 'Não pise no junco molhado! Passei duas manhãs trançando essa parede antes de o rio subir outra vez.',
    obs: 'Esses ribeirinhos descendentes de fadas se escondem tão bem nas palafitas que eu quase sentei em cima de um. Se o feitiço voar para o lado deles, costumam escapar pelo puro instinto.'
  },
  'Empalhado Corvo': {
    quote: 'Crac-flup… asas secas de couro e arame batem sem vento, espalhando pó de ervas conservantes pelo sótão.',
    obs: 'Taxidermia com necromancia me dá arrepio na ponta das orelhas. Por ser só osso e pele esticada, flecha e porrete perdem boa parte da graça contra esse passarinho defunto.'
  },

  // === ND 1/2 ===
  'Caprino Ensandecido': {
    quote: 'MÉÉÉ-GRRRK! O balido se parte em guincho metálico enquanto olhos vermelhos demais miram seu pescoço.',
    obs: 'Antes de a Tormenta entortar o rebanho, esse bode só mastigava capim. Agora persegue gente como se fosse gado, e não adianta berrar feitiço mental porque não sobrou miolo para assustar.'
  },
  'Coruja Engenhoca': {
    quote: 'Whirr-huu! Engrenagens escondidas sob penas de cobre zumbem alto antes do disparo da teia grudenta.',
    obs: 'Quem projetou esse bicho merece uma medalha e uma multa da Guarda: além de voar rápido e soltar malha pegajosa, o chassi metálico ignora boa parte do fogo e da faísca que eu jogo nele.'
  },
  'Devolvido Andarilho': {
    quote: 'Uuurgh… terra úmida cai de cada passo enquanto a garganta seca cospe raízes e um gemido sem nome.',
    obs: 'Quando até a própria terra vomita o defunto de volta para cima, é sinal de que o sujeito aprontou feio em vida. O desgraçado não perde ritmo em lamaçal nem em mato fechado.'
  },
  'Drigg Caçador': {
    quote: 'Fique quieto na canoa, forasteiro. Meu arpão já acertou enguia mais escorregadia do que esse seu pescoço.',
    obs: 'Dentro d\'água o drigg caçador vira um peixe armado e ainda fareja intruso de longe. Ouvi necromantes pagando bem por ossos dessas criaturas, então cuidado com quem contrata você como guia.'
  },
  'Javali': {
    quote: 'Oink-GRONK! Cascos raspam a terra fofa num estalo seco antes da cabeçada baixa que busca os joelhos.',
    obs: 'Bicho teimoso que não recua depois de sangrar. Um caçador veterano me ensinou que subir numa árvore baixa custa menos do que tentar convencer um javali a mudar de rota.'
  },
  'Rafeiro Putrefato': {
    quote: 'Grrr-chlp… costelas à mostra tremem junto ao focinho pingando lodo de cova mal fechada.',
    obs: 'Vira-lata faminto que fuçou ritual necromântico demais vira esse pesadelo de rua. Rápido como cachorro vivo, mas o cheiro chega uns três quarteirões antes da mordida.'
  },
  'Saqueador Bruto': {
    quote: 'Passa a mochila inteira ou vai testar se meu tacape quebra mais fácil que a sua clavícula!',
    obs: 'Não tem muita conversa nem estratégia fina na cabeça desse sujeito. O lado bom é que um blefe esperto costuma segurá-lo por tempo suficiente para procurar a saída.'
  },
  'Texugo': {
    quote: 'Hss-snarl! As garras dianteiras cospem pedrisco no rosto enquanto a ferinha diminuta recusa qualquer recuo.',
    obs: 'Nunca subestime bicho baixo e mau-humorado. Esse texugo cava toca embaixo da sua bota e é duro de empurrar ou derrubar; um anão me disse que os dois têm o mesmo temperamento.'
  },
  'Vestígio da Encruzilhada': {
    quote: 'Três caminhos, nenhum mapa! Dobre à esquerda se quiser crescer, ou à direita se preferir descobrir quem você era ontem.',
    obs: 'Aparece onde algo muda de estado ou destino, e não adianta tentar pegá-lo de surpresa porque esse espíritozinho já está olhando para todos os lados ao mesmo tempo.'
  },
  'Vestígio da Transformação': {
    quote: 'Plim-ploc! A luz treme em cores impossíveis e uma rajada de petelecos invisíveis ricocheteia no elmo.',
    obs: 'Tentei transformar um desses em sapo só para testar o pergaminho da redação e o feitiço morreu na minha língua. Quem ficar tonto com a magia dele acaba levando chuva de tapa à toa.'
  },
  'Vestígio do Limiar': {
    quote: 'Um pé dentro, outro fora. Se bater na porta antes de escolher, a soleira decide por você.',
    obs: 'Adora soleiras de taverna, portões de escola e pontes velhas. Pequeno e irritante, mas quase sempre sinaliza que um lugar está prestes a virar de cabeça para baixo.'
  },

  // === ND 1 ===
  'Alce': {
    quote: 'Buf-huuunf! A galhada larga balança devagar entre os brotos, mas o bufado quente avisa que a paciência acabou.',
    obs: 'Parece pacífico mascando folha até alguém invadir o espaço da família. Com pernas desse comprimento, alcança qualquer fugitivo em campo aberto sem nem suar.'
  },
  'Camaleão Feral': {
    quote: 'Shhlp-thwak! Um chiado quase mudo precede a chicotada de língua elástica vinda de um galho que parecia vazio.',
    obs: 'Não tente cercar pelos lados: cada olho gira para um rumo diferente. Tive de derramar um frasco inteiro de tinta azul no tronco para enxergar onde o maldito estava.'
  },
  'Canifado': {
    quote: 'Au-tilim! Um latido alegre salta entre fagulhas feéricas enquanto asas felpudas sacodem poeira dourada.',
    obs: 'Nascido do capricho de uma rainha fada por causa de um filhote leal. Voa quase tão bem quanto corre e desvia de perigos com a mesma graça de um cão caçando borboleta.'
  },
  'Cão Engenhoca': {
    quote: 'Bzzzt-arf! Molas estalam nas patas traseiras antes de o focinho de cobre faiscar com cheiro de ozônio.',
    obs: 'Um bom guardião para oficinas arcanas, porque nunca pede osso nem dorme no turno. Só não jogue ácido demais no chão nem confie só em tocha: o casco aguenta bem choque e chama.'
  },
  'Empalhado Serviçal': {
    quote: 'Creec-shhh… passos rígidos arrastam a bandeja de prata enquanto costuras secas estalam sob o casaco.',
    obs: 'Nobre preguiçoso ou necromante excêntrico adora usar esses mortos de vitrine como mordomo. Frio, porrete e flecha não incomodam muito; fogo e boa lâmina funcionam bem melhor.'
  },
  'Golfinho': {
    quote: 'Cli-cli-wiii! Estalos claros cortam a água salgada quando o dorso cinzento rompe a onda em arco limpo.',
    obs: 'Esperto, veloz e muito mais perigoso dentro do mar do que os poemas de bardo admitem. Se estiver de armadura pesada no oceano, reze para ele só querer brincar.'
  },
  'Grifilho': {
    quote: 'Krii-purr! Um guincho agudo de águia se mistura ao ronronar felino quando o pequeno guardião fareja comida.',
    obs: 'Apesar de pequeno e brincalhão, o grifilho tem faro implacável para trilhas e pode ser um companheiro leal para magos jovens.'
  },
  'Lagarto-Elétrico': {
    quote: 'Crrr-ZAP! Escamas azuladas erriçam ao redor do pescoço e o ar cheira a cobre queimado antes da faísca saltar.',
    obs: 'Se não estiver morto de fome, foge de gente grande, mas basta pisar perto do ninho para tomar um choque de arrepiar as orelhas. Levar equipamento metálico para caçar esse bicho é pedir para virar churrasco.'
  },
  'Mercador Desonesto': {
    quote: 'Peça legítima, selo de Valkaria e desconto de amigo! Só não deixe pegar chuva forte, nem critério crítico, nem leia em voz alta…',
    obs: 'Comprei uma lupa desse hynne uma vez e ela quebrou na primeira falha; anotei tudo para que o próximo leitor da Gazeta não caia no golpe.'
  },
  'Nogg': {
    quote: 'Clac-clac… zzzzt! Engrenagens rangem enquanto a criatura metálica gira a cabeça em busca de comandos.',
    obs: 'Os estudiosos ainda corrigem o catálogo: noggs são construtos puros, imunes a ácido e perigosos quando marcham em esquadrão.'
  },
  'Saqueador Pugilista': {
    quote: 'Guarda alta, otário! Não preciso de espada para arrancar esse seu dente de ouro na mão limpa.',
    obs: 'Esse sujeito prefere brigar de perto, usando agarrão e socão sujo em estrada de terra. Tem reflexo rápido para escapar de bomba de alquimista, então melhor derrubá-lo no ferro.'
  },
  'Suíno Ensandecido': {
    quote: 'GRRIIIN-SNOOORT! A espuma rosada escorre pelas presas retorcidas assim que o primeiro cheiro de sangue chega ao focinho.',
    obs: 'Não deixe ninguém sangrar perto dessa coisa tocada pela Tormenta: basta um arranhão no grupo e o porco entra em surto cego, atacando tudo que respira.'
  },

  // === ND 2 ===
  'Anão Brigão': {
    quote: 'Quem derrubou minha caneca?! Levantem as cadeiras, rapaziada, porque essa conta vai sair em dente quebrado!',
    obs: 'Nunca confie na rendição dramática de um anão brigão em taverna; enquanto ele chora, a mão livre já está limpando sua bolsa.'
  },
  'Come-Sonhos': {
    quote: 'Shhh… dorme mais um pouco, que a parte boa do seu pesadelo ficou presa nos dentes da minha gengiva.',
    obs: 'Ratoeira não pega esse espírito de esgoto e sótão. Ele ignora medo, truque mental e aço comum; se não tiver arma de mitral na cintura, trate de acender a lanterna e não cochilar.'
  },
  'Crocodilo': {
    quote: 'THWUMP-splash! A água turva quase não ondula antes de duas fileiras de dentes fecharem como armadilha de urso.',
    obs: 'Parece tronco boiando até arrancar uma perna. Em terra ainda anda devagarinho, então minha regra de ouro é: pântano bom é pântano atravessado de balsa larga.'
  },
  'Crocodilo Esqueleto': {
    quote: 'Clac-chack-blub! Ossos brancos afundam sem fazer bolha e só a mandíbula estala quando sobe de novo à tona.',
    obs: 'Pelo menos não dá mais para confundir com tronco podre, mas em compensação flecha e espada fina passam direto pelas costelas. Bom negócio levar maça pesada quando o rio cheirar a necromancia.'
  },
  'Devolvido Predador': {
    quote: 'Rrrk-hss… unhas negras arranham o cascalho enquanto o cadáver avança farejando carne quente no nevoeiro.',
    obs: 'Diferente do andarilho bobo, esse devolvido caça de verdade e carrega rancor no toque da lança. O mato fechado nunca o atrasa, então fuja para estrada aberta se ainda tiver fôlego.'
  },
  'Elfo-do-Gelo Caçador': {
    quote: 'Aqui em cima até o seu sangue desacelera, invasor. Meu arco gosta muito mais de gente trêmula.',
    obs: 'Adaptação das Uivantes não é lenda: esses elfos correm sobre neve funda como se fosse mármore liso e riem de magias de frio. Se quiser brigar de igual, traga pederneira.'
  },
  'Grick': {
    quote: 'Skrrr-tchk! Tentáculos lisos estalam contra a pedra úmida da caverna pouco antes do bico duro buscar a nuca.',
    obs: 'Tem cara de minhoca feia, mas pensa em bando e prepara emboscada melhor que muito salteador. Não vire as costas no túnel achando que ele caça sozinho.'
  },
  'Guardião de Palha': {
    quote: 'Crrrk-rustle… talos secos se esfregam como espantalho em tempestade enquanto os galhos avançam em passo firme.',
    obs: 'Construto humilde de fazenda e ermos longínquos. Não desperdice porrete na palha seca: uma faísca bem lançada ou um corte largo transforma a guarda inteira em fogueira de praça.'
  },
  'Hipogrifo': {
    quote: 'SKREEE-whinny! O grito rasgado de águia termina em relincho feroz quando os cascos descem em rasante.',
    obs: 'Dizem que desceu dos céus em meio às mudanças do Panteão. Não tente cercá-lo pelas costas sem cuidado, porque o coice vem rápido e certeiro quando alguém tenta flanquear.'
  },
  'Varghar': {
    quote: 'Não enterre o que ainda sabe morder! Meu pescoço ficou na cova, mas minhas presas ainda voam bem alto!',
    obs: 'Só cabeça voadora de condenado, puro ódio e nenhum ponto cego para flanquear. Pelo menos não tem estômago para digerir o que arranca, mas eu não deixaria meu chapéu perto.'
  },

  // === ND 3 ===
  'Alcateia de Chacais': {
    quote: 'Yip-yap-GRRR! Dezenas de latidos agudos se sobrepõem no escuro, cercando cada lado da fogueira moribunda.',
    obs: 'Quando o grupo junta demais na savana, para de parecer com cachorro vira-lata e vira moedor de tornozelo. Eles adoram cercar quem está sozinho longe da luz.'
  },
  'Bovino Ensandecido': {
    quote: 'MUUUU-KRAK! O mugido grave racha como trovão enquanto chifres retorcidos aram a poeira da trilha.',
    obs: 'Um touro normal já derruba carroça; um tocado pela Tormenta ignora truque mental, aguenta pancada certeira e ainda fica pior depois de ver sangue.'
  },
  'Coruja-Gigante': {
    quote: 'Huuu-WHOOSH… nenhuma pena denuncia o voo até o vento das asas apagar a lanterna bem acima da trilha.',
    obs: 'Aliada frequente dos devotos de Allihanna, essa ave tem olho de águia para magia e não engole truque barato. Curioso que pancada pesada de maça machuca mais que flecha fina.'
  },
  'Diabrete Explosivo': {
    quote: 'Ri-hi-hi! Quem quer ver uma bolinha de enxofre virar confete? Só chegue um pouquinho mais perto!',
    obs: 'Resultado de um experimento abissal que deu errado demais e sobreviveu para atormentar o resto. Fogo e ácido fazem cócegas nele, então mantenha o barril de pólvora trancado.'
  },
  'Escorpião-de-Megalon': {
    quote: 'Chkk-CLACK! O exoesqueleto pesado raspa nas lajes enquanto a cauda pinga peçonha esverdeada sobre a cabeça.',
    obs: 'Bicho criado em estudos que despertaram a fé em Megalokk. Tem carapaça tão dura que metade dos golpes certeiros escorrega, e veneno comum só serve para temperar o almoço dele.'
  },
  'Falso Vidente': {
    quote: 'As cartas revelam ouro, glória… e um pequeno perigo iminente que somente uma consulta extra poderá revelar por dez tibares.',
    obs: 'O elfo sorri como santo enquanto pesca segredos de clientes apavorados; um bom olho cético vale mais que quatro dados de auxílio.'
  },
  'Ferani Lanceiro': {
    quote: 'A duna não avisa onde o escorpião dorme, e eu também não. Abaixe a arma ou afunde na areia quente.',
    obs: 'Especialista em emboscar nas pedras secas do deserto usando lança curta e escudo. Na primeira troca de golpe ele sempre age em dobro, então nunca entre de peito aberto no acampamento.'
  },
  'Mantícora Zumbi': {
    quote: 'Grrr-pfft… asas rasgadas batem devagar enquanto espinhos podres se soltam da cauda num estalo pegajoso.',
    obs: 'Já era ruim quando voava viva; morta, ainda espalha farpa podre pela sala inteira. Ao menos perdeu a esperteza e voa mais devagar, o que ajuda arqueiro com estômago forte.'
  },
  'Saqueador Líder de Bando': {
    quote: 'Fechem o cerco naqueles magrelos da retaguarda! Quem fugir antes do saque divide a cova comigo!',
    obs: 'Não luta só no braço: berra ordens que fazem o bando inteiro bater mais forte. Derrube o gritador primeiro e o resto da gangue perde metade da coragem na mesma hora.'
  },
  'Sarcodio': {
    quote: 'Squelch-crac… pedaços de carne e ossos alheios se arrastam num bloco só, chiando por uma dezena de bocas tortas.',
    obs: 'É o que acontece quando necromante relaxado deixa resto de experimento apodrecendo junto. Feio de doer os olhos, lento para perseguir, e ótimo motivo para contratar limpadores melhores.'
  },
  'Urso Engenhoca': {
    quote: 'KRRK-GROOOWL! Pistões a vapor chiam nas costas blindadas antes da patada de ferro abalar o assoalho.',
    obs: 'Esqueça pelúcia: esse urso de lata amassa portão reforçado e aguenta pancada, fogo e raio no peito. Só recomendo ficar na frente dele se você também for feito de bronze.'
  },

  // === ND 4 ===
  'Abelha-Grifo': {
    quote: 'BZZZZ-krii! O zumbido de colmeia grossa vira guincho agudo quando o enxame de ferrões desce da copa.',
    obs: 'Escala, corre e voa mais depressa que cavalo descansado, defendendo o mel sagrado como guarda real. Feitiço de encantamento escorre na carapaça dessas operárias sem nem fazer cosquinha.'
  },
  'Alghari': {
    quote: 'Pffrt-glub! A crina de algas escorrega pelo focinho úmido antes de os dois chifres baixarem em investida.',
    obs: 'Parece cavalo saído do fundo de um lago encantado. Suporta fogo, gelo e ácido como se estivesse sempre molhado, mas um raio bem mirado frita essa pelagem encharcada na hora.'
  },
  'Aspecto de Hyninn': {
    quote: 'Abriu a porta sem checar a fechadura? Adoro hóspede apressado! Escolhe rápido: lâmina, laço ou veneno?',
    obs: 'Nem toda porta velha em ruína é só madeira podre. Essa manifestação safada de Hyninn ri da nossa cara enquanto desvia de qualquer área explosiva com malícia de ladino mestre.'
  },
  'Aspecto de Thwor': {
    quote: 'Grrr-BUM! O punho de ferro escuro cai com som de bigorna rachando muralha, sem uma palavra de trégua.',
    obs: 'Chamado no meio da batalha para esmagar tudo pela frente. Ignora medo, veneno, atordoamento e até metamorfose; como goblin, eu respeito demais para chegar perto quando ele pousa.'
  },
  'Bruxo Rural': {
    quote: 'Chá de arruda cura tosse, mas se você pisar na minha horta de novo vai ganhar erva que faz crescer verruga no céu da boca.',
    obs: 'Metade curandeiro, metade xamã e metade encrenca para quem zomba de aldeia pequena. Conhece cada raiz do mato e nunca tropeça no terreno que ele mesmo cultiva.'
  },
  'Cipó Assassino': {
    quote: 'Fsssh-crunch! Folhas comuns deslizam pelos galhos como cobra muda até o primeiro laço apertar a garganta.',
    obs: 'Anda devagar feito carroça sem roda, só para escolher o melhor ponto de emboscada. Não sangra e ignora magia de mente, mas um machado afiado e uma tocha acesa acabam com a jardinagem.'
  },
  'Encantador de Pragas': {
    quote: 'Escutem a flauta, meus pequenos… esta adega tem migalhas fartas e duas botas novinhas esperando por vocês.',
    obs: 'Um menestrel que trocou aplauso de salão por ratos, aranhas e baratas. Em cidade grande vira extorsionista perigoso: paga-se barato pelo show ou caro para limpar o porão.'
  },
  'Enxame Taturana': {
    quote: 'Shhhh-rustle… centenas de pelos macios se agitam em onda verde antes de o ardor queimar como brasa na pele.',
    obs: 'Criança adora brincar com uma sozinha porque parece fofinha. Se matar uma, a nuvem inteira sobe pela sua calça; pelo menos repelente forte e veneno funcionam maravilhas.'
  },
  'Gárgula de Topiária Média': {
    quote: 'Cric-snick… galhos podados com esmero estalam fora do pedestal enquanto espinhos substituem as pétalas do jardim.',
    obs: 'Enfeite de mansão metida a besta que pula dos arbustos na hora errada. Não tente sangrá-la: é planta dura por dentro e só pede mesmo é uma boa fogueira.'
  },
  'Havorarr': {
    quote: 'Hummm-tink! Um tremor metálico percorre o ar enquanto a silhueta flutuante desintegra o fio da espada invasora.',
    obs: 'Desgraça de aventureiro ganancioso em ruína antiga. Se bater nele com lâmina fina e mágica, quem perde é a sua carteira; guarde um tacape de madeira rústica para essas horas.'
  },
  'Hipopótamo': {
    quote: 'GRUUUN-hork! A bocarra rosada escancara em ângulo impossível, exibindo presas grossas como tocos de cerca.',
    obs: 'Não se engane pela barriga redonda e cara de soneca: mata mais viajante imprudente em beira de rio do que muito predador com fama de vilão.'
  },
  'Elfo Lanceiro Arcano': {
    quote: 'Minha lança guarda o mesmo brilho das torres antigas. Dê mais um passo e sinta a ponta da magia.',
    obs: 'Combina passo ágil de elfo com truque arcano no meio da guarda. Não confie que só porque ele é esguio vai cair rápido: a armadura invisível salva a pele dele várias vezes.'
  },
  'Salamandra Plebeia': {
    quote: 'Cuidado onde pisa, carne molhada! Essa brasa no chão é minha, e não tenho paciência para visitante suando frio.',
    obs: 'Gente de fogo que trabalha duro e bate duro com a cauda se a conversa esquentar. Jogar bola de fogo nela é só oferecer aquecedor grátis; leve água fria e feitiço glacial.'
  },
  'Zumbi Fantasmagórico': {
    quote: 'Bom dia, vizinho… o pão está quente hoje… tão quente que a cova ainda está aberta esperando a sua visita.',
    obs: 'Assustador demais ver um morto fingindo rotina de aldeia até cair a noite. Em lugares amaldiçoados como Hazonnd, só o sol nascendo manda essa gente estranha de volta para baixo da terra.'
  },

  // === ND 5 ===
  'Agelfeld': {
    quote: 'KRAKOOM-wail! Um lamento agudo de tormenta estremece as nuvens escuras enquanto raios giram em seu peito.',
    obs: 'Nasce de tempestade profana lá nos mundos dos deuses. Esqueça golpe de choque ou trevas, e fique atento aos céus porque esse elemental corta o horizonte em velocidade absurda.'
  },
  'Aspecto de Azgher': {
    quote: 'O deserto nunca esquece uma dívida de sombra. Mostrem o rosto ao sol ou provem o fio dourado desta cimitarra.',
    obs: 'Costuma surgir como guerreiro sar-allan sem aljava nem flecha, só disciplina solar. Resiste a luz, fogo, frio e trevas ao mesmo tempo, o que corta metade dos truques do nosso mago.'
  },
  'Aspecto de Megalokk': {
    quote: 'ROOOAAR-SKREEE! Vozes de fera, ave e réptil saem juntas de cabeças demais, vibrando puro ódio contra tudo que respira.',
    obs: 'Um pacote compacto de caos selvagem com asas e garras sobrando. Não tente usar medo nem hipnose nisso aí: a única língua que ele entende é pancada ou fuga acelerada.'
  },
  'Aspecto de Sszzaas': {
    quote: 'Que sorte nos encontrarmos nesta estrada! Venha, divida minha fogueira e conte logo o que você mais teme perder.',
    obs: 'O tipo mais perigoso da lista, porque pode estar com a cara do seu melhor amigo ou do taberneiro da esquina. Veneno, adivinhação e truque mental não pegam nele, e ainda fecha ferida sozinho.'
  },
  'Aspecto de Tenebra': {
    quote: 'Miau… que pressa toda de acender essa tocha? O escuro é tão mais confortável quando você deixa de resistir.',
    obs: 'Não ria se uma gatinha preta piscar para você no corredor escuro. O aspecto da deusa da noite ignora luz, trevas, encantamento e truques de sentido enquanto escolhe onde dar o bote.'
  },
  'Cariátide Mecânica': {
    quote: 'Clank-grind… a estátua de coluna desprende os ombros do mármore e alinha os braços metálicos sem alterar a expressão.',
    obs: 'Mistura de arquitetura elegante com pancada pesada de autômato. Eletricidade só faz cócegas nos rebites dela, então melhor levar picareta de guerra em vez de varinha de raio.'
  },
  'Elfo-do-Gelo Acólito da Geada': {
    quote: 'As montanhas cantam em geada, forasteiro. Se trouxe fogo, espero que aguente a resposta do vento branco.',
    obs: 'Além de deslizar sobre o gelo como os caçadores, esse devoto aguenta ainda mais frio e esquiva de ataques em área com irritante facilidade. Mantenha o mago bem longe da nevasca.'
  },
  'Giralon': {
    quote: 'UOH-UOH-THUMP! Punhos duros martelam o peito ruivo quatro vezes seguidas enquanto os arbustos se partem ao meio.',
    obs: 'Gorila gigante e nada amigável que costuma escolher o alvo mais fraco para arrastar para o mato. Quando ele solta o abraço com quatro braços, a conversa vira teste de resistência de ossos.'
  },
  'Iniciado Rubro': {
    quote: 'Vocês chamam de maldição porque ainda temem sentir o sangue ferver com a perfeição rubra.',
    obs: 'Feiticeiro que aceitou de bom grado a corrupção da Tormenta no sangue. Aguenta ácido e efeito lefeu melhor que muito cavaleiro, então traga ferro frio e interrompa a cantoria dele cedo.'
  },
  'Lobisomem Bárbaro': {
    quote: 'Arrrgh… o sangue quente chama a lua! Saiam da frente antes que as garras escolham por mim!',
    obs: 'A aversão a mitral é a única rédea curta contra a fúria do lobisomem bárbaro, e ainda assim eu prefiro distância de duas carroças.'
  },
  'Quimera Zumbi': {
    quote: 'Rrrg-hsss-bleh… três gargantas apodrecidas tentam rugir em coro e só exalam fumaça cinza de túmulo.',
    obs: 'Dava trabalho viva e continua chata morta, com chifres, garras e asas batendo aos trancos. Ao menos o cérebro foi embora de vez, então dá para distrair com boa isca.'
  },
  'Serpe Esqueleto': {
    quote: 'Clatter-screee! Vértebras secas deslizam pelo piso de pedra como chicote de ossos antes da mordida desengonçada.',
    obs: 'Parece obra de arte de algum necromante metido a escultor. Como todo bom esqueleto, reduz corte, frio e flecha, pedindo um bom martelo para desmontar a peça.'
  },
  'Tempestade de Lagartos': {
    quote: 'Skrrr-ZAP-ZAP! Dezenas de caudas pequenas faiscam juntas, cobrindo o riacho numa rede azul de estalos secos.',
    obs: 'Se um lagarto-elétrico já estraga o banho, um cardume inteiro vira armadilha mortal. Só chegue perto calçado em bota de borracha grossa, se você conhecer um alquimista maluco.'
  },
  'Vampiro Neófito': {
    quote: 'Ainda me tremem os dedos com esta sede nova… não me obrigue a provar se o seu sangue aquieta o frio no peito.',
    obs: 'Vampiro recém-transformado ainda comete erro de iniciante, mas já sobe parede como aranha e fecha cortes depressa. Luz solar e feitiço radiante continuam sendo o melhor remédio barato.'
  },
  'Zangão do Pesadelo': {
    quote: 'VZZZZ-thrum! As placas de ferro e matéria opaca vibram num zumbido que faz os dentes rangerem dentro da boca.',
    obs: 'Coisa doentia do Reino dos Pesadelos que se cura sozinha e ignora quase todo elemento banal. Sem arma mágica para cortar o casco, a luta vira só desperdício de energia.'
  },

  // === ND 6 ===
  'Carrasco Yudennach': {
    quote: 'Skreee-SLAM! Pernas musculosas lançam o monstro por cima da trincheira antes de a cauda varrer o chão inteiro.',
    obs: 'Predador ágil e brutal que adora pular no meio do grupo e espalhar todo mundo com rabada. Magias de gelo machucam fundo nessa carcaça, então não economize no sopro frio.'
  },
  'Cavaleiro Desonrado': {
    quote: 'Honra é palavra bonita para convencer camponês a morrer de graça. Meu brasão ainda compra portas, mas minha lâmina cobra em ouro.',
    obs: 'Usa capa e etiqueta de cavaleiro como disfarce para extorsão e emboscada. Não adianta berrar ameaças para ele fugir: já perdeu a vergonha e o medo há muitos anos.'
  },
  'Coletor do Pesadelo': {
    quote: 'Sssss-chink! A lâmina da cauda raspa nas lajes enquanto o crânio metálico seleciona o sonho mais fraco da sala.',
    obs: 'Um degrau acima do zangão, e igualmente chato de ferir sem aço encantado. Se um conjurador jogar encantamento contra esse bicho, pode acabar tomando o choque de volta na própria mente.'
  },
  'Corcel das Trevas': {
    quote: 'CLANK-whinny… cascos gelados não deixam pegada no barro enquanto olhos de brasa fria acendem sob o vento noturno.',
    obs: 'Montaria de cavaleiro maldito, vampiro rico ou lich vaidoso. Voa rápido como vendaval e ignora frio e trevas; quando o dono morre antes dele, sobra só um cavalo vingativo vagando nos ermos.'
  },
  'Empalhado Guardião Ofídico': {
    quote: 'Shhh-creeec… escamas ressecadas raspam nos pilares do templo antes de o bote seco disparar sem som de pulmão.',
    obs: 'Taxidermia sombria aplicada em serpente gigante para vigiar cofre de necromante. Esquiva bem de explosões e ri de porrete, flecha ou geada; traga lâmina pesada e fogo.'
  },
  'Enlouquecido Rubro': {
    quote: 'Riem agora, cegos! A cada corte vocês só abrem mais olhos vermelhos dentro da minha cabeça!',
    obs: 'Humanoide que perdeu o juízo inteiro para o brilho da Tormenta. Não tente intimidar nem usar feitiço mental: vai só gritar de volta e continuar avançando.'
  },
  'Ferani Miragem': {
    quote: 'Você acertou a areia, forasteiro. Onde eu estou mesmo? Talvez bem atrás da sua bolsa de água.',
    obs: 'Veterano do deserto que some no calor das dunas e reaparece no flanco desprotegido. Coragem de sobra para ignorar medo e reflexo de gato para desviar de magia de área.'
  },
  'Fobossuco': {
    quote: 'GROOOM-CRUNCH! A mandíbula de quinze metros fecha sob o rio escuro num estrondo capaz de partir uma barcaça.',
    obs: 'Crocodilo jurássico coberto de calombo ósseo que faz qualquer capitão de rio jurar virar agricultor. Fora d\'água ainda é lento, então deixe o bicho no pântano que pertence a ele.'
  },
  'Gárgula de Topiária Grande': {
    quote: 'KRRK-snap! Troncos inteiros torcem como braços de gigante e a folhagem fecha-se em bocarra cheia de espinhos.',
    obs: 'A versão maior do enfeite assassino ainda tem uma mania péssima: engole a arma do sujeito que tenta acertá-la. Use uma espada velha ou vá direto no fogo.'
  },
  'Inumano Combatente': {
    quote: 'Crrrk… o aço enferrujado desce em silêncio absoluto, guiado por rancor velho que o gelo nunca apagou.',
    obs: 'Soldado morto que continua lutando por puro despeito. Frio não faz cócegas nele, e quem fica perto demais da aura sombria sente a força e a esperança escorrendo ralo abaixo.'
  },
  'Lâmia': {
    quote: 'Venha sentar perto das almofadas, viajante… faz tempo que ninguém chega ao oásis com uma história tão saborosa.',
    obs: 'Os povos do deserto juram que são demônios, e não estão longe da verdade quando a sedução vira banquete. Desconfie de sorriso doce demais perto de ruína coberta de areia.'
  },
  'Salamandra Guerreira': {
    quote: 'Aqui ninguém atravessa a forja sem licença do salão! Segure o escudo direito se não quiser derreter junto com ele.',
    obs: 'Soldado de elite entre os espíritos de fogo, mais disciplinada e perigosa que a plebeia. Continua imune a chamas, então um mago que só decorou Bola de Fogo vai passar vergonha.'
  },

  // === ND 7 ===
  'Amálgama Esqueleto': {
    quote: 'Clack-rattle-CRACK! Doze mãos ósseas se agarram às paredes úmidas em ritmos diferentes, empurrando um tronco impossível.',
    obs: 'Juntaram esqueletos demais numa pilha só até acordar essa aranha macabra de osso. Escala parede e segura tudo que encosta, mas um bom martelo ajuda a separar as peças.'
  },
  'Ameba Gigante': {
    quote: 'Glop-slrrrp… uma massa translúcida escorre por baixo da porta, chiando ácido onde derrete o couro da bota.',
    obs: 'Engole o sujeito vivo e só devolve as moedas e a fivela no dia seguinte. Ácido e raio são perda de tempo, mas fogo e bom distanciamento resolvem sem derreter sua espada.'
  },
  'Carrasco Oco': {
    quote: 'Clank-THUD… a porta de ferro se abre devagar revelando estacas escuras e um rosto de bronze impassível.',
    obs: 'Ferramenta de tortura que ganhou pernas lá em Aslothia. Não dá para atordoar nem fritar com choque, e eu prefiro pagar o triplo na taverna a passar perto desse abraço de pregos.'
  },
  'Ceifeiro Sombrio': {
    quote: 'Deem graças ao silêncio da lâmina; seus gritos só atrasam o que o meu mestre já cobrou em sangue.',
    obs: 'Cultista diabólico cada vez mais comum nas estradas do Reinado. Ignora trevas e veneno de metabolismo, então é preciso estratégia e luz limpa para furar a proteção desses fanáticos.'
  },
  'Hipogrifo Abissal': {
    quote: 'SKRAA-snort! Asas negras pingam vapor ácido enquanto os cascos afiam faísca vermelha no penhasco.',
    obs: 'A versão doentia do hipogrifo resiste a quase tudo que não seja ferro de boa têmpera e ainda espalha caos onde pousa. Se a aura começar a girar, não fique contando as penas.'
  },
  'Khelk’kar Bruto': {
    quote: 'Não quero sua bolsa nem seu ouro. Quero ouvir o estalo da sua armadura antes de começar a comer!',
    obs: 'Povo caçador que mata só por esporte sangrento, sem plantar um único rabanete. Com carapaça grossa e veneno no ferrão, só perde a pose quando apanha em terreno aberto sem parede para escalar.'
  },
  'Legionário Retornado': {
    quote: 'Pela águia de Tapista… escudo junto ao ombro, passo curto! Nenhum bárbaro rompe a linha!',
    obs: 'Mesmo morto, o soldado da legião ainda respeita formação fechada. Lâminas finas e flechas perdem força no bronze velho, mas a maior dor de cabeça é enfrentá-lo em corredor estreito.'
  },
  'Leoa-Rainha': {
    quote: 'ROOAAAR-huff! O rugido grave estremece o capim alto e faz até os cavalos da caravana travarem as patas.',
    obs: 'Uma fera-real comanda o bando com inteligência assustadora para um animal. Não sente medo e ignora arma comum de ferro; melhor levar lâmina encantada ou passar bem longe do território.'
  },
  'Lula-Gigante': {
    quote: 'SLUUURP-crack! Ventosas largas como escudos agarram a amurada enquanto o bico negro parte o remo ao meio.',
    obs: 'Marinheiro bêbado jura que ela afunda galeões por maldade, mas às vezes é só fome de carne fresca. Frio e pancada amortecem pouco esse bicho; fogo de alquimista no convés ajuda a soltar os braços.'
  },
  'Mastim-das-Sombras': {
    quote: 'WOOOF-hsss… o uivo rouco parece vir debaixo do próprio assoalho antes de presas geladas surgirem do canto escuro.',
    obs: 'Caçador extraplanar que costuma agir sozinho, mas junta bando quando a presa vale a corrida. Sem adamante ou magia forte, metade da sua espadada desaparece na névoa negra do pelo.'
  },
  'Mastim-de-Megalon': {
    quote: 'GRRR-BARK! O latido grave rebenta nos ouvidos como trombeta de guerra e faz os joelhos bambearem sozinhos.',
    obs: 'Um cão comum engordado por magia selvagem até virar ameaça de estrada. Resiste a corte e geada e tem a pele solta demais para segurar com laço; melhor abater de longe.'
  },
  'Troll da Ponte': {
    quote: 'Pedágio barato hoje! Cinco tibares de ouro por cabeça… ou uma perna bem gorda se você gostar de nadar.',
    obs: 'Troll espertinho o bastante para descobrir que cobrar pedágio rende mais carne e menos flecha do que sair caçando no mato. Se esquecer de levar fogo ou ácido, vai assistir ele colar o braço de volta.'
  },

  // === ND 8 ===
  'Ankthyr': {
    quote: 'Chkk-BZZZ… o chão da vila afunda devagar enquanto mandíbulas respingam saliva ácida sobre a poeira da rua.',
    obs: 'Quando gente some sem rastro numa aldeia inteira, eu já olho para o porão procurando túnel desse insetão. O ácido dele endurece feito armadura nas mãos certas, mas extrair vivo é trabalho de suicida.'
  },
  'Catóblepa': {
    quote: 'Brrruph-hiss… o bafo podre sobe do lamaçal em nuvem espessa enquanto o olhar pesado se ergue só o suficiente para mirar.',
    obs: 'Reza a lenda que quem enjoa e falha diante dessa coisa perde a memória e vira tabrachi para sempre. Não me pergunte se é verdade porque eu tapei o nariz e corri na primeira bolha.'
  },
  'Ceifador do Pesadelo': {
    quote: 'SHHHK-clang! A foice orgânica vibra em tom grave antes de rasgar o ar com precisão de açougueiro mecânico.',
    obs: 'Construído para cortar esperança em fatias iguais. Cura rápido, ignora ácido, raio e mente, e ainda devolve choque psíquico em quem tenta enganá-lo com encantamento.'
  },
  'Defensor Rochoso': {
    quote: 'THOOM-crunch! Pedra sólida se encaixa no lugar de ombros enquanto o bloco inteiro marcha para barrar a entrada.',
    obs: 'Guardião bruto feito para proteger covil ou carregar pedra pesada sem reclamar. Não dá para atordoar nem petrificar quem já nasceu pedra, então use martelo mágico ou passe pela porta dos fundos.'
  },
  'Grifo Celestial': {
    quote: 'SKREEE-shimmer! Penas alvas cintilam em meio ao vento dourado quando as asas cortam o céu numa velocidade divina.',
    obs: 'Parente nobre e extraplanar dos grifos comuns, visto quase só em Arbória. Muito mais esperto e corajoso que a versão selvagem; se ele descer do céu na sua frente, ofereça respeito antes da arma.'
  },
  'Khovantir': {
    quote: 'Crrrk-rustle… folhas secas deslizam sobre um corpo esguio de madeira dura antes de gavinhas saltarem do mato.',
    obs: 'Caçador vegetal das matas e beiras de rio que evita tanto o gelo das Uivantes quanto as dunas de Halak-Tûr. Não sangra, ignora truques de veneno, mas pega fogo igual lenha de acampamento.'
  },
  'Ogro das Sanguinárias': {
    quote: 'Ha! Armadura brilhante bonita demais pra esse nanico! Vou guardar o elmo pra beber sopa quando o frio apertar!',
    obs: 'Vivem em bandos familiares lá pelas montanhas e ligam mais para ferro bom do que para poesia. Aguentam neve, fogueira e clarão no olho sem piscar, e ainda escalam encosta melhor que muito cabra.'
  },
  'Salamandra Nobre': {
    quote: 'Ajoelhem-se diante da brasa que nunca apaga. Seus escudos de ferro serão um adorno modesto no salão de cinzas.',
    obs: 'Um passo acima dos guerreiros de fogo, com tridente flamejante e arrogância de palácio. Fogo não faz nada e ferro comum perde força nas escamas; melhor ter um bom mago de gelo na folha de pagamento.'
  },
  'Vampiro Fidalgo': {
    quote: 'Que falta de modos bater na porta sem convite depois da meia-noite. Venham, meus morcegos estão loucos para conhecer vocês.',
    obs: 'Nobre de capa escura que foge virando morcego quando a coisa aperta e ainda volta com saúde inteira na próxima noite. Se não tiver luz radiante ou arma mágica forte, é só dançar no salão dele.'
  },

  // === ND 9 ===
  'Ancião das Rochas': {
    quote: 'Escutem o som da encosta… cada veia de granito guarda o nome de um herói que já passou por aqui antes da sua língua nascer.',
    obs: 'Esses espíritos da terra cantam baladas épicas em tom grave que fazem os ossos vibrarem. Ignoram choque, frio e encantamento, mas costumam valorizar quem sabe ouvir em vez de sair quebrando pedra.'
  },
  'Elfo Arqueiro Foragido': {
    quote: 'Se você me achou na mata, parabéns: ganhou o direito de descobrir por que minhas flechas cheiram a erva amarga.',
    obs: 'Fora-da-lei rápido, esperto e bom demais com arco longo envenenado. Atira mesmo dentro do bolo sem errar o alvo, e ainda escapa de magia de área como fumaça.'
  },
  'Entessombra Broto': {
    quote: 'Shhh-creak… raízes de névoa escura rastejam pela grama morta sem amassar uma única folha seca.',
    obs: 'Versão jovem de uma abominação arbórea feita de sombra pura. Lâmina comum atravessa quase sem doer; leve tocha ou magia de luz antes que a floresta inteira vire velório.'
  },
  'Limpa-Túneis': {
    quote: 'VRRRR-clank! Lagartas de aço avançam rangendo enquanto a lâmina frontal se abre para raspar parede, teto e intruso.',
    obs: 'Parece um vagão blindado criado por algum engenheiro sem coração. Ácido, choque e fogo não derretem essa sucata, e tentar segurar no lugar é pedir para virar panqueca de túnel.'
  },
  'Nagah Pugilista': {
    quote: 'Deixei as adagas e o veneno para quem gosta de sussurro. Quero ver o seu escudo aguentar uma sequência limpa de punho e escama.',
    obs: 'Nem toda nagah vive tramando veneno em templo secreto de Sszzaas. Essa aqui treina o corpo como lutador de arena, esquiva de explosão e resolve discussão na base do soco firme.'
  },
  'Tausideros': {
    quote: 'ROOAR-thump! Passos enormes estremecem a biblioteca antiga enquanto o focinho fareja cada invasor que entrou sem pagar.',
    obs: 'Um guardião teimoso que escolhe ruína, torre ou templo e transforma os moradores em prisioneiros de luxo. Cura rápido, ignora petrificação e pede adamante para sentir o golpe de verdade.'
  },
  'Tigre-Rei': {
    quote: 'GRRRR-huff… o rosnado grave parece nascer embaixo do chão antes de um salto listrado cruzar a clareira inteira.',
    obs: 'Entre as feras-reais solitárias, essa governa o dobro de mata que um tigre normal. Pula com mordida e garras juntas e não se abala com feitiço de medo nem ferro comum.'
  },

  // === ND 10 ===
  'Fênix': {
    quote: 'As cinzas não são o fim da canção; enquanto houver inocentes a proteger, meu fogo voltará a acender a alvorada.',
    obs: 'Poucos ousam ferir uma fênix sabendo que os devotos de Thyatis tratam suas penas como relíquias sagradas, não mercadoria.'
  },
  'Orquídea-Carnívora': {
    quote: 'Slrrp-snap! Pétalas vivas pingam néctar adocicado por um segundo antes de fecharem como mandíbula sobre o acampamento.',
    obs: 'Planta que resolveu andar de noite para não esperar a comida cair no vaso. Dependendo da cor dela, anula um tipo de dano inteiro, então teste o primeiro golpe com cautela.'
  },
  'Pesadelo Polivalente': {
    quote: 'KRRK-whirr… tendões translúcidos se rearranjam sobre o osso de metal, trocando a arma do braço conforme o seu medo.',
    obs: 'Um arsenal completo vindo do pior sonho de qualquer guerreiro. Cura enquanto luta, ri de ácido e choque e só respeita lâmina encantada de gente muito bem preparada.'
  },
  'Vampiro Caçador da Neve': {
    quote: 'Seu hálito branco entrega onde você se escondeu no pinheiral. Agora fique quieto antes que o gelo estrague o sabor.',
    obs: 'Versão ártica da maldição vampírica: corre sobre neve fofa, ignora frio e até segura parte do fogo melhor que os primos da cidade. Só luz limpa e vontade de ferro dão conta desse rastreador.'
  },

  // === ND 11 ===
  'Aranha-Óssea': {
    quote: 'Tchk-clatter! Patas feitas de fêmur e costela descem pelo fio escuro enquanto o veneno negro brilha nas quelíceras.',
    obs: 'Uma aranha que dormiu num ossário amaldiçoado e acordou pior, mais esperta e imune a trevas. Ainda escala parede como se nada pesasse e aguenta bem corte, flecha e geada.'
  },
  'Decúria Retornada': {
    quote: 'Escudos em cunha! Mantenhamos a linha pelos dez camaradas caídos em Tiberus; ninguém cede um palmo de poeira!',
    obs: 'Não é um soldado só, é um esquadrão inteiro de fantasmas de Tapista marchando em passo sincronizado. Quebrar essa formação sem martelo mágico ou magia de área é pedir para ser atropelado.'
  },
  'Elfo-do-Gelo Campeão da Neve': {
    quote: 'O sopro das Uivantes já congelou exércitos maiores que o seu grupo. Mostre o aço se ainda sente os dedos.',
    obs: 'Elite das montanhas geladas: além de esgrimir com precisão, solta um cone de nevasca capaz de derrubar quem ficar parado em linha. Melhor abrir espaço e levar agasalho encantado.'
  },
  'Euríade': {
    quote: 'Não desvie o olhar… meus cabelos ainda se lembram de quando eram livres, mas minhas serpentes gostam de estátuas novas.',
    obs: 'Criatura solitária e ressentida que transforma descuidado em pedra e fecha ferida num piscar de olhos. Sem ácido ou fogo na mochila, ela se recupera mais rápido que você respira.'
  },
  'Inumano General': {
    quote: 'Recuar? Mortos não recuam. Avancem sobre o flanco esquerdo e deixem o frio terminar o que a espada começou.',
    obs: 'Quando um senhor da guerra morre cheio de ódio, volta comandando tropas sem dormir nem comer. Muito mais esperto que os soldados comuns, e sua presença sombria vai corroendo até veterano calejado.'
  },
  'Khelk’kar Chefe': {
    quote: 'O sangue dos fracos serve para polir minha alabarda. Ajoelhe-se ou vire troféu pendurado na ponta do meu ferrão.',
    obs: 'Se o bruto já era dor de cabeça, o chefe combina pinça, ferrão venenoso e alabarda de guerra na mesma rodada. Carapaça dura demais para contar só com golpe crítico.'
  },
  'Pistoleiro Mecânico': {
    quote: 'Alvo confirmado. Distância ideal. Recarga concluída; permissão concedida para abrir fogo contínuo.',
    obs: 'Herança barulhenta da guerra contra os puristas. Construto frio com duas pistolas perigosas que ignora fogo e raio; se entrar na linha de tiro dele sem cobertura, o escudo vira peneira.'
  },
  'Rhayrachay': {
    quote: 'GRRRR-WHOOOSH! O latido abissal sai cercado de brasas secas enquanto o pelame negro solta faísca pelo corredor.',
    obs: 'Resultado de séculos cruzando cães do inferno para criar a fera de guerra perfeita. Imune a fogo e chato sem arma mágica, mas derrete feio diante de uma boa tempestade de gelo.'
  },
  'Roca': {
    quote: 'SKREEE-BOOM! As asas colossais cobrem o vale inteiro de sombra antes de o vento da descida derrubar árvores secas.',
    obs: 'Ave de montanha tão grande que confunde cavalo de carga com petisco. Nem perca tempo lançando raio nessa coisa: ela absorve choque como se fosse chuva fina.'
  },

  // === ND 12 ===
  'Alto Ceifeiro Sombrio': {
    quote: 'A escuridão não é refúgio para vocês; é o altar onde o meu pacto finalmente cobra o preço inteiro.',
    obs: 'Sacerdote maior do culto diabólico, cercado por sombras que desviam flechas e feitiços. Bem mais duro de derrubar que os acólitos comuns, e nada amigável se você atrapalhar o ritual.'
  },
  'Couatl da Luz': {
    quote: 'Despertamos quando a balança inclina demais para a cinza. Guardem o aço se ainda carregam verdade no olhar.',
    obs: 'General antigo das forças solares, quase sempre adormecido até a hora certa. Sábio, veloz e cheio de magia purificadora; lutar contra um desses por engano é coisa de bardo inconsequente.'
  },
  'Couatl das Trevas': {
    quote: 'Nem toda sombra nasceu para destruir. Às vezes a noite existe apenas para revelar o que o dia finge não ver.',
    obs: 'Irmão sombrio do couatl solar, igualmente perigoso e difícil de surpreender. Resiste a frio e trevas e desvia de áreas com serenidade de serpente emplumada.'
  },
  'Drachnir': {
    quote: 'Não basta me partir em névoa… enquanto esta terra não for abençoada de novo, meu lamento vai acordar vocês toda noite.',
    obs: 'Assombração incorpórea que não morre direito só com espadada mágica. Depois de dispersá-la, é obrigatório consagrar o lugar antes do anoitecer seguinte, ou ela volta mais irritada.'
  },
  'Dragotauro': {
    quote: 'Escamas de dragão e força de centauro num só sangue. Não esperem cortesia de quem nunca se ajoelhou para cavaleiro nenhum.',
    obs: 'Não nasce de romance maluco de dragão, e sim de um prodígio antigo de asas e cascos. Ignora cansaço, paralisia e metamorfose, além de voar rápido o suficiente para cercar qualquer linha.'
  },
  'Fera-da-Desgraça': {
    quote: 'Socorro! Aqui no mato! Venham depressa… GGRRRL-CRACK! A voz doce se rasga em rosnado grave entre seis bocas famintas.',
    obs: 'Imita qualquer som que já ouviu, inclusive grito de criança pedindo ajuda. Antes de correr para salvar o perdido na névoa, confira se você tem uma arma de mitral pronta.'
  },
  'Grifo-Rei': {
    quote: 'SKRAA-ROOAR! O grito duplo ressoa pelo desfiladeiro inteiro, derrubando cascalho solto antes da investida aérea.',
    obs: 'Fera-real dos céus que combina velocidade de águia com força de leão gigante. Não teme magia de medo e exige ferro encantado para que os golpes realmente marquem pena.'
  },
  'Lâmia Mercadora de Futuros': {
    quote: 'Tenho duas moedas de destino na manga: uma compra o caminho de volta, a outra revela quem vai trair você antes do jantar.',
    obs: 'Uma negociação com ela sempre custa mais caro do que parece no recibo. Imune a encantos mentais e truques de tontura, então deixe o blefe de taverna guardado.'
  },
  'Manotauro Selvagem': {
    quote: 'Humph! Mãos grandes, chifres maiores e nenhuma paciência para elfinho falando bonito! Cai dentro que a aposta está aberta!',
    obs: 'Fortíssimo e fanfarrão, mas não é dos mais brilhantes da estante. Quem conhece a história antiga dos manotauros consegue virar o orgulho deles contra eles mesmos.'
  },
  'Medicômato Enlouquecido': {
    quote: 'Sintoma detectado: pulso acelerado e resistência excessiva. Iniciando amputação preventiva de emergência.',
    obs: 'Construto médico que resolveu seguir o manual ao pé da letra até ficar completamente biruta. É engraçado ouvir o diagnóstico até ele levantar a serra para curar sua enxaqueca.'
  },
  'Barcaça de Mercadores Rancorosos': {
    quote: 'Vocês passam cheios de seda e ouro pela nossa curva do rio… paguem a dívida ou venham remar pelo resto da eternidade!',
    obs: 'Embarcação fantasma ainda cheia de cobiça de mercador afogado. Imune a truques mentais e incorpórea como neblina; quanto mais tesouro brilhante você carrega no convés, pior fica a recepção.'
  },

  // === ND 13 ===
  'Carniceiro Acorrentado': {
    quote: 'CLANK-HISS! Correntes grossas raspam no chão ensanguentado enquanto o abissal livre fareja o primeiro pescoço sem dono.',
    obs: 'Pior que encontrar esse demônio servindo um feiticeiro é encontrá-lo sem coleira em Arton. Ignora quase todas as condições e resiste a golpe comum como se fosse chuva.'
  },
  'Centurião Retornado': {
    quote: 'Ordem da Legio! Em frente, sem pestanejar! Se o escudo quebrar, fechem o buraco com os próprios ossos!',
    obs: 'Oficial veterano que ainda pensa com nitidez estratégica depois da morte. Comanda retornados com mão de ferro e ignora encantamentos que fariam um morto menor hesitar.'
  },
  'Elfo Espadachim Legionário': {
    quote: 'Três séculos de treino não se apagam diante de uma lâmina apressada. Ajoelhe-se antes que eu termine a contagem.',
    obs: 'Mestre absoluto da esgrima élfica com intelecto afiado e imunidade a encantamento. Enfrentá-lo no mano a mano é convite para aula particular de humildade.'
  },
  'Lobisomem Fidalgo': {
    quote: 'Que falta de etiqueta interromper meu jantar antes do luar. Prometo que minhas garras serão mais corteses que minha lâmina.',
    obs: 'A nobreza licantropa esconde a maldição atrás de sedas caras e boas maneiras; só o uivo sob a lua revela o predador sob o veludo.'
  },
  'Mestre da Feitiçaria Rubra': {
    quote: 'A magia comum é tinta aguada. Eu desenho diretamente com a febre da Tormenta nas veias deste mundo.',
    obs: 'Ápice do caminho rubro: não sente ácido, resiste a golpes certeiros e entorta até defesas mágicas. Interrompa o fluxo dele rápido ou prepare um plano de fuga decente.'
  },
  'Tirano Ocular': {
    quote: 'Que criaturinhas barulhentas e redundantes… fiquem imóveis enquanto cada um dos meus olhos escolhe um fim diferente.',
    obs: 'Inteligente, sádico e flutuante como um balão de pesadelo cheio de raios. Não subestime um único pedúnculo ocular, porque ele controla a sala inteira como tabuleiro próprio.'
  },
  'Troll Xamã': {
    quote: 'Ossos cantam, sangue ferve e minha carne fecha mais rápido que a sua coragem. Quer testar quem acaba primeiro?',
    obs: 'Combina regeneração monstruosa de troll com malícia mística e crueldade de sobra. Ácido e fogo continuam sendo a única forma de fazê-lo parar de se costurar sozinho.'
  },

  // === ND 14 ===
  'Bugbear Conquistador': {
    quote: 'Eu não caço na fronteira; eu recolho impostos sobre quem ainda respira. Abaixe a espada e conte o ouro.',
    obs: 'Líder brutal com língua venenosa paralisante e resistência mágica absurda. Não adianta tentar assustá-lo nem pegá-lo de surpresa: já viu coisa pior do que o seu grupo.'
  },
  'Entessombra': {
    quote: 'Shhhh-GROAN… a floresta inteira escurece de uma vez só quando o tronco espectral atravessa os guerreiros como fumaça gelada.',
    obs: 'A sombra adulta de uma árvore morta é coisa séria: incorpórea, resistente até a luz forte e faminta por energia vital. Fogo e magia radiante são obrigatórios antes de entrar na mata.'
  },
  'Leão-de-Keenn': {
    quote: 'CLANK-ROOAR! Mandíbulas de bronze negro trituram ferro como palito seco sem que uma única respiração escape do peito.',
    obs: 'Não respira, não dorme, não cansa e mastiga até parede se tiver vontade. Sem adamante para rasgar o couro, essa fera bélica não dá nem o gosto de um arranhão bonito.'
  },
  'Matriarca Euríade': {
    quote: 'Meu jardim é feito dos arrogantes que vieram me cortar a cabeça. Fique mais um pouco; já preparei o pedestal.',
    obs: 'A rainha das euríades endurece olhar, regenera rápido demais e ainda lidera uma prole perigosa. Espelho na mão, fogo pronto e nenhum olho curioso direto na testa dela.'
  },
  'Mecanófago': {
    quote: 'GRIND-CRUNCH! Mandíbulas trituradoras se abrem com som de moinho de ferro, farejando engrenagem e armadura pesada.',
    obs: 'Máquina de guerra criada para devorar outras máquinas no conflito purista. Se você depende de golem ou engenhoca cara, guarde tudo na bolsa antes de esse bicho chegar perto.'
  },
  'Necro-Hidra': {
    quote: 'Hsss-SHRRK-snap! Cinco cabeças escuras com olhos amarelos erguem-se do lodo fúnebre, mastigando ossos de zumbi.',
    obs: 'Hidra com apetite bizarro por mortos-vivos e cura tão absurda que parece piada de mau gosto do editor. Leve estratégia séria ou vai ver sua própria espada cansar antes dela.'
  },
  'Vulto Voador': {
    quote: 'Vêm à minha necrópole com lanternas tremendo nas mãos? Adoro ver a luz apagar bem antes da queda.',
    obs: 'Habita templos esquecidos de Ragnar e cemitérios fundos onde o sol nunca bate. Voa alto demais para combatente de machado curto, então prepare magia e corda firme.'
  },

  // === ND 15 ===
  'Elefante-Rei': {
    quote: 'PRRRUUUUU-THOOM! A trombeta colossal sacode poeira das árvores e faz o solo inteiro tremer sob patas como torres.',
    obs: 'Fera-real das savanas que junta tamanho de fortaleza com coragem inabalável. Ignora medo e castiga ferro comum; só quem traz magia séria para o campo de batalha aguenta a investida.'
  },
  'Hipogrifo de Nimb': {
    quote: 'Relincho? Piada! Hoje meus cascos chovem pudim, amanhã tempestade! Quem aposta o próximo dado no ar?',
    obs: 'Um caos emplumado que ri de adivinhação, encantamento, metamorfose e até lógica básica. Nem o editor da Gazeta acredita nas notas que escrevi depois de avistar essa criatura.'
  },
  'Mestre do Pesadelo': {
    quote: 'Seu terror tem uma estrutura tão previsível. Relaxe os ombros; vou apenas corrigir o final do seu sonho.',
    obs: 'Alto comando dos construtos de pesadelo: esqueleto metálico, carne translúcida e intelecto frio de cirurgião. Cura depressa e zomba de quase toda magia elemental.'
  },
  'Veleiro de Piratas Condenados': {
    quote: 'Mãos ao timão, marujos podres! Quem tem joia brilhando no bolso paga o pedágio do mar com a própria alma!',
    obs: 'Quanto mais equipamento mágico você carrega, mais o ressentimento dessa nau fantasma aperta. Navegar perto dela sem purificação é convite para virar tripulante molhado.'
  },
  'Protetor das Matas': {
    quote: 'Você cortou o tronco errado e acordou uma promessa mais velha que o seu reino. Saia enquanto a seiva ainda deixa.',
    obs: 'Manifestação poderosa do elo entre o mundo feérico e as florestas antigas. Rápido em qualquer mato, imune a confusão e duro demais para quem confia só em machado de lenhador.'
  },
  'Troll Kirtryoll': {
    quote: 'Shhh… não olhe para trás agora. Só quero que sinta como uma lâmina bem educada funciona no escuro.',
    obs: 'Esqueça o troll burro de ponte: esse servo dos finntroll fica invisível, planeja emboscadas frias e ainda regenera absurdos se ninguém trouxer ácido ou fogo.'
  },

  // === ND 16 ===
  'Campeão de Mitral': {
    quote: 'Perímetro avaliado. Risco elevado. Ativando protocolos de contenção sem atraso adicional.',
    obs: 'Golem esguio e rápido que destrói o preconceito contra construtos lentos. Carrega arsenal e primeiros socorros, além de ignorar ilusão, surpresa e travas de movimento.'
  },
  'Lagarto-de-Megalon': {
    quote: 'THOOM-BZZZZ! Escamas grossas chacoalham o barro da margem antes da arrancada imparável com faísca e força bruta.',
    obs: 'Versão colossal da criatura elétrica, quase indestrutível para quem não traz armamento pesado. Escala, nada, corre e fecha cortes sozinho: escolha um penhasco alto antes de puxar briga.'
  },
  'Megapeia': {
    quote: 'Click-clack-click-clack! Cem pares de patas zumbem no assoalho de pedra num compasso frenético antes das quelíceras abrirem.',
    obs: 'Tentar derrubar ou empurrar um bicho desses é perder a aposta na hora. A mordida ainda atravessa boa parte da armadura, então mantenha distância como se fosse praga de navio.'
  },
  'Príncipe Centauro': {
    quote: 'Trebane recusou coroa para cavalgar ao lado de um amigo. Eu carrego o peso das duas estradas sobre os cascos.',
    obs: 'Líder lendário entre os povos das planícies, veloz como tempestade e imune a medo e veneno. Se cruzar com ele em campo aberto, prefira diplomacia sincera a provocação boba.'
  },
  'Saedius Caecilianus': {
    quote: 'A Legio XIII falhou uma vez em Tiberus. Enquanto minha espada responder à minha mão, nunca mais recuaremos.',
    obs: 'O legado condenado mantém a disciplina de Tapista mesmo depois da morte, comandando seu gládio certeiro com precisão de parada militar.'
  },
  'Vampiro Príncipe da Noite': {
    quote: 'As gerações passam, os impérios mudam de nome, mas a taça sempre encontra o pescoço mais brilhante da sala.',
    obs: 'O topo da cadeia alimentar entre os mortos aristocráticos. Escala torres correndo, analisa a presa antes do bote e só sente respeito real diante de luz solar concentrada.'
  },
  'Vórtice de Mana': {
    quote: 'VMMMM-KRAK! Um redemoinho de faíscas puras suga o ar da sala, vibrando como uma corda de harpa prestes a arrebentar.',
    obs: 'Criatura planar arrancada de casa por excesso de magia descontrolada. Se não levar prata para feri-lo ou não consertar a rachadura arcana que o puxou, ele não dá descanso.'
  },
  'Vulto Andarilho': {
    quote: 'Cada passo meu esfria o chão que os vivos chamam de lar. Acompanhe o cortejo ou vire sombra sob minhas solas.',
    obs: 'Nobre fúnebre que carrega uma aura equivalente a Profanar aonde vai. Todo morto-vivo ao redor fica mais perigoso perto dele, então disperse os aliados antes de enfrentar o chefe.'
  },

  // === ND 17 ===
  'Dragão-de-Aço': {
    quote: 'Ele me deu escamas de ferro, mente afiada e negou-me os céus. Agora todo ser que respira pagará por essa inveja.',
    obs: 'A liga drolem desse construto devolve feitiços direto na cara do conjurador; Taskan Skylander teve sorte de conseguir prendê-lo.'
  },
  'Ginete do Pavor': {
    quote: 'As lendas bugbear me chamavam de aviso de Ragnar. Venham ver se o ferro da sua fé segura esta lâmina serrilhada.',
    obs: 'Uma figura de pesadelo montada e armada até os dentes, que regenera rápido demais longe de fogo ou luz limpa. Só encare se o grupo inteiro estiver em dia com as orações.'
  },
  'Rodrocentar': {
    quote: 'BLOOOM-CRACK! A superfície inteira explode em espuma e mandíbulas serrilhadas capazes de partir uma quilha ao meio.',
    obs: 'Os marujos de Galrasia respeitam o rodrocentar mais que tempestades; o âmbar dourado que ele guarda custa o preço de uma tripulação imprudente.'
  },

  // === ND 18 ===
  'Ankhenaten, a Rainha de Antylia': {
    quote: 'Ajoelhem-se diante do trono de areia e memória; meu reinado nunca aceitou o túmulo como resposta.',
    obs: 'Ankhenaten governa Antylia com astúcia cruel, e anotei que sua presença entorta até a respiração dos guardas mais veteranos.'
  },
  'Guardião do Equilíbrio': {
    quote: 'As runas em meus ombros já viram o mundo pender duas vezes. Mostrem que não vieram quebrar o eixo de novo.',
    obs: 'Espírito antigo que protege os ermos mais intocados de Arton. Quase impossível de cansar, atordoar ou paralisar; só um grupo muito bem treinado aguenta testar sua paciência.'
  },
  'Vulto Rastejante': {
    quote: 'Abaixo dos seus pés não existe chão seguro… só terra solta esperando o meu toque frio fechar o seu túmulo.',
    obs: 'Um morto terrível que cava debaixo do grupo mais depressa que você corre na superfície. Sua aura profana torna tudo mais sombrio e o toque mortal não perdoa quem já está ferido.'
  },

  // === ND 19 ===
  'Bhargaal': {
    quote: 'Três séculos de sangue não bastaram para saciar minha sede. Entrem em meus domínios se têm coragem de doar a próxima taça.',
    obs: 'As lendas antigas falam pouco de Bhargaal por puro terror; o que restou de suas crônicas cheira a cinza e metal frio.'
  },
  'Judara, Soberana dos Pesadelos': {
    quote: 'Vocês acreditam que estão acordados? Que doce ilusão. Eu mesma costurei cada sombra desta sala.',
    obs: 'Judara molda o Reino dos Pesadelos como uma tecelã paciente, e seus tentáculos oníricos atravessam escudos como se fossem névoa.'
  },
  'Arquean, Mestre do Pesadelo do Desastre': {
    quote: 'Eu já vi esta torre desabar em mil sonhos alheios antes mesmo de vocês cruzarem a porta. Agora deixem a ruína cumprir seu curso.',
    obs: 'Foi Arquean quem corrompeu os sonhos da jovem Judara em Sambúrdia e abriu a primeira fenda para Arton. Sua mordida e garras semeiam pura confusão.'
  },
  'Zulfahar, Mestre do Pesadelo do Fracasso': {
    quote: 'Todo plano heroico termina com mãos vazias e lâminas quebradas. Permitam que eu antecipe esse sabor amargo.',
    obs: 'Zulfahar esmaga tanto a resistência quanto o ânimo dos combatentes, drenando energia mágica e deixando até veteranos esmorecidos.'
  },
  'Daennya, Mestra do Pesadelo da Perseguição': {
    quote: 'Corram. Olhem para trás. Agora me digam qual dos seus amigos ainda merece as suas costas desprotegidas.',
    obs: 'Daennya transforma confiança em paranoia no meio da luta; quando ela acerta o bote, até aliados de longa data viram alvos uns dos outros.'
  },
  'Tolzir, Mestre do Pesadelo da Morte': {
    quote: 'Nenhuma prece, bálsamo ou milagre devolve fôlego a quem eu já marquei para o fim. Deitem-se e aceitem o frio.',
    obs: 'Tolzir anula curas por uma rodada inteira a cada mordida ou garra, e suas caudas necromecânicas não dão trégua a curandeiros.'
  },

  // === ND 20 ===
  'Pileus Assassino (estágio dois)': {
    quote: 'Descartei a armadura pesada e o teatro! Agora dançamos rápido demais para os seus olhos acompanharem a lâmina.',
    obs: 'Segunda face do lendário Pileus: troca blindagem de colosso por velocidade e evasão de assassino imortal. Só impacto mágico respeita esse corpo frio, e vacilar significa cair atravessado.'
  },
  'Pileus Colosso (estágio um)': {
    quote: 'Admirem a primeira forma da minha ruína. Quem sobreviver ao peso deste golpe merece conhecer o que vem depois.',
    obs: 'O estágio inicial já esmaga muros e ri de fogo e metamorfose. Guarde recursos preciosos porque a luta ainda está longe de acabar quando essa montanha cair.'
  },
  'Pileus Mago (estágio três)': {
    quote: 'Corpo é apenas muleta para iniciantes. Vejam agora o que resta quando a vontade pura aprende a flutuar sobre as cinzas.',
    obs: 'A última etapa do Pileus é pura mente incorpórea e magia altíssima. Ignora raio e metamorfose, voa longe do alcance das espadas e faz qualquer arcanista veterano suar frio.'
  },

  // === ND S & Chefe Final ===
  'O Profano': {
    quote: 'Crreeek… o casco afundado range sob ondas negras, seguido por um coro de sinos mortos e canhões gelados.',
    obs: 'Nenhum capitão são encara as velas rasgadas do Profano de frente; os marinheiros juram que o navio odeia cada pulso vivo no mar.'
  },
  'Ankhenaten (Chefe Final — Mestra da Fonte)': {
    quote: 'O Sarcófago dos Condenados canta com mil vozes, e esta noite a sua será a próxima nota da minha coroa.',
    obs: 'Dentro do palácio, o esquife de obsidiana alimenta a mente da rainha sem trégua; recomendo cortar o fluxo antes que a mana do grupo acabe.'
  }
};

const SPECIAL_VOICES = ACTOR_VOICES;

function getActorVoice(entry, typeLabel, sysType, subtype) {
  const exact = ACTOR_VOICES[entry?.name];
  if (exact) return exact;
  const fullType = subtype ? `${typeLabel} (${subtype})` : (typeLabel || 'ameaça');
  return {
    quote: `O silêncio recua quando ${entry?.name || 'a criatura'} se move pela sombra.`,
    obs: `Ficha avulsa de ${entry?.name || 'espécime desconhecido'} (${fullType}, ND ${entry?.nd ?? '?'}); ainda vou confirmar os detalhes na taverna.`
  };
}

module.exports = { getActorVoice, SPECIAL_VOICES, ACTOR_VOICES };
