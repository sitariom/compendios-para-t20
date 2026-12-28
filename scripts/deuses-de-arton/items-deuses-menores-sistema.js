#!/usr/bin/env node
/**
 * PUB-DEUSES-DE-ARTON (Tormenta 20 — Deuses de Arton JdA)
 * Subsistema completo de Deuses Menores (Capítulo 3, livro pp. 228–237; PDF pp. 230–239):
 *  - Naturezas de Deus Menor (5, p. 229)
 *  - Status Divino 1–5 (5, pp. 229–231, 234)
 *  - Papéis & Culto: Guardião Divino, Devotos, Paladino Único, Ascensão, Desafios Divinos (5, pp. 230–237)
 *  - Parceiros de Deus Menor: Sacerdote (Clero), Paladino Único, Mortal Ascendido, Devotos de Paróquia (4, pp. 235–236)
 *
 * Nota sobre Dádivas de Deuses Menores (pp. 234–236):
 *  Todas as 16 dádivas do livro já estão declaradas em `items-classe-frade.js`
 *  (Ampliar Conhecimento, Aprimoramento Divino, Aptidão Divina, Clero, Defesa Divina,
 *  Essência Divina, Imortal, Intuição Divina, Manifestação Divina, Milagre, Paladino Único,
 *  Paróquia, Presença Divina, Resiliência Divina, Semi-imortal e Vigor Divino).
 *  Nenhuma dádiva é duplicada aqui.
 *
 * Total: 19 itens standalone `Item:poder` (`tipo: 'geral'`, `subtipo: 'geral'`).
 * Regras estritas (Gates D1–D18 / tormenta20 1.5.015):
 *  - Zero `icons/svg/*` (todos os ícones e ActiveEffects usam `.webp` verificados).
 *  - Zero `chatFlavor` inventado (sempre vazio `""`).
 *  - Zero `...` ASCII no texto (usa reticências Unicode `…`).
 *  - Zero nomes duplicados (inclusive contra `items-classe-frade.js` e demais módulos).
 *  - ActiveEffects reais (`type: 'base'`, `transfer: true`) exclusivamente com chaves oficiais:
 *    `system.attributes.pm.bonus.total`, `system.pericias.reli.outros`,
 *    `system.modificadores.ataque.geral`, `system.attributes.defesa.outros`.
 */

const {
  makePowerEntry,
  buildActiveEffect,
  ICONS,
  safeIcon
} = require('./helpers');

function mkEff({
  name,
  img,
  description,
  origin,
  changes,
  disabled = true
}) {
  const icon = safeIcon(img, ICONS.defaultWebp);
  return buildActiveEffect({
    name,
    img: icon,
    type: 'base',
    transfer: true,
    disabled: Boolean(disabled),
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

function buildNaturezas() {
  const fp = ['Geral', 'Geral', 'Deuses Menores', 'Naturezas'];
  const baseTags = ['Deuses de Arton', 'JdA', 'Deus Menor', 'Natureza Divina'];
  const nat = (name, img, desc, extraTags = []) => makePowerEntry({
    name,
    tipo: 'geral',
    subtipo: 'geral',
    execucao: 'passive',
    custo: 0,
    page: 229,
    img: safeIcon(img, ICONS.concedido),
    tags: [...baseTags, ...extraTags],
    folderPath: fp,
    description: desc
  });

  return [
    nat(
      'Natureza Divina: Conceito Vivo',
      ICONS.bolaCristal,
      [
        '<p>A divindade se origina de uma ideia, um ato ou um evento específicos, que desperta a fé e devoção de um número suficiente de pessoas. Diferente de outros deuses menores, um <strong>conceito vivo não tem forma física</strong>.</p>',
        '<p><strong>Exemplos:</strong> Um Deus da Pesca que surge pela devoção dos pescadores a seu ofício, ou uma Deusa da Balada concebida pela adoração coletiva a uma canção.</p>',
        '<p><strong>Dádivas exclusivas e restrições:</strong> Cumpre o pré-requisito da dádiva <em>Ampliar Conhecimento</em> (p. 234). Não cumpre pré-requisitos de dádivas restritas a entidades primordiais, Dragões-Reais ou mortais ascendidos (<em>Aptidão Divina</em> e <em>Semi-imortal</em>). Em campanhas com jogadores, costuma ser representado por um <strong>Guardião Divino</strong> (p. 235).</p>'
      ].join(''),
      ['Conceito Vivo']
    ),

    nat(
      'Natureza Divina: Entidade Primordial',
      ICONS.amuleto,
      [
        '<p>São seres fundamentais, necessários para a vida dos artonianos ou para a própria existência em Arton, que surgiram espontaneamente nos primórdios da Criação. Embora sejam quase tão antigos quanto o próprio mundo, apenas aqueles que atraem a atenção de devotos se tornam deuses menores.</p>',
        '<p><strong>Exemplo:</strong> Mauziell, a Deusa das Avós (status divino 4, p. 231).</p>',
        '<p><strong>Dádivas e elegibilidade:</strong> Cumpre o pré-requisito das dádivas <em>Aptidão Divina</em> (p. 234) e <em>Semi-imortal</em> (p. 236; que por sua vez habilita <em>Imortal</em>, p. 235).</p>'
      ].join(''),
      ['Entidade Primordial']
    ),

    nat(
      'Natureza Divina: Dragão-Real',
      ICONS.cospeChamas,
      [
        '<p>Feras ancestrais de enorme poder físico e místico. Aqueles que descendem do pai de todos os dragões, Kallyadranoch, são dotados também de centelha divina, ocupando o posto de deuses menores. Alguns, como Sckhar, o Dragão-Rei do Fogo, exibem seu status divino abertamente; outros podem escolher formas mais discretas de exercer sua divindade.</p>',
        '<p><strong>Exemplos:</strong> Sckhar e Beluhga (status divino 5, p. 230).</p>',
        '<p><strong>Dádivas e elegibilidade:</strong> Cumpre o pré-requisito das dádivas <em>Aptidão Divina</em> (p. 234) e <em>Semi-imortal</em> (p. 236; que por sua vez habilita <em>Imortal</em>, p. 235).</p>'
      ].join(''),
      ['Dragão-Real']
    ),

    nat(
      'Natureza Divina: Mortal Ascendido',
      ICONS.coroa,
      [
        '<p>Este é o caminho dos mortais que buscam alcançar a divindade. Heróis que realizam grandes feitos podem atrair a admiração — e a devoção — daqueles impactados positivamente por seus atos. Mestres de habilidade extrema podem se tornar paradigmas divinos de sua arte ou técnica. Mesmo criaturas ditas irracionais, como animais, podem se tornar símbolos que despertam a fé de outros.</p>',
        '<p><strong>Regra para personagens jogadores:</strong> Um personagem que ascenda pelos próprios feitos recebe automaticamente a natureza <em>Mortal Ascendido</em> (a menos que seja um guardião divino, p. 234). Se for um NPC acompanhando seu guardião divino, pode fazê-lo como parceiro (p. 235).</p>',
        '<p><strong>Exemplos:</strong> Gwendolynn, a Deusa da Liberdade (status divino 3, p. 231) e Tibar, o Deus do Comércio (status divino 5, p. 233).</p>',
        '<p><strong>Dádivas e elegibilidade:</strong> Cumpre o pré-requisito das dádivas <em>Aptidão Divina</em> (p. 234) e <em>Semi-imortal</em> (p. 236; que por sua vez habilita <em>Imortal</em>, p. 235).</p>'
      ].join(''),
      ['Mortal Ascendido']
    ),

    nat(
      'Natureza Divina: Objeto Desperto',
      ICONS.joia,
      [
        '<p>Um item inanimado, como uma arma ou estatueta, pode se tornar magicamente consciente e ser cultuado por adoradores. Sua consciência pode ser resultado de um grande feito em que teve participação, ou fruto de algum ritual que lhe concedeu grande poder. Objetos despertos geralmente não se movem, repousando em um santuário ou local seguro; não raro, sua localização é destino de devotos peregrinos.</p>',
        '<p><strong>Exemplo:</strong> Alzakir, o Deus Menor das Flechas, um arco longo desperto de status divino 1 cujo guardião divino é o orc caçador Ghortur (p. 235).</p>',
        '<p><strong>Dádivas e Itens Despertos (p. 234):</strong> Dádivas marcadas para itens despertos funcionam de forma diferente — em vez de receber o benefício pessoalmente, o deus menor pode conceder o benefício a seu usuário (a critério do próprio deus). As dádivas com essa marcação são <em>Manifestação Divina</em> (p. 235), <em>Milagre</em> (p. 236) e <em>Presença Divina</em> (p. 236). Em jogo, um objeto desperto costuma ser representado por seu <strong>Guardião Divino</strong>.</p>'
      ].join(''),
      ['Objeto Desperto', 'Item Desperto']
    )
  ];
}

function buildStatusDivino() {
  const fp = ['Geral', 'Geral', 'Deuses Menores', 'Status Divino'];
  const baseTags = ['Deuses de Arton', 'JdA', 'Deus Menor', 'Status Divino'];
  const statusCard = ({ level, title, page, img, alcance, resumo, extras, maxDadivas, pmDevoto, desafioNota }) => {
    const desc = [
      `<p><strong>Escala do Culto:</strong> ${alcance}</p>`,
      `<p>${resumo}</p>`,
      '<ul>',
      `<li><strong>Status Divino:</strong> ${level} (escala de 1 a 5; status acima de 5 correspondem a deuses maiores).</li>`,
      `<li><strong>Círculo Máximo de Magias (devotos):</strong> Até o <strong>${level}º círculo</strong> para conjuradores divinos devotos (clérigos, druidas, frades…), salvo se o próprio conjurador for o deus menor (p. 230).</li>`,
      `<li><strong>Limite de Dádivas Pessoais:</strong> Máximo de <strong>${maxDadivas} dádivas</strong> (2 × status divino, p. 234).</li>`,
      `<li><strong>PM Adicionais (devotos de classes divinas):</strong> Em vez do segundo poder concedido, recebem <strong>+${pmDevoto} PM</strong> (1 + status divino), limitado pelo nível do devoto (p. 231).</li>`,
      `<li><strong>Desafios Divinos:</strong> No início de cada tempo entre aventuras, role <code>1d10 + ${level}</code> (p. 237). ${desafioNota}</li>`,
      ...extras.map((e) => `<li>${e}</li>`),
      '</ul>'
    ].join('');

    return makePowerEntry({
      name: `Status Divino ${level}: ${title}`,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page,
      img: safeIcon(img, ICONS.concedido),
      tags: [...baseTags, `Status ${level}`],
      folderPath: fp,
      description: desc,
      effects: [
        mkEff({
          name: `Devoto de Classe Divina — Status ${level} (+${pmDevoto} PM)`,
          img: safeIcon(img, ICONS.concedido),
          origin: `Status Divino ${level}: ${title}`,
          disabled: true,
          description: `Ative apenas em devotos de classes divinas (clérigo, druida, frade…) cujo deus menor possua status divino ${level}. Em vez do 2º poder concedido, concede +${pmDevoto} PM (limitado pelo nível do devoto).`,
          changes: [['system.attributes.pm.bonus.total', pmDevoto]]
        })
      ]
    });
  };

  return [
    statusCard({
      level: 1,
      title: 'Santo ou Herói Local',
      page: 229,
      img: ICONS.simbolo,
      alcance: 'Restrito a aldeias, famílias, tribos ou pequenos grupos de cultistas.',
      resumo: 'Estes “deuses” são pouco mais que santos ou heróis locais. Pode ser um ídolo de origem misteriosa, uma formação natural peculiar, uma antiga joia de família, algum animal curioso da região ou um líder carismático que sequer se considera um deus. É quase impossível para este deus menor ser conhecido fora de seu círculo.',
      maxDadivas: 2,
      pmDevoto: 2,
      desafioNota: 'Resultado possível: 2 a 11.',
      extras: [
        '<strong>Parceiros (se possuir a dádiva):</strong> <em>Clero</em> Iniciante; <em>Paladino Único</em> Iniciante; <em>Paróquia</em> Iniciante (6 devotos).',
        '<strong>Ascensão:</strong> É o status inicial obtido ao concluir duas recompensas em busca após um feito relevante (p. 234).'
      ]
    }),

    statusCard({
      level: 2,
      title: 'Culto Regional',
      page: 230,
      img: ICONS.mantoEclesiastico,
      alcance: 'Fiéis além das fronteiras de sua região de origem.',
      resumo: 'Este deus tem considerável poder pessoal, e seus feitos divinos já alcançam fiéis longe das fronteiras de sua região de origem. Além de sua própria potência divina, conta com o apoio de um grande número de adoradores e/ou de uma modesta organização formal estabelecida, capaz de acolher novos devotos e transmitir suas crenças.',
      maxDadivas: 4,
      pmDevoto: 3,
      desafioNota: 'Resultado possível: 3 a 12.',
      extras: [
        '<strong>Dádiva desbloqueada:</strong> Habilita <em>Aprimoramento Divino</em> (pré-requisito: status divino 2, p. 234).',
        '<strong>Parceiros (se possuir a dádiva):</strong> <em>Paróquia</em> evolui para <strong>Veterano</strong> (7 devotos, p. 236); <em>Clero</em> e <em>Paladino Único</em> permanecem Iniciantes.'
      ]
    }),

    statusCard({
      level: 3,
      title: 'Culto de Reino',
      page: 230,
      img: ICONS.mantoCerimonial,
      alcance: 'Reinos inteiros e conhecimento mesmo em terras distantes.',
      resumo: 'Neste nível surgem deuses menores cujos nomes são entoados através de reinos inteiros, ou conhecidos mesmo em terras distantes. Podem ser animais ou monstros de determinado tipo (Deus dos Coelhos, Deusa das Múmias, Deus dos Trobos), emoções menores, fenômenos estranhos, objetos importantes, festivais locais ou atividades valiosas. Grande parte dos deuses menores mais conhecidos em Arton atingiu este status.',
      maxDadivas: 6,
      pmDevoto: 4,
      desafioNota: 'Resultado possível: 4 a 13.',
      extras: [
        '<strong>Exemplo:</strong> Gwendolynn, a Deusa da Liberdade (mortal ascendida, p. 231).',
        '<strong>Parceiros (se possuir a dádiva):</strong> <em>Clero</em> evolui para <strong>Veterano</strong> (p. 235); <em>Paróquia</em> evolui para <strong>Mestre</strong> (9 devotos, dano 1d8+1, p. 236); <em>Paladino Único</em> permanece Iniciante.'
      ]
    }),

    statusCard({
      level: 4,
      title: 'Grande Povo ou Ideia',
      page: 230,
      img: ICONS.coroa,
      alcance: 'Grandes povos, raças sem deus maior próprio, ideias poderosas ou aspectos culturais de nações inteiras.',
      resumo: 'Representam grandes povos ou raças (como Hurlaagh, o Deus dos Hobgoblins), ideias poderosas (como o Deus das Cidades) ou aspectos culturais muito importantes em nações inteiras (como Hippion, o Deus dos Cavalos, em Namalkah). Mesmo povos com divindade criadora própria podem venerar vários deuses menores deste patamar — como Goharom, Granto, Klangor e Zakharov entre os anões.',
      maxDadivas: 8,
      pmDevoto: 5,
      desafioNota: 'Resultado possível: 5 a 14+ (inclui risco de <em>Maldição de Deus Maior</em>).',
      extras: [
        '<strong>Exemplo:</strong> Mauziell, a Deusa das Avós (entidade primordial, p. 231).',
        '<strong>Parceiros (se possuir a dádiva):</strong> <em>Paladino Único</em> evolui para <strong>Veterano</strong> (libera <em>Golpe Divino</em>*, p. 236); <em>Clero</em> permanece Veterano; <em>Paróquia</em> já é Mestre.'
      ]
    }),

    statusCard({
      level: 5,
      title: 'Soberano Menor',
      page: 230,
      img: ICONS.auraSagrada,
      alcance: 'Influência continental e entre os seres mais poderosos de Arton.',
      resumo: 'Os mais soberanos e influentes deuses menores estão também entre os seres mais poderosos de Arton — como os Dragões-Reais divinos (Sckhar e Beluhga) ou Tibar, o Deus do Comércio. Até onde se sabe, <strong>apenas deuses menores de status 5 são capazes de ascender como divindades maiores</strong> quando o Panteão está incompleto. Já foram mais numerosos, mas muitos tombaram durante a Batalha dos Deuses contra a Tormenta na retomada de Tamu-ra.',
      maxDadivas: 10,
      pmDevoto: 6,
      desafioNota: 'Resultado possível: 6 a 15+ (risco elevado de <em>Maldição de Deus Maior</em>).',
      extras: [
        '<strong>Exemplo:</strong> Tibar, o Deus do Comércio (mortal ascendido, p. 233).',
        '<strong>Parceiros (se possuir a dádiva):</strong> <em>Clero</em> evolui para <strong>Mestre</strong> (p. 235); <em>Paladino Único</em> evolui para <strong>Mestre</strong> (+3 ataque/Defesa e <em>Cura Pelas Mãos</em>*, p. 236); <em>Paróquia</em> já é Mestre.'
      ]
    })
  ];
}

function buildPapeisECulto() {
  const fp = ['Geral', 'Geral', 'Deuses Menores', 'Papéis & Culto'];
  const baseTags = ['Deuses de Arton', 'JdA', 'Deus Menor', 'Regras de Culto'];

  return [
    makePowerEntry({
      name: 'Guardião Divino (Deus Menor)',
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: 235,
      img: ICONS.escudoPesado,
      tags: [...baseTags, 'Guardião Divino'],
      folderPath: fp,
      description: [
        '<p>As regras para jogar como um deus menor presumem que o próprio personagem irá se tornar uma divindade (geralmente um mortal ascendido). Entretanto, quando um jogador deseja promover a fé em um deus menor de outra natureza (como um conceito vivo ou um objeto desperto) — ou quando o deus menor é um NPC —, ele assume o papel de <strong>guardião divino</strong>.</p>',
        '<ul>',
        '<li><strong>Papel e devoção:</strong> O guardião divino é o principal representante do deus menor (como o paladino encarregado de empunhar um deus-escudo ou o orador dedicado a espalhar a fé em um conceito vivo). Ao concluir a ascensão do deus, o guardião torna-se devoto do novo deus menor (p. 234).</li>',
        '<li><strong>Ações divinas:</strong> Em termos de regras, é o guardião divino quem executa todas as buscas e ações necessárias para que o deus aumente seu status divino e obtenha novas dádivas (como se ele próprio fosse o deus menor).</li>',
        '<li><strong>Benefícios de dádivas:</strong> O guardião recebe os benefícios de qualquer dádiva do deus menor que, a critério do mestre, possa se aplicar a ele (por exemplo, se o deus tiver <em>Aprimoramento Divino</em>, o guardião também recebe +1 em um atributo).</li>',
        '<li><strong>Presença do deus:</strong> O guardião também pode contar com a presença física ou direta da divindade — um mortal ascendido pode acompanhá-lo como parceiro, enquanto um objeto desperto pode ser empunhado pelo guardião. O mestre tem a palavra final sobre como e se o deus menor acompanha seu guardião.</li>',
        '</ul>',
        '<p><strong>Exemplo (p. 235):</strong> <em>Ghortur</em>, um orc caçador, foi escolhido por seu povo como guardião divino de <em>Alzakir</em>, o Deus Menor das Flechas (um arco longo desperto de status divino 1). Como seu guardião, Ghortur executa as ações para elevar o status e conquistar dádivas para Alzakir; em troca, pode empunhá-lo como uma de suas armas e se beneficia de quaisquer dádivas aplicáveis.</p>'
      ].join('')
    }),

    makePowerEntry({
      name: 'Devotos de Deus Menor',
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: 230,
      img: ICONS.clerigo,
      tags: [...baseTags, 'Devotos'],
      folderPath: fp,
      description: [
        '<p>Todos os deuses menores podem ter <strong>clérigos</strong> e <strong>frades</strong>. Conforme suas naturezas, também podem ter <strong>druidas</strong> e <strong>paladinos</strong> (sujeito à regra do Paladino Único), bem como aceitar devotos de outras raças ou classes. Cada deus menor possui suas próprias crenças e objetivos, símbolo sagrado, obrigações e restrições e demais características descritas em <em>Tormenta20</em>, p. 96.</p>',
        '<h3>Círculos de Magias</h3>',
        '<p>Devotos de deuses menores em classes conjuradoras divinas (clérigos, druidas, frades…) podem aprender e lançar magias apenas até o <strong>círculo máximo que seu deus oferece</strong> (limitado pelo status divino), mesmo que o nível do devoto permita acesso a círculos superiores. Ao atingir esse limite, existem três caminhos:</p>',
        '<ul>',
        '<li>Acatar a limitação por lealdade ao deus;</li>',
        '<li>Abandonar sua devoção e buscar uma divindade mais poderosa; ou</li>',
        '<li>Buscar ativamente elevar o status divino de sua divindade, arrebanhando mais devotos e realizando feitos que promovam sua causa.</li>',
        '</ul>',
        '<p><strong>Exceção para o próprio Deus Menor:</strong> Essa limitação vale <em>apenas para os devotos</em>. Um conjurador divino (clérigo, druida ou frade) — ou qualquer personagem capaz de lançar magias divinas — que se torne um deus menor continua lançando qualquer círculo de magia a que já tivesse acesso, independente de seu status divino (ex.: um clérigo de 13º nível e deus menor de status 2 continua lançando magias de 4º círculo).</p>',
        '<h3>Poder Concedido (p. 231)</h3>',
        '<p>Cada deus menor oferece um <strong>único poder concedido</strong>. Para devotos de classes divinas (que normalmente teriam direito a dois poderes concedidos), em vez do segundo poder o devoto recebe uma quantidade de <strong>PM adicionais igual a 1 + o status divino do deus</strong>, limitada por seu nível.</p>'
      ].join('')
    }),

    makePowerEntry({
      name: 'Deuses Menores e Paladinos',
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: 230,
      img: ICONS.paladino,
      tags: [...baseTags, 'Paladino Único'],
      folderPath: fp,
      description: [
        '<p>Campeões divinos são um luxo para deuses menores; abençoá-los com poderes especiais muitas vezes está no limite de suas capacidades. Assim, um deus menor que aceite paladinos entre seus seguidores pode ter <strong>apenas um paladino por vez</strong>.</p>',
        '<ul>',
        '<li><strong>Papel:</strong> Este guerreiro santo costuma ser responsável pela segurança pessoal do deus, atuando como fiel guarda-costas, mas também pode ser enviado em missões especiais.</li>',
        '<li><strong>Vínculo:</strong> A ligação entre um deus menor e seu paladino único é sempre muito forte — mais que servo e senhor, muitas vezes são grandes amigos, ou mesmo amantes.</li>',
        '<li><strong>Restrição de dádiva (p. 236):</strong> Um deus menor personagem jogador só pode escolher a dádiva <em>Paladino Único</em> se aceitar paladinos entre seus devotos e se nem ele próprio nem outro membro do grupo for o paladino único.</li>',
        '</ul>'
      ].join('')
    }),

    makePowerEntry({
      name: 'Ascensão a Deus Menor',
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: 234,
      img: ICONS.abencoado,
      tags: [...baseTags, 'Ascensão', 'Busca'],
      folderPath: fp,
      description: [
        '<p>Qualquer personagem jogador pode tentar se tornar um deus menor (ou ajudar uma entidade a fazê-lo como seu guardião divino). Demais deuses menores (NPCs) dispensam estas regras (p. 236).</p>',
        '<h3>1. Feito Relevante &amp; Ascensão (pp. 233–234)</h3>',
        '<ul>',
        '<li><strong>Feito relevante:</strong> Realize em jogo (sozinho ou com aliados) um feito que o transforme em um símbolo de significado específico — de salvar uma metrópole a proteger uma pequena aldeia de um mal ancestral. O mestre tem a palavra final sobre se o feito é relevante o bastante.</li>',
        '<li><strong>Busca divina:</strong> Execute uma busca (<em>Tormenta20</em>, p. 278) relacionada ao tipo de deus que almeja ser. Acumule <strong>duas recompensas</strong> (que não oferecem outros benefícios; não precisam ser na mesma busca nem sequenciais).</li>',
        '<li><strong>Resultado:</strong> Você se torna um deus menor de <strong>status divino 1</strong>, de natureza <em>Mortal Ascendido</em> (salvo se for um guardião divino). Você perde qualquer devoção anterior e passa a ser devoto de si mesmo (ou, se for guardião divino, devoto do novo deus menor).</li>',
        '</ul>',
        '<h3>2. Evoluindo o Status Divino (p. 234)</h3>',
        '<p>Para aumentar seu status divino em +1 (até o máximo de 5), execute buscas especiais dedicadas a conquistar mais seguidores (construir um santuário, peregrinar resolvendo problemas, espalhar sua fé). Ao acumular <strong>duas recompensas</strong> nessas buscas, o status divino sobe em +1.</p>',
        '<h3>3. Conquistando Dádivas (p. 234)</h3>',
        '<p>Dádivas não são ganhas automaticamente. Entre aventuras, realize uma busca para aprimorar seus poderes divinos: <strong>cada recompensa concede uma dádiva a sua escolha</strong> cujos pré-requisitos você cumpra. O máximo de dádivas é igual a <strong>2 × seu status divino</strong>. Benefícios de dádivas contam como bônus de estruturas e <em>não se acumulam</em> com outros bônus de estruturas (bases, domínios, negócios).</p>',
        '<p><em>Dádivas e Itens Despertos:</em> As dádivas <em>Manifestação Divina</em>, <em>Milagre</em> e <em>Presença Divina</em> podem ter seus benefícios concedidos ao usuário caso o deus menor seja um objeto desperto.</p>'
      ].join('')
    }),

    makePowerEntry({
      name: 'Desafios Divinos',
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: 237,
      img: ICONS.auraAterradora,
      tags: [...baseTags, 'Desafios Divinos'],
      folderPath: fp,
      description: [
        '<p>Tornar-se deus menor é relativamente simples; continuar sendo é bem mais trabalhoso. No início de cada <strong>tempo entre aventuras</strong>, role <strong>1d10 + seu status divino</strong> e consulte os resultados abaixo:</p>',
        '<table><thead><tr><th>1d10 + Status</th><th>Desafio</th><th>Efeito</th></tr></thead><tbody>',
        '<tr><td>2 a 6</td><td><strong>Nenhum desafio</strong></td><td>Seus fiéis estão satisfeitos e nenhum problema os aflige por ora.</td></tr>',
        '<tr><td>7 a 8</td><td><strong>Súplicas dos Fiéis</strong></td><td>Auxilie fiéis em uma tarefa complexa (colheita, construção, disputa). Teste de Religião (ou outra perícia do conceito aprovada pelo mestre), <strong>CD 20 + 2 × status divino</strong>. Em falha, durante a próxima aventura seus PM máximos diminuem em 1 por nível de personagem.</td></tr>',
        '<tr><td>9</td><td><strong>Ladainha Incessante</strong></td><td>Fiéis importunam você pedindo milagres. Você fica <strong>fatigado</strong> pela próxima aventura (mesmo se imune a essa condição).</td></tr>',
        '<tr><td>10</td><td><strong>Reza Torta</strong></td><td>Pessoas rezam contra você culpando-o por pequenas desgraças. Você fica <strong>frustrado</strong> pela próxima aventura (mesmo se imune a essa condição).</td></tr>',
        '<tr><td>11</td><td><strong>Inquisidores</strong></td><td>Um grupo espalha que você é herege ou falso deus. Pela próxima aventura, seu <strong>status divino é reduzido em 1</strong>.</td></tr>',
        '<tr><td>12</td><td><strong>Visita Extraplanar</strong></td><td>Um espírito (celestial ou abissal, Cap. 4) de ND equivalente ao do grupo surge na próxima aventura para lutar com inimigos ou atrapalhar o grupo.</td></tr>',
        '<tr><td>13</td><td><strong>Interferência Pessoal</strong></td><td>A energia divina interfere em seu equipamento encantado: <strong>um de seus itens mágicos, escolhido aleatoriamente, é destruído</strong>.</td></tr>',
        '<tr><td>14+</td><td><strong>Maldição de Deus Maior</strong></td><td>Um deus maior invejoso lança sua ira. Faça <strong>três testes de perícias diferentes</strong> (como uma busca; <em>Tormenta20</em>, p. 278) e passe nos três. Se falhar, seu status divino reduz em 1 e você fica <strong>alquebrado</strong> pela próxima aventura.</td></tr>',
        '</tbody></table>'
      ].join('')
    })
  ];
}

function buildParceiros() {
  const fp = ['Geral', 'Geral', 'Deuses Menores', 'Parceiros'];
  const baseTags = ['Deuses de Arton', 'JdA', 'Deus Menor', 'Parceiro'];

  return [
    makePowerEntry({
      name: 'Parceiro Divino: Sacerdote (Clero)',
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: 235,
      img: ICONS.trajeSacerdote,
      tags: [...baseTags, 'Clero', 'Sacerdote'],
      folderPath: fp,
      requisitos: 'Dádiva Clero (pré-requisito: Paróquia).',
      description: [
        '<p>Um sacerdote fiel de sua religião que o acompanha como parceiro. Ao escolhê-lo, defina um tipo entre <strong>adepto</strong>, <strong>magivocador</strong> ou <strong>médico</strong> (<em>Tormenta20</em>, p. 260). Além do benefício do tipo escolhido, ele fornece <strong>+2 em Religião e em uma segunda perícia relacionada ao seu conceito</strong> (exceto Luta ou Pontaria).</p>',
        '<ul>',
        '<li><strong>Iniciante (Status Divino 1–2):</strong> Benefícios de parceiro iniciante do tipo escolhido +2 em Religião e na 2ª perícia do conceito.</li>',
        '<li><strong>Veterano (Status Divino 3–4):</strong> Ao alcançar status divino 3, o sacerdote torna-se parceiro veterano.</li>',
        '<li><strong>Mestre (Status Divino 5):</strong> Ao alcançar status divino 5, o sacerdote torna-se parceiro mestre.</li>',
        '<li><strong>Substituição:</strong> Caso o sacerdote morra, você pode treinar outro com <strong>uma semana de trabalho</strong>.</li>',
        '</ul>'
      ].join(''),
      effects: [
        mkEff({
          name: 'Parceiro Sacerdote (+2 Religião)',
          img: ICONS.trajeSacerdote,
          origin: 'Parceiro Divino: Sacerdote (Clero)',
          disabled: true,
          description: 'Ative enquanto acompanhado pelo sacerdote do Clero. Lembre-se de aplicar também +2 na segunda perícia relacionada ao conceito (exceto Luta ou Pontaria) e o benefício de adepto, magivocador ou médico.',
          changes: [['system.pericias.reli.outros', 2]]
        })
      ]
    }),

    makePowerEntry({
      name: 'Parceiro Divino: Paladino Único',
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: 236,
      img: ICONS.paladino,
      tags: [...baseTags, 'Paladino Único'],
      folderPath: fp,
      requisitos: 'Dádiva Paladino Único (aceitar paladinos; nenhum membro do grupo pode ser o paladino único).',
      description: [
        '<p>O guerreiro sagrado, protetor, campeão e, muitas vezes, melhor amigo do deus menor. Atua como parceiro fiel de combate e guarda-costas:</p>',
        '<ul>',
        '<li><strong>Iniciante (Status Divino 1–3):</strong> Você recebe <strong>+2 em testes de ataque e na Defesa</strong>.</li>',
        '<li><strong>Veterano (Status Divino 4):</strong> Além do anterior, você pode usar a habilidade <em>Golpe Divino</em>* como um paladino de nível igual ao seu.</li>',
        '<li><strong>Mestre (Status Divino 5):</strong> Os bônus mudam para <strong>+3 em testes de ataque e na Defesa</strong>, e você também pode usar a habilidade <em>Cura Pelas Mãos</em>* como um paladino de nível igual ao seu.</li>',
        '</ul>',
        '<p><em>*Se você já tiver alguma dessas habilidades, em vez disso seu custo diminui em –1 PM.</em></p>',
        '<p><strong>Substituição:</strong> Caso o paladino morra, você pode sagrar outro com <strong>uma semana de oração</strong>.</p>'
      ].join(''),
      effects: [
        mkEff({
          name: 'Paladino Único — Iniciante/Veterano (+2 Ataque e Defesa)',
          img: ICONS.paladino,
          origin: 'Parceiro Divino: Paladino Único',
          disabled: true,
          description: 'Ative para parceiro Paladino Único Iniciante (status 1–3) ou Veterano (status 4; libera também Golpe Divino*).',
          changes: [
            ['system.modificadores.ataque.geral', 2],
            ['system.attributes.defesa.outros', 2]
          ]
        }),
        mkEff({
          name: 'Paladino Único — Mestre (+3 Ataque e Defesa)',
          img: ICONS.paladino,
          origin: 'Parceiro Divino: Paladino Único',
          disabled: true,
          description: 'Ative para parceiro Paladino Único Mestre (status 5; libera também Golpe Divino* e Cura Pelas Mãos*).',
          changes: [
            ['system.modificadores.ataque.geral', 3],
            ['system.attributes.defesa.outros', 3]
          ]
        })
      ]
    }),

    makePowerEntry({
      name: 'Parceiro Divino: Deus Menor (Mortal Ascendido)',
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: 235,
      img: ICONS.abencoado,
      tags: [...baseTags, 'Guardião Divino', 'Mortal Ascendido'],
      folderPath: fp,
      requisitos: 'Ser Guardião Divino de um deus menor NPC de natureza Mortal Ascendido.',
      description: [
        '<p>Quando um deus menor de natureza <em>Mortal Ascendido</em> é um NPC representado em jogo por um <strong>Guardião Divino</strong>, a própria divindade pode acompanhar seu guardião em aventuras como um parceiro (a critério do mestre).</p>',
        '<ul>',
        '<li><strong>Benefícios de dádivas:</strong> Independente do tipo de parceiro definido pelo mestre, o guardião recebe os benefícios de quaisquer dádivas do deus menor que possam se aplicar a ele (ex.: <em>Aprimoramento Divino</em>, <em>Defesa Divina</em>, <em>Essência Divina</em>).</li>',
        '<li><strong>Arbitragem do mestre:</strong> O livro não impõe um único tipo fixo de parceiro — o mestre tem a palavra final sobre o tipo (adepto, combatente, guardião, etc.), patamar e condições sob as quais o deus menor acompanha seu guardião divino.</li>',
        '</ul>'
      ].join('')
    }),

    makePowerEntry({
      name: 'Parceiro Divino: Devotos de Paróquia',
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: 236,
      img: ICONS.mantoEclesiastico,
      tags: [...baseTags, 'Paróquia', 'Capangas'],
      folderPath: fp,
      requisitos: 'Dádiva Paróquia.',
      description: [
        '<p>Um grupo de devotos fervorosos (capangas) que acompanha o deus menor como um único parceiro, auxiliando em tarefas cotidianas e em combate:</p>',
        '<ul>',
        '<li><strong>Benefícios fora de combate:</strong> Sua condição de descanso é uma categoria acima do padrão pelos cuidados prestados, e os devotos executam pequenas tarefas (entregar mensagens, comprar itens, etc.).</li>',
        '<li><strong>Iniciante (Status Divino 1):</strong> <strong>6 devotos</strong> (deslocamento 9m, Defesa 10 + sua Sabedoria, 1 PV, dano <strong>1d6+1 de perfuração</strong> cada).</li>',
        '<li><strong>Veterano (Status Divino 2):</strong> O grupo aumenta para <strong>7 devotos</strong> (mesmas estatísticas individuais).</li>',
        '<li><strong>Mestre (Status Divino 3+):</strong> O grupo aumenta para <strong>9 devotos</strong> e o dano individual aumenta para <strong>1d8+1 de perfuração</strong>.</li>',
        '</ul>',
        '<h3>Uso em Combate</h3>',
        '<ul>',
        '<li>Gaste uma <strong>ação completa</strong> para posicionar cada devoto em um espaço desocupado em alcance curto.</li>',
        '<li>Uma vez posicionados, gaste uma <strong>ação de movimento</strong> para fazê-los se mover seu deslocamento, ou uma <strong>ação padrão</strong> para causar dano automático a criaturas adjacentes.</li>',
        '<li>Os devotos falham automaticamente em qualquer teste oposto. Um devoto reduzido a 0 PV não pode ser usado pelo restante da cena.</li>',
        '<li><strong>Substituição:</strong> Se os devotos morrerem, você pode conclamar outros com <strong>uma semana de pregação</strong>.</li>',
        '</ul>',
        '<p><em>Para regras gerais de capangas, veja Heróis de Arton, Capítulo 4: Regras Opcionais.</em></p>'
      ].join('')
    })
  ];
}

module.exports = function buildDeusesMenoresSistema() {
  return [
    ...buildNaturezas(),
    ...buildStatusDivino(),
    ...buildPapeisECulto(),
    ...buildParceiros()
  ];
};
