/**
 * Diário completo e auto-suficiente — A Voz das Marés (PUB-VOZ-DAS-MARES)
 *
 * Contém 100% da aventura (narrações, segredos do Mestre em <section class="secret">,
 * testes/CDs, diálogos, tabelas, perigos complexos, loot, epílogo e ganchos) +
 * links @UUID clicáveis para TODOS os 9 atores, 20 itens, 3 tabelas e 1 macro.
 */

const READ = (txt) => `<blockquote style="background:#f4efe6;border-left:5px solid #800000;padding:10px 14px;margin:10px 0;font-style:italic;color:#2c1d13;">${txt}</blockquote>`;
const GM = (title, txt) => `<section class="secret" style="background:#eef4ec;border-left:5px solid #006400;padding:10px 14px;margin:10px 0;"><p><strong>🔒 Nota do Mestre — ${title}:</strong> ${txt}</p></section>`;

function buildVozDasMaresJournal() {
  return [
    {
      name: 'A Voz das Marés — Guia Completo da Aventura',
      pages: [
        {
          name: '01. Visão Geral & Preparação',
          content: `
<h1>A Voz das Marés — Kit Introdutório de Tormenta20</h1>
<p><strong>Nível recomendado:</strong> 1º nível (sobe para o 2º nível ao final da Parte 1) · <strong>Fonte:</strong> <em>A Voz das Marés</em> (Jun/2023).</p>
<p>Este diário substitui integralmente o PDF durante a sessão: todas as narrações, CDs, diálogos, segredos do Mestre, criaturas, itens, tabelas e a macro rastreadora estão linkados diretamente abaixo.</p>

<h2>Resumo da Aventura</h2>
<p>Tudo começa na cidade portuária de <strong>Nova Malpetrim</strong>, com uma corriqueira briga de taverna. Os personagens escapam da guarda local e são abordados por um sujeito misterioso — <strong>Takifugo</strong> — que os contrata para recuperar uma relíquia nas ruínas quase submersas da <strong>Velha Malpetrim</strong>. Lá enfrentam bandidos, mortos-vivos, armadilhas, um caranguejo gigante curioso e a fiel devota de Oceano, {{actor:Nerites}}.</p>

<h2>Ferramentas Rápidas da Sessão</h2>
<ul>
  <li><strong>Macro Rastreadora (Sala de Mangue &amp; Ar Molhado):</strong> {{macro:Rastreador: Teste Estendido, Sala de Mangue & Ar Molhado (A Voz das Marés)|Abrir Rastreador da Aventura}}</li>
  <li><strong>Tabelas de Rolagem:</strong> {{table:Tabela 1-1: Encontros no Caminho (A Voz das Marés)|Tabela 1-1: Encontros no Caminho}} · {{table:Tabela 1-2: Eventos Estranhos (A Voz das Marés)|Tabela 1-2: Eventos Estranhos}} · {{table:Tabela 2-1: Recompensas da Casa (A Voz das Marés)|Tabela 2-1: Recompensas da Casa}}</li>
</ul>

<h2>Dicas para o Mestre (Sessão Zero)</h2>
<ul>
  <li><strong>Contrato Social:</strong> Combine duração das sessões, ausências e temas que o grupo prefere evitar.</li>
  <li><strong>Clima &amp; Tom:</strong> Alinhe se a mesa será mais leve ou imersiva e o nível de detalhe em cenas violentas.</li>
  <li><strong>Time Cooperativo:</strong> Lembre que os PJs formam um grupo com objetivos comuns; incentive habilidades complementares.</li>
  <li><strong>Heróis sim, protegidos não:</strong> Ações têm consequências; fugir e descansar entre cenas são opções válidas.</li>
  <li><strong>Narrações:</strong> Os blocos em destaque com borda grená podem ser lidos em voz alta (ou parafraseados). As caixas verdes (<em>secret</em>) ficam ocultas para jogadores no Foundry.</li>
</ul>

<h2>Subindo de Nível (Final da Parte 1)</h2>
<p>Ao chegarem à casa azul e descansarem no telhado, os personagens alcançam o <strong>2º nível</strong>: recebem PV e PM adicionais da classe, <strong>+1 em todas as perícias</strong> (nível par) e uma ou mais habilidades conforme a classe.</p>`
        },
        {
          name: '02. Parte 1 — Cena 1: Recepção Calorosa',
          content: `
<h1>Parte 1: Ardidos como Pimenta</h1>
<h2>Cena 1: Recepção Calorosa (Taverna O Polvo Canhoto)</h2>
<p>Nova Malpetrim ergue-se em camadas sobre formações rochosas na costa do Mar Negro, construída pelos sobreviventes do maremoto causado pela queda da Flecha de Fogo.</p>

${READ(`Nova Malpetrim. Cidade portuária nascida das ruínas de sua antiga versão, tão vibrante, movimentada e cheia de gente faminta por glória e riquezas quanto ela. Vocês são aventureiros iniciantes nos primeiros passos de suas carreiras. Atraídos à cidade pela promessa de oportunidades e aventuras, acabaram se reunindo na taverna O Polvo Canhoto. É um estabelecimento acolhedor, com mesas cada vez mais cheias. O vozerio dos convivas se mistura ao bater de canecas e um sem número de odores diferentes, do rum fluindo às especiarias da comida recém-feita, invadem suas narinas.<br/><br/>O taverneiro, um homem grande e bonachão chamado Mighel, tenta dar conta de pratos e mais pratos enquanto o salão enche. Afinal, há um evento especial marcado para hoje: um concurso de pratos apimentados!`)}

<p><em>Encoraje os jogadores a apresentarem seus personagens e motivações antes de prosseguir.</em></p>

${READ(`“Venham, todos! Aproximem-se, se forem fortes! Quem vai aguentar a pimenta mais ardida de Nova Malpetrim? Basta uma pitada dessa dedo-de-fada para fazer qualquer um revirar em seu assento e beber toda a água do Mar Negro! Aquela pessoa que se provar resistente às minhas pimentas leva uma recompensa de cinquenta tibares! Sentem-se e participem!”`)}

<h3>Concurso de Pratos Apimentados (Prêmio: T$ 50)</h3>
<p>Mighel inventou o concurso para afastar minotauros, mas o tiro saiu pela culatra. Cada participante faz um teste de <strong>Fortitude</strong> para cada prato:</p>
<table>
  <thead><tr><th>Rodada</th><th>Prato</th><th>CD (Fortitude)</th></tr></thead>
  <tbody>
    <tr><td>1º prato</td><td>Camarão ao molho de pimenta do Reinado</td><td><strong>CD 12</strong></td></tr>
    <tr><td>2º prato</td><td>Ostra no caldo de pimenta-de-cheiro</td><td><strong>CD 15</strong></td></tr>
    <tr><td>3º prato</td><td>Champom (macarrão apimentado com frutos do mar)</td><td><strong>CD 17</strong></td></tr>
    <tr><td>Desempate</td><td>Nova rodada de champom entre os empatados</td><td><strong>+1 na CD por prato extra</strong></td></tr>
  </tbody>
</table>
<ul>
  <li><strong>1ª falha:</strong> o personagem fica <em>frustrado</em> até o fim da cena.</li>
  <li><strong>2ª falha:</strong> precisa correr à latrina e é <strong>desqualificado</strong>.</li>
  <li><strong>Vencedor:</strong> recebe uma bolsa com <strong>T$ 50</strong> das mãos de Mighel.</li>
</ul>

<h3>Briga de Taverna</h3>
<p>Após o concurso, um hynne solitário treme num canto. Quatro minotauros mal-encarados irrompem na taverna; o líder de bandana o agarra pelo colarinho:</p>
${READ(`“Quer dizer que era aqui que você ia arrumar o dinheiro que você deve pra gente?” — O hynne aponta para vocês: “Eles tão com o dinheiro! Tá com eles!” — e foge pela porta.<br/><br/>O minotauro estala os punhos: “A gente se acerta com ele depois. Mas vocês… vocês têm algo que é nosso!”`)}

<ul>
  <li><strong>Combate (aquecimento):</strong> 4× {{actor:Minotauro Agiota}} (ND 1/4 cada).</li>
  <li><strong>Ao final do combate (vencendo ou perdendo):</strong> o hynne volta escoltado por guardas armados e alguém grita: <em>“Corre, que a guarda vem aí!”</em>.</li>
</ul>`
        },
        {
          name: '03. Parte 1 — Cena 2: Takifugo & A Guarda',
          content: `
<h1>Parte 1 — Cena 2: Contatos Imediatos de Réu Primário</h1>
<h2>Fuga da Guarda</h2>
<p>Os guardas de Malpetrim não distinguem arruaceiros de aventureiros na hora da briga.</p>
<ul>
  <li><strong>Perseguição (se fugirem):</strong> cada PJ faz <strong>3 testes de Atletismo (CD 12)</strong>. Com <strong>2 sucessos</strong> (ou um 20 natural), escapa na multidão do mercado. Um PJ com 3 sucessos pode <em>emprestar</em> 1 sucesso a um aliado.</li>
  <li><strong>Se forem capturados ou se renderem:</strong> um sujeito encapuzado os liberta afirmando que “estão com ele” e os aborda num beco próximo ao quartel.</li>
</ul>

<h2>Encontro com Takifugo</h2>
${READ(`“Ora, ora. Parece que temos novatos na cidade, hehe. Querem ajuda com os guardas?”<br/><br/>O estranho revela um elfo-do-mar corpulento, de pele azulada. Ele infla como um baiacu, brotando espinhos da barriga e ombros — os guardas fogem apavorados. Ele volta ao normal e sorri: “Agora podemos falar de negócios, sim? Venham comigo, por gentileza.”<br/><br/>“Meu nome é Takifugo. Uma relíquia de família sumiu durante o desastre que atingiu a Velha Malpetrim. Meu pai, Oceano o tenha, ia me descamar se soubesse que eu a perdi. Preciso que vocês a encontrem e retornem para mim!”`)}

${GM('A Verdade sobre Takifugo', 'Teste de <strong>Intuição (CD 18)</strong> revela apenas que ele parece paranoico e reservado. Na verdade, o colar ({{item:A Voz das Marés (Colar de Pérolas)}}) foi roubado de um templo de Oceano pelo pai de Takifugo. Ele tem pressa porque elfos-do-mar daquele templo chegaram às ruínas. Se os PJs investigarem a cidade: <strong>Investigação (CD 20)</strong> descobre que Takifugo é capanga de <em>Deenar</em> (líder bandido das ruínas); outro teste de <strong>Investigação (CD 20)</strong> revela que o colar é um símbolo sagrado de Oceano.')}

<h3>Perguntas &amp; Respostas de Takifugo</h3>
<ul>
  <li><strong>O que precisamos pegar?</strong> “Um pequeno cordão de pérolas que pertencia ao meu pai.”</li>
  <li><strong>Como conseguiu o colar?</strong> “O velho era aventureiro… as ondas levaram seu navio, e só sobrou seu colar.”</li>
  <li><strong>Qual ruína devemos entrar?</strong> “Tenho as direções. Pode ser que alguns elfos-do-mar estejam por lá… não mencionem meu nome, ou o colar!”</li>
  <li><strong>Você vem com a gente?</strong> “Vou indicar o caminho a partir da saída de Nova Malpetrim, mas o serviço é todo de vocês.”</li>
  <li><strong>Quanto vai pagar?</strong> “<strong>T$ 400</strong> pelo colar… e todo o tesouro extra que encontrarem lá é seu.”</li>
  <li><strong>Se confrontado sobre Deenar:</strong> “Pois é, agora vocês sabem porque eu não posso aparecer por lá. Mas meu pedido ainda é genuíno e vou pagar bem pela joia.”</li>
</ul>

<h3>Itens Entregues por Takifugo</h3>
<ul>
  <li>1× {{item:Óleo de Baleia}} para cada PJ (aplicar com ação padrão na arma/munição ignora penalidades de combate submerso até o fim da cena).</li>
  <li>Uma <strong>chave dourada</strong> (entregue ao PJ mais forte — abre a caixa de joias na descrição de Takifugo).</li>
</ul>`
        },
        {
          name: '04. Parte 1 — Cena 3: Caminhos da Velha Malpetrim',
          content: `
<h1>Parte 1 — Cena 3: Caminhos da Velha Malpetrim</h1>
${READ(`“Sigam para o norte até encontrar uma casa de alvenaria azul. A fundação era firme, duvido que tenha caído. A caixa de joias do coroa costumava ficar na sala de estar. É o maior aposento. Mas fiquem espertos no caminho, senão… vão dormir com os peixes.”`)}

<h2>Teste Estendido de Travessia</h2>
<ul>
  <li><strong>Perícia:</strong> Sobrevivência <strong>CD 15</strong> · <strong>5 sucessos</strong> antes de <strong>3 falhas</strong>.</li>
  <li><strong>Falha total (3 falhas):</strong> a noite cai; os PJs descartam os sucessos e reiniciam no dia seguinte. Seguir no escuro sem dormir exige <strong>Fortitude (CD 15)</strong> ou ficam <em>fatigados</em> até dormirem 8 horas.</li>
  <li><strong>Encontros:</strong> a cada <strong>2 testes</strong> de Sobrevivência, role na {{table:Tabela 1-1: Encontros no Caminho (A Voz das Marés)|Tabela 1-1 (1d6)}}!</li>
</ul>

<h2>Encontros da Tabela 1-1</h2>
<ol>
  <li><strong>Dinossauros Foragidos:</strong> [[/r 1d4+1]] {{actor:Gali-gali}} famintos (fogem se perderem metade dos PV). Cada gali-gali recapturado e devolvido ao porto rende <strong>T$ 25</strong>.</li>
  <li><strong>Patrulha Kobold:</strong> 2× {{actor:Kobold Patrulheiro}} escondidos (<strong>Percepção CD 14</strong> nota). Tentam capturar vivo o PJ com menor Constituição; se um morrer, o outro foge. <em>Saque:</em> [[/r 2d10]] T$ e 2× {{item:Essência de Mana}}.</li>
  <li><strong>Capangas de Deenar:</strong> 4× {{actor:Capanga de Deenar}} inamistosos. <strong>Diplomacia oposta à Vontade</strong> permite passar pagando <strong>T$ 10 por cabeça</strong> (sucesso por 10+ evita cobrança). <em>Saque se derrotados:</em> {{item:Braceletes de Ouro}} (T$ 25), {{item:Lança Certeira}} e 2× {{item:Poção de Curar Ferimentos (2d8+2 PV)}}.</li>
  <li><strong>O Fantasma do Macaco Caolho:</strong> placa da antiga estalagem. Quem decidir “brincar com a sorte” rola na {{table:Tabela 1-2: Eventos Estranhos (A Voz das Marés)|Tabela 1-2 (1d6)}}:
    <ul>
      <li><strong>1–2:</strong> [[/r 1d6+1]] T$ desaparecem da bolsa.</li>
      <li><strong>3–4:</strong> Nada acontece.</li>
      <li><strong>5:</strong> Encontra [[/r 1d4]] {{item:Essência de Mana}} e [[/r 1d6]] {{item:Bálsamo Restaurador}}.</li>
      <li><strong>6:</strong> Encontra um {{item:Dado de Nimb (Seis Faces)}} (+2 em 1 teste; –2 para devotos de Khalmyr e paladinos).</li>
    </ul>
  </li>
  <li><strong>Desabamentos:</strong> <strong>Percepção (CD 15)</strong> dá 1 rodada para evitar (Atletismo ou Acrobacia <strong>CD 17</strong>). Se ninguém notar, todos sofrem [[/r 2d6]] dano de impacto (<strong>Reflexos CD 18</strong> reduz à metade).</li>
  <li><strong>Nada? Nada:</strong> onda súbita — <strong>Reflexos (CD 20)</strong>. Se metade falhar, são engolidos para uma área de <em>Ar Molhado</em>; o próximo encontro ocorre debaixo d'água.</li>
</ol>

<h2>Regras de Ar Molhado (Submerso)</h2>
<ul>
  <li>Seres terrestres respiram e falam normalmente sob a água.</li>
  <li><strong>Magias de fogo</strong> não surtem efeito (mas gastam PM normalmente).</li>
  <li>Sem natação: <strong>–2 em ataques</strong>, <strong>–5 em Percepção</strong>, só se move com Atletismo (nadar).</li>
  <li><strong>Armas:</strong> corte e impacto causam <strong>metade do dano</strong>; ataques à distância são proibidos (exceto bestas, redes e arremesso de perfuração). {{item:Óleo de Baleia}} anula essas penalidades por 1 cena.</li>
  <li>Alvos submersos recebem <strong>camuflagem leve e cobertura leve</strong> contra atacantes fora d'água.</li>
</ul>

<h2>Final da Parte 1 — Descanso no Telhado</h2>
<p>Ao concluir os 5 sucessos, os PJs alcançam o telhado seco da grande casa de alvenaria azul. É um local seguro para acampar, recuperar recursos e <strong>subir para o 2º nível</strong>!</p>`
        },
        {
          name: '05. Parte 2 — Áreas 1 a 3',
          content: `
<h1>Parte 2: Jornada à Velha Malpetrim</h1>
<p><em>Cada sala conta como uma cena para efeitos e habilidades.</em></p>
${READ(`É um novo dia. Vocês são acordados pelo chiado das gaivotas e o suave bater das ondas contra as construções que se projetam acima da água. Daqui de cima, conseguem identificar a casa azul em meio às ruínas — paredes decoradas com azulejos e conchas em tons de índigo, ciano e turquesa, desgastados pela maré. A entrada principal está selada por um deslizamento, mas há um grande buraco numa parede lateral.`)}

<h2>Área 1 — Entrada</h2>
<ul>
  <li><strong>Criaturas:</strong> 2× {{actor:Seguidor de Nerites}}.</li>
  <li><strong>Furtividade:</strong> aproximar-se sem ser visto exige <strong>Furtividade oposta à Percepção</strong> dos elfos (surpreendidos na 1ª rodada).</li>
  <li><strong>Tática:</strong> no 1º turno, um elfo grita <em>“Intrusos! Avise a Nerites!”</em> e o outro corre pela passagem submersa ligando as Áreas 3 e 6. Se escapar, reforça a Área 6!</li>
  <li><strong>Tesouro:</strong> <strong>Investigação (CD 18)</strong> revela 1 rolagem na {{table:Tabela 2-1: Recompensas da Casa (A Voz das Marés)|Tabela 2-1}}.</li>
</ul>

<h2>Área 2 — Salão de Entrada</h2>
<p>Acesso livre à latrina (Área 2.1). Para seguir à Área 3, o grupo precisa atravessar o perigo complexo {{actor:Sala de Mangue (Perigo Complexo ND 1)}} (use a macro: {{macro:Rastreador: Teste Estendido, Sala de Mangue & Ar Molhado (A Voz das Marés)|Abrir Rastreador}}).</p>
<ul>
  <li><strong>Objetivo:</strong> cada PJ deve acumular <strong>3 sucessos</strong>.</li>
  <li><strong>Falhas:</strong> cada falha afunda o PJ no lamaçal. Com 3 falhas: <strong>Vontade (CD 14)</strong> ou fica <em>abalado</em>. Com 4 falhas: não se move sozinho e precisa de ajuda.</li>
  <li><strong>Correr (Atletismo CD 15):</strong> sucesso por 10+ ou 20 natural = 2 sucessos.</li>
  <li><strong>Equilibrar-se (Acrobacia CD 13):</strong> sucesso por 10+ ou 20 natural = 2 sucessos.</li>
  <li><strong>Procurar Rota (Percepção CD 15):</strong> +5 em correr e equilibrar-se; falha faz afundar.</li>
  <li><strong>Puxar Outro (Atletismo CD 20):</strong> 1 sucesso para ambos (+5 com corda/vara de 3m); falha afunda ambos.</li>
</ul>

<h2>Área 2.1 — Casa de Banho</h2>
<ul>
  <li><strong>Criatura:</strong> 1× {{actor:Lacedon Lacerado}} sai da latrina (sempre <em>caído</em> — já contabilizado na ficha; mordida causa <em>Paralisia</em> Fort CD 13 por [[/r 1d4]] rodadas).</li>
  <li><strong>Tesouro:</strong> 1 rolagem na {{table:Tabela 2-1: Recompensas da Casa (A Voz das Marés)|Tabela 2-1}} no fundo da latrina.</li>
</ul>

<h2>Área 3 — Cozinha (Parcialmente Inundada)</h2>
<p>Terreno difícil para criaturas sem deslocamento de natação.</p>
<ul>
  <li><strong>Criatura:</strong> 1× {{actor:Canceronte Filhote}} se alimentando. <strong>Não ataca a menos que seja agredido!</strong> Se perder mais da metade dos PV, foge pelo buraco na parede.</li>
  <li><strong>Tesouro:</strong> 1 rolagem na {{table:Tabela 2-1: Recompensas da Casa (A Voz das Marés)|Tabela 2-1}} nos restos mortais.</li>
  <li><strong>Molho de chaves (parede oposta):</strong> contém a <strong>chave da Área 5</strong>.</li>
  <li><strong>Túnel oculto (canto nordeste):</strong> <strong>Investigação (CD 15)</strong> revela a passagem submersa direta para a Área 6.</li>
</ul>`
        },
        {
          name: '06. Parte 2 — Áreas 4 a 6',
          content: `
<h1>Parte 2 — Áreas 4 a 6</h1>

<h2>Área 4 — Quarto</h2>
<ul>
  <li><strong>Armários:</strong> <strong>Investigação (CD 17)</strong> encontra 1 tesouro na {{table:Tabela 2-1: Recompensas da Casa (A Voz das Marés)|Tabela 2-1}} (único, independente da quantidade de testes).</li>
  <li><strong>Baú aos pés da cama:</strong> trancado (<strong>Força ou Ladinagem CD 20</strong>). Contém <strong>4× {{item:Poção de Curar Ferimentos (2d8+2 PV)}}</strong> e <strong>[[/r 1d4+1]]× {{item:Essência de Mana}}</strong>.</li>
</ul>

<h2>Área 5 — Corredor Eletrizante</h2>
<ul>
  <li><strong>Porta reforçada:</strong> trancada (<strong>Força ou Ladinagem CD 25</strong>) ou aberta com a chave da Área 3.</li>
  <li><strong>Enguias Elétricas:</strong> <strong>Percepção ou Sobrevivência (CD 13)</strong> revela as enguias na água antes de entrar.</li>
  <li><strong>Travessia pelos caixotes:</strong> teste estendido de <strong>Acrobacia ou Atletismo (CD 15, 3 sucessos)</strong>. Cada falha causa [[/r 1d6]] dano de eletricidade; 3 falhas obrigam a recomeçar.</li>
  <li><strong>Atravessar direto pela água:</strong> sofre [[/r 6d6]] dano de eletricidade no total.</li>
</ul>

<h2>Área 6 — Templo Improvisado</h2>
<p>Sala grande com água salgada até a cintura (terreno difícil para quem não tem natação). Os elfos estão a 12m da entrada (alertados se o mensageiro da Área 1 escapou).</p>
${READ(`“Vocês chegaram longe demais, invasores do mundo seco. Partam agora ou sofrerão a ira do próprio Oceano, através de sua fiel serva, Nerites!”`)}
<ul>
  <li><strong>Criaturas:</strong> {{actor:Nerites}} (ND 2) e <strong>4× {{actor:Seguidor de Nerites}}</strong> (+1 se fugiu da Área 1).</li>
  <li><strong>Táticas:</strong> os seguidores mantêm distância atacando com suas lanças enquanto Nerites segura a linha de frente. Ela se importa com sua congregação: <strong>se os outros elfos forem derrotados, ela se rende para evitar mais mortes.</strong></li>
  <li><strong>Sorvedouro (noroeste):</strong> <strong>Percepção (CD 15)</strong> nota a abertura submersa de fuga. Quem cair não sofre dano, mas gasta ação completa + <strong>Atletismo (CD 15)</strong> para voltar.</li>
  <li><strong>Tesouros:</strong> <strong>Investigação (CD 18)</strong> revela <strong>2 rolagens</strong> na {{table:Tabela 2-1: Recompensas da Casa (A Voz das Marés)|Tabela 2-1}}.</li>
  <li><strong>No altar:</strong> {{item:A Voz das Marés (Colar de Pérolas)}}!</li>
</ul>

${GM('Lidando com o Fracasso', 'Se o grupo perder: Nerites pode fugir com o colar (nova caçada/chantagem de Takifugo) ou capturar os PJs (cena de fuga). Mesmo se o grupo morrer, Takifugo pode contratar novos aventureiros.')}`
        },
        {
          name: '07. Epílogo, Alternativa Diplomática & Ganchos',
          content: `
<h1>Epílogo &amp; Desfechos</h1>

<h2>Final 1 — Entregar o Colar a Takifugo</h2>
${READ(`“Vejam só! São mais competentes do que eu imaginava. Aqui, comprem um pouco de gorad. Agora vão circulando! Tenho pressa de ir embora, preciso de um lugar mais calmo pra viver. Nada de despedidas!”`)}
<p>Takifugo paga os prometidos <strong>T$ 400</strong> e parte às pressas com uma bolsa de viagem.</p>

<h2>Final 2 — Alternativa Diplomática (“Vilão? Eu?”)</h2>
<p>Caso os jogadores tentem conversar com {{actor:Nerites}}:</p>
<ul>
  <li><strong>1º teste:</strong> <strong>Diplomacia oposta à Vontade</strong> de Nerites interrompe a luta. Se mencionarem Takifugo, ela revela que ele serve a <em>Deenar Dhanariatis</em>, saqueador cruel, e oferece <strong>2× {{item:Pérola Negra}}</strong> (T$ 140 cada) em troca de paz e do colar.</li>
  <li><strong>Se recusarem:</strong> um <strong>2º teste de Diplomacia oposto à Vontade</strong> faz Nerites recuar relutantemente e deixar a decisão sobre o colar com o grupo. Falhar inicia o combate.</li>
</ul>

<h2>Ganchos para Continuar a Campanha</h2>
<ol>
  <li><strong>Rota para Altrim:</strong> um capitão contrata o grupo para escoltar carga contra piratas e monstros marinhos.</li>
  <li><strong>A Origem do Ouro:</strong> os T$ 400 de Takifugo pertenciam a Deenar ou a nobres de Nova Malpetrim que agora cobram a dívida.</li>
  <li><strong>O Alçapão Seco:</strong> uma passagem selada na casa leva aos misteriosos túneis secos sob a Velha Malpetrim.</li>
  <li><strong>O Molho de Chaves:</strong> outras chaves indicam endereços de antigos nobres submersos em Malpetrim.</li>
</ol>`
        },
        {
          name: '08. Índice Completo do Mestre',
          content: `
<h1>Índice Rápido — Todos os Artefatos da Aventura</h1>
<p>Use os links abaixo para abrir ou arrastar diretamente qualquer ficha, item, tabela ou macro para o mapa/chat.</p>

<h2>Atores &amp; Perigos (9)</h2>
<ul>
  <li>{{actor:Nerites}} (ND 2 · Solo)</li>
  <li>{{actor:Canceronte Filhote}} (ND 2 · Padrão · Grande)</li>
  <li>{{actor:Sala de Mangue (Perigo Complexo ND 1)}} (ND 1 · Perigo Complexo)</li>
  <li>{{actor:Capanga de Deenar}} (ND 1/2 · Lacaio)</li>
  <li>{{actor:Seguidor de Nerites}} (ND 1/2 · Lacaio)</li>
  <li>{{actor:Kobold Patrulheiro}} (ND 1/2 · Lacaio)</li>
  <li>{{actor:Lacedon Lacerado}} (ND 1/2 · Padrão)</li>
  <li>{{actor:Gali-gali}} (ND 1/4 · Lacaio)</li>
  <li>{{actor:Minotauro Agiota}} (ND 1/4 · Lacaio)</li>
</ul>

<h2>Armas (6)</h2>
<ul>
  <li>{{item:Lança Certeira}} (+1 ataque)</li>
  <li>{{item:Espada Longa Certeira}} (+1 ataque)</li>
  <li>{{item:Espada Longa}}</li>
  <li>{{item:Tridente}}</li>
  <li>{{item:Lança}}</li>
  <li>{{item:Funda}}</li>
</ul>

<h2>Armaduras (5)</h2>
<ul>
  <li>{{item:Couraça Reforçada}} (+6 Def / –5 PDA)</li>
  <li>{{item:Cota de Malha}} (+6 Def / –2 PDA)</li>
  <li>{{item:Gibão de Escamas}} (+4 Def / –3 PDA)</li>
  <li>{{item:Armadura de Couro}} (+2 Def)</li>
  <li>{{item:Armadura Acolchoada}} (+1 Def)</li>
</ul>

<h2>Consumíveis &amp; Tesouros (9)</h2>
<ul>
  <li>{{item:Dado de Nimb (Seis Faces)}}</li>
  <li>{{item:Óleo de Baleia}}</li>
  <li>{{item:Bálsamo Restaurador}} (2d4 PV)</li>
  <li>{{item:Essência de Mana}} (1d4 PM)</li>
  <li>{{item:Poção de Curar Ferimentos (2d8+2 PV)}}</li>
  <li>{{item:Balas de Funda}}</li>
  <li>{{item:A Voz das Marés (Colar de Pérolas)}} (Objetivo)</li>
  <li>{{item:Pérola Negra}} (T$ 140)</li>
  <li>{{item:Braceletes de Ouro}} (T$ 25)</li>
</ul>

<h2>Tabelas de Rolagem (3) &amp; Macro (1)</h2>
<ul>
  <li>{{table:Tabela 1-1: Encontros no Caminho (A Voz das Marés)}}</li>
  <li>{{table:Tabela 1-2: Eventos Estranhos (A Voz das Marés)}}</li>
  <li>{{table:Tabela 2-1: Recompensas da Casa (A Voz das Marés)}}</li>
  <li>{{macro:Rastreador: Teste Estendido, Sala de Mangue & Ar Molhado (A Voz das Marés)}}</li>
</ul>`
        }
      ]
    }
  ];
}

module.exports = { buildVozDasMaresJournal };
