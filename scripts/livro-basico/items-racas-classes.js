#!/usr/bin/env node
/**
 * Capítulo 1 de Tormenta 20 — Livro Básico (Jogo do Ano):
 * 17 Raças, 14 Classes e 35 Origens (66 itens de regra standalone).
 *
 * Sem chatFlavor / citações inventadas; todos os ícones verificados em
 * scripts/valid-system-icons.json.
 */

const { ICONS, makeRaceEntry, makeClassEntry, makePowerEntry, buildActiveEffect } = require('./helpers');

const R = (slug) => `systems/tormenta20/icons/racas/${slug}.webp`;
const C = (slug) => `systems/tormenta20/icons/classes/${slug}.webp`;

function buildRacas() {
  return [
    makeRaceEntry({
      name: 'Humano',
      page: 19,
      img: R('humano'),
      atributos: { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 },
      atributosDinamicos: { value: {}, description: '+1 em Três Atributos Diferentes' },
      description: [
        '<p>O povo mais numeroso em Arton, humanos são considerados os escolhidos dos deuses. Em sua variedade e adaptabilidade, são encontrados em quase todos os pontos do continente, atuando como exploradores e desbravadores ambiciosos.</p>',
        '<p><strong>Modificadores de Atributo:</strong> +1 em três atributos diferentes.</p>',
        '<p><strong>Tamanho:</strong> Médio | <strong>Deslocamento:</strong> 9m</p>',
        '<h3>Habilidades de Raça</h3>',
        '<ul>',
        '<li><strong>+1 em Três Atributos Diferentes.</strong> Filhos de Valkaria, a Deusa da Ambição, humanos podem se destacar em qualquer caminho que escolherem.</li>',
        '<li><strong>Versátil.</strong> Você se torna treinado em duas perícias a sua escolha (não precisam ser da sua classe). Você pode trocar uma dessas perícias por um poder geral a sua escolha.</li>',
        '</ul>'
      ].join('')
    }),

    makeRaceEntry({
      name: 'Anão',
      page: 20,
      img: R('anao'),
      atributos: { for: 0, des: -1, con: 2, int: 0, sab: 1, car: 0 },
      description: [
        '<p>Anões são o mais resiliente dos povos. Em suas cidadelas subterrâneas, trabalham duro escavando minas e forjando metal em belas armas, armaduras e joias. São honestos e determinados, honrando a família e a tradição.</p>',
        '<p><strong>Modificadores de Atributo:</strong> Constituição +2, Sabedoria +1, Destreza –1.</p>',
        '<p><strong>Tamanho:</strong> Médio | <strong>Deslocamento:</strong> 6m</p>',
        '<h3>Habilidades de Raça</h3>',
        '<ul>',
        '<li><strong>Conhecimento das Rochas.</strong> Você recebe visão no escuro e +2 em testes de Percepção e Sobrevivência realizados no subterrâneo.</li>',
        '<li><strong>Devagar e Sempre.</strong> Seu deslocamento é 6m (em vez de 9m). Porém, seu deslocamento não é reduzido por uso de armadura ou excesso de carga.</li>',
        '<li><strong>Duro como Pedra.</strong> Você recebe +3 pontos de vida no 1º nível e +1 por nível seguinte.</li>',
        '<li><strong>Tradição de Heredrimm.</strong> Você é perito nas armas tradicionais anãs, seja por ter treinado com elas, seja por usá-las como ferramentas de ofício. Para você, todos os machados, martelos, marretas e picaretas são armas simples. Você recebe +2 em ataques com essas armas.</li>',
        '</ul>'
      ].join('')
    }),

    makeRaceEntry({
      name: 'Dahllan',
      page: 21,
      img: R('dahllan'),
      atributos: { for: 0, des: 1, con: 0, int: -1, sab: 2, car: 0 },
      description: [
        '<p>Parte humanas, parte fadas, as dahllan são uma raça de mulheres com a seiva de árvores correndo nas veias. Falam com os animais, controlam as plantas e também são ferozes em batalha, retorcendo madeira para formar armaduras.</p>',
        '<p><strong>Modificadores de Atributo:</strong> Sabedoria +2, Destreza +1, Inteligência –1.</p>',
        '<p><strong>Tamanho:</strong> Médio | <strong>Deslocamento:</strong> 9m</p>',
        '<h3>Habilidades de Raça</h3>',
        '<ul>',
        '<li><strong>Amiga das Plantas (mágica).</strong> Você pode lançar a magia <em>Controlar Plantas</em> (atributo-chave Sabedoria). Caso aprenda novamente essa magia, seu custo diminui em –1 PM.</li>',
        '<li><strong>Armadura de Allihanna.</strong> Você pode gastar uma ação de movimento e 1 PM para transformar sua pele em casca de árvore, recebendo +2 na Defesa até o fim da cena.</li>',
        '<li><strong>Empatia Selvagem.</strong> Você pode se comunicar com animais por meio de linguagem corporal e vocalizações. Você pode usar Adestramento para mudar atitude e persuasão com animais (veja Diplomacia, p. 118). Caso receba esta habilidade novamente, recebe +2 em Adestramento.</li>',
        '</ul>'
      ].join('')
    }),

    makeRaceEntry({
      name: 'Elfo',
      page: 22,
      img: R('elfo'),
      atributos: { for: 0, des: 1, con: -1, int: 2, sab: 0, car: 0 },
      description: [
        '<p>Elfos são seres feitos para a beleza e para a guerra, tão habilidosos com magia quanto com espadas e arcos. Elegantes, astutos e de vidas quase eternas, hoje buscam um novo caminho independente após a queda de Glórienn.</p>',
        '<p><strong>Modificadores de Atributo:</strong> Inteligência +2, Destreza +1, Constituição –1.</p>',
        '<p><strong>Tamanho:</strong> Médio | <strong>Deslocamento:</strong> 12m</p>',
        '<h3>Habilidades de Raça</h3>',
        '<ul>',
        '<li><strong>Graça de Glórienn.</strong> Seu deslocamento é 12m (em vez de 9m).</li>',
        '<li><strong>Sangue Mágico.</strong> Você recebe +1 ponto de mana por nível.</li>',
        '<li><strong>Sentidos Élficos.</strong> Você recebe visão na penumbra e +2 em Misticismo e Percepção.</li>',
        '</ul>'
      ].join('')
    }),

    makeRaceEntry({
      name: 'Goblin',
      page: 23,
      img: R('goblin'),
      atributos: { for: 0, des: 2, con: 0, int: 1, sab: 0, car: -1 },
      description: [
        '<p>Pequenos, perseverantes e inventivos, os goblins vivem nas frestas do mundo civilizado e dos ermos, prosperando como espiões, aeronautas e engenhoqueiros onde outros hesitariam.</p>',
        '<p><strong>Modificadores de Atributo:</strong> Destreza +2, Inteligência +1, Carisma –1.</p>',
        '<p><strong>Tamanho:</strong> Pequeno | <strong>Deslocamento:</strong> 9m (escalada 9m)</p>',
        '<h3>Habilidades de Raça</h3>',
        '<ul>',
        '<li><strong>Engenhoso.</strong> Você não sofre penalidades em testes de perícia por não usar ferramentas. Se usar a ferramenta necessária, recebe +2 no teste de perícia.</li>',
        '<li><strong>Espelunqueiro.</strong> Você recebe visão no escuro e deslocamento de escalada igual ao seu deslocamento terrestre.</li>',
        '<li><strong>Peste Esguia.</strong> Seu tamanho é Pequeno (p. 106), mas seu deslocamento se mantém 9m. Apesar de pequenos, goblins são rápidos.</li>',
        '<li><strong>Rato das Ruas.</strong> Você recebe +2 em Fortitude e sua recuperação de PV e PM nunca é inferior ao seu nível.</li>',
        '</ul>'
      ].join('')
    }),

    makeRaceEntry({
      name: 'Lefou',
      page: 24,
      img: R('lefou'),
      atributos: { for: 0, des: 0, con: 0, int: 0, sab: 0, car: -1 },
      atributosDinamicos: { value: {}, description: '+1 em Três Atributos Diferentes (exceto Carisma)' },
      description: [
        '<p>Com a influência macabra da Tormenta permeando cada vez mais o mundo, surgiram os lefou. Nascidos em famílias de outras raças com marcas e deformidades aberrantes, manifestam poderes da tempestade rubra com facilidade.</p>',
        '<p><strong>Modificadores de Atributo:</strong> +1 em três atributos diferentes (exceto Carisma), Carisma –1.</p>',
        '<p><strong>Tipo:</strong> Monstro | <strong>Tamanho:</strong> Médio | <strong>Deslocamento:</strong> 9m</p>',
        '<h3>Habilidades de Raça</h3>',
        '<ul>',
        '<li><strong>Cria da Tormenta.</strong> Você é uma criatura do tipo monstro e recebe +5 em testes de resistência contra efeitos causados por lefeu e pela Tormenta.</li>',
        '<li><strong>Deformidade.</strong> Todo lefou possui defeitos físicos que, embora desagradáveis, conferem certas vantagens. Você recebe +2 em duas perícias a sua escolha. Cada um desses bônus conta como um poder da Tormenta (exceto para perda de Carisma). Você pode trocar um desses bônus por um poder da Tormenta a sua escolha (ele também não conta para perda de Carisma).</li>',
        '</ul>'
      ].join('')
    }),

    makeRaceEntry({
      name: 'Minotauro',
      page: 25,
      img: R('minotauro'),
      atributos: { for: 2, des: 0, con: 1, int: 0, sab: -1, car: 0 },
      description: [
        '<p>Povo guerreiro, orgulhoso e poderoso, criadores de uma civilização avançada marcada pela disciplina e pela força. Após a morte de Tauron e a decadência de seu Império, lutam para recuperar a glória perdida ou encontrar um novo papel no mundo.</p>',
        '<p><strong>Modificadores de Atributo:</strong> Força +2, Constituição +1, Sabedoria –1.</p>',
        '<p><strong>Tamanho:</strong> Médio | <strong>Deslocamento:</strong> 9m</p>',
        '<h3>Habilidades de Raça</h3>',
        '<ul>',
        '<li><strong>Chifres.</strong> Você possui uma arma natural de chifres (dano 1d6, crítico x2, perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com os chifres.</li>',
        '<li><strong>Couro Rígido.</strong> Sua pele é dura como a de um touro. Você recebe +1 na Defesa.</li>',
        '<li><strong>Faro.</strong> Você tem olfato apurado. Contra inimigos em alcance curto que não possa perceber, você não fica desprevenido e camuflagem total lhe causa apenas 20% de chance de falha.</li>',
        '<li><strong>Medo de Altura.</strong> Se estiver adjacente a uma queda de 3m ou mais de altura (como um buraco ou penhasco), você fica abalado.</li>',
        '</ul>'
      ].join('')
    }),

    makeRaceEntry({
      name: 'Qareen',
      page: 26,
      img: R('qareen'),
      atributos: { for: 0, des: 0, con: 0, int: 1, sab: -1, car: 2 },
      description: [
        '<p>Descendentes de poderosos gênios, os qareen são otimistas, generosos e prestativos, sempre ansiosos por ajudar. Consideram-se abençoados por Wynna e exibem tatuagens místicas em seus corpos.</p>',
        '<p><strong>Modificadores de Atributo:</strong> Carisma +2, Inteligência +1, Sabedoria –1.</p>',
        '<p><strong>Tamanho:</strong> Médio | <strong>Deslocamento:</strong> 9m</p>',
        '<h3>Habilidades de Raça</h3>',
        '<ul>',
        '<li><strong>Desejos.</strong> Se lançar uma magia que alguém tenha pedido desde seu último turno, o custo da magia diminui em –1 PM. Fazer um desejo ao qareen é uma ação livre.</li>',
        '<li><strong>Resistência Elemental.</strong> Conforme sua ascendência, você recebe redução 10 a um tipo de dano. Escolha uma: frio (qareen da água), eletricidade (do ar), fogo (do fogo), ácido (da terra), luz (da luz) ou trevas (qareen das trevas).</li>',
        '<li><strong>Tatuagem Mística (mágica).</strong> Você pode lançar uma magia de 1º círculo a sua escolha (atributo-chave Carisma). Caso aprenda novamente essa magia, seu custo diminui em –1 PM.</li>',
        '</ul>'
      ].join('')
    }),

    makeRaceEntry({
      name: 'Golem',
      page: 27,
      img: R('golem'),
      atributos: { for: 2, des: 0, con: 1, int: 0, sab: 0, car: -1 },
      description: [
        '<p>Raça extra. Construtos movidos por espíritos elementais selvagens, capturados e lacrados por meios mágicos em corpos de pedra e metal. Muitos demonstram alta inteligência, personalidade e iniciativa.</p>',
        '<p><strong>Modificadores de Atributo:</strong> Força +2, Constituição +1, Carisma –1.</p>',
        '<p><strong>Tipo:</strong> Construto | <strong>Tamanho:</strong> Médio | <strong>Deslocamento:</strong> 6m</p>',
        '<h3>Habilidades de Raça</h3>',
        '<ul>',
        '<li><strong>Chassi.</strong> Seu corpo artificial é resistente, mas rígido. Seu deslocamento é 6m, mas não é reduzido por uso de armadura ou excesso de carga. Você recebe +2 na Defesa, mas possui penalidade de armadura –2. Você leva um dia para vestir ou remover uma armadura (pois precisa acoplar as peças dela a seu chassi). Por ser acoplada, sua armadura não conta no limite de itens que você pode usar (mas você continua só podendo usar uma armadura).</li>',
        '<li><strong>Criatura Artificial.</strong> Você é uma criatura do tipo construto. Recebe visão no escuro e imunidade a efeitos de cansaço, metabólicos e de veneno. Não precisa respirar, alimentar-se ou dormir, mas não se beneficia de cura mundana e de itens da categoria alimentação. Você precisa ficar inerte por oito horas por dia para recarregar sua fonte de energia; se fizer isso, recupera PV e PM por descanso em condições normais (não é afetado por condições boas ou ruins de descanso). A perícia Cura não funciona em você, mas Ofício (artesão) pode ser usada no lugar dela.</li>',
        '<li><strong>Fonte Elemental.</strong> Você possui um espírito elemental preso em seu corpo. Escolha entre água (frio), ar (eletricidade), fogo (fogo) e terra (ácido). Você é imune a dano desse tipo. Se fosse sofrer dano mágico desse tipo, em vez disso cura PV em quantidade igual à metade do dano.</li>',
        '<li><strong>Propósito de Criação.</strong> Você foi construído pronto para um propósito específico e não teve uma infância. Você não tem direito a escolher uma origem, mas recebe um poder geral a sua escolha.</li>',
        '</ul>'
      ].join('')
    }),

    makeRaceEntry({
      name: 'Hynne',
      page: 27,
      img: R('hynne'),
      atributos: { for: -1, des: 2, con: 0, int: 0, sab: 0, car: 1 },
      description: [
        '<p>Raça extra. Também conhecidos como halflings ou pequeninos, os hynne apreciam boa comida e casas aconchegantes. Quando se aventuram, recorrem à agilidade, encanto e precisão com arremessos para superar perigos.</p>',
        '<p><strong>Modificadores de Atributo:</strong> Destreza +2, Carisma +1, Força –1.</p>',
        '<p><strong>Tamanho:</strong> Pequeno | <strong>Deslocamento:</strong> 6m</p>',
        '<h3>Habilidades de Raça</h3>',
        '<ul>',
        '<li><strong>Arremessador.</strong> Quando faz um ataque à distância com uma funda ou uma arma de arremesso, seu dano aumenta em um passo.</li>',
        '<li><strong>Pequeno e Rechonchudo.</strong> Seu tamanho é Pequeno (p. 106) e seu deslocamento é 6m. Você recebe +2 em Enganação e pode usar Destreza como atributo-chave de Atletismo (em vez de Força).</li>',
        '<li><strong>Sorte Salvadora.</strong> Quando faz um teste de resistência, você pode gastar 1 PM para rolar este teste novamente.</li>',
        '</ul>'
      ].join('')
    }),

    makeRaceEntry({
      name: 'Kliren',
      page: 28,
      img: R('kliren'),
      atributos: { for: -1, des: 0, con: 0, int: 2, sab: 0, car: 1 },
      description: [
        '<p>Raça extra. Visitantes de outro mundo nascidos da combinação entre humanos e gnomos, os kliren somam alta inteligência e curiosidade, destacando-se por sua engenhosidade, criatividade e talento com aparatos mecânicos.</p>',
        '<p><strong>Modificadores de Atributo:</strong> Inteligência +2, Carisma +1, Força –1.</p>',
        '<p><strong>Tamanho:</strong> Médio | <strong>Deslocamento:</strong> 9m</p>',
        '<h3>Habilidades de Raça</h3>',
        '<ul>',
        '<li><strong>Híbrido.</strong> Sua natureza multifacetada fez com que você aprendesse conhecimentos variados. Você se torna treinado em uma perícia a sua escolha (não precisa ser da sua classe).</li>',
        '<li><strong>Engenhosidade.</strong> Quando faz um teste de perícia, você pode gastar 2 PM para somar sua Inteligência no teste. Você não pode usar esta habilidade em testes de ataque. Caso receba esta habilidade novamente, seu custo é reduzido em –1 PM.</li>',
        '<li><strong>Ossos Frágeis.</strong> Você sofre 1 ponto de dano adicional por dado de dano de impacto (por exemplo, uma clava 1d6 causa 1d6+1; queda de 3m causa 2d6+2).</li>',
        '<li><strong>Vanguardista.</strong> Você recebe proficiência em armas de fogo e +2 em Ofício (um qualquer, a sua escolha).</li>',
        '</ul>'
      ].join('')
    }),

    makeRaceEntry({
      name: 'Medusa',
      page: 28,
      img: R('medusa'),
      atributos: { for: 0, des: 2, con: 0, int: 0, sab: 0, car: 1 },
      description: [
        '<p>Raça extra. Criaturas reclusas de cabelos feitos de serpentes; jovens medusas por vezes rejeitam a solidão e crueldade racial, aventurando-se no Reinado e integrando grupos de heróis.</p>',
        '<p><strong>Modificadores de Atributo:</strong> Destreza +2, Carisma +1.</p>',
        '<p><strong>Tipo:</strong> Monstro | <strong>Tamanho:</strong> Médio | <strong>Deslocamento:</strong> 9m</p>',
        '<h3>Habilidades de Raça</h3>',
        '<ul>',
        '<li><strong>Cria de Megalokk.</strong> Você é uma criatura do tipo monstro e recebe visão no escuro.</li>',
        '<li><strong>Natureza Venenosa.</strong> Você recebe resistência a veneno +5 e pode gastar uma ação de movimento e 1 PM para envenenar uma arma que esteja usando. A arma causa perda de 1d12 pontos de vida. O veneno dura até você acertar um ataque ou até o fim da cena (o que acontecer primeiro). <em>Veneno.</em></li>',
        '<li><strong>Olhar Atordoante.</strong> Você pode gastar uma ação de movimento e 1 PM para forçar uma criatura em alcance curto a fazer um teste de Fortitude (CD Car). Se a criatura falhar, fica atordoada por uma rodada (apenas uma vez por cena).</li>',
        '</ul>'
      ].join('')
    }),

    makeRaceEntry({
      name: 'Osteon',
      page: 29,
      img: R('osteon'),
      atributos: { for: 0, des: 0, con: -1, int: 0, sab: 0, car: 0 },
      atributosDinamicos: { value: {}, description: '+1 em Três Atributos Diferentes (exceto Constituição)' },
      description: [
        '<p>Raça extra. Esqueletos dotados da inteligência e consciência das raças vivas, capazes de adotar quaisquer profissões e devoções.</p>',
        '<p><strong>Modificadores de Atributo:</strong> +1 em três atributos diferentes (exceto Constituição), Constituição –1.</p>',
        '<p><strong>Tipo:</strong> Morto-vivo | <strong>Tamanho:</strong> Médio (ou da raça original) | <strong>Deslocamento:</strong> 9m</p>',
        '<h3>Habilidades de Raça</h3>',
        '<ul>',
        '<li><strong>Armadura Óssea.</strong> Você recebe redução de corte, frio e perfuração 5.</li>',
        '<li><strong>Memória Póstuma.</strong> Você se torna treinado em uma perícia (não precisa ser da sua classe) ou recebe um poder geral a sua escolha. Como alternativa, você pode ser um osteon de outra raça humanoide que não humano; neste caso, ganha uma habilidade dessa raça a sua escolha e, se ela for de tamanho diferente de Médio, possui sua categoria de tamanho.</li>',
        '<li><strong>Natureza Esquelética.</strong> Você é uma criatura do tipo morto-vivo. Recebe visão no escuro e imunidade a efeitos de cansaço, metabólicos, de trevas e de veneno. Não precisa respirar, alimentar-se ou dormir. Efeitos mágicos de cura de luz causam dano a você e você não se beneficia de itens da categoria alimentação, mas dano de trevas recupera seus PV.</li>',
        '<li><strong>Preço da Não Vida.</strong> Você precisa passar oito horas sob a luz de estrelas ou no subterrâneo. Se fizer isso, recupera PV e PM por descanso em condições normais (não é afetado por condições boas ou ruins de descanso). Caso contrário, sofre os efeitos de fome.</li>',
        '</ul>'
      ].join('')
    }),

    makeRaceEntry({
      name: 'Sereia/Tritão',
      page: 29,
      img: R('sereia'),
      atributos: { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 },
      atributosDinamicos: { value: {}, description: '+1 em Três Atributos Diferentes' },
      description: [
        '<p>Raça extra. Seres de torso humanoide e corpo de peixe — sereias quando femininas e tritões quando masculinos — capazes de adotar forma bípede para caminhar em terra firme.</p>',
        '<p><strong>Modificadores de Atributo:</strong> +1 em três atributos diferentes.</p>',
        '<p><strong>Tamanho:</strong> Médio | <strong>Deslocamento:</strong> 9m (natação 12m)</p>',
        '<h3>Habilidades de Raça</h3>',
        '<ul>',
        '<li><strong>Canção dos Mares (mágica).</strong> Você pode lançar duas das magias a seguir: <em>Amedrontar</em>, <em>Comando</em>, <em>Despedaçar</em>, <em>Enfeitiçar</em>, <em>Hipnotismo</em> ou <em>Sono</em> (atributo-chave Carisma). Caso aprenda novamente uma dessas magias, seu custo diminui em –1 PM.</li>',
        '<li><strong>Mestre do Tridente.</strong> Para você, o tridente é uma arma simples. Além disso, você recebe +2 em rolagens de dano com azagaias, lanças e tridentes.</li>',
        '<li><strong>Transformação Anfíbia.</strong> Você pode respirar debaixo d’água e possui uma cauda que fornece deslocamento de natação 12m. Quando fora d’água, sua cauda desaparece e dá lugar a pernas (deslocamento 9m). Se permanecer mais de um dia sem contato com água, você não recupera PM com descanso até voltar para a água (ou tomar um bom banho).</li>',
        '</ul>'
      ].join('')
    }),

    makeRaceEntry({
      name: 'Sílfide',
      page: 30,
      img: R('silfide'),
      atributos: { for: -2, des: 1, con: 0, int: 0, sab: 0, car: 2 },
      description: [
        '<p>Raça extra. As mais numerosas fadas de Arton, criaturas esvoaçantes com delicadas asas de inseto e grandes olhos escuros, curiosas, brincalhonas e naturalmente mágicas.</p>',
        '<p><strong>Modificadores de Atributo:</strong> Carisma +2, Destreza +1, Força –2.</p>',
        '<p><strong>Tipo:</strong> Espírito | <strong>Tamanho:</strong> Minúsculo | <strong>Deslocamento:</strong> 9m (pairar a 1,5m; voo 12m por 1 PM/rodada)</p>',
        '<h3>Habilidades de Raça</h3>',
        '<ul>',
        '<li><strong>Asas de Borboleta.</strong> Seu tamanho é Minúsculo. Você pode pairar a 1,5m do chão com deslocamento 9m, ignorando terreno difícil e tornando-se imune a dano por queda (a menos que esteja inconsciente). Você pode gastar 1 PM por rodada para voar com deslocamento de 12m.</li>',
        '<li><strong>Espírito da Natureza.</strong> Você é uma criatura do tipo espírito, recebe visão na penumbra e pode falar com animais livremente.</li>',
        '<li><strong>Magia das Fadas (mágica).</strong> Você pode lançar duas das magias a seguir (atributo-chave Carisma): <em>Criar Ilusão</em>, <em>Enfeitiçar</em>, <em>Luz</em> (como uma magia arcana) e <em>Sono</em>. Caso aprenda novamente uma dessas magias, seu custo diminui em –1 PM.</li>',
        '</ul>'
      ].join('')
    }),

    makeRaceEntry({
      name: 'Suraggel',
      page: 30,
      img: R('suraggel'),
      atributos: { for: 0, des: 0, con: 0, int: 0, sab: 2, car: 1 },
      atributosDinamicos: { value: {}, description: 'Aggelus: Sab +2, Car +1 | Sulfure: Des +2, Int +1' },
      description: [
        '<p>Raça extra. Descendentes de extraplanares divinos com traços angelicais (aggelus) ou demoníacos (sulfure). O jogador escolhe uma das duas ascendências na criação do personagem.</p>',
        '<p><strong>Modificadores de Atributo:</strong> Sabedoria +2, Carisma +1 (Aggelus); Destreza +2, Inteligência +1 (Sulfure).</p>',
        '<p><strong>Tipo:</strong> Espírito | <strong>Tamanho:</strong> Médio | <strong>Deslocamento:</strong> 9m</p>',
        '<h3>Habilidades de Raça</h3>',
        '<ul>',
        '<li><strong>Herança Divina.</strong> Você é uma criatura do tipo espírito e recebe visão no escuro.</li>',
        '<li><strong>Luz Sagrada (Aggelus, mágica).</strong> Você recebe +2 em Diplomacia e Intuição. Além disso, pode lançar <em>Luz</em> (como uma magia divina; atributo-chave Carisma). Caso aprenda novamente essa magia, seu custo diminui em –1 PM.</li>',
        '<li><strong>Sombras Profanas (Sulfure, mágica).</strong> Você recebe +2 em Enganação e Furtividade. Além disso, pode lançar <em>Escuridão</em> (como uma magia divina; atributo-chave Inteligência). Caso aprenda novamente essa magia, seu custo diminui em –1 PM.</li>',
        '</ul>'
      ].join('')
    }),

    makeRaceEntry({
      name: 'Trog',
      page: 31,
      img: R('trog'),
      atributos: { for: 1, des: 0, con: 2, int: -1, sab: 0, car: 0 },
      description: [
        '<p>Raça extra. Trogloditas são homens-lagarto primitivos e subterrâneos; alguns divergem da crueldade e selvageria da tribo, abandonando-a para trilhar caminhos próprios como aventureiros.</p>',
        '<p><strong>Modificadores de Atributo:</strong> Constituição +2, Força +1, Inteligência –1.</p>',
        '<p><strong>Tipo:</strong> Monstro | <strong>Tamanho:</strong> Médio | <strong>Deslocamento:</strong> 9m</p>',
        '<h3>Habilidades de Raça</h3>',
        '<ul>',
        '<li><strong>Mau Cheiro.</strong> Você pode gastar uma ação padrão e 2 PM para expelir um gás fétido. Todas as criaturas (exceto trogs) em alcance curto devem passar em um teste de Fortitude contra veneno (CD Con) ou ficarão enjoadas durante 1d6 rodadas. Uma criatura que passe no teste fica imune a esta habilidade por um dia.</li>',
        '<li><strong>Mordida.</strong> Você possui uma arma natural de mordida (dano 1d6, crítico x2, perfuração). Uma vez por rodada, quando usa a ação agredir para atacar com outra arma, pode gastar 1 PM para fazer um ataque corpo a corpo extra com a mordida.</li>',
        '<li><strong>Reptiliano.</strong> Você é uma criatura do tipo monstro e recebe visão no escuro, +1 na Defesa e, se estiver sem armadura ou roupas pesadas, +5 em Furtividade.</li>',
        '<li><strong>Sangue Frio.</strong> Você sofre 1 ponto de dano adicional por dado de dano de frio.</li>',
        '</ul>'
      ].join('')
    })
  ];
}

function buildClasses() {
  return [
    makeClassEntry({
      name: 'Arcanista',
      page: 36,
      img: C('arcanista'),
      pvPorNivel: 2,
      pmPorNivel: 6,
      niveis: 20,
      description: [
        '<p>O grande mestre da magia arcana, capaz de dobrar a própria realidade por meio de estudo, de um foco ou de dom natural.</p>',
        '<p><strong>Atributo Principal:</strong> Inteligência (Bruxo/Mago) ou Carisma (Feiticeiro)</p>',
        '<p><strong>Pontos de Vida:</strong> 8 + Constituição no 1º nível; +2 PV + Constituição por nível seguinte.</p>',
        '<p><strong>Pontos de Mana:</strong> 6 PM por nível (soma seu atributo-chave no total de PM).</p>',
        '<p><strong>Perícias:</strong> Misticismo (Int) e Vontade (Sab), mais 2 entre Conhecimento, Diplomacia, Enganação, Guerra, Iniciativa, Intimidação, Intuição, Investigação, Nobreza, Ofício e Percepção.</p>',
        '<p><strong>Proficiências:</strong> Nenhuma.</p>',
        '<h3>Habilidades de Classe</h3>',
        '<ul>',
        '<li><strong>Caminho do Arcanista (1º nível).</strong> Escolha entre <em>Bruxo</em> (usa foco arcano, atributo-chave Int), <em>Feiticeiro</em> (linhagem Dracônica, Feérica ou Rubra, aprende magia em níveis ímpares, atributo-chave Car) ou <em>Mago</em> (grimório e memorização de metade das magias, começa com +1 magia e +1 por novo círculo, atributo-chave Int).</li>',
        '<li><strong>Magias (1º nível).</strong> Lança magias arcanas de 1º círculo (2º no 5º, 3º no 9º, 4º no 13º, 5º no 17º). Começa com 3 magias de 1º círculo e aprende 1 por nível.</li>',
        '<li><strong>Poder de Arcanista (2º ao 20º nível).</strong> A cada nível a partir do 2º, escolhe um poder de Arcanista ou poder geral.</li>',
        '<li><strong>Alta Arcana (20º nível).</strong> O custo em PM de suas magias arcanas é reduzido à metade (após aprimoramentos e demais reduções).</li>',
        '</ul>',
        '<p><strong>Progressão:</strong> 1º Caminho do arcanista, magias (1º círculo); 2º–20º Poder de arcanista; 5º/9º/13º/17º Magias (2º/3º/4º/5º círculo); 20º Alta arcana.</p>'
      ].join('')
    }),

    makeClassEntry({
      name: 'Bárbaro',
      page: 40,
      img: C('barbaro'),
      pvPorNivel: 6,
      pmPorNivel: 3,
      niveis: 20,
      description: [
        '<p>Um combatente primitivo que usa fúria e instintos para destruir seus inimigos, confiando menos em técnica e mais em frenesi de batalha.</p>',
        '<p><strong>Atributo Principal:</strong> Força</p>',
        '<p><strong>Pontos de Vida:</strong> 24 + Constituição no 1º nível; +6 PV + Constituição por nível seguinte.</p>',
        '<p><strong>Pontos de Mana:</strong> 3 PM por nível.</p>',
        '<p><strong>Perícias:</strong> Fortitude (Con) e Luta (For), mais 4 entre Adestramento, Atletismo, Cavalgar, Iniciativa, Intimidação, Ofício, Percepção, Pontaria, Sobrevivência e Vontade.</p>',
        '<p><strong>Proficiências:</strong> Armas marciais e escudos.</p>',
        '<h3>Habilidades de Classe</h3>',
        '<ul>',
        '<li><strong>Fúria (1º nível).</strong> Gasta 2 PM para receber +2 em ataques e rolagens de dano corpo a corpo (não pode realizar ações que exijam calma e concentração). A cada 5 níveis (6º, 11º, 16º), pode gastar +1 PM para +1 no bônus. Termina se ao fim da rodada não tiver atacado nem sido alvo de efeito hostil.</li>',
        '<li><strong>Poder de Bárbaro (2º ao 20º nível).</strong> A cada nível a partir do 2º, escolhe um poder de Bárbaro ou poder geral.</li>',
        '<li><strong>Instinto Selvagem (3º nível).</strong> Recebe +1 em rolagens de dano, Percepção e Reflexos (+1 a cada 6 níveis: 9º e 15º).</li>',
        '<li><strong>Redução de Dano (5º nível).</strong> Recebe RD 2, aumentando em +2 a cada 3 níveis (4 no 8º, 6 no 11º, 8 no 14º, 10 no 17º).</li>',
        '<li><strong>Fúria Titânica (20º nível).</strong> O bônus de ataque e dano da Fúria é dobrado.</li>',
        '</ul>',
        '<p><strong>Progressão:</strong> 1º Fúria +2; 2º–20º Poder de bárbaro; 3º/9º/15º Instinto selvagem +1/+2/+3; 5º/8º/11º/14º/17º RD 2/4/6/8/10; 6º/11º/16º Fúria +3/+4/+5; 20º Fúria titânica.</p>'
      ].join('')
    }),

    makeClassEntry({
      name: 'Bardo',
      page: 43,
      img: C('bardo'),
      pvPorNivel: 3,
      pmPorNivel: 4,
      niveis: 20,
      description: [
        '<p>Um artista errante e faz-tudo versátil, que canaliza magia por meio da arte, inspira aliados e domina tanto as cortes quanto as estradas.</p>',
        '<p><strong>Atributo Principal:</strong> Carisma</p>',
        '<p><strong>Pontos de Vida:</strong> 12 + Constituição no 1º nível; +3 PV + Constituição por nível seguinte.</p>',
        '<p><strong>Pontos de Mana:</strong> 4 PM por nível (soma Carisma no total de PM).</p>',
        '<p><strong>Perícias:</strong> Atuação (Car) e Reflexos (Des), mais 6 entre Acrobacia, Cavalgar, Conhecimento, Diplomacia, Enganação, Furtividade, Iniciativa, Intuição, Investigação, Jogatina, Ladinagem, Luta, Misticismo, Nobreza, Percepção, Pontaria e Vontade.</p>',
        '<p><strong>Proficiências:</strong> Armas marciais.</p>',
        '<h3>Habilidades de Classe</h3>',
        '<ul>',
        '<li><strong>Inspiração (1º nível).</strong> Ação padrão e 2 PM: você e aliados em alcance curto ganham +1 em testes de perícia até o fim da cena. A cada 4 níveis (5º, 9º, 13º, 17º), pode gastar +2 PM para +1 no bônus.</li>',
        '<li><strong>Magias (1º nível).</strong> Escolha 3 escolas de magia; lança magias arcanas dessas escolas de 1º círculo (2º no 6º, 3º no 10º, 4º no 14º), mesmo em armadura leve sem testes de Misticismo. Começa com 2 magias e aprende 1 a cada nível par. Atributo-chave: Carisma.</li>',
        '<li><strong>Eclético (2º nível).</strong> Ao fazer um teste de perícia, pode gastar 1 PM para receber os benefícios de treinamento para este teste.</li>',
        '<li><strong>Poder de Bardo (2º ao 20º nível).</strong> A cada nível a partir do 2º, escolhe um poder de Bardo (inclui Músicas) ou poder geral.</li>',
        '<li><strong>Artista Completo (20º nível).</strong> Pode usar Inspiração como ação livre; enquanto inspirado, suas habilidades de bardo (incluindo magias) custam metade dos PM.</li>',
        '</ul>',
        '<p><strong>Progressão:</strong> 1º Inspiração +1, magias (1º); 2º Eclético; 2º–20º Poder de bardo; 5º/9º/13º/17º Inspiração +2/+3/+4/+5; 6º/10º/14º Magias (2º/3º/4º); 20º Artista completo.</p>'
      ].join('')
    }),

    makeClassEntry({
      name: 'Bucaneiro',
      page: 46,
      img: C('bucaneiro'),
      pvPorNivel: 4,
      pmPorNivel: 3,
      niveis: 20,
      description: [
        '<p>Um navegador inconsequente e galante, que enfrenta os perigos de Arton com audácia, esquiva, versatilidade e esperteza.</p>',
        '<p><strong>Atributo Principal:</strong> Destreza</p>',
        '<p><strong>Pontos de Vida:</strong> 16 + Constituição no 1º nível; +4 PV + Constituição por nível seguinte.</p>',
        '<p><strong>Pontos de Mana:</strong> 3 PM por nível.</p>',
        '<p><strong>Perícias:</strong> Luta (For) ou Pontaria (Des), Reflexos (Des), mais 4 entre Acrobacia, Atletismo, Atuação, Enganação, Fortitude, Furtividade, Iniciativa, Intimidação, Jogatina, Luta, Ofício, Percepção, Pilotagem e Pontaria.</p>',
        '<p><strong>Proficiências:</strong> Armas marciais.</p>',
        '<h3>Habilidades de Classe</h3>',
        '<ul>',
        '<li><strong>Audácia (1º nível).</strong> Ao fazer um teste de perícia (exceto ataque), pode gastar 2 PM para somar seu Carisma no teste.</li>',
        '<li><strong>Insolência (1º nível).</strong> Soma seu Carisma na Defesa (limitado pelo seu nível), desde que não esteja de armadura pesada ou imóvel.</li>',
        '<li><strong>Evasão (2º nível).</strong> Em efeitos com Reflexos para reduzir dano à metade, não sofre dano se passar (exige liberdade de movimentos).</li>',
        '<li><strong>Poder de Bucaneiro (2º ao 20º nível).</strong> A cada nível a partir do 2º, escolhe um poder de Bucaneiro (inclui Bravatas) ou poder geral.</li>',
        '<li><strong>Esquiva Sagaz (3º nível).</strong> Recebe +1 na Defesa e Reflexos (+1 a cada 4 níveis: 7º, 11º, 15º, 19º); exige liberdade de movimentos.</li>',
        '<li><strong>Panache (5º nível).</strong> Ao fazer um acerto crítico ou reduzir um inimigo a 0 PV, recupera 1 PM.</li>',
        '<li><strong>Evasão Aprimorada (10º nível).</strong> Não sofre dano se passar e sofre apenas metade se falhar em testes de Reflexos para metade do dano.</li>',
        '<li><strong>Sorte de Nimb (20º nível).</strong> Pode gastar 5 PM para rolar novamente um teste; 11+ na segunda rolagem conta como 20 natural.</li>',
        '</ul>',
        '<p><strong>Progressão:</strong> 1º Audácia, insolência; 2º Evasão; 2º–20º Poder de bucaneiro; 3º/7º/11º/15º/19º Esquiva sagaz +1 a +5; 5º Panache; 10º Evasão aprimorada; 20º Sorte de Nimb.</p>'
      ].join('')
    }),

    makeClassEntry({
      name: 'Caçador',
      page: 49,
      img: C('cacador'),
      pvPorNivel: 4,
      pmPorNivel: 4,
      niveis: 20,
      description: [
        '<p>Um exterminador de monstros e mestre da sobrevivência em áreas selvagens, que estuda, persegue e abate sua presa com paciência e astúcia.</p>',
        '<p><strong>Atributo Principal:</strong> Força ou Destreza</p>',
        '<p><strong>Pontos de Vida:</strong> 16 + Constituição no 1º nível; +4 PV + Constituição por nível seguinte.</p>',
        '<p><strong>Pontos de Mana:</strong> 4 PM por nível (valor do texto da classe, p. 50).</p>',
        '<p><strong>Perícias:</strong> Luta (For) ou Pontaria (Des), Sobrevivência (Sab), mais 6 entre Adestramento, Atletismo, Cavalgar, Cura, Fortitude, Furtividade, Iniciativa, Investigação, Luta, Ofício, Percepção, Pontaria e Reflexos.</p>',
        '<p><strong>Proficiências:</strong> Armas marciais e escudos.</p>',
        '<h3>Habilidades de Classe</h3>',
        '<ul>',
        '<li><strong>Marca da Presa (1º nível).</strong> Ação de movimento e 1 PM: analisa criatura em alcance curto e recebe +1d4 no dano contra ela até o fim da cena. Evolui a cada 4 níveis (+1d8 no 5º, +1d12 no 9º, +2d8 no 13º, +2d10 no 17º) pagando +1 PM por patamar.</li>',
        '<li><strong>Rastreador (1º nível).</strong> Recebe +2 em Sobrevivência e se move em deslocamento normal enquanto rastreia sem penalidade.</li>',
        '<li><strong>Poder de Caçador (2º ao 20º nível).</strong> A cada nível a partir do 2º, escolhe um poder de Caçador (inclui Armadilhas) ou poder geral.</li>',
        '<li><strong>Explorador (3º nível).</strong> Escolhe um terreno (aquático, ártico, colina, deserto, floresta, montanha, pântano, planície, subterrâneo, urbano; ou área de Tormenta a partir do 11º) para somar Sabedoria (mín. +1) na Defesa e em Acrobacia, Atletismo, Furtividade, Percepção e Sobrevivência. A cada 4 níveis (7º, 11º, 15º, 19º), escolhe novo terreno ou aumenta bônus em +2.</li>',
        '<li><strong>Caminho do Explorador (5º nível).</strong> Ignora terreno difícil e aumenta em +10 a CD para ser rastreado em terrenos de Explorador.</li>',
        '<li><strong>Mestre Caçador (20º nível).</strong> Marca da Presa vira ação livre; pode pagar 5 PM para +2 na margem de ameaça contra o alvo e recupera 5 PM ao reduzi-lo a 0 PV.</li>',
        '</ul>',
        '<p><strong>Progressão:</strong> 1º Marca da presa +1d4, rastreador; 2º–20º Poder de caçador; 3º/7º/11º/15º/19º Explorador; 5º Caminho do explorador; 5º/9º/13º/17º Marca da presa +1d8/+1d12/+2d8/+2d10; 20º Mestre caçador.</p>'
      ].join('')
    }),

    makeClassEntry({
      name: 'Cavaleiro',
      page: 52,
      img: C('cavaleiro'),
      pvPorNivel: 5,
      pmPorNivel: 3,
      niveis: 20,
      description: [
        '<p>Um combatente honrado, ligado a ordens e juramentos de cavalaria, especializado em suportar dano e proteger seus aliados.</p>',
        '<p><strong>Atributo Principal:</strong> Força</p>',
        '<p><strong>Pontos de Vida:</strong> 20 + Constituição no 1º nível; +5 PV + Constituição por nível seguinte.</p>',
        '<p><strong>Pontos de Mana:</strong> 3 PM por nível.</p>',
        '<p><strong>Perícias:</strong> Fortitude (Con) e Luta (For), mais 2 entre Adestramento, Atletismo, Cavalgar, Diplomacia, Guerra, Iniciativa, Intimidação, Nobreza, Percepção e Vontade.</p>',
        '<p><strong>Proficiências:</strong> Armas marciais, armaduras pesadas e escudos.</p>',
        '<h3>Habilidades de Classe</h3>',
        '<ul>',
        '<li><strong>Código de Honra (1º nível).</strong> Não pode atacar oponentes pelas costas (sem bônus de flanquear), caídos, desprevenidos ou incapazes de lutar. Violar o código faz perder todos os PM até o dia seguinte.</li>',
        '<li><strong>Baluarte (1º nível).</strong> Ao sofrer ataque ou fazer teste de resistência, pode gastar 1 PM para receber +2 na Defesa e resistências até o início do próximo turno (+2 por +1 PM nos níveis 5º, 9º, 13º, 17º). No 7º nível pode gastar +2 PM para estender a aliados adjacentes; no 15º, +5 PM para alcance curto.</li>',
        '<li><strong>Duelo (2º nível).</strong> Gasta 2 PM para escolher um oponente em alcance curto e receber +2 em ataques e dano contra ele até o fim da cena (aumenta em +1 por +1 PM nos níveis 7º, 12º, 17º). Termina se atacar outro alvo.</li>',
        '<li><strong>Poder de Cavaleiro (2º ao 20º nível).</strong> A cada nível a partir do 2º, escolhe um poder de Cavaleiro (inclui Posturas de Combate) ou poder geral.</li>',
        '<li><strong>Caminho do Cavaleiro (5º nível).</strong> Escolha <em>Bastião</em> (RD 5 usando armadura pesada) ou <em>Montaria</em> (cavalo de guerra parceiro veterano, mestre no 11º nível, +5 em Adestramento e Cavalgar).</li>',
        '<li><strong>Resoluto (11º nível).</strong> Gasta 1 PM para refazer teste de resistência contra condição com +5 (uma vez por efeito).</li>',
        '<li><strong>Bravura Final (20º nível).</strong> Ao cair a 0 PV ou menos, gasta 3 PM (sustentado) para continuar consciente e de pé.</li>',
        '</ul>',
        '<p><strong>Progressão:</strong> 1º Baluarte +2, código de honra; 2º Duelo +2; 2º–20º Poder de cavaleiro; 5º Caminho do cavaleiro; 5º/9º/13º/17º Baluarte +4/+6/+8/+10; 7º/12º/17º Duelo +3/+4/+5; 7º/15º Baluarte em área; 11º Resoluto; 20º Bravura final.</p>'
      ].join('')
    }),

    makeClassEntry({
      name: 'Clérigo',
      page: 56,
      img: C('clerigo'),
      pvPorNivel: 4,
      pmPorNivel: 5,
      niveis: 20,
      description: [
        '<p>Servo de um dos deuses de Arton (ou do Panteão), capaz de realizar milagres divinos e lutar com armaduras e escudos para defender seus ideais.</p>',
        '<p><strong>Atributo Principal:</strong> Sabedoria</p>',
        '<p><strong>Pontos de Vida:</strong> 16 + Constituição no 1º nível; +4 PV + Constituição por nível seguinte.</p>',
        '<p><strong>Pontos de Mana:</strong> 5 PM por nível (soma Sabedoria no total de PM).</p>',
        '<p><strong>Perícias:</strong> Religião (Sab) e Vontade (Sab), mais 2 entre Conhecimento, Cura, Diplomacia, Fortitude, Iniciativa, Intuição, Luta, Misticismo, Nobreza, Ofício e Percepção.</p>',
        '<p><strong>Proficiências:</strong> Armaduras pesadas e escudos.</p>',
        '<h3>Habilidades de Classe</h3>',
        '<ul>',
        '<li><strong>Devoto Fiel (1º nível).</strong> Torna-se devoto de um deus maior recebendo 2 poderes concedidos (em vez de 1). Alternativamente, cultua o Panteão (sem poderes concedidos; restrição de não usar armas cortantes ou perfurantes; arma preferida maça; escolhe energia positiva ou negativa).</li>',
        '<li><strong>Magias (1º nível).</strong> Lança magias divinas de 1º círculo (2º no 5º, 3º no 9º, 4º no 13º, 5º no 17º). Começa com 3 magias de 1º círculo e aprende 1 por nível. Atributo-chave: Sabedoria.</li>',
        '<li><strong>Poder de Clérigo (2º ao 20º nível).</strong> A cada nível a partir do 2º, escolhe um poder de Clérigo (inclui Missas) ou poder geral.</li>',
        '<li><strong>Mão da Divindade (20º nível).</strong> Ação completa e 15 PM: lança 3 magias divinas quaisquer (mesmo desconhecidas) como ação livre sem custo base de PM; fica atordoado por 1d4 rodadas depois.</li>',
        '</ul>',
        '<p><strong>Progressão:</strong> 1º Devoto fiel, magias (1º); 2º–20º Poder de clérigo; 5º/9º/13º/17º Magias (2º/3º/4º/5º); 20º Mão da divindade.</p>'
      ].join('')
    }),

    makeClassEntry({
      name: 'Druida',
      page: 60,
      img: C('druida'),
      pvPorNivel: 4,
      pmPorNivel: 4,
      niveis: 20,
      description: [
        '<p>Guardião do mundo natural e devoto das forças selvagens, naturais ou monstruosas (Allihanna, Megalokk ou Oceano), capaz de conjurar magias e assumir formas animais.</p>',
        '<p><strong>Atributo Principal:</strong> Sabedoria</p>',
        '<p><strong>Pontos de Vida:</strong> 16 + Constituição no 1º nível; +4 PV + Constituição por nível seguinte.</p>',
        '<p><strong>Pontos de Mana:</strong> 4 PM por nível (soma Sabedoria no total de PM).</p>',
        '<p><strong>Perícias:</strong> Sobrevivência (Sab) e Vontade (Sab), mais 4 entre Adestramento, Atletismo, Cavalgar, Conhecimento, Cura, Fortitude, Iniciativa, Intuição, Luta, Misticismo, Ofício, Percepção e Religião.</p>',
        '<p><strong>Proficiências:</strong> Escudos.</p>',
        '<h3>Habilidades de Classe</h3>',
        '<ul>',
        '<li><strong>Devoto Fiel (1º nível).</strong> Torna-se devoto de Allihanna, Megalokk ou Oceano, recebendo 2 poderes concedidos.</li>',
        '<li><strong>Empatia Selvagem (1º nível).</strong> Comunica-se com animais e usa Adestramento para mudar atitude e persuasão com eles.</li>',
        '<li><strong>Magias (1º nível).</strong> Escolha 3 escolas; lança magias divinas dessas escolas de 1º círculo (2º no 6º, 3º no 10º, 4º no 14º). Começa com 2 magias e aprende 1 a cada nível par. Atributo-chave: Sabedoria.</li>',
        '<li><strong>Caminho dos Ermos (2º nível).</strong> Ignora terreno difícil e aumenta em +10 a CD para ser rastreado em terrenos naturais.</li>',
        '<li><strong>Poder de Druida (2º ao 20º nível).</strong> A cada nível a partir do 2º, escolhe um poder de Druida (inclui Aspectos, Companheiro Animal e Forma Selvagem) ou poder geral.</li>',
        '<li><strong>Força da Natureza (20º nível).</strong> Todas as suas magias custam –2 PM e têm +2 na CD (dobra para –4 PM e +4 CD em terrenos naturais).</li>',
        '</ul>',
        '<p><strong>Progressão:</strong> 1º Devoto fiel, empatia selvagem, magias (1º); 2º Caminho dos ermos; 2º–20º Poder de druida; 6º/10º/14º Magias (2º/3º/4º); 20º Força da natureza.</p>'
      ].join('')
    }),

    makeClassEntry({
      name: 'Guerreiro',
      page: 64,
      img: C('guerreiro'),
      pvPorNivel: 5,
      pmPorNivel: 3,
      niveis: 20,
      description: [
        '<p>O especialista supremo em técnicas de combate com armas, versátil e disciplinado em qualquer campo de batalha.</p>',
        '<p><strong>Atributo Principal:</strong> Força ou Destreza</p>',
        '<p><strong>Pontos de Vida:</strong> 20 + Constituição no 1º nível; +5 PV + Constituição por nível seguinte.</p>',
        '<p><strong>Pontos de Mana:</strong> 3 PM por nível.</p>',
        '<p><strong>Perícias:</strong> Luta (For) ou Pontaria (Des), Fortitude (Con), mais 2 entre Adestramento, Atletismo, Cavalgar, Guerra, Iniciativa, Intimidação, Luta, Ofício, Percepção, Pontaria e Reflexos.</p>',
        '<p><strong>Proficiências:</strong> Armas marciais, armaduras pesadas e escudos.</p>',
        '<h3>Habilidades de Classe</h3>',
        '<ul>',
        '<li><strong>Ataque Especial (1º nível).</strong> Ao atacar, gasta 1 PM para +4 no ataque ou dano (pode dividir igualmente). A cada 4 níveis (5º, 9º, 13º, 17º), pode gastar +1 PM para +4 adicionais (até +20).</li>',
        '<li><strong>Poder de Guerreiro (2º ao 20º nível).</strong> A cada nível a partir do 2º, escolhe um poder de Guerreiro (inclui Golpe Pessoal) ou poder geral.</li>',
        '<li><strong>Durão (3º nível).</strong> Sempre que sofre dano, pode gastar 3 PM para reduzi-lo à metade.</li>',
        '<li><strong>Ataque Extra (6º nível).</strong> Ao usar a ação agredir, gasta 2 PM para fazer um ataque adicional (uma vez por rodada).</li>',
        '<li><strong>Campeão (20º nível).</strong> Dano de todos os ataques aumenta em um passo; ao acertar Ataque Especial ou Golpe Pessoal, recupera metade dos PM gastos.</li>',
        '</ul>',
        '<p><strong>Progressão:</strong> 1º Ataque especial +4; 2º–20º Poder de guerreiro; 3º Durão; 5º/9º/13º/17º Ataque especial +8/+12/+16/+20; 6º Ataque extra; 20º Campeão.</p>'
      ].join('')
    }),

    makeClassEntry({
      name: 'Inventor',
      page: 67,
      img: C('inventor'),
      pvPorNivel: 3,
      pmPorNivel: 4,
      niveis: 20,
      description: [
        '<p>Um ferreiro, alquimista ou engenhoqueiro, especializado em fabricar e utilizar itens superiores, mágicos, poções e engenhocas.</p>',
        '<p><strong>Atributo Principal:</strong> Inteligência</p>',
        '<p><strong>Pontos de Vida:</strong> 12 + Constituição no 1º nível; +3 PV + Constituição por nível seguinte.</p>',
        '<p><strong>Pontos de Mana:</strong> 4 PM por nível.</p>',
        '<p><strong>Perícias:</strong> Ofício (Int) e Vontade (Sab), mais 4 entre Conhecimento, Cura, Diplomacia, Fortitude, Iniciativa, Investigação, Luta, Misticismo, Ofício, Pilotagem, Percepção e Pontaria.</p>',
        '<p><strong>Proficiências:</strong> Nenhuma.</p>',
        '<h3>Habilidades de Classe</h3>',
        '<ul>',
        '<li><strong>Engenhosidade (1º nível).</strong> Ao fazer um teste de perícia (exceto ataque), gasta 2 PM para somar sua Inteligência no teste.</li>',
        '<li><strong>Protótipo (1º nível).</strong> Começa com 1 item superior ou 10 itens alquímicos, somando até T$ 500.</li>',
        '<li><strong>Fabricar Item Superior (2º nível).</strong> Recebe item superior de até T$ 2.000 e pode fabricar itens com 1 melhoria (2 no 5º, 3 no 8º, 4 no 11º).</li>',
        '<li><strong>Poder de Inventor (2º ao 20º nível).</strong> A cada nível a partir do 2º, escolhe um poder de Inventor ou poder geral.</li>',
        '<li><strong>Comerciante (3º nível).</strong> Pode vender itens 10% mais caro (não cumulativo com barganha).</li>',
        '<li><strong>Encontrar Fraqueza (7º nível).</strong> Ação de movimento e 2 PM: analisa objeto (ignora RD) ou inimigo de armadura/construto (+2 ataque) até o fim da cena.</li>',
        '<li><strong>Fabricar Item Mágico (9º nível).</strong> Recebe e fabrica item mágico menor (médio no 13º, maior no 17º).</li>',
        '<li><strong>Olho do Dragão (10º nível).</strong> Ação completa para identificar se um item é mágico, suas propriedades e uso.</li>',
        '<li><strong>Obra-Prima (20º nível).</strong> Fabrica um item lendário único (equivalente a 5 melhorias e 4 encantos, aprovado pelo mestre).</li>',
        '</ul>',
        '<p><strong>Progressão:</strong> 1º Engenhosidade, protótipo; 2º/5º/8º/11º Fabricar item superior (1/2/3/4 melhorias); 2º–20º Poder de inventor; 3º Comerciante; 7º Encontrar fraqueza; 9º/13º/17º Fabricar item mágico (menor/médio/maior); 10º Olho do dragão; 20º Obra-prima.</p>'
      ].join('')
    }),

    makeClassEntry({
      name: 'Ladino',
      page: 72,
      img: C('ladino'),
      pvPorNivel: 3,
      pmPorNivel: 4,
      niveis: 20,
      description: [
        '<p>Aventureiro cheio de truques, confiando mais em agilidade, furtividade e esperteza que em força bruta.</p>',
        '<p><strong>Atributo Principal:</strong> Destreza ou Inteligência</p>',
        '<p><strong>Pontos de Vida:</strong> 12 + Constituição no 1º nível; +3 PV + Constituição por nível seguinte.</p>',
        '<p><strong>Pontos de Mana:</strong> 4 PM por nível.</p>',
        '<p><strong>Perícias:</strong> Ladinagem (Des) e Reflexos (Des), mais 8 entre Acrobacia, Atletismo, Atuação, Cavalgar, Conhecimento, Diplomacia, Enganação, Furtividade, Iniciativa, Intimidação, Intuição, Investigação, Jogatina, Luta, Ofício, Percepção, Pilotagem e Pontaria.</p>',
        '<p><strong>Proficiências:</strong> Nenhuma.</p>',
        '<h3>Habilidades de Classe</h3>',
        '<ul>',
        '<li><strong>Ataque Furtivo (1º nível).</strong> Uma vez por rodada, causa +1d6 de dano extra em criatura desprevenida (corpo a corpo ou alcance curto) ou flanqueada (+1d6 a cada 2 níveis, até +10d6 no 19º).</li>',
        '<li><strong>Especialista (1º nível).</strong> Escolhe um número de perícias treinadas igual à sua Inteligência (mín. 1); pode gastar 1 PM para dobrar o bônus de treinamento (exceto ataques).</li>',
        '<li><strong>Evasão (2º nível).</strong> Não sofre dano ao passar em Reflexos para reduzir dano à metade (exige liberdade de movimentos).</li>',
        '<li><strong>Poder de Ladino (2º ao 20º nível).</strong> A cada nível a partir do 2º, escolhe um poder de Ladino ou poder geral.</li>',
        '<li><strong>Esquiva Sobrenatural (4º nível).</strong> Nunca fica surpreendido.</li>',
        '<li><strong>Olhos nas Costas (8º nível).</strong> Não pode ser flanqueado.</li>',
        '<li><strong>Evasão Aprimorada (10º nível).</strong> Zero dano se passar e metade se falhar em Reflexos para metade do dano.</li>',
        '<li><strong>A Pessoa Certa para o Trabalho (20º nível).</strong> Ao fazer Ataque Furtivo ou perícia da lista de ladino, gasta 5 PM para +10 no teste.</li>',
        '</ul>',
        '<p><strong>Progressão:</strong> 1º Ataque furtivo +1d6, especialista; 2º Evasão; 2º–20º Poder de ladino; 3º–19º (ímpares) Ataque furtivo +2d6 a +10d6; 4º Esquiva sobrenatural; 8º Olhos nas costas; 10º Evasão aprimorada; 20º A pessoa certa para o trabalho.</p>'
      ].join('')
    }),

    makeClassEntry({
      name: 'Lutador',
      page: 75,
      img: C('lutador'),
      pvPorNivel: 5,
      pmPorNivel: 3,
      niveis: 20,
      description: [
        '<p>Um especialista em combate desarmado rústico e durão, perseverante e resistente tanto nas arenas quanto nas ruas.</p>',
        '<p><strong>Atributo Principal:</strong> Força</p>',
        '<p><strong>Pontos de Vida:</strong> 20 + Constituição no 1º nível; +5 PV + Constituição por nível seguinte.</p>',
        '<p><strong>Pontos de Mana:</strong> 3 PM por nível.</p>',
        '<p><strong>Perícias:</strong> Fortitude (Con) e Luta (For), mais 4 entre Acrobacia, Adestramento, Atletismo, Enganação, Furtividade, Iniciativa, Intimidação, Ofício, Percepção, Pontaria e Reflexos.</p>',
        '<p><strong>Proficiências:</strong> Nenhuma.</p>',
        '<h3>Habilidades de Classe</h3>',
        '<ul>',
        '<li><strong>Briga (1º nível).</strong> Ataques desarmados causam 1d6 de dano (letal ou não letal sem penalidade) para criaturas Pequenas/Médias, evoluindo para 1d8 (5º), 1d10 (9º), 2d6 (13º), 2d8 (17º) e 2d10 (20º).</li>',
        '<li><strong>Golpe Relâmpago (1º nível).</strong> Ao usar a ação agredir com ataque desarmado, gasta 1 PM para realizar um ataque desarmado adicional.</li>',
        '<li><strong>Poder de Lutador (2º ao 20º nível).</strong> A cada nível a partir do 2º, escolhe um poder de Lutador ou poder geral.</li>',
        '<li><strong>Casca Grossa (3º nível).</strong> Soma Constituição na Defesa (limitado pelo nível, sem armadura pesada) e recebe +1 adicional na Defesa a cada 4 níveis (7º, 11º, 15º, 19º).</li>',
        '<li><strong>Golpe Cruel (5º nível).</strong> Margem de ameaça desarmada aumenta em +1.</li>',
        '<li><strong>Golpe Violento (9º nível).</strong> Multiplicador de crítico desarmado aumenta em +1.</li>',
        '<li><strong>Dono da Rua (20º nível).</strong> Dano desarmado sobe para 2d10; ao usar agredir desarmado, faz dois ataques em vez de um (podendo usar Golpe Relâmpago para um terceiro).</li>',
        '</ul>',
        '<p><strong>Progressão:</strong> 1º Briga (1d6), golpe relâmpago; 2º–20º Poder de lutador; 3º/7º/11º/15º/19º Casca grossa (Con a Con+4); 5º Briga (1d8), golpe cruel; 9º Briga (1d10), golpe violento; 13º/17º Briga (2d6/2d8); 20º Dono da rua (2d10).</p>'
      ].join('')
    }),

    makeClassEntry({
      name: 'Nobre',
      page: 78,
      img: C('nobre'),
      pvPorNivel: 4,
      pmPorNivel: 4,
      niveis: 20,
      description: [
        '<p>Um membro da alta sociedade cujas principais armas são as palavras, a liderança e o orgulho.</p>',
        '<p><strong>Atributo Principal:</strong> Carisma</p>',
        '<p><strong>Pontos de Vida:</strong> 16 + Constituição no 1º nível; +4 PV + Constituição por nível seguinte.</p>',
        '<p><strong>Pontos de Mana:</strong> 4 PM por nível.</p>',
        '<p><strong>Perícias:</strong> Diplomacia (Car) ou Intimidação (Car), Vontade (Sab), mais 4 entre Adestramento, Atuação, Cavalgar, Conhecimento, Diplomacia, Enganação, Fortitude, Guerra, Iniciativa, Intimidação, Intuição, Investigação, Jogatina, Luta, Nobreza, Ofício, Percepção e Pontaria.</p>',
        '<p><strong>Proficiências:</strong> Armas marciais, armaduras pesadas e escudos.</p>',
        '<h3>Habilidades de Classe</h3>',
        '<ul>',
        '<li><strong>Autoconfiança (1º nível).</strong> Usa Carisma em vez de Destreza na Defesa (exceto em armadura pesada).</li>',
        '<li><strong>Espólio (1º nível).</strong> Recebe um item a sua escolha com preço de até T$ 2.000.</li>',
        '<li><strong>Orgulho (1º nível).</strong> Em teste de perícia, gasta até Car PM para receber +2 no teste por PM gasto.</li>',
        '<li><strong>Palavras Afiadas (2º nível).</strong> Ação padrão e 1 PM: Diplomacia ou Intimidação oposto a Vontade (alcance curto) causa 2d6 de dano psíquico não letal (metade se perder; se reduzir a 0 PV, rende ou apavora). Aumenta para 4d6 (6º), 6d6 (10º), 8d6 (14º) e 10d6 (18º) pagando +1 PM por patamar.</li>',
        '<li><strong>Poder de Nobre (2º ao 20º nível).</strong> A cada nível a partir do 2º, escolhe um poder de Nobre ou poder geral.</li>',
        '<li><strong>Riqueza (3º nível).</strong> Uma vez por aventura, teste de Carisma + nível de nobre = TO recebidos.</li>',
        '<li><strong>Gritar Ordens (4º nível).</strong> Gasta até Car PM; aliados em alcance curto ganham o mesmo bônus em perícias até seu próximo turno.</li>',
        '<li><strong>Presença Aristocrática (5º nível).</strong> Ao ser alvo de ataque/efeito de criatura inteligente, gasta 2 PM (Vontade CD Car anula a ação; 1/cena por criatura).</li>',
        '<li><strong>Realeza (20º nível).</strong> +5 na CD de Presença Aristocrática; falha por 10+ ou queda a 0 PV por Palavras Afiadas faz o alvo lutar ao seu lado até o fim da cena.</li>',
        '</ul>',
        '<p><strong>Progressão:</strong> 1º Autoconfiança, espólio, orgulho; 2º Palavras afiadas (2d6); 2º–20º Poder de nobre; 3º Riqueza; 4º Gritar ordens; 5º Presença aristocrática; 6º/10º/14º/18º Palavras afiadas (4d6/6d6/8d6/10d6); 20º Realeza.</p>'
      ].join('')
    }),

    makeClassEntry({
      name: 'Paladino',
      page: 81,
      img: C('paladino'),
      pvPorNivel: 5,
      pmPorNivel: 3,
      niveis: 20,
      description: [
        '<p>Um campeão do bem e da ordem, o perfeito soldado dos deuses, que combina vigor marcial com bênçãos divinas.</p>',
        '<p><strong>Atributo Principal:</strong> Força e Carisma</p>',
        '<p><strong>Pontos de Vida:</strong> 20 + Constituição no 1º nível; +5 PV + Constituição por nível seguinte.</p>',
        '<p><strong>Pontos de Mana:</strong> 3 PM por nível (soma Carisma no total de PM no 1º nível via Abençoado).</p>',
        '<p><strong>Perícias:</strong> Luta (For) e Vontade (Sab), mais 2 entre Adestramento, Atletismo, Cavalgar, Cura, Diplomacia, Fortitude, Guerra, Iniciativa, Intuição, Nobreza, Percepção e Religião.</p>',
        '<p><strong>Proficiências:</strong> Armas marciais, armaduras pesadas e escudos.</p>',
        '<h3>Habilidades de Classe</h3>',
        '<ul>',
        '<li><strong>Abençoado (1º nível).</strong> Soma Carisma aos PM totais. Torna-se devoto de Azgher, Khalmyr, Lena, Lin-Wu, Marah, Tanna-Toh, Thyatis ou Valkaria (recebendo 2 poderes concedidos), ou paladino do bem (sem poderes concedidos nem Obrigações &amp; Restrições extras).</li>',
        '<li><strong>Código do Herói (1º nível).</strong> Sempre mantém a palavra e nunca recusa ajuda a inocentes; nunca mente, trapaceia ou rouba. Violar faz perder todos os PM até o dia seguinte.</li>',
        '<li><strong>Golpe Divino (1º nível).</strong> Em ataque corpo a corpo, gasta 2 PM para somar Carisma no ataque e +1d8 no dano (+1d8 por +1 PM nos níveis 5º, 9º, 13º, 17º).</li>',
        '<li><strong>Cura pelas Mãos (2º nível).</strong> Ação de movimento e 1 PM: cura 1d8+1 PV de luz (ou causa dano de luz em mortos-vivos, CD Car); +1d8+1 por +1 PM nos níveis 6º, 10º, 14º, 18º. A partir do 6º, +1 PM remove uma condição.</li>',
        '<li><strong>Poder de Paladino (2º ao 20º nível).</strong> A cada nível a partir do 2º, escolhe um poder de Paladino (inclui Julgamentos Divinos e Virtudes Paladinescas) ou poder geral.</li>',
        '<li><strong>Aura Sagrada (3º nível).</strong> 1 PM (sustentada): aura de 9m de raio; você e aliados dentro somam seu Carisma nos testes de resistência.</li>',
        '<li><strong>Bênção da Justiça (5º nível).</strong> Escolha <em>Égide Sagrada</em> (2 PM: você e aliados adjacentes somam Carisma na Defesa; no 11º pode gastar 5 PM para rerrolar resistência contra magia e refleti-la) ou <em>Montaria Sagrada</em> (2 PM: invoca parceiro veterano, mestre no 11º).</li>',
        '<li><strong>Vingador Sagrado (20º nível).</strong> Ação completa e 10 PM até o fim da cena: voo 18m, RD 20, Golpe Divino pela metade do custo e +2 dados de dano.</li>',
        '</ul>',
        '<p><strong>Progressão:</strong> 1º Abençoado, código do herói, golpe divino (+1d8); 2º Cura pelas mãos (1d8+1); 2º–20º Poder de paladino; 3º Aura sagrada; 5º Bênção da justiça; 5º/9º/13º/17º Golpe divino (+2d8 a +5d8); 6º/10º/14º/18º Cura pelas mãos (2d8+2 a 5d8+5); 20º Vingador sagrado.</p>'
      ].join('')
    })
  ];
}

function buildOrigens() {
  const oFx = (name, description, changes) => [
    buildActiveEffect({
      name,
      img: ICONS.origem,
      transfer: true,
      disabled: true,
      description,
      origin: name,
      changes
    })
  ];

  const O = (name, page, itens, beneficios, poderUnico, descPoderUnico, effects = []) => {
    const origemDesc = makePowerEntry({
      name: `Origem: ${name}`,
      tipo: 'geral',
      subtipo: 'geral',
      img: ICONS.origem,
      page,
      description: [
        `<p><strong>Itens:</strong> ${itens}</p>`,
        `<p><strong>Benefícios (perícias e poderes):</strong> ${beneficios}</p>`,
        `<p><strong>Poder Único Exclusivo:</strong> ${poderUnico} — <em>${descPoderUnico}</em></p>`
      ].join(''),
      effects: []
    });
    origemDesc.item.system.tags = ['Origem'];
    origemDesc.origemMeta = { nomeOrigem: name, poderUnico };

    const poderExclusivo = makePowerEntry({
      name: poderUnico,
      tipo: 'geral',
      subtipo: 'origem',
      img: ICONS.origem,
      page,
      requisitos: `Origem: ${name}`,
      description: `<p>${descPoderUnico}</p>`,
      effects
    });
    poderExclusivo.item.system.tags = ['Poder de Origem', name];

    return [origemDesc, poderExclusivo];
  };

  return [
    O(
      'Acólito',
      85,
      'Símbolo sagrado, traje de sacerdote.',
      'Cura, Religião, Vontade (perícias); Medicina, Membro da Igreja, Vontade de Ferro (poderes).',
      'Membro da Igreja',
      'Você consegue hospedagem confortável e informação em qualquer templo de sua divindade, para você e seus aliados.'
    ),
    O(
      'Amigo dos Animais',
      85,
      'Cão de caça, cavalo, pônei ou trobo (escolha um).',
      'Adestramento, Cavalgar (perícias); Amigo Especial (poder).',
      'Amigo Especial',
      'Você recebe +5 em testes de Adestramento com animais. Além disso, possui um animal de estimação que atua como parceiro fornecendo +2 em uma perícia a sua escolha (exceto Luta ou Pontaria e aprovada pelo mestre), sem contar no limite de parceiros.',
      oFx(
        'Amigo Especial (+5 Adestramento)',
        'Ative ao fazer testes de Adestramento com animais (+5). O parceiro animal também fornece +2 em uma perícia à escolha aprovada pelo mestre.',
        [{ key: 'system.pericias.ades.outros', mode: 2, value: '5' }]
      )
    ),
    O(
      'Amnésico',
      86,
      'Um ou mais itens (somando até T$ 500), aprovados pelo mestre, que podem ser uma pista misteriosa do seu passado.',
      'Em vez de dois benefícios de uma lista, você recebe uma perícia e um poder escolhidos pelo mestre e o poder Lembranças Graduais.',
      'Lembranças Graduais',
      'Durante suas aventuras, em momentos a critério do mestre, você pode fazer um teste de Sabedoria (CD 10) para reconhecer pessoas, criaturas ou lugares encontrados antes de perder a memória.'
    ),
    O(
      'Aristocrata',
      86,
      'Joia de família no valor de T$ 300, traje da corte.',
      'Diplomacia, Enganação, Nobreza (perícias); Comandar, Sangue Azul (poderes).',
      'Sangue Azul',
      'Você tem alguma influência política, suficiente para ser tratado com mais leniência pela guarda, conseguir uma audiência com o nobre local etc.'
    ),
    O(
      'Artesão',
      86,
      'Instrumentos de ofício (qualquer), um item que você possa fabricar de até T$ 50.',
      'Ofício, Vontade (perícias); Frutos do Trabalho, Sortudo (poderes).',
      'Frutos do Trabalho',
      'No início de cada aventura, você recebe até 5 itens gerais que possa fabricar num valor total de até T$ 50 (T$ 100 no patamar veterano, T$ 300 no campeão e T$ 500 no lenda).'
    ),
    O(
      'Artista',
      86,
      'Estojo de disfarces ou um instrumento musical a sua escolha.',
      'Atuação, Enganação (perícias); Atraente, Dom Artístico, Sortudo, Torcida (poderes).',
      'Dom Artístico',
      'Você recebe +2 em testes de Atuação e recebe o dobro de tibares em apresentações.',
      oFx(
        'Dom Artístico (+2 Atuação)',
        'Ative se escolher o poder único Dom Artístico (+2 em testes de Atuação; dobro de tibares em apresentações).',
        [{ key: 'system.pericias.atua.outros', mode: 2, value: '2' }]
      )
    ),
    O(
      'Assistente de Laboratório',
      87,
      'Instrumentos de Ofício (alquimista).',
      'Ofício (alquimista), Misticismo (perícias); Esse Cheiro..., Venefício, um poder da Tormenta a sua escolha (poderes).',
      'Esse Cheiro...',
      'Você recebe +2 em Fortitude e detecta automaticamente a presença (mas não a localização ou natureza) de itens alquímicos em alcance curto.',
      oFx(
        'Esse Cheiro... (+2 Fortitude)',
        'Ative se escolher o poder único Esse Cheiro... (+2 em Fortitude e detecção automática de itens alquímicos em alcance curto).',
        [{ key: 'system.pericias.fort.outros', mode: 2, value: '2' }]
      )
    ),
    O(
      'Batedor',
      88,
      'Barraca, equipamento de viagem, uma arma simples ou marcial de ataque à distância.',
      'Furtividade, Percepção, Sobrevivência (perícias); À Prova de Tudo, Estilo de Disparo, Sentidos Aguçados (poderes).',
      'À Prova de Tudo',
      'Você não sofre penalidade em deslocamento e Sobrevivência por clima ruim e por terreno difícil natural.'
    ),
    O(
      'Capanga',
      88,
      'Tatuagem ou outro adereço de sua gangue (+1 em Intimidação), uma arma simples corpo a corpo.',
      'Luta, Intimidação (perícias); Confissão, um poder de combate a sua escolha (poderes).',
      'Confissão',
      'Você pode usar Intimidação para interrogar sem custo e em um minuto (veja Investigação).'
    ),
    O(
      'Charlatão',
      88,
      'Estojo de disfarces, joia falsificada (valor aparente de T$ 100, sem valor real).',
      'Enganação, Jogatina (perícias); Alpinista Social, Aparência Inofensiva, Sortudo (poderes).',
      'Alpinista Social',
      'Você pode substituir testes de Diplomacia por testes de Enganação.'
    ),
    O(
      'Circense',
      89,
      'Três bolas coloridas para malabarismo (+1 em Atuação).',
      'Acrobacia, Atuação, Reflexos (perícias); Acrobático, Torcida, Truque de Mágica (poderes).',
      'Truque de Mágica',
      'Você pode lançar <em>Explosão de Chamas</em>, <em>Hipnotismo</em> e <em>Queda Suave</em>, mas apenas com o aprimoramento Truque. Esta não é uma habilidade mágica — os efeitos provêm de prestidigitação.'
    ),
    O(
      'Criminoso',
      89,
      'Estojo de disfarces ou gazua.',
      'Enganação, Furtividade, Ladinagem (perícias); Punguista, Venefício (poderes).',
      'Punguista',
      'Você pode fazer testes de Ladinagem para sustento (como a perícia Ofício), mas em apenas um dia. Se passar, recebe o dobro do dinheiro; se falhar, pode ter problemas com a lei (a critério do mestre).'
    ),
    O(
      'Curandeiro',
      89,
      'Bálsamo restaurador x2, maleta de medicamentos.',
      'Cura, Vontade (perícias); Medicina, Médico de Campo, Venefício (poderes).',
      'Médico de Campo',
      'Você soma sua Sabedoria aos PV restaurados por suas habilidades e itens mundanos de cura.'
    ),
    O(
      'Eremita',
      89,
      'Barraca, equipamento de viagem.',
      'Misticismo, Religião, Sobrevivência (perícias); Busca Interior, Lobo Solitário (poderes).',
      'Busca Interior',
      'Quando você e seus companheiros estão diante de um mistério, incapazes de prosseguir, você pode gastar 1 PM para meditar sozinho durante algum tempo e receber uma dica do mestre.'
    ),
    O(
      'Escravo',
      89,
      'Algemas, uma ferramenta pesada (mesmas estatísticas de uma maça).',
      'Atletismo, Fortitude, Furtividade (perícias); Desejo de Liberdade, Vitalidade (poderes).',
      'Desejo de Liberdade',
      'Você recebe +5 em testes contra a manobra agarrar e efeitos de movimento.',
      oFx(
        'Desejo de Liberdade (+5 vs agarrar / movimento)',
        'Ative ao fazer testes contra a manobra agarrar ou efeitos de movimento (+5). Aplique também a Reflexos/Fortitude caso exigido pelo efeito.',
        [
          { key: 'system.pericias.atle.outros', mode: 2, value: '5' },
          { key: 'system.pericias.acro.outros', mode: 2, value: '5' },
          { key: 'system.pericias.luta.outros', mode: 2, value: '5' }
        ]
      )
    ),
    O(
      'Estudioso',
      90,
      'Coleção de livros (+1 em Conhecimento, Guerra, Misticismo ou Nobreza, a sua escolha).',
      'Conhecimento, Guerra, Misticismo (perícias); Aparência Inofensiva, Palpite Fundamentado (poderes).',
      'Palpite Fundamentado',
      'Quando vai fazer um teste de perícia originalmente baseada em Inteligência ou Sabedoria, você pode gastar 2 PM para substituí-la por Conhecimento.'
    ),
    O(
      'Fazendeiro',
      90,
      'Carroça, uma ferramenta agrícola (mesmas estatísticas de uma lança), 10 rações de viagem, um animal não combativo (como uma galinha, porco ou ovelha).',
      'Adestramento, Cavalgar, Ofício (fazendeiro), Sobrevivência (perícias); Água no Feijão, Ginete (poderes).',
      'Água no Feijão',
      'Você não sofre a penalidade de –5 e não gasta matéria-prima adicional para fabricar pratos para cinco pessoas.'
    ),
    O(
      'Forasteiro',
      90,
      'Equipamento de viagem, instrumento musical exótico (+1 em uma perícia de Carisma aprovada pelo mestre), traje estrangeiro.',
      'Cavalgar, Pilotagem, Sobrevivência (perícias); Cultura Exótica, Lobo Solitário (poderes).',
      'Cultura Exótica',
      'Quando vai fazer um teste de perícia que requer treinamento, você pode gastar 1 PM para ignorar esse requerimento para esse teste.'
    ),
    O(
      'Gladiador',
      90,
      'Uma arma marcial ou exótica, um item sem valor recebido de um admirador.',
      'Atuação, Luta (perícias); Atraente, Pão e Circo, Torcida, um poder de combate a sua escolha (poderes).',
      'Pão e Circo',
      'Você pode escolher causar dano não letal sem sofrer a penalidade de –5.'
    ),
    O(
      'Guarda',
      91,
      'Apito, insígnia da milícia, uma arma marcial.',
      'Investigação, Luta, Percepção (perícias); Detetive, Investigador, um poder de combate a sua escolha (poderes).',
      'Detetive',
      'Você pode gastar 1 PM para substituir testes de Percepção e Intuição por testes de Investigação até o fim da cena.'
    ),
    O(
      'Herdeiro',
      91,
      'Um símbolo de sua herança (como um anel de sinete ou manto cerimonial).',
      'Misticismo, Nobreza, Ofício (perícias); Comandar, Herança (poderes).',
      'Herança',
      'Você herdou um item de preço de até T$ 1.000. Você pode escolher este poder duas vezes, para um item de até T$ 2.000.'
    ),
    O(
      'Herói Camponês',
      91,
      'Instrumentos de ofício ou uma arma simples, traje de plebeu.',
      'Adestramento, Ofício (perícias); Coração Heroico, Sortudo, Surto Heroico, Torcida (poderes).',
      'Coração Heroico',
      'Você recebe +3 pontos de mana. Quando atinge um novo patamar (no 5º, 11º e 17º níveis), recebe +3 PM.',
      oFx(
        'Coração Heroico (+3 PM por patamar)',
        'Ative se escolher o poder único Coração Heroico (+3 PM no 1º nível e +3 PM adicionais no 5º, 11º e 17º níveis).',
        [{ key: 'system.attributes.pm.bonus.total', mode: 2, value: '3 + 3 * floor((@nivel + 1) / 6)' }]
      )
    ),
    O(
      'Marujo',
      92,
      'T$ 2d6 (seu último salário), corda.',
      'Atletismo, Jogatina, Pilotagem (perícias); Acrobático, Passagem de Navio (poderes).',
      'Passagem de Navio',
      'Você consegue transporte marítimo para você e seus aliados, sem custos, desde que todos paguem com trabalho (passar em pelo menos um teste de perícia adequado durante a viagem).'
    ),
    O(
      'Mateiro',
      92,
      'Arco curto, barraca, equipamento de viagem, 20 flechas.',
      'Atletismo, Furtividade, Sobrevivência (perícias); Lobo Solitário, Sentidos Aguçados, Vendedor de Carcaças (poderes).',
      'Vendedor de Carcaças',
      'Você pode extrair recursos de criaturas em um minuto, em vez de uma hora, e recebe +5 no teste.',
      oFx(
        'Vendedor de Carcaças (+5 extrair recursos)',
        'Ative ao fazer testes de Sobrevivência para extrair recursos de criaturas (+5; tempo reduzido para 1 minuto).',
        [{ key: 'system.pericias.sobr.outros', mode: 2, value: '5' }]
      )
    ),
    O(
      'Membro de Guilda',
      92,
      'Gazua ou instrumentos de ofício.',
      'Diplomacia, Enganação, Misticismo, Ofício (perícias); Foco em Perícia, Rede de Contatos (poderes).',
      'Rede de Contatos',
      'Graças à influência de sua guilda, você pode usar Diplomacia para interrogar sem custo e em um minuto (veja Investigação).'
    ),
    O(
      'Mercador',
      93,
      'Carroça, trobo, mercadorias para vender no valor de T$ 100.',
      'Diplomacia, Intuição, Ofício (perícias); Negociação, Proficiência, Sortudo (poderes).',
      'Negociação',
      'Você pode vender itens 10% mais caro (não cumulativo com barganha).'
    ),
    O(
      'Minerador',
      93,
      'Gemas preciosas no valor de T$ 100, picareta.',
      'Atletismo, Fortitude, Ofício (minerador) (perícias); Ataque Poderoso, Escavador, Sentidos Aguçados (poderes).',
      'Escavador',
      'Você se torna proficiente em picaretas, causa +1 de dano com elas e não é afetado por terreno difícil em masmorras e subterrâneos.',
      oFx(
        'Escavador (+1 dano com picaretas)',
        'Ative ao atacar com picaretas (+1 de dano corpo a corpo).',
        [{ key: 'system.modificadores.dano.cac', mode: 2, value: '1' }]
      )
    ),
    O(
      'Nômade',
      93,
      'Bordão, equipamento de viagem.',
      'Cavalgar, Pilotagem, Sobrevivência (perícias); Lobo Solitário, Mochileiro, Sentidos Aguçados (poderes).',
      'Mochileiro',
      'Seu limite de carga aumenta em 5 espaços.',
      oFx(
        'Mochileiro (+5 espaços de carga)',
        'Ative se escolher o poder único Mochileiro (+5 espaços no limite de carga).',
        [{ key: 'system.attributes.carga.bonus', mode: 2, value: '5' }]
      )
    ),
    O(
      'Pivete',
      93,
      'Gazua, traje de plebeu, um animal urbano (como um cão, gato, rato ou pombo).',
      'Furtividade, Iniciativa, Ladinagem (perícias); Acrobático, Aparência Inofensiva, Quebra-Galho (poderes).',
      'Quebra-Galho',
      'Em cidades ou metrópoles, você pode comprar qualquer item mundano não superior por metade do preço normal. Esses itens não podem ser matérias-primas e não podem ser revendidos.'
    ),
    O(
      'Refugiado',
      93,
      'Um item estrangeiro de até T$ 100.',
      'Fortitude, Reflexos, Vontade (perícias); Estoico, Vontade de Ferro (poderes).',
      'Estoico',
      'Sua condição de descanso é uma categoria acima do padrão pela situação (normal em condições ruins, confortável em condições normais e luxuosa em condições confortáveis ou melhores).'
    ),
    O(
      'Seguidor',
      94,
      'Um item recebido de seu mestre de até T$ 100.',
      'Adestramento, Ofício (perícias); Antigo Mestre, Proficiência, Surto Heroico (poderes).',
      'Antigo Mestre',
      'Uma vez por aventura, o herói que você costumava servir surge para ajudá-lo por uma cena. Ele é um parceiro mestre de um tipo a sua escolha (definido ao obter este poder) que não conta em seu limite de aliados.'
    ),
    O(
      'Selvagem',
      94,
      'Uma arma simples, um pequeno animal de estimação como um pássaro ou esquilo.',
      'Percepção, Reflexos, Sobrevivência (perícias); Lobo Solitário, Vida Rústica, Vitalidade (poderes).',
      'Vida Rústica',
      'Você é imune a efeitos prejudiciais de itens ingeríveis e consegue descansar nos lugares mais desconfortáveis (mesmo ao relento, sua recuperação de PV e PM nunca é inferior a seu próprio nível).'
    ),
    O(
      'Soldado',
      94,
      'Uma arma marcial, um uniforme militar, uma insígnia de seu exército.',
      'Fortitude, Guerra, Luta, Pontaria (perícias); Influência Militar, um poder de combate a sua escolha (poderes).',
      'Influência Militar',
      'Onde houver acampamentos ou bases militares, você pode conseguir hospedagem e informações para você e seus aliados.'
    ),
    O(
      'Taverneiro',
      94,
      'Rolo de macarrão ou martelo de carne (mesmas estatísticas de uma clava), uma panela, um avental, uma caneca e um pano sujo.',
      'Diplomacia, Jogatina, Ofício (cozinheiro) (perícias); Gororoba, Proficiência, Vitalidade (poderes).',
      'Gororoba',
      'Você não sofre a penalidade de –5 para fabricar um prato especial adicional.'
    ),
    O(
      'Trabalhador',
      95,
      'Uma ferramenta pesada (mesmas estatísticas de uma maça ou lança, a sua escolha).',
      'Atletismo, Fortitude (perícias); Atlético, Esforçado (poderes).',
      'Esforçado',
      'Você recebe um bônus de +2 em todos os testes de perícias estendidos (incluindo perigos complexos).',
      oFx(
        'Esforçado (+2 testes estendidos)',
        'Ative durante testes de perícias estendidos ou perigos complexos (+2 em todas as perícias).',
        [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '2' }]
      )
    )
  ];
}

module.exports = function buildRacasClassesOrigens() {
  const entries = [...buildRacas(), ...buildClasses(), ...buildOrigens().flat()];
  // buildItem aplica fallback `<p>${name}</p>` quando chatFlavor é vazio;
  // garante chatFlavor vazio em itens de regra standalone sem editar helpers.js.
  for (const e of entries) {
    if (e.item && e.item.system) e.item.system.chatFlavor = '';
  }
  return entries;
};
