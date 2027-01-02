#!/usr/bin/env node
/**
 * 7 Diários estruturados de PUB-ATLAS-DE-ARTON (Foundry VTT v13).
 * Substituem o PDF com sínteses curadas (zero dumps brutos, zero marca d'água)
 * e garantem 100% de links `@UUID` resolvidos (`requireFullJournalLinks: true`).
 */

const { escapeHtml } = require('./helpers');
const {
  JOURNAL_NAMES,
  jLink,
  sectionH2,
  callout,
  styledTable,
  gridLinks,
  pageWrap
} = require('./journal-theme');

function buildJournals({ actors = [], items = [], tables = [], macros = [] }) {
  const actorDocs = actors.map((a) => a.actorDoc || a.actor || a);
  const itemDocs = items.map((e) => e.item);
  const origens = items.filter((e) => e.item.system?.subtipo === 'origem').map((e) => e.item);
  const parceiros = items.filter((e) => e.item.name.startsWith('Parceiro:')).map((e) => e.item);
  const regras = items.filter((e) => e.item.name.startsWith('Regra:') || e.item.name === 'Presente de Wynlla').map((e) => e.item);
  const equip = itemDocs.filter((i) => ['arma', 'equipamento', 'consumivel', 'tesouro'].includes(i.type));

  const regiaoMap = new Map();
  for (const e of items) {
    if (e.item.system?.subtipo !== 'origem') continue;
    const reg = e.folderPath?.[1] || 'Outras';
    if (!regiaoMap.has(reg)) regiaoMap.set(reg, []);
    regiaoMap.get(reg).push(e.item);
  }
  const regioesSorted = [...regiaoMap.entries()].sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'));

  // 1. Introdução, História & Calendário
  const jIntro = {
    name: JOURNAL_NAMES.intro,
    pages: [
      {
        name: 'Visão Geral & História de Arton',
        content: pageWrap(
          'Atlas de Arton — Boas-vindas ao Cenário',
          'Tormenta 20 (Jogo do Ano) • Ano atual: 1420 da Chegada dos Elfos',
          [
            callout(
              'Conteúdo Jogável desta Publicação',
              `<ul>
                <li><strong>Origens Regionais:</strong> ${origens.length} origens cobrindo 39 regiões de Arton (Apêndice, pp. 470–479).</li>
                <li><strong>Perigos Regionais:</strong> ${actorDocs.length} perigos ambientais e sociais (<em>Caos Arcano, Restrição/Milícia de Vectora, Extração de Tollon e Energia Positiva de Galrasia</em>).</li>
                <li><strong>Itens & Parceiros:</strong> ${equip.length} itens/armas/materiais/tatuagens místicas, ${parceiros.length} parceiros (incl. 6 Alikunhá) e ${regras.length} regras especiais.</li>
                <li><strong>Automação:</strong> ${tables.length} tabelas contínuas e ${macros.length} macros Foundry v13.</li>
              </ul>`,
              'gold'
            ),
            sectionH2('Uma Breve História de Arton'),
            '<p>Das eras ancestrais de <strong>Nhardmaran</strong> e da <strong>Caravana dos Exilados</strong> à unificação do <strong>Reinado</strong> sob Roramar Pruss e Wortar I, Arton vive hoje as consequências da <strong>Guerra Artoniana</strong>, da queda de <strong>Tiberus</strong>, da ascensão de <strong>Nova Malpetrim</strong>, da reconstrução kintsugi de <strong>Vectora</strong> e da ameaça perene da <strong>Tormenta</strong>. O ano oficial do cenário é <strong>1420</strong>.</p>',
            sectionH2('Macros Rápidas do Atlas', macros.length),
            gridLinks('macro', macros)
          ].join('\n'),
          { hubKey: 'intro', next: 'Tempo & Calendário Artoniano' }
        )
      },
      {
        name: 'Tempo & Calendário Artoniano',
        content: pageWrap(
          'Tempo & Calendário Artoniano (pp. 30–31)',
          '12 meses de 30 dias + Dias de Nimb (~365 dias/ano) • Use a macro de Calendário para sortear datas',
          [
            styledTable(
              ['Mês', 'Estação', 'Significado'],
              [
                ['<strong>1. Caravana</strong>', 'Primavera', 'Homenagem aos refugiados de Lamnor; início das viagens'],
                ['<strong>2. Pomo</strong>', 'Primavera', 'Crescimento das plantações'],
                ['<strong>3. Keenvia</strong>', 'Primavera', 'Marchas e batalhas (Keenn)'],
                ['<strong>4. Sirravia</strong>', 'Verão', 'Homenagem a Sirrannamena, a Rainha Barda'],
                ['<strong>5. Vigília</strong>', 'Verão', 'Azgher observa alto no céu'],
                ['<strong>6. Prussvia</strong>', 'Verão', 'Roramar Pruss e a família real'],
                ['<strong>7. Ceifa</strong>', 'Outono', 'Início da colheita'],
                ['<strong>8. Contenda</strong>', 'Outono', 'Julgamentos em castelos e tribunais'],
                ['<strong>9. Clausura</strong>', 'Outono', 'Preparação para o inverno'],
                ['<strong>10. Pharstyth</strong>', 'Inverno', 'Ventos frios; alusão à arquimaga mítica'],
                ['<strong>11. Véu</strong>', 'Inverno', 'Noites longas e poder de Tenebra'],
                ['<strong>12. Pyra</strong>', 'Inverno', 'Fogueiras divinatórias e Thyatis']
              ]
            ),
            callout('Dias de Nimb', `<p>Ocorrem fora dos meses em duração e data aleatórias reveladas anualmente à Rainha-Imperatriz. Durante esse período, eventos absurdos ocorrem e decretos de clérigos de Nimb ganham força de lei. Tabela: ${jLink('table', 'Meses do Calendário Artoniano')}.</p>`, 'info')
          ].join('\n'),
          { hubKey: 'intro', prev: 'Visão Geral', next: 'Cap. 1: O Reinado' }
        )
      }
    ]
  };

  // 2. Cap. 1: O Reinado
  const jCap1 = {
    name: JOURNAL_NAMES.cap1,
    pages: [
      {
        name: 'As Nações do Reinado (pp. 44–169)',
        content: pageWrap(
          'Capítulo 1 — O Reinado',
          'As Sete Espadas e os centros de poder mágicos e mercantis do continente',
          [
            styledTable(
              ['Reino / Local', 'Destaque do Atlas', 'Origens & Perigos'],
              [
                ['<strong>Deheon</strong>', 'Coração tradicional do Reinado, governado a partir de Valkaria/capital real.', `${jLink('item', 'Origem: Amazona de Hippion')}, ${jLink('item', 'Origem: Aspirante a Herói')}`],
                ['<strong>Valkaria</strong>', 'A maior metrópole de Arton, capital cosmopolita com leis próprias intramuros.', `${jLink('item', 'Origem: Cosmopolita')}, ${jLink('item', 'Origem: Cria da Favela')}, ${jLink('item', 'Origem: Nitamuraniano')}`],
                ['<strong>Bielefeld</strong>', 'Sede da Ordem da Luz e da cavalaria honrada de Arton.', `${jLink('item', 'Origem: Escudeiro da Luz')}, ${jLink('item', 'Origem: Escudeiro Solitário')}`],
                ['<strong>Namalkah</strong>', 'Terra dos cavalos sagrados e ginetes destemidos.', `${jLink('item', 'Origem: Irmão sem Esporas')}`],
                ['<strong>Wynlla</strong>', 'Reino da magia, lar de Coridrian (golens despertos) e da Floresta Suplicante.', `${jLink('actor', 'Área de Caos Arcano')}, ${jLink('item', 'Origem: Plebeu Arcano')}, ${jLink('item', 'Origem: Recruta Arcano')}`],
                ['<strong>Ahlen</strong>', 'O Reino da Intriga, marcado por espiões, linhagem colleniana e baixela antiveneno.', `${jLink('item', 'Origem: Descendente Colleniano')}, ${jLink('item', 'Origem: Trapaceiro Ahleniense')}`],
                ['<strong>Zakharov</strong>', 'O Reino das Armas e das grandes famílias de armeiros.', `${jLink('item', 'Origem: Armeiro Armado')}, ${jLink('item', 'Origem: Nobre Zakharoviano')}`],
                ['<strong>Pondsmânia</strong>', 'Reino das fadas sob a Rainha Thantalla, onde o tempo segue caprichos feéricos.', `${jLink('item', 'Origem: Cativo das Fadas')}, ${jLink('item', 'Origem: Duplo Feérico')}`],
                ['<strong>Academia Arcana</strong>', 'Centro supremo de estudos mágicos no continente.', `${jLink('item', 'Origem: Estudante da Academia')}, ${jLink('item', 'Origem: Turista da Academia')}`],
                ['<strong>Vectora</strong>', 'O Mercado nas Nuvens reconstruído em técnica kintsugi pelo arquimago Vectorius.', `${jLink('actor', 'Campo de Restrição de Vectora')}, ${jLink('actor', 'Fiscalização da Milícia de Vectora')}, ${jLink('item', 'Origem: Receptador das Nuvens')}`]
              ]
            ),
            callout(
              'Vectora — Leis & Mercado nas Nuvens (pp. 167–169)',
              `<p>Leis: proibido causar prejuízo a pessoas (Int ≥ –3), portar/comercializar tóxicos (álcool permitido) e conjurar magias restritas (<strong>Enc/Evo/Ilu/Tra</strong>: ${jLink('actor', 'Campo de Restrição de Vectora')}). Use ${jLink('table', 'Mercado de Vectora — Busca de Itens (CD Investigação)')} e ${jLink('macro', 'Mercado de Vectora — Busca de Itens (CD Investigação)')}.</p>`,
              'gold'
            ),
            callout(
              'Wynlla — Áreas de Caos Arcano (p. 114)',
              `<p>Conjurar magia arcana exige Misticismo (CD 25 + PM). Em falha, role em ${jLink('table', 'Efeitos Colaterais — Área de Caos Arcano')} ou execute ${jLink('macro', 'Área de Caos Arcano (Teste + Tabela 1d8)')}.</p>`,
              'warn'
            )
          ].join('\n'),
          { hubKey: 'cap1', prev: 'Calendário', next: 'Cap. 2: Além do Reinado' }
        )
      }
    ]
  };

  // 3. Cap. 2: Além do Reinado
  const jCap2 = {
    name: JOURNAL_NAMES.cap2,
    pages: [
      {
        name: 'Territórios & Perigos (pp. 170–321)',
        content: pageWrap(
          'Capítulo 2 — Além do Reinado',
          'Potências rivais, ermos lendários, ruínas da guerra e nações independentes',
          [
            styledTable(
              ['Região', 'Resumo do Cenário', 'Origens & Recursos'],
              [
                ['<strong>Supremacia Purista</strong>', 'Regime totalitário inimigo do Reinado (antiga Yudennach). Puristas não são jogáveis.', `${jLink('item', 'Origem: Desertor da Supremacia')}, ${jLink('item', 'Regra: Personagens Puristas (Restrição)')}`],
                ['<strong>Conflagração do Aço</strong>', 'Zona devastada por escaramuças pós-guerra repleta de sucata bélica.', jLink('item', 'Origem: Sucateiro de Batalhas')],
                ['<strong>Aslothia</strong>', 'Nação necromante governada pelo Arquilich Ferren Asloth.', jLink('item', 'Origem: Querido Filho')],
                ['<strong>Repúblicas Livres de Sambúrdia</strong>', 'Campos férteis e o poderoso Principado Mercante.', `${jLink('item', 'Origem: Agricultor Sambur')}, ${jLink('item', 'Origem: Membro do Principado')}`],
                ['<strong>Salistick</strong>', 'Reino da ciência e do ceticismo, lar do Colégio Real de Médicos.', `${jLink('item', 'Origem: Assistente Forense')}, ${jLink('item', 'Origem: Estudante do Colégio Real')}`],
                ['<strong>Svalas</strong>', 'Povo livre que preservou sua história via tradição oral.', jLink('item', 'Origem: Tradicionalista Svalano')],
                ['<strong>Feudos de Trebuck</strong>', 'Fronteira de torneios, castelos e ameaça constante da Tormenta.', `${jLink('item', 'Origem: Barão Arruinado')}, ${jLink('item', 'Origem: Competidor do Circuito')}`],
                ['<strong>Triunphus</strong>', 'Cidade lendária protegida por ginetes de grifo contra a Horda Moóck.', jLink('item', 'Origem: Recruta da Fênix')],
                ['<strong>Sckharshantallas</strong>', 'Império do Dragão-Rei do Fogo, Sckhar.', `${jLink('item', 'Treckod')}, ${jLink('item', 'Origem: Aprendiz de Dragoeiro')}, ${jLink('item', 'Origem: Rebelde Agitador')}`],
                ['<strong>Montanhas Sanguinárias</strong>', 'Cordilheira brutal e berço dos Caça-Monstros.', `${jLink('item', 'Origem: Iniciado dos Caça-Monstros')}, ${jLink('item', 'Origem: Selvagem Sanguinário')}`],
                ['<strong>Montanhas Uivantes</strong>', 'Picos glaciais guardados por sentinelas do frio.', jLink('item', 'Origem: Guardião Glacial')],
                ['<strong>Ermos Púrpuras</strong>', 'Terras devastadas habitadas por tribos ferozes e sobreviventes.', `${jLink('item', 'Origem: Amoque Púrpura')}, ${jLink('item', 'Origem: Estandarte Vivo')}`],
                ['<strong>Floresta de Tollon</strong>', 'Mata negra sagrada reconquistada pela natureza após a retirada táurica.', `${jLink('actor', 'Extração de Madeira Tollon')}, ${jLink('item', 'Fardo de Madeira Tollon')}, ${jLink('item', 'Origem: Lenhador de Tollon')}`],
                ['<strong>Império de Tauron</strong>', 'Tapista em crise após a morte do Deus da Força.', `${jLink('item', 'Origem: Insurgente Tapistano')}, ${jLink('item', 'Origem: Legionário')}`],
                ['<strong>Nova Malpetrim</strong>', 'Ascensão sobre as ruínas inundadas da Velha Malpetrim.', `${jLink('item', 'Origem: Catador da Cidade Velha')}, ${jLink('item', 'Origem: Futura Lenda')}`],
                ['<strong>Smokestone</strong>', 'Fronteira sem lei de pistoleiros e caçadores de recompensa.', `${jLink('item', 'Origem: Procurado: Vivo ou Morto')}, ${jLink('item', 'Regra: Por um Punhado de Tibares (Procurado)')}`],
                ['<strong>Ruínas de Tyrondir</strong>', 'Território destruído pela Flecha de Fogo.', `${jLink('item', 'Origem: Duyshidakk Infiltrado')}, ${jLink('item', 'Origem: Explorador de Ruínas')}`],
                ['<strong>Catacumbas de Leverick</strong>', 'Labirinto subterrâneo traiçoeiro cheio de armadilhas.', jLink('item', 'Origem: Prisioneiro das Catacumbas')]
              ]
            )
          ].join('\n'),
          { hubKey: 'cap2', prev: 'Cap. 1: O Reinado', next: 'Cap. 3: Além de Arton' }
        )
      }
    ]
  };

  // 4. Cap. 3: Além de Arton
  const jCap3 = {
    name: JOURNAL_NAMES.cap3,
    pages: [
      {
        name: 'Continentes, Mares & Planos (pp. 322–421)',
        content: pageWrap(
          'Capítulo 3 — Além de Arton',
          'Lamnor, ilhas exóticas, reinos subterrâneos, mares piratas e o Éter Divino',
          [
            styledTable(
              ['Região', 'Destaque', 'Origens & Regras'],
              [
                ['<strong>Lamnor</strong>', 'Continente Sul sob influência duyshidakk, elfos exilados e o Akzath.', `${jLink('item', 'Origem: Filhote da Revoada')}, ${jLink('item', 'Origem: Liricista de Lenórienn')}, ${jLink('item', 'Origem: Profeta do Akzath')}`],
                ['<strong>Khalifor</strong>', 'Fortaleza disputada e becos perigosos na fronteira norte de Lamnor.', jLink('item', 'Origem: Bandoleiro da Fortaleza')],
                ['<strong>Khubar</strong>', 'Arquipélago dos tamalus, tatuagens místicas e ginetes de tumarkhân.', `${jLink('item', 'Origem: Ginete de Tumarkhân')}, ${jLink('item', 'Origem: Pescador Parrudo')}, ${jLink('item', 'Origem: Tamalu')}`],
                ['<strong>Galrasia</strong>', 'Ilha primordial banhada pelo campo de energia positiva de Lena.', `${jLink('actor', 'Campo de Energia Positiva de Galrasia')}, ${jLink('item', 'Origem: Aprendiz de Drogadora')}, ${jLink('item', 'Origem: Criado pelas Voracis')}`],
                ['<strong>Os Três Mares</strong>', 'Rotas navais, corsários e irmandades piratas.', jLink('item', 'Origem: Grumete Pirata')],
                ['<strong>Ubani</strong>', 'Savana da magia comunitária e dos espíritos elementais alikunhá.', `${jLink('item', 'Origem: Andarilho Ubaneri')}, ${jLink('item', 'Origem: Emissário Ubaneri')}`],
                ['<strong>Deserto da Perdição</strong>', 'Lar de Halak-Tûr, dos sar-allan e portais arcanos calculados por matemática.', `${jLink('item', 'Origem: Nômade Sar-Allan')}, ${jLink('item', 'Origem: Sábio Matemático')}`],
                ['<strong>Tamu-ra</strong>', 'Império de Jade reconstruído, clãs samurais e os kami.', `${jLink('item', "Origem: Aristocrata Dai'zenshi")}, ${jLink('item', 'Origem: Um com os Kami')}`],
                ['<strong>Moreania</strong>', 'Reinos da Dama Altiva e do Indomável, terra dos moreau.', `${jLink('item', 'Origem: Tocado pela Dama Altiva')}, ${jLink('item', 'Origem: Tocado pelo Indomável')}`],
                ['<strong>Doherimm</strong>', 'Reino subterrâneo anão e suas cornamusas retumbantes.', jLink('item', 'Origem: Anão de Armas')],
                ['<strong>Éter Divino</strong>', 'Portal entre mundos e planos.', jLink('item', 'Origem: De Outro Mundo')]
              ]
            )
          ].join('\n'),
          { hubKey: 'cap3', prev: 'Cap. 2: Além do Reinado', next: 'Cap. 4: Organizações' }
        )
      }
    ]
  };

  // 5. Cap. 4: Organizações
  const jCap4 = {
    name: JOURNAL_NAMES.cap4,
    pages: [
      {
        name: 'Exércitos, Ordens & Guildas (pp. 422–445)',
        content: pageWrap(
          'Capítulo 4 — Organizações de Arton',
          'As forças militares, eclesiásticas e secretas que moldam o continente',
          [
            sectionH2('Exércitos & Mercenários (p. 424)'),
            '<p>Batalhões regulares do Reinado, forças da Supremacia Purista, legiões remanescentes de Tapista, companhias mercenárias e grupos independentes de proteção em rotas comerciais e fronteiras.</p>',
            sectionH2('Ordens & Igrejas (p. 431)'),
            '<p>Ordens de cavalaria como a <strong>Ordem da Luz</strong> (Bielefeld), os discretos <strong>Cavaleiros Solitários</strong>, templos e cleros do Panteão (incl. lanistérios de Laan, Deus Menor das Viagens) e irmandades devotas.</p>',
            sectionH2('Guildas & Irmandades (p. 439)'),
            '<p>A <strong>Guilda dos Armeiros</strong> de Doherimm, o <strong>Principado Mercante</strong> de Sambúrdia, a <strong>Guilda dos Caça-Monstros</strong> nas Sanguinárias, a excêntrica <strong>Irmandade da Onda Senoidal</strong> na Academia Arcana e círculos de ladrões e contrabandistas.</p>'
          ].join('\n'),
          { hubKey: 'cap4', prev: 'Cap. 3: Além de Arton', next: 'Cap. 5: Vida & Lei' }
        )
      }
    ]
  };

  // 6. Cap. 5: Vida em Arton & Vigintílogo
  const jCap5 = {
    name: JOURNAL_NAMES.cap5,
    pages: [
      {
        name: 'Sociedade, Comércio & Cultura (pp. 446–464)',
        content: pageWrap(
          'Capítulo 5 — Vida em Arton',
          'Estradas, economia de tibares, artes, música e culinária',
          [
            sectionH2('Viagens & Estradas (p. 450)'),
            '<p>De sendeiros de terra batida a alamedas de paralelepípedos e modernas <strong>pistas régias</strong> de concreto alquímico (com sinalização, bicas, lampiões e lanistérios de Laan), as principais rotas raramente deixam viajantes mais de três dias sem um povoado.</p>',
            sectionH2('Dinheiro & Comércio (p. 451)'),
            '<p>Os <strong>tibares</strong> — criados por Quindogar Tollianor após os antigos <em>gazeios</em> de Cobar — circulam por todo o continente sob proteção da <strong>Cunhagem Sagrada</strong> (restrição mágica e pena de pobreza e azar eternos para quem revelar seus segredos).</p>',
            sectionH2('Arte, Música & Culinária (pp. 456–464)'),
            `<p>Estilos pictóricos (<em>régio</em>, <em>sobrenaturalismo</em> élfico, <em>pré-tempestuoso</em>), poesia bucaneira, cornamusas de Doherimm, a balada <em>Sir Forthum</em>, a baixela antiveneno de Ahlen e as receitas regionais de <em>Sabores &amp; Aromas</em>: ${jLink('item', 'Macarrão de Caravana')} (T$ 5), ${jLink('item', 'Assado Deheoni')} (T$ 10) e ${jLink('item', 'Buquê de Thantalla')} (T$ 150).</p>`
          ].join('\n'),
          { hubKey: 'cap5', prev: 'Cap. 4: Organizações', next: 'O Vigintílogo (20 Leis)' }
        )
      },
      {
        name: 'O Vigintílogo — As 20 Leis do Reinado (p. 466)',
        content: pageWrap(
          'O Vigintílogo — Código Legal do Reinado',
          'Promulgado por sua Majestade Real Imperial Shivara I (válido fora das leis próprias intramuros de Valkaria)',
          [
            styledTable(
              ['#', 'Infração Proibida'],
              [
                ['1', 'Matar seres sapientes (reconhecidos ou na Lista Lênica), exceto legítima defesa ou heroísmo reconhecido.'],
                ['2', 'Ferir seus corpos ou submetê-los à força ou feitiço sem expresso consentimento.'],
                ['3', 'Difamar, caluniar ou atentar contra honras/reputações (salvo justificativa legal, provas ou sátira bárdica a superiores).'],
                ['4', 'Expulsá-los de seu lar.'],
                ['5', 'Discriminá-los por suas naturezas ou habilidades.'],
                ['6', 'Apropriar-se ou danificar bens de sua legítima posse.'],
                ['7', 'Torturar ou cometer crueldade contra quaisquer criaturas.'],
                ['8', 'Cometer qualquer ato acima contra as almas de criaturas protegidas por estas leis.'],
                ['9', 'Quebrar juramentos ou faltar com a palavra.'],
                ['10', 'Recusar pedidos de asilo.'],
                ['11', 'Cultuar ou invocar extraplanares malignos, segundo a lei local.'],
                ['12', 'Praticar ou incentivar a escravidão.'],
                ['13', 'Usar e comercializar armas de fogo e pólvora sem carta de corso.'],
                ['14', 'Negar a existência das fadas.'],
                ['15', 'Praticar necromancia sem autorização expressa de guilda regulamentada.'],
                ['16', 'Exigir que alguém ateste a veracidade de seu nome (nomes têm poder arcano intrínseco).'],
                ['17', 'Fabricar ou ostentar réplicas do machado Zakharin.'],
                ['18', 'Insultar a montaria de um ginete ou privá-lo dela.'],
                ['19', 'Alterar ou danificar o brasão de um reino ou casa nobre.'],
                ['20', 'Desacatar um clérigo de Khalmyr no legítimo exercício de sua função.']
              ],
              [0]
            )
          ].join('\n'),
          { hubKey: 'cap5', prev: 'Sociedade & Cultura', next: 'Índice Completo' }
        )
      }
    ]
  };

  // 7. Índice Completo (100% dos documentos linkados via @UUID)
  const jIndice = {
    name: JOURNAL_NAMES.indice,
    pages: [
      {
        name: 'Origens Regionais por Região',
        content: pageWrap(
          'Índice Completo — Origens Regionais',
          `${origens.length} origens regionais distribuídas em ${regioesSorted.length} regiões de Arton`,
          regioesSorted.map(([reg, list]) => `${sectionH2(reg, list.length)}${gridLinks('item', list, 2)}`).join('\n'),
          { hubKey: 'indice', prev: 'Cap. 5: Vida & Lei', next: 'Perigos, Itens, Parceiros, Tabelas & Macros' }
        )
      },
      {
        name: 'Perigos, Itens, Parceiros, Tabelas & Macros',
        content: pageWrap(
          'Índice Completo — Recursos Jogáveis',
          'Referência cruzada 100% linkada via @UUID em todos os 9 packs de PUB-ATLAS-DE-ARTON',
          [
            sectionH2('Perigos Regionais (Atores)', actorDocs.length),
            gridLinks('actor', actorDocs, 2),
            sectionH2('Armas, Equipamentos, Consumíveis & Tesouros', equip.length),
            gridLinks('item', equip, 2),
            sectionH2('Parceiros Regionais', parceiros.length),
            gridLinks('item', parceiros, 2),
            sectionH2('Regras Regionais Especiais', regras.length),
            gridLinks('item', regras, 2),
            sectionH2('Tabelas', tables.length),
            gridLinks('table', tables, 2),
            sectionH2('Macros', macros.length),
            gridLinks('macro', macros, 2)
          ].join('\n'),
          { hubKey: 'indice', prev: 'Origens Regionais' }
        )
      }
    ]
  };

  return [jIntro, jCap1, jCap2, jCap3, jCap4, jCap5, jIndice];
}

module.exports = buildJournals;
