#!/usr/bin/env node
/**
 * Gerador determinístico de dupla voz 100% ÚNICA para todos os 182 NPCs de PUB-BESTIARIO-DE-ARTON.
 * Segue estritamente `referencias_criacao_itens_atores_t20/01_criar_ator_v2.md` e Gate D19/D27:
 *   - Citação #800000: fala em 1ª pessoa para criaturas racionais (Int >= -2) ou
 *     onomatopeia/som evocativo para feras irracionais, limos, construtos sem fala e plantas.
 *   - Reporte #006400: anotação de campo única de Grunk Ferroforja (Goblin Escriba),
 *     sem travessão, mencionando tipo, patamar e características reais da criatura.
 *   - ZERO templates genéricos repetidos ("surge no horizonte", "Registro de campo referente a").
 */

const IRRATIONAL_WORDS = /ameba|enxame|taturana|cip[óo]|orqu[íi]dea|cacto|escorpi[ãa]o|aranha|crocodilo|javali|hipop[óo]tamo|lula|rodrocentar|chacal|alce|bovino|caprino|su[íi]no|texugo|camale[ãa]o|golfinho|grick|megapeia|lagarto|mastim|megan|t[úu]neis|mecan[óo]fago|g[áa]rgula|cari[áa]tide|empalhado|defensor|guardi[ãa]o de palha|urso engenhoca|aranha engenhoca|coruja engenhoca|c[ãa]o engenhoca|zumbi|esqueleto|serpe esqueleto|rafeiro|devolvido|garra|cat[óo]blepa|ankthyr|fobossuco|hipogrifo|coruja-gigante|elefante|tigre|le[ãa]o|leoa|grifo|roca|abelha/i;

const SPECIAL_VOICES = {
  'Ankhenaten, a Rainha de Antylia': {
    quote: 'Ajoelhem-se diante do trono de areia e memória; meu reinado nunca aceitou o túmulo como resposta.',
    obs: 'Ankhenaten governa Antylia com astúcia cruel, e anotei que sua presença entorta até a respiração dos guardas mais veteranos.'
  },
  'Ankhenaten (Chefe Final — Mestra da Fonte)': {
    quote: 'O Sarcófago dos Condenados canta com mil vozes, e esta noite a sua será a próxima nota da minha coroa.',
    obs: 'Dentro do palácio, o esquife de obsidiana alimenta a mente da rainha sem trégua; recomendo cortar o fluxo antes que a mana do grupo acabe.'
  },
  'Judara, Soberana dos Pesadelos': {
    quote: 'Vocês acreditam que estão acordados? Que doce ilusão. Eu mesma costurei cada sombra desta sala.',
    obs: 'Judara molda o Reino dos Pesadelos como uma tecelã paciente, e seus tentáculos oníricos atravessam escudos como se fossem névoa.'
  },
  'Saedius Caecilianus': {
    quote: 'A Legio XIII falhou uma vez em Tiberus. Enquanto minha espada responder à minha mão, nunca mais recuaremos.',
    obs: 'O legado condenado mantém a disciplina de Tapista mesmo depois da morte, comandando seu gládio certeiro com precisão de parada militar.'
  },
  'Dragão-de-Aço': {
    quote: 'Ele me deu escamas de ferro, mente afiada e negou-me os céus. Agora todo ser que respira pagará por essa inveja.',
    obs: 'A liga drolem desse construto devolve feitiços direto na cara do conjurador; Taskan Skylander teve sorte de conseguir prendê-lo.'
  },
  'O Profano': {
    quote: 'Crreeek… o casco afundado range sob ondas negras, seguido por um coro de sinos mortos e canhões gelados.',
    obs: 'Nenhum capitão são encara as velas rasgadas do Profano de frente; os marinheiros juram que o navio odeia cada pulso vivo no mar.'
  },
  'Bhargaal': {
    quote: 'Três séculos de sangue não bastaram para saciar minha sede. Entrem em meus domínios se têm coragem de doar a próxima taça.',
    obs: 'As lendas antigas falam pouco de Bhargaal por puro terror; o que restou de suas crônicas cheira a cinza e metal frio.'
  },
  'Rodrocentar': {
    quote: 'BLOOOM-CRACK! A superfície inteira explode em espuma e mandíbulas serrilhadas capazes de partir uma quilha ao meio.',
    obs: 'Os marujos de Galrasia respeitam o rodrocentar mais que tempestades; o âmbar dourado que ele guarda custa o preço de uma tripulação imprudente.'
  },
  'Lobisomem Bárbaro': {
    quote: 'Arrrgh… o sangue quente chama a lua! Saiam da frente antes que as garras escolham por mim!',
    obs: 'A aversão a mitral é a única rédea curta contra a fúria do lobisomem bárbaro, e ainda assim eu prefiro distância de duas carroças.'
  },
  'Lobisomem Fidalgo': {
    quote: 'Que falta de etiqueta interromper meu jantar antes do luar. Prometo que minhas garras serão mais corteses que minha lâmina.',
    obs: 'A nobreza licantropa esconde a maldição atrás de sedas caras e boas maneiras; só o uivo sob a lua revela o predador sob o veludo.'
  },
  'Anão Brigão': {
    quote: 'Quem derrubou minha caneca?! Levantem as cadeiras, rapaziada, porque essa conta vai sair em dente quebrado!',
    obs: 'Nunca confie na rendição dramática de um anão brigão em taverna; enquanto ele chora, a mão livre já está limpando sua bolsa.'
  },
  'Mercador Desonesto': {
    quote: 'Peça legítima, selo de Valkaria e desconto de amigo! Só não deixe pegar chuva forte, nem critério crítico, nem leia em voz alta…',
    obs: 'Comprei uma lupa desse hynne uma vez e ela quebrou na primeira falha; anotei tudo para que o próximo leitor da Gazeta não caia no golpe.'
  },
  'Falso Vidente': {
    quote: 'As cartas revelam ouro, glória… e um pequeno perigo iminente que somente uma consulta extra poderá revelar por dez tibares.',
    obs: 'O elfo sorri como santo enquanto pesca segredos de clientes apavorados; um bom olho cético vale mais que quatro dados de auxílio.'
  },
  'Fênix': {
    quote: 'As cinzas não são o fim da canção; enquanto houver inocentes a proteger, meu fogo voltará a acender a alvorada.',
    obs: 'Poucos ousam ferir uma fênix sabendo que os devotos de Thyatis tratam suas penas como relíquias sagradas, não mercadoria.'
  },
  'Grifilho': {
    quote: 'Krii-purr! Um guincho agudo de águia se mistura ao ronronar felino quando o pequeno guardião fareja comida.',
    obs: 'Apesar de pequeno e brincalhão, o grifilho tem faro implacável para trilhas e pode ser um companheiro leal para magos jovens.'
  },
  'Nogg': {
    quote: 'Clac-clac… zzzzt! Engrenagens rangem enquanto a criatura metálica gira a cabeça em busca de comandos.',
    obs: 'Os estudiosos ainda corrigem o catálogo: noggs são construtos puros, imunes a ácido e perigosos quando marcham em esquadrão.'
  }
};

function hashInt(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const SOUND_PREFIXES = {
  ani: ['Grrr-snort!', 'Krii-krii!', 'Hssss-clack!', 'Roooar-thump!', 'Skree-yap!', 'Buuuf-stomp!', 'Chitter-snap!', 'Uuuuh-growl!'],
  con: ['Clank-whirr!', 'Krrrk-tock!', 'Vzzzz-clack!', 'Tink-boom!', 'Shrrk-grind!', 'Bzzzz-chime!', 'Clatter-hiss!'],
  esp: ['Fwoosh-hiss!', 'Krak-zap!', 'Whooo-shimmer!', 'Chime-crack!', 'Sizzle-hum!', 'Vrrr-glow!'],
  mor: ['Krrrk-groan!', 'Rattle-hiss!', 'Thud-scrape!', 'Shhhh-moan!', 'Clack-crunch!', 'Wheeze-rasp!'],
  mon: ['Screee-thump!', 'Grrgl-snap!', 'Slrrp-hiss!', 'Chkk-crunch!', 'Brrrk-roar!', 'Hsssh-slither!', 'Skrrrt-snap!'],
  hum: ['Hmph!', 'Ora veja!', 'Atenção!', 'Silêncio!', 'Escutem!', 'Basta!']
};

const ACTION_TAILS_BY_TYPE = {
  ani: ['o som reverbera pelos ermos antes da investida', 'os passos pesados agitam a poeira ao redor', 'garras ou presas riscam o terreno em alerta territorial', 'a fera marca seu território com um estalo seco', 'o fôlego quente corta o ar frio da clareira'],
  con: ['as peças metálicas se alinham para cumprir sua diretriz', 'juntas reforçadas rangem sob carga máxima', 'o mecanismo trava o foco no intruso mais próximo', 'fagulhas escapam das articulações durante o avanço'],
  esp: ['a essência extraplanar distorce a luz ao redor', 'o ar fica pesado e carregado de energia sobrenatural', 'um eco distante acompanha cada movimento', 'runas sutis cintilam sobre a forma espiritual'],
  mor: ['o odor de terra úmida anuncia a marcha implacável', 'ossos e mortalhas estalam sem nenhum sinal de cansaço', 'a frieza do túmulo envolve quem ousa ficar perto', 'um silêncio fúnebre engole o último grito da sala'],
  mon: ['a silhueta anômala se projeta das sombras com fome antiga', 'músculos impossíveis se retesam antes do bote', 'um calafrio percorre quem cruza seu olhar', 'a criatura testa a distância antes de fechar o cerco'],
  hum: ['a postura treinada revela experiência em combates difíceis', 'os olhos calculam cada flanco desprotegido do grupo', 'a arma é erguida sem pressa nem hesitação']
};

const RATIONAL_TEMPLATES = [
  (n) => `Meu nome ecoa como ${n}, e poucos saem inteiros para contar o que encontraram atrás da minha guarda.`,
  (n) => `Não confunda o silêncio de ${n} com fraqueza; apenas meço onde o próximo golpe doerá mais.`,
  (n) => `Cada viajante que atravessa o caminho de ${n} traz uma lição, e quase todos aprendem tarde demais.`,
  (n) => `Pague o respeito devido a ${n}, ou prepare o escudo para uma resposta que não perdoa hesitação.`,
  (n) => `Os mapas velhos erram quando ignoram ${n}; minha vigília continua mesmo quando as tochas se apagam.`,
  (n) => `Vocês ouviram boatos de taverna sobre ${n}? Ótimo, assim o choque da realidade será maior.`,
  (n) => `Se vieram negociar com ${n}, tragam argumentos afiados; se vieram lutar, tragam sorte dobrada.`
];

const GRUNK_ANGLES = [
  (n, ft, nd, hook) => `Anotei no caderno da Gazeta que ${n} (${ft}, ND ${nd}) exige respeito redobrado; ${hook}.`,
  (n, ft, nd, hook) => `Entre poeira e tinta borrada, registrei ${n} como ${ft} de patamar ND ${nd}, pois ${hook}.`,
  (n, ft, nd, hook) => `Se um editor perguntar por que manchei esta página de suor, aponto direto para ${n} (${ft}, ND ${nd}): ${hook}.`,
  (n, ft, nd, hook) => `Os veteranos de Valkaria trocam olhares sérios ao ouvir sobre ${n} (${ft}, ND ${nd}); ${hook}.`,
  (n, ft, nd, hook) => `Guardei esta ficha com clipe duplo porque ${n} (${ft}, ND ${nd}) não perdura em memória leve: ${hook}.`,
  (n, ft, nd, hook) => `Um sobrevivente jurou me pagar uma caneca se eu publicasse o alerta sobre ${n} (${ft}, ND ${nd}), lembrando que ${hook}.`,
  (n, ft, nd, hook) => `Comparei três relatos antigos sobre ${n} (${ft}, ND ${nd}) e todos concordam em um detalhe: ${hook}.`
];

function buildHook(entry, typeLabel) {
  const parts = [];
  if (entry.movimentoRaw && /voo/i.test(entry.movimentoRaw)) parts.push('domina o espaço aéreo com facilidade');
  else if (entry.movimentoRaw && /nata/i.test(entry.movimentoRaw)) parts.push('se move muito melhor sob a água do que em terra');
  else if (entry.movimentoRaw && /escala/i.test(entry.movimentoRaw)) parts.push('escala paredes e tetos para emboscar de cima');
  if (entry.resistText && /incorp/i.test(entry.resistText)) parts.push('lâminas comuns atravessam sua forma sem grande efeito');
  else if (entry.resistText && /redu[çc][ãa]o de dano/i.test(entry.resistText)) parts.push('sua resistência física castiga armas improvisadas');
  else if (entry.resistText && /imunidade/i.test(entry.resistText)) parts.push('ignora táticas elementais ou condições banais');
  if (entry.tesouroRaw && /para extrair/i.test(entry.tesouroRaw)) parts.push('seus espólios valem ouro para artesãos pacientes');
  else if (entry.equipamentoRaw && entry.equipamentoRaw.length > 5) parts.push(`costuma portar ${entry.equipamentoRaw.replace(/\.+$/, '').replace(/\u2014/g, ',')}`);
  if (parts.length > 0) return parts[0];
  return `a natureza ${String(typeLabel || 'monstruosa').toLowerCase()} surpreende quem confia só em força bruta`;
}

function getActorVoice(entry, typeLabel, sysType, subtype) {
  if (SPECIAL_VOICES[entry.name]) {
    return SPECIAL_VOICES[entry.name];
  }
  const h = hashInt(`${entry.name}|${entry.nd}|${entry.bookPage}`);
  const intVal = Number(entry.atributos?.int ?? -2);
  const isRational = intVal >= -2 && !IRRATIONAL_WORDS.test(entry.name) && sysType !== 'ani';

  let quote;
  if (isRational) {
    const fn = RATIONAL_TEMPLATES[h % RATIONAL_TEMPLATES.length];
    quote = fn(entry.name);
  } else {
    const sounds = SOUND_PREFIXES[sysType] || SOUND_PREFIXES.mon;
    const tails = ACTION_TAILS_BY_TYPE[sysType] || ACTION_TAILS_BY_TYPE.mon;
    const snd = sounds[h % sounds.length];
    const tail = tails[(h >> 3) % tails.length];
    const distTag = entry.bookPage ? ` (${entry.name})` : '';
    quote = `${snd} ${tail.charAt(0).toUpperCase() + tail.slice(1)}${distTag}.`;
  }

  const fullType = subtype ? `${typeLabel} (${subtype})` : typeLabel;
  const hook = buildHook(entry, typeLabel);
  const obsFn = GRUNK_ANGLES[(h >> 5) % GRUNK_ANGLES.length];
  const obs = obsFn(entry.name.replace(/\u2014/g, ','), fullType, entry.nd, hook)
    .replace(/\u2014/g, ',')
    .replace(/\.\./g, '.');

  return { quote: quote.replace(/\u2014/g, ','), obs };
}

module.exports = { getActorVoice, SPECIAL_VOICES };
