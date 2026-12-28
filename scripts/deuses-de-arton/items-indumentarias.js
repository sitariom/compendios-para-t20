#!/usr/bin/env node
/**
 * Indumentárias Religiosas — PUB-DEUSES-DE-ARTON (Tormenta 20 — Deuses de Arton JdA)
 * Capítulo 1 (livro pp. 11–32 / PDF pp. 13–34):
 *   - 21 Sacerdotes (20 Deuses Maiores + Panteão, pp. 12–21)
 *   - 6 Druidas (Aharadak, Allihanna, Megalokk, Oceano, Tenebra, Arton, pp. 24–27)
 *   - 9 Paladinos (Azgher, Khalmyr, Lena, Lin-Wu, Marah, Tanna-Toh, Thyatis, Valkaria, Bem, pp. 28–32)
 *
 * Total: 36 itens (`type: 'equipamento'`, `tipo: 'vestuario'`, `preco: 30`, `espacos: 1`),
 * pasta ['Equipamentos', 'Indumentárias Religiosas', '<Classe>s'].
 */

const {
  ICONS,
  safeIcon,
  deityIcon,
  makeGearEntry,
  buildActiveEffect
} = require('./helpers');

const GE = (file) => safeIcon(`systems/tormenta20/icons/itens/gerais/${file}`, ICONS.trajeSacerdote);
const IM = (file) => safeIcon(`systems/tormenta20/icons/itens/itens-magicos/${file}`, ICONS.mantoCerimonial);
const EQ = (file) => safeIcon(`systems/tormenta20/icons/itens/equipamentos/${file}`, ICONS.armaduraCouro);
const MA = (file) => safeIcon(`systems/tormenta20/icons/magias/${file}`, ICONS.mantoEclesiastico);

const NOTA_REGRA_P11 = 'Vestimenta típica do devoto. Usar outras vestes não viola as Obrigações &amp; Restrições, mas pode influenciar testes sociais com outros devotos da mesma divindade (<em>Deuses de Arton</em>, p. 11). Ative o efeito situacional abaixo (+2 em Diplomacia e Religião) ao interagir com devotos da mesma fé.';

const INDUMENTARIAS = [
  // SACERDOTES (21)
  {
    classe: 'Sacerdote',
    deus: 'Aharadak',
    page: 12,
    img: GE('farrapos-de-ermitao.webp'),
    text: 'Muitos desprezam o uso de roupas diferenciadas, que consideram apego fútil à individualidade, vestindo apenas mantos rústicos. Outros glorificam o Devorador com trajes elaborados, invariavelmente em vermelho vivo.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Allihanna',
    page: 13,
    img: GE('manto-camuflado.webp'),
    text: 'O xamã tende a usar trajes cerimoniosos, em tons naturais e sóbrios de verde e marrom, para inspirar respeito entre os seus. Ostenta amuletos, pinturas ritualísticas e símbolos sagrados, cultivando uma aura de mistério.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Arsenal',
    page: 13,
    img: EQ('meia-armadura.webp'),
    text: 'Buscando emular a forma blindada de seu deus, o sacerdote procura vestir tantas camadas de metal quanto puder, preferencialmente nas cores verde e púrpura.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Azgher',
    page: 13,
    img: GE('manto-cerimonial.webp'),
    text: 'Sacerdotes de Azgher normalmente vestem branco com detalhes em dourado. Sempre escondem o rosto, conforme as exigências de sua crença, usando desde simples lenços a belas máscaras douradas, que podem trazer gravada a figura do sol. Outros exibem o símbolo sagrado como joia, bandeira ou escudo.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Hyninn',
    page: 14,
    img: GE('traje-de-viajante.webp'),
    text: 'Quando não precisa esconder sua devoção real, o clérigo de Hyninn se veste como um sacerdote comum, exibindo seus instrumentos de ofício em cintos e bolsas. Vários ocultam o rosto com lenços e máscaras, como se fossem justiceiros misteriosos.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Kallyadranoch',
    page: 14,
    img: IM('manto-do-fascinio.webp'),
    text: 'A vestimenta deste sacerdote costuma ser chamativa e colorida, com motivos dracônicos. Muitos usam armaduras decoradas com escamas, garras e presas artesanais; outros preferem majestosos mantos e robes. O clérigo de Kallyadranoch não quer passar despercebido.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Khalmyr',
    page: 15,
    img: GE('manto-eclesiastico.webp'),
    text: 'Sacerdotes de Khalmyr são facilmente reconhecíveis em seus mantos azul-escuros, exibindo em branco o símbolo sagrado. Poucos escolhem vestimentas diferentes.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Lena',
    page: 15,
    img: IM('estola-da-serenidade.webp'),
    text: 'Sacerdotisas de Lena vestem cores brilhantes como verde, amarelo e branco. Dizem que elas têm mania de limpeza: gostam de roupas asseadas e banhos constantes (tal “mania” salvou incontáveis vidas de pacientes sob seus cuidados, livrando-os de infecções).'
  },
  {
    classe: 'Sacerdote',
    deus: 'Lin-Wu',
    page: 15,
    img: GE('veste-de-seda.webp'),
    text: 'O típico clérigo de Lin-Wu veste trajes de seda com as cores brilhantes de seu Deus Samurai: vermelho, verde e dourado.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Marah',
    page: 16,
    img: GE('traje-artista.webp'),
    text: 'Clérigos e frades de Marah vestem branco, mas adotam cores mais festivas em celebrações. Usam mantos, mas também vestimentas mais insinuantes que os sacerdotes de outros deuses.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Megalokk',
    page: 16,
    img: GE('capa-pesada.webp'),
    text: 'Xamãs de Megalokk quase nunca usam roupas, visto que quase sempre têm pelagem, escamas, carapaça e outras formas de proteção corporal. Quase todos, contudo, ostentam montes de amuletos feitos de ossos e outros “troféus”.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Nimb',
    page: 17,
    img: GE('traje-estrangeiro.webp'),
    text: 'Como esperado, clérigos e frades de Nimb não têm vestimentas típicas. Alguns escolhem trajes clericais convencionais (o que é raro), outros usam vestes que ninguém mais ousaria. A única constante é que adotam faces de dados, ou outros temas relacionados a jogos, como seu símbolo sagrado.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Oceano',
    page: 17,
    img: GE('capa-esvoacante.webp'),
    text: 'Clérigos do Oceano costumam trajar roupas sumárias, próprias para natação, ou mantos adornados com temas náuticos: âncoras, barcos, peixes, estrelas-do-mar…'
  },
  {
    classe: 'Sacerdote',
    deus: 'Sszzaas',
    page: 18,
    img: GE('traje-da-corte.webp'),
    text: 'Quando não escondem sua devoção, sacerdotes de Sszzaas usam trajes ornamentados com motivos de serpentes. Em outras situações, vestem o que parecer mais vantajoso para seu disfarce atual.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Tanna-Toh',
    page: 18,
    img: GE('robe-mistico.webp'),
    text: 'Sacerdotes de Tanna-Toh vestem branco, amarelo e/ou cinza claro, em geral cultivando certa elegância acadêmica. Muitos usam óculos (ou monóculos), boinas, cachecóis, lenços e joias delicadas.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Tenebra',
    page: 19,
    img: IM('manto-da-noite.webp'),
    text: 'Muitos sacerdotes de Tenebra vestem mantos e armaduras negras, exibindo no peito a estrela da deusa. Existem aqueles que consideram seus trajes escuros como honraria à deusa, não poupando elegância e sofisticação.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Thyatis',
    page: 20,
    img: IM('manto-da-resistencia.webp'),
    text: 'Clérigos de Thyatis vestem tons chamativos de laranja, dourado e amarelo, emulando as chamas da ave fênix.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Thwor',
    page: 20,
    img: deityIcon('Thwor', ICONS.trajeSacerdote),
    text: 'Sacerdotes de Thwor usam trajes típicos da cultura duyshidakk, muitas vezes coloridos e com vários adornos. Contudo, como essa cultura foi suprimida por séculos, as vestimentas podem variar muito.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Valkaria',
    page: 21,
    img: GE('tabardo.webp'),
    text: 'Ainda que a estátua da deusa represente seu tempo de cativeiro, quase todos os devotos trazem essa efígie na veste, escudo ou placa peitoral. Há quem utilize uma miniatura metálica da própria estátua como maça ou martelo de guerra. Suas cores preferidas são vermelho e púrpura.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Wynna',
    page: 21,
    img: IM('robe-do-arquimago.webp'),
    text: 'Muitos destes clérigos usam mantos como magos, outros escolhem indumentárias mais exóticas, refletindo suas magias preferidas. Como única constante, suas vestes incluem anéis metálicos que constituem o símbolo sagrado de Wynna.'
  },
  {
    classe: 'Sacerdote',
    deus: 'Panteão',
    page: 21,
    img: GE('traje-de-sacerdote.webp'),
    text: 'Sacerdotes do Panteão se vestem de forma simples, em mantos ou batinas. Quando são aventureiros, usam qualquer tipo de armadura, mas não armas cortantes ou perfurantes — essas derramam sangue, algo que eles consideram proibido.'
  },

  // DRUIDAS (6)
  {
    classe: 'Druida',
    deus: 'Aharadak',
    page: 24,
    img: deityIcon('Aharadak', ICONS.capaPesada),
    text: 'Invariavelmente, veste vermelho. De preferência trajes rústicos com materiais obtidos em áreas de Tormenta.'
  },
  {
    classe: 'Druida',
    deus: 'Allihanna',
    page: 25,
    img: IM('manto-elfico.webp'),
    text: 'Muitos druidas vestem apenas trapos. Outros encontram formas criativas de conseguir material para roupas: couro de grandes répteis (que descamam de tempos em tempos), membranas de grandes ovos, seda de casulos, conchas, folhas, flores, plumas. Outros ainda tratam com carinho uma vestimenta obtida em alguma ocasião especial, ou recebida de alguém importante.'
  },
  {
    classe: 'Druida',
    deus: 'Megalokk',
    page: 25,
    img: GE('capa-pesada.webp'),
    text: 'Visto que suas formas selvagens monstruosas acabam por destruir qualquer vestimenta, druidas de Megalokk quase nunca se incomodam em vestir algo. No máximo, usam trajes rústicos de pele ou carapaça extraída de presas anteriores.'
  },
  {
    classe: 'Druida',
    deus: 'Oceano',
    page: 25,
    img: deityIcon('Oceano', ICONS.capaEsvoacante),
    text: 'É raro que usem qualquer tipo de vestimenta, além de tangas simples ou algas marinhas. Também não costumam usar armas, armaduras, ferramentas ou qualquer objeto que se deteriore em contato prolongado com a água do mar.'
  },
  {
    classe: 'Druida',
    deus: 'Tenebra',
    page: 26,
    img: deityIcon('Tenebra', ICONS.manto),
    text: 'Como outros devotos de Tenebra, preferem se vestir de negro. Muitos usam armaduras ou ornamentos de ossos, feitos com partes de mortos-vivos destruídos, para honrá-los.'
  },
  {
    classe: 'Druida',
    deus: 'Arton',
    page: 27,
    img: GE('farrapos-de-ermitao.webp'),
    text: 'Druidas de Arton vestem apenas materiais que não exigem sacrifícios desnecessários de seres viventes: lã tosquiada, seda de casulos ou teias, membranas de grandes ovos, couro descamado de répteis…'
  },

  // PALADINOS (9)
  {
    classe: 'Paladino',
    deus: 'Azgher',
    page: 28,
    img: IM('armadura-da-luz.webp'),
    text: 'Diferente do paladino clássico, muitas vezes visto como um cavaleiro em armadura brilhante, o soldado santo de Azgher se veste como os povos do deserto. Usa trajes brancos que dispersam calor, com detalhes dourados, muitas vezes exibindo o símbolo sagrado em um escudo pequeno. Traz o rosto oculto, conforme as exigências de seu deus.'
  },
  {
    classe: 'Paladino',
    deus: 'Khalmyr',
    page: 28,
    img: MA('manto-do-cruzado.webp'),
    text: 'O paladino da Justiça se veste de azul e branco, exibindo com orgulho o símbolo sagrado de Khalmyr em sua armadura, escudo ou flâmula.'
  },
  {
    classe: 'Paladino',
    deus: 'Lena',
    page: 29,
    img: MA('vestimenta-da-fe.webp'),
    text: 'Como as sacerdotisas, paladinos de Lena vestem verde, amarelo e branco. São reconhecidos por exibir a lua prateada, símbolo da deusa.'
  },
  {
    classe: 'Paladino',
    deus: 'Lin-Wu',
    page: 30,
    img: deityIcon('Lin-Wu', ICONS.armaduraCompleta),
    text: 'Como os clérigos, vestem vermelho, verde e/ou dourado em tons brilhantes. Preferem a armadura tradicional de seu povo — mas, por serem raras e dispendiosas nestas terras, podem adotar peças locais por praticidade.'
  },
  {
    classe: 'Paladino',
    deus: 'Marah',
    page: 30,
    img: EQ('armadura-completa.webp'),
    text: 'Paladinos de Marah vestem branco. Mas, por seu papel como protetores, tendem a usar as armaduras mais pesadas que conseguem.'
  },
  {
    classe: 'Paladino',
    deus: 'Tanna-Toh',
    page: 31,
    img: EQ('armadura-couro.webp'),
    text: 'Um paladino de Tanna-Toh em geral usa armadura mais leve que outros guerreiros santos. Como o clérigo, veste cinza, branco e/ou amarelo.'
  },
  {
    classe: 'Paladino',
    deus: 'Thyatis',
    page: 31,
    img: deityIcon('Thyatis', ICONS.armaduraLuz),
    text: 'Prefere armaduras vistosas para atrair ataques inimigos, sempre adornadas com a ave fênix e suas cores: amarelo, laranja, dourado.'
  },
  {
    classe: 'Paladino',
    deus: 'Valkaria',
    page: 32,
    img: GE('tabardo.webp'),
    text: 'Todo paladino de Valkaria traz na placa peitoral, escudo ou flâmula a imagem da estátua de sua deusa.'
  },
  {
    classe: 'Paladino',
    deus: 'Bem',
    page: 32,
    img: ICONS.paladino,
    text: 'Segue o estilo clássico dos paladinos, usando armaduras brilhantes, embora possa se vestir como quiser. Alguns ostentam diferentes símbolos sagrados dos deuses bondosos.'
  }
];

module.exports = function buildIndumentarias() {
  return INDUMENTARIAS.map((entry) => {
    const label = entry.deus === 'Panteão' || entry.deus === 'Bem'
      ? `do ${entry.deus}`
      : `de ${entry.deus}`;
    const name = `Indumentária: ${entry.classe} ${label}`;
    const img = safeIcon(entry.img, ICONS.trajeSacerdote);
    const contextLabel = entry.deus === 'Arton'
      ? 'outros druidas de Arton'
      : entry.deus === 'Panteão'
        ? 'outros devotos do Panteão'
        : entry.deus === 'Bem'
          ? 'outros devotos dos deuses bondosos'
          : `outros devotos de ${entry.deus}`;

    return makeGearEntry({
      name,
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 30,
      espacos: 1,
      img,
      page: entry.page,
      folderPath: ['Equipamentos', 'Indumentárias Religiosas', `${entry.classe}s`],
      tags: ['Deuses de Arton', 'Religioso', 'Vestuário', 'Indumentária', entry.classe, entry.deus],
      systemExtra: {
        equipado: false,
        chatFlavor: ''
      },
      description: `<p><strong>Indumentária (${entry.classe} ${label}):</strong> ${entry.text}</p><p><strong>Efeito Social (Situacional):</strong> ${NOTA_REGRA_P11}</p>`,
      effects: [
        buildActiveEffect({
          name: `Situacional: ${entry.classe} ${label} (+2 Diplomacia e Religião)`,
          img,
          type: 'base',
          transfer: true,
          disabled: true,
          origin: name,
          description: `Ative em testes sociais com ${contextLabel} enquanto vestir esta indumentária (+2 em Diplomacia e Religião).`,
          changes: [
            { key: 'system.pericias.dipl.outros', mode: 2, value: '2' },
            { key: 'system.pericias.reli.outros', mode: 2, value: '2' }
          ]
        })
      ]
    });
  });
};
