/**
 * Diário completo e auto-suficiente — Fúlgor dos Deuses #25: Campeões e Condenados (RT20-025)
 *
 * Contém 100% das 4 Partes (narrações, segredos do Mestre em <section class="secret">,
 * perguntas/respostas completas, perícias úteis, elementos de cenário, variantes,
 * perigos complexos e recompensas) + links @UUID clicáveis para TODOS os 9 atores,
 * 16 itens, 1 tabela e 1 macro.
 */

const READ = (txt) => `<blockquote style="background:#f4efe6;border-left:5px solid #800000;padding:10px 14px;margin:10px 0;font-style:italic;color:#2c1d13;">${txt}</blockquote>`;
const GM = (title, txt) => `<section class="secret" style="background:#eef4ec;border-left:5px solid #006400;padding:10px 14px;margin:10px 0;"><p><strong>🔒 Nota do Mestre — ${title}:</strong> ${txt}</p></section>`;

function buildRt20025Journal() {
  return [
    {
      name: 'Fúlgor dos Deuses — Edição 25: Campeões e Condenados',
      pages: [
        {
          name: '01. Introdução, Resumo & Preparação',
          content: `
<h1>Fúlgor dos Deuses #25 — Campeões e Condenados</h1>
<p><strong>Nível recomendado:</strong> 5º nível (chegam ao 6º nível ao final) · <strong>Estrutura:</strong> 4 Partes (~4 sessões) · <strong>Fonte:</strong> <em>Revista Tormenta 20 / Fúlgor dos Deuses #25</em> (Mar/2026).</p>
<p>Este diário substitui integralmente o PDF durante a sessão: todas as cenas, diálogos, CDs, elementos de cenário, variantes, criaturas, itens, tabela e macro rastreadora estão disponíveis diretamente por aqui.</p>

<h2>Na Última Aventura…</h2>
<p>Em Flor-de-Luna, durante o Festival da Semeadura de Lena, uma emissária celestial foi tomada pelo Fullgor. Guiados por Madre Soravelle e pela flor-luz, os heróis destruíram o coração da praga no Jardim de Outrora e decidiram entre manter a flor-luz ou restaurar a vila.</p>

<h2>Resumo das 4 Partes</h2>
<ul>
  <li><strong>Parte 1 — Prova de Caçadores:</strong> Thalgrimm convoca a caçada a {{actor:Ceret'th}} em Tharun-Kel; jornada com encontros aleatórios e combate contra {{actor:Proles de Ceret'th}}.</li>
  <li><strong>Parte 2 — Sangue, Raio e Mentira:</strong> o guia moribundo Grizzik (opcional), o perigo complexo {{actor:A Porta dos Ventos}} e os {{actor:Golem de Tharun-Kel}}.</li>
  <li><strong>Parte 3 — Coração da Tempestade:</strong> batalha contra {{actor:Ceret'th}}, encontro tenso com os rivais ({{actor:Irina Volensk}}, {{actor:Kaellarem}}, {{actor:Thorgan Punho de Bronze}}, {{actor:Selisse, a Voz de Ferro}}) e {{actor:Uma Peleja Muito Esperada}}.</li>
  <li><strong>Parte 4 — Eco Dourado:</strong> o veredito de Arsenal, a revelação de Mynath e o perigo complexo final.</li>
</ul>

<h2>Ferramentas Rápidas da Sessão</h2>
<ul>
  <li><strong>Macro Rastreadora:</strong> {{macro:Campeões e Condenados — Rastreador & Testes (Edição 25)|Abrir Rastreador da Edição 25}}</li>
  <li><strong>Tabela:</strong> {{table:Encontros Aleatórios (1d6) — Fúlgor dos Deuses #25|Encontros Aleatórios (1d6)}}</li>
</ul>

${GM('Variante: Inimigo Meu', 'Você pode manter os 4 Pretendentes ao Martelo prontos ou substituí-los por: (a) rivais dramáticos ligados aos PJs; (b) clones-espelho malignos dos PJs; (c) novos PJs de 5º nível criados pelos jogadores (avisando que apenas um grupo sobreviverá); ou (d) sobreviventes disponíveis para aventuras futuras.')}`
        },
        {
          name: '02. Parte 1 — Cena 1: O Édito do Martelo',
          content: `
<h1>Parte 1: Prova de Caçadores</h1>
<h2>Cena 1: O Édito do Martelo (Flor-de-Luna)</h2>
<p>Sendo um reduto de Lena, todos os PJs estão com <strong>PV, PM e condições plenamente recuperados</strong> (mesmo osteon, golens e similares).</p>

${READ(`“Arsenal não espera. O Fullgor cresce, o martelo exige novos campeões. Uma besta elemental, nascida de ventos e trovões nas ruínas de Tharun-Kel, aguarda. Seu coração faiscante será oferenda à Igreja da Guerra. Tragam-no intacto — ou provem-se indignos.”<br/><br/>“Saibam: desta vez, não estão sozinhos. Outro grupo atende ao mesmo chamado. No fim, apenas um seguirá contra o Fullgor. Os perdedores serão esquecidos. Se tiverem sorte.”`)}

<h3>Perguntas &amp; Respostas de Thalgrimm Sangue de Ferro</h3>
<ul>
  <li><strong>Por onde andou?</strong> “Por onde andei não importa. O martelo não justifica seus golpes. Só os aplica.”</li>
  <li><strong>Que besta elemental é essa?</strong> “Nas ruínas de Tharun-Kel formou-se um redemoinho vivo. Um coração reluzente pulsa no centro do turbilhão.”</li>
  <li><strong>O que é Tharun-Kel?</strong> “Um ossário de pedra erguido quando impérios bestiais ainda disputavam Arton.”</li>
  <li><strong>Por que Arsenal quer o coração?</strong> “Para ser moldado na forja em uma arma sagrada contra o Fullgor.”</li>
  <li><strong>Outro grupo?</strong> “Os fortes seguem; os fracos são eliminados. Vençam, e seguirão sob as graças de Arsenal.”</li>
  <li><strong>Descreva o grupo rival:</strong> “Quatro, como vocês: um elfo de Lamnor arqueiro ({{actor:Kaellarem}}), uma humana maga de Valkaria ({{actor:Irina Volensk}}), um anão gladiador ({{actor:Thorgan Punho de Bronze}}) e uma clériga golem de Arsenal ({{actor:Selisse, a Voz de Ferro}}). Eles também serão informados sobre vocês.”</li>
  <li><strong>Onde estão agora?</strong> “Longe daqui, recebendo as mesmas instruções.”</li>
  <li><strong>O que acontece com os perdedores?</strong> “Arsenal recompensa os fortes, mas é inclemente com fracassos.”</li>
  <li><strong>Você vem conosco?</strong> “Sou proibido. Os rivais também não têm auxílio adicional.”</li>
  <li><strong>Arsenal dá algum recurso?</strong> Com sucesso em <strong>Diplomacia ou Religião (CD 20)</strong>, Thalgrimm suspira e entrega <strong>5× {{item:Essência de Mana}}</strong> (ou 5 poções à escolha do mestre).</li>
</ul>`
        },
        {
          name: '03. Parte 1 — Cena 2: Rastros de Vento',
          content: `
<h1>Parte 1 — Cena 2: Rastros de Vento</h1>
<p>Viagem ao nordeste montanhoso de Deheon em passo acelerado, resolvida como <strong>Teste Estendido (CD 22, 3 sucessos)</strong>.</p>
<p><em>Perícias aceitas:</em> <strong>Atletismo</strong>, <strong>Conhecimento</strong>, <strong>Diplomacia</strong>, <strong>Fortitude</strong>, <strong>Investigação</strong>, <strong>Misticismo</strong>, <strong>Percepção</strong> ou <strong>Sobrevivência</strong>.</p>
<p><strong>Falha total:</strong> os PJs chegam <em>depois</em> dos rivais (efeito na Cena 3: as proles estarão com metade dos PV).</p>

<h2>Encontros Aleatórios (1 por teste do grupo)</h2>
<p>Role na {{table:Encontros Aleatórios (1d6) — Fúlgor dos Deuses #25|Tabela de Encontros Aleatórios (1d6)}} (re-role repetições seguidas):</p>
<ol>
  <li><strong>Pista Confusa:</strong> <strong>Investigação ou Sobrevivência (CD 24)</strong>. Falha: <strong>–5</strong> no próximo teste da jornada.</li>
  <li><strong>Chuva de Faíscas:</strong> <strong>Fortitude ou Reflexos</strong> (<strong>CD 20</strong> com armadura metálica; <strong>CD 12</strong> demais). Falha: [[/r 2d6]] dano de eletricidade.</li>
  <li><strong>Garganta dos Uivos:</strong> <strong>Atletismo (CD 20)</strong> ou <strong>Acrobacia (CD 22)</strong>. Falha: [[/r 2d6]] dano de impacto. Se 2+ falharem, conta como 1 falha no teste estendido.</li>
  <li><strong>Harpias das Fendas:</strong> emboscada de [[/r 1d4]] harpias saqueadoras (ou grifos). Metade abatida = o bando foge.</li>
  <li><strong>Ventos Ventanistas:</strong> [[/r 1d4]] t'peel (ou <strong>Luta/Reflexos CD 18</strong> para não perder 1 item aleatório; ataque livre contra Defesa 10 recupera). Perseguir até o covil causa 1 falha no teste estendido, mas 1–4 em 1d6 rende tesouro ND 3.</li>
  <li><strong>Armadilhas de Caçador:</strong> <strong>Percepção/Investigação (CD 20)</strong> detecta; <strong>Ladinagem (CD 18)</strong> desarma. Falha: <strong>Reflexos (CD 22)</strong> ou [[/r 2d6]] dano de perfuração (2+ falhas = 1 falha no teste estendido).</li>
</ol>`
        },
        {
          name: '04. Parte 1 — Cena 3: Proles da Tempestade',
          content: `
<h1>Parte 1 — Cena 3: Proles da Tempestade</h1>
${READ(`As ruínas de Tharun-Kel erguem-se ao longe, silhuetas gastas contra o céu cinzento. Formas translúcidas, quase invisíveis, riscadas por faíscas internas giram em círculos, avançam e recuam como lobos à espreita.`)}
<ul>
  <li><strong>Criaturas:</strong> {{actor:Proles de Ceret'th}} (ND 4).</li>
  <li><strong>Condição de chegada:</strong> se o grupo teve <em>falha total</em> em Rastros de Vento, as proles estão com <strong>metade dos PV</strong>; senão, PV máximos.</li>
  <li><strong>Táticas:</strong> priorizam alvos com metal (eletricidade); abandonam a cena se reduzidas à metade dos PV (caso não tenham enfrentado os rivais antes).</li>
</ul>

<h2>Perícias Úteis</h2>
<ul>
  <li><strong>Conhecimento CD 18:</strong> lendas de câmaras de vento onde faíscas ganham vida.</li>
  <li><strong>Enganação CD 10:</strong> muito suscetíveis a fintas.</li>
  <li><strong>Investigação CD 20:</strong> revela o ponto central mais denso (habilidade <em>Núcleos Reluzentes</em>: –5 para acerto, dano dobrado).</li>
  <li><strong>Misticismo CD 18:</strong> reconhece elementais do ar menores.</li>
  <li><strong>Percepção CD 15:</strong> corpos sustentados por descargas internas (suscetíveis a metal).</li>
  <li><strong>Percepção CD 30:</strong> nota um vulto distante observando a batalha!</li>
  <li><strong>Religião CD 22:</strong> interpreta como presságio de aprovação de Arsenal.</li>
</ul>

<h2>Elementos de Cenário</h2>
<ul>
  <li><strong>Rajadas Laterais:</strong> 1×/rodada, PJ aleatório faz <strong>Reflexos (CD 20)</strong> ou fica <em>caído</em>.</li>
  <li><strong>Descargas Erráticas:</strong> a cada [[/r 1d4]] rodadas, todos com armadura/arma metálica sofrem [[/r 2d6]] dano de eletricidade (<strong>Ref CD 20</strong> evita).</li>
  <li><strong>Flechas ao Vento:</strong> 1×/rodada, PJ aleatório sofre 1 disparo (<strong>Pontaria +10</strong>); <strong>Percepção (CD 25)</strong> localiza o atirador oculto.</li>
</ul>

<h2>Conclusão — Flechas Élficas</h2>
<p>O vulto desaparece ao fim da luta. <strong>Conhecimento ou Ofício (armeiro) CD 15</strong> (automático para elfos) identifica <strong>flechas élficas</strong>; <strong>Guerra ou Pontaria CD 20</strong> confirma que foram disparadas <em>contra o grupo</em>!</p>`
        },
        {
          name: '05. Parte 2 — Sangue, Raio e Mentira',
          content: `
<h1>Parte 2: Sangue, Raio e Mentira</h1>

<h2>Cena 1: O Guia Abandonado (Opcional)</h2>
<p>Um goblin moribundo — <strong>Grizzik</strong> — caído com uma flecha élfica envenenada nas costas. Tem [[/r 1d4]] rodadas de vida (1 pergunta/rodada; <strong>Cura CD 20</strong> estende +1 rodada, +2 CD por uso; <em>Curar Ferimentos</em> ou <em>Purificação</em> = sucesso automático).</p>
<ul>
  <li><strong>Perícias Úteis:</strong> Conhecimento CD 15 (guias goblins), Cura CD 15 (veneno potente), Guerra/Pontaria CD 15 (flechado fugindo), Intuição CD 30 (algo errado inexplicável), Intuição/Percepção CD 20 (sem emboscada), Investigação/Ofício armeiro CD 18 (mesma aljava das flechas élficas!), Ofício alquimista CD 20 (veneno desconhecido), Percepção CD 15 (trajes de guia), Religião CD 20 (Arsenal descarta inúteis), Sobrevivência CD 15 (fugiu de um grupo).</li>
  <li><strong>Respostas-chave:</strong> revela que foi traído pelo “grupo do elfo, maga, anão e clériga golem”. Perguntar <em>“O que sabe sobre as ruínas?”</em> dá <strong>+2 em testes para abrir a Porta dos Ventos</strong>. Perguntar <em>“Como podemos entrar?”</em> dá <strong>+2 em testes nas ruínas (exceto Luta/Pontaria)</strong>.</li>
</ul>

<h2>Cena 2: A Porta dos Ventos</h2>
<p>Perigo complexo: {{actor:A Porta dos Ventos}} (ND 5). <strong>Objetivo:</strong> acumular <strong>4 sucessos antes de 3 falhas</strong>.</p>
<ul>
  <li><strong>Perícias:</strong> Atletismo/Luta CD 20 · Atuação CD 22 · Conhecimento CD 20 · Investigação/Ladinagem CD 22 · Misticismo CD 22 · Ofício (artesão/engenheiro) CD 20 · Percepção CD 22 · Religião CD 20 · Vontade CD 20.</li>
  <li><strong>Falhas:</strong> 1ª ([[/r 2d6]] impacto em todos) · 2ª (<strong>+5</strong> em todas as CDs seguintes) · 3ª ([[/r 4d6]] eletricidade, Ref CD 20 reduz metade; perigo reinicia).</li>
  <li><strong>Sucessos:</strong> 1º vento muda de tom → 2º fissuras alinham → 3º painéis giram → 4º runas apagam e o portal se abre!</li>
</ul>

<h2>Cena 3: Soldados do Relâmpago</h2>
<ul>
  <li><strong>Criaturas:</strong> <strong>4× {{actor:Golem de Tharun-Kel}}</strong> (ND 1 cada). Um novo desperta a cada [[/r 1d4]] rodadas.</li>
  <li><strong>Desativação alternativa:</strong> Investigação/Ladinagem/Misticismo <strong>CD 20</strong> revela mecanismos (sabotados: Investigação CD 25); <strong>Ladinagem CD 22</strong> (3 sucessos; Ofício engenharia CD 20 reduz em 1) desliga mecanicamente; <strong>Misticismo CD 22</strong> + ação completa + 5 PM desliga magicamente.</li>
  <li><strong>Elementos de Cenário:</strong> <em>Runa Defeituosa</em> (1×/rodada, alvo aleatório sofre [[/r 2d6]] eletricidade, Ref CD 20 metade); <em>Golpes de Vento</em> (Ref CD 20 ou caído); <em>Poças d'Água</em> (empurrar golem = 2d6 PV + paralisado 1 rodada); <em>Soldados Inativos</em> (atacar causa –2 aos outros por 1 rodada); <em>Veios Minerais</em> (Luta/Pontaria CD 18 interrompe a runa por [[/r 1d4]] rodadas).</li>
  <li><strong>Conclusão:</strong> <strong>Percepção CD 15</strong> + <strong>Misticismo CD 15</strong> revelam a runa de <em>Relâmpago</em>; <strong>Investigação/Misticismo CD 18</strong> confirma que é <em>recente</em> (armadilha contra os PJs!).</li>
</ul>`
        },
        {
          name: '06. Parte 3 — Coração da Tempestade',
          content: `
<h1>Parte 3: Coração da Tempestade</h1>

<h2>Cena 1: Fúria Elemental</h2>
<ul>
  <li><strong>Criatura:</strong> {{actor:Ceret'th}} (ND 5, Enorme). Impossível surpreendê-lo; ataca aleatoriamente; ignora alvos caídos (<em>fingir de morto</em> Enganação/Furtividade CD 10 funciona até o fim da luta).</li>
  <li><strong>Perícias Úteis:</strong> Conhecimento CD 20 (sem diálogo) · Guerra/Percepção CD 15 (não se desloca) · Guerra/Investigação/Percepção CD 10 (rivais não estiveram aqui!) · Misticismo CD 20 (imunidades e vulnerabilidade a ácido) · Percepção CD 15 + Misticismo CD 22 (runas antigas nas paredes).</li>
  <li><strong>Elementos de Cenário:</strong> <em>Entulho Aéreo</em> (reação Reflexos CD 25 = Defesa +5); <em>Pontos de Descarga</em> (mover = 1 em 1d6 chance de [[/r 2d6]] eletricidade); <em>Runas Antigas</em> (ação padrão + 5 PM atordoa Ceret'th por 1 rodada).</li>
  <li><strong>Recompensa:</strong> {{item:Coração Reluzente de Ceret'th}} + <strong>Investigação (CD 20)</strong> para tesouro ND 5.</li>
</ul>

<h2>Cena 2: Um Encontro Muito Esperado</h2>
<p>Surgem os 4 rivais (com <strong>metade dos PV e PM</strong>): {{actor:Selisse, a Voz de Ferro}}, {{actor:Irina Volensk}}, {{actor:Kaellarem}} e {{actor:Thorgan Punho de Bronze}}.</p>
${READ(`“Trapaceiros! Covardes! Usaram artimanhas para roubar o que era nosso. Arsenal não tolera fraudes!”`)}
<ul>
  <li><strong>Pistas cruciais:</strong> Cura/Percepção CD 15 (rivais exaustos); Intuição CD 20/22 (acusam sinceramente!); Investigação/Ofício armeiro/Percepção CD 18 (<strong>Kaellarem usa flechas comuns, não élficas!</strong>); Misticismo CD 22 (<strong>assinatura mágica de Irina é diferente da runa!</strong>); Religião CD 20 (+5 devotos de Arsenal).</li>
  <li><strong>Debate Acalorado:</strong> cada pergunta exige <strong>Diplomacia (CD 20)</strong> (falha inicia combate; após 3 sucessos, perguntas livres). Ao final, um último teste de <strong>Diplomacia (CD 20)</strong> convence os rivais e pula direto para a <strong>Parte 4</strong>!</li>
</ul>
${GM('Variantes do Encontro (1d6)', '1) Rivais surgem após a luta (padrão) · 2) Já estão lutando contra Ceret’th (metade dos PV) · 3) Já pegaram a gema · 4) Chegam em 1d4 rodadas e entram na luta · 5) Chegam e esperam acabar · 6) Esperam em emboscada lá fora (PV/PM cheios).')}

<h2>Cena 3: Uma Peleja Muito Esperada</h2>
<p>Use combate normal contra os 4 rivais (metade dos PV e PM; evite mortes) <strong>OU</strong> resolva rapidamente pelo perigo complexo {{actor:Uma Peleja Muito Esperada}} (ND 5):</p>
<ul>
  <li><strong>Objetivo:</strong> <strong>4 sucessos antes de 4 falhas</strong>. Cada sucesso derruba 1 rival (0 PV, inconsciente); cada falha derruba 1 PJ (0 PV, inconsciente).</li>
  <li><strong>Perícias:</strong> Enganação CD 22 · Guerra CD 20 · Iniciativa CD 25 · Intimidação CD 25 · Luta CD 25 · Misticismo CD 25 · Percepção CD 20 · Pontaria CD 25 · Reflexos CD 25 · Religião CD 20.</li>
</ul>`
        },
        {
          name: '07. Parte 4 — Eco Dourado & Recompensas',
          content: `
<h1>Parte 4: Eco Dourado</h1>

<h2>Cena 1: Escolha e Consequências (Arsenal)</h2>
${READ(`“UM GRUPO SE ERGUE. OUTRO CAI. É A LEI DA GUERRA. A VITÓRIA NÃO EXISTE ENQUANTO OS DERROTADOS RESPIRAM. MATEM-NOS. AQUI. AGORA.”`)}
<ul>
  <li><strong>Perguntas a Arsenal:</strong> cada pergunta exige <strong>Diplomacia ou Religião</strong> começando em <strong>CD 15</strong> (+2 CD por pergunta). Na 1ª falha, exige a escolha final.</li>
  <li><strong>Religião (CD 15):</strong> (automático para devotos de Arsenal) lembra que o deus é tirânico, mas respeita quem ousa desafiá-lo.</li>
  <li><strong>Se ACEITAREM executar os rivais:</strong> ganham tesouro ND 5, [[/r 3d6+10]] estilhas douradas e a {{item:Marca de Arsenal (Aprimorada)}} (+5 em vez de +2)!</li>
  <li><strong>Se RECUSAREM:</strong> Arsenal expulsa os rivais e parte dizendo: <em>“POIS O DESTINO DOS PERDEDORES JÁ FOI DECIDIDO.”</em></li>
</ul>

<h2>Cena 2: Revelação (Mynath / Grizzik)</h2>
<p><strong>Percepção (CD 20)</strong> ouve sons de batalha (25+ reconhece gritos dos rivais). No salão seguinte, os rivais jazem mortos diante de <strong>Grizzik</strong> — vivo, intacto e sorrindo com olhos dourados.</p>
${READ(`“Então é isso o que chamam de ironia. Vocês venceram a guerra… mas perderam o jogo.”<br/><br/>“Sou Mynath. O Eco Dourado. O reflexo que ri da fraqueza dos deuses, o sussurro que atiça seus campeões.”`)}
<p><strong>Perícias Úteis:</strong> Conhecimento CD 18 · Cura/Percepção CD 18 (sem ferimento) · Guerra CD 20 (mortos em &lt; 2 rodadas; poder absurdamente superior) · Intuição CD 10/15 (não é Grizzik) · Misticismo CD 20 (não é ilusão convencional) · Percepção/Investigação CD 28 (reflexo dourado e sombra errada) · Religião CD 15.</p>
<p><em>Principais revelações:</em> o Fullgor destruiu o mundo original de Arsenal e agora veio terminar o serviço; Mynath anuncia o crepúsculo dos deuses.</p>

<h2>Cena 3: Mynath do Fullgor (Perigo Complexo ND 5)</h2>
<p>Mynath não tem ficha de combate e escapa após a cena. Para quem tentar atacá-lo: <strong>Iniciativa CD 30</strong> para 1 ação (Defesa 30, Dissipar falha automaticamente) — <strong>OU</strong> use o perigo complexo opcional (<strong>4 sucessos antes de 4 falhas</strong>):</p>
<ul>
  <li><strong>Perícias:</strong> Atletismo/Luta/Fortitude CD 22 · Enganação CD 20 · Guerra/Religião CD 20 · Iniciativa/Percepção CD 20 · Misticismo CD 20 · Pontaria CD 22 · Vontade CD 22.</li>
  <li><strong>Sucessos:</strong> cada um extrai [[/r 1d6]] estilhas douradas (4º sucesso rende [[/r 2d6]] estilhas!).</li>
  <li><strong>Falhas:</strong> 1ª ([[/r 3d6]] luz + cego 1 rodada, Fort CD 20) · 2ª (idem + <strong>–2</strong> nos testes) · 3ª ([[/r 6d6]] luz + [[/r 2d6]] impacto, Ref CD 20 metade) · 4ª (Mynath desaparece sem mais estilhas).</li>
</ul>

<h2>Recompensas Finais</h2>
<ul>
  <li>Pertences dos rivais (tesouro ND 5 + itens abaixo no Índice) e [[/r 3d6+10]] estilhas douradas.</li>
  <li><strong>Religião (CD 15):</strong> clérigo de Arsenal encaminha as almas dos mortos ao Deus da Guerra.</li>
  <li><strong>Todos os personagens chegam ao 6º nível!</strong> Continua em <em>Forja da Vingança</em>.</li>
</ul>`
        },
        {
          name: '08. Índice Completo do Mestre',
          content: `
<h1>Índice Rápido — Todos os Artefatos da Edição 25</h1>
<p>Acesso direto com um clique a todos os atores, itens, tabelas e macro da aventura.</p>

<h2>Atores &amp; Perigos (9)</h2>
<ul>
  <li>{{actor:Ceret'th}} (ND 5 · Solo · Enorme)</li>
  <li>{{actor:A Porta dos Ventos}} (ND 5 · Perigo Complexo)</li>
  <li>{{actor:Uma Peleja Muito Esperada}} (ND 5 · Perigo Complexo)</li>
  <li>{{actor:Proles de Ceret'th}} (ND 4 · Padrão · Grande · Voo)</li>
  <li>{{actor:Irina Volensk}} (ND 2 · Maga 5º)</li>
  <li>{{actor:Kaellarem}} (ND 2 · Arqueiro Élfico)</li>
  <li>{{actor:Thorgan Punho de Bronze}} (ND 2 · Gladiador Anão)</li>
  <li>{{actor:Selisse, a Voz de Ferro}} (ND 2 · Clériga Golem 5º)</li>
  <li>{{actor:Golem de Tharun-Kel}} (ND 1 · Padrão · Grande)</li>
</ul>

<h2>Armas (3) &amp; Armaduras/Escudos (5)</h2>
<ul>
  <li>{{item:Arco Longo Pungente}} (+2 ataque) · {{item:Espada Curta Cruel}} (+1 dano) · {{item:Maça Aumentada Maciça}} (1d10, x3)</li>
  <li>{{item:Couro Batido Reforçado}} · {{item:Meia Armadura Reforçada}} · {{item:Cota de Malha Reforçada}} · {{item:Escudo Pesado Espinhoso}} · {{item:Escudo Leve}}</li>
</ul>

<h2>Esotéricos, Consumíveis, Tesouros &amp; Poderes (8)</h2>
<ul>
  <li>{{item:Cetro Elemental (Fogo)}} · {{item:Símbolo Sagrado (Arsenal)}}</li>
  <li>{{item:Baga-de-Fogo}} · {{item:Essência de Mana}} · {{item:Poção de Curar Ferimentos (2d8+2 PV)}} · {{item:Flechas}}</li>
  <li>{{item:Coração Reluzente de Ceret'th}} · {{item:Marca de Arsenal (Aprimorada)}}</li>
</ul>

<h2>Tabela (1) &amp; Macro (1)</h2>
<ul>
  <li>{{table:Encontros Aleatórios (1d6) — Fúlgor dos Deuses #25}}</li>
  <li>{{macro:Campeões e Condenados — Rastreador & Testes (Edição 25)}}</li>
</ul>`
        }
      ]
    }
  ];
}

module.exports = { buildRt20025Journal };
