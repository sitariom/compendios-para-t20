#!/usr/bin/env node
/**
 * Tabelas de Rolagem (RollTables) v3.3.3 — PUB-DEUSES-DE-ARTON
 * (Tormenta 20 — Jogo do Ano — Deuses de Arton)
 *
 * Extraídas diretamente de `catalogo/materiais/PUB-DEUSES-DE-ARTON/extracao.json.gz`:
 *   - Cap. 1: Heranças Planares de Suraggel (livro pp. 36–37) e Tabela 1-3: Itens Gerais (livro pp. 50, 52–54)
 *   - Cap. 3: Os 20 Deuses Maiores (livro pp. 148–227) e Os 5 Antigos Deuses (livro pp. 238–245)
 *   - Cap. 4: Aspectos dos Deuses (livro pp. 264–273), Perigos Complexos (livro pp. 316–318) e Tabela 4-1 (livro p. 319)
 *
 * Exporta `buildTables()` retornando specs prontas para `v3-pack-writer.js` (`buildRollTable`).
 * Todas as faixas (`range`) cobrem exatamente `1..max`, sem lacunas nem sobreposições, e usam apenas ícones `.webp` verificados.
 */

const { FONTE_LABEL, ICONS, deityIcon, safeIcon } = require('./helpers');

const ICON_AGUA_BENTA = safeIcon('systems/tormenta20/icons/itens/gerais/agua-benta.webp', ICONS.balsamo);
const ICON_BEBIDA = safeIcon('systems/tormenta20/icons/itens/gerais/bebida-comum.webp', ICONS.pocao);
const ICON_BOMBA_FUMACA = safeIcon('systems/tormenta20/icons/itens/gerais/bomba-fumaca.webp', ICONS.bomba);
const ICON_MANTO_SOMBRAS = safeIcon('systems/tormenta20/icons/magias/manto-de-sombras.webp', ICONS.magiaTrevas);
const ICON_ORACAO = safeIcon('systems/tormenta20/icons/magias/oracao.webp', ICONS.magiaLuz);
const ICON_CONTROLAR_AGUA = safeIcon('systems/tormenta20/icons/magias/controlar-agua.webp', ICONS.defaultWebp);
const ICON_ANULAR_LUZ = safeIcon('systems/tormenta20/icons/magias/anular-luz.webp', ICONS.magiaTrevas);

function res(min, max, text, img = ICONS.defaultWebp) {
  return {
    type: 0,
    range: [min, max],
    weight: max - min + 1,
    text,
    img: safeIcon(img, ICONS.defaultWebp)
  };
}

function sequentialResults(entries, fallbackImg = ICONS.defaultWebp) {
  return entries.map((entry, idx) => {
    if (typeof entry === 'string') return res(idx + 1, idx + 1, entry, fallbackImg);
    return res(idx + 1, idx + 1, entry.text, entry.img || fallbackImg);
  });
}

function makeTable({ name, formula, description, page, img, results }) {
  const pageText = page ? `, p. ${page}` : '';
  return {
    name,
    formula,
    description: `${description} (${FONTE_LABEL}${pageText})`,
    img: safeIcon(img, ICONS.defaultWebp),
    replacement: true,
    displayRoll: true,
    results
  };
}

// ---------------------------------------------------------------------------
// 1. Eventos do Pântano Amaldiçoado (1d8) — Cap. 4, livro p. 316
// ---------------------------------------------------------------------------
const EVENTOS_PANTANO_AMALDICOADO = [
  {
    text: '<strong>Mordida de monstro.</strong> Algo surge das profundezas — um réptil, serpente ou algo pior — e morde o personagem, para então desaparecer no lodo. O personagem sofre um ataque corpo a corpo (teste +20, dano 6d6+10 de corte).',
    img: ICONS.mordida
  },
  {
    text: '<strong>Brumas traiçoeiras.</strong> O personagem fica desorientado e caminha na direção errada, perdendo um avanço. Se não tinha nenhum avanço, fica fatigado por andar a esmo (esta condição é cumulativa).',
    img: ICON_BOMBA_FUMACA
  },
  {
    text: '<strong>Águas profundas.</strong> O personagem afunda em um buraco escondido por folhagens flutuantes e precisa fazer um teste de Atletismo para nadar (CD 20). Independente do resultado ele escapa do buraco, mas, se falhar, fica fatigado pelo esforço (esta condição é cumulativa).',
    img: ICON_CONTROLAR_AGUA
  },
  {
    text: '<strong>Fumos ácidos.</strong> O personagem é envolvido por uma nuvem de gás corrosivo, sofrendo 6d6 pontos de dano de ácido (Fortitude CD 20 reduz à metade).',
    img: ICONS.veneno
  },
  {
    text: '<strong>Visão aterrorizante.</strong> O personagem enxerga cadáveres boiando na água, fogos fátuos assustadores ou ruínas decrépitas em meio à vegetação. Sofre 1d8 pontos de dano psíquico e fica abalado até sair do pântano (Vontade CD 20 reduz o dano à metade e evita a condição). Se já estava abalado, fica apavorado e não pode fazer ações na próxima rodada (ainda rola evento), voltando a ficar abalado depois. A cada vez que este evento for rolado, a CD aumenta em +2. <em>Medo.</em>',
    img: ICONS.auraAterradora
  },
  {
    text: '<strong>Insetos peçonhentos.</strong> O personagem é picado por insetos gigantes e asquerosos. Perde 2d12 PV e fica fraco até o fim da próxima rodada (Fortitude CD 20 reduz a perda de vida à metade e evita a condição). <em>Veneno.</em>',
    img: ICONS.ataquePerf
  },
  {
    text: '<strong>Galhos afiados.</strong> O personagem se arranha na vegetação dura e pontiaguda, sofrendo 2d4 pontos de dano de corte.',
    img: ICONS.dilacerar
  },
  {
    text: '<strong>Nenhum evento.</strong> Nada acontece com o personagem nesta rodada.',
    img: ICONS.magiaProtecao
  }
];

// ---------------------------------------------------------------------------
// 2. Eventos do Cataclismo (1d10) — Cap. 4, livro pp. 317–318
// ---------------------------------------------------------------------------
const EVENTOS_CATACLISMO = [
  {
    text: '<strong>O vazio da existência.</strong> Os deuses se afastam de Arton. Todos os personagens ficam alquebrados. Para devotos, poderes concedidos param de funcionar e magias divinas passam a exigir teste de Vontade (CD 25 + custo em PM da magia); em falha, a magia é perdida e os PM gastos mesmo assim. Se rolado novamente, cada personagem sofre 10d8 pontos de dano psíquico e perde 2d8 PM.',
    img: ICON_ANULAR_LUZ
  },
  {
    text: '<strong>Chuva de meteoros.</strong> O firmamento alaranjado descarrega grandes rochas flamejantes! Todos sofrem 15d6 pontos de dano de impacto e 15d6 de fogo e ficam caídos e presos (agarrados) sob as pedras (Reflexos CD 45 reduz à metade e evita as condições). Escapar exige ação padrão e Atletismo (CD 30).',
    img: ICONS.magiaFogo
  },
  {
    text: '<strong>Raio fulminante.</strong> Um raio cai em um membro aleatório do grupo, causando 10d10+10 pontos de dano de eletricidade e 10d10+10 de luz. Outro personagem em alcance curto pode gastar sua ação da rodada e passar em Reflexos (CD 45) para empurrar o amigo e dividir o dano igualmente entre ambos.',
    img: ICONS.magiaLuz
  },
  {
    text: '<strong>Terremoto.</strong> A terra treme e se rasga em fendas profundas. Personagens no solo fazem Reflexos (CD 45); em falha, caem na fenda e sofrem 12d6 pontos de dano de impacto. Escapar exige ação completa e Atletismo (CD 30) ou mover-se pelo menos 9m para cima (condição terrível para lançar magias). No início da próxima rodada as fendas se fecham, matando quem ainda estiver dentro.',
    img: ICONS.derrubar
  },
  {
    text: '<strong>Dilúvio.</strong> Vagalhões surgem de todas as direções e caem dos céus (atingem até voadores). Todos sofrem 10d12 pontos de dano de impacto e fazem Atletismo (CD 30); em falha, perdem sua ação nesta rodada lutando contra o afogamento. As águas escoam no fim da rodada.',
    img: ICON_CONTROLAR_AGUA
  },
  {
    text: '<strong>Erupção vulcânica.</strong> Um vulcão surge no meio do grupo! Para escapar, é preciso se mover pelo menos 30 quadrados (45 metros) em 1 rodada de combate. Quem não conseguir é atingido por jatos de lava, sofrendo 20d6 pontos de dano de fogo no final desta rodada e mais 20d6 no final da rodada seguinte.',
    img: ICONS.cospeChamas
  },
  {
    text: '<strong>Trevas entrópicas.</strong> Tentáculos de escuridão colossais cobrem o mundo com sombras, deixando tudo opaco, pálido e gélido. Todos os personagens perdem 10d8 pontos de vida (Fortitude CD 45 reduz à metade).',
    img: ICONS.ataqueTrevas
  },
  {
    text: '<strong>Fanáticos penitentes.</strong> Turbas ensandecidas atacam os heróis para aplacar os deuses. Todos sofrem 10d6 pontos de dano de perfuração nesta rodada e no fim de cada rodada seguinte até dispersar a turba: causar 200 pontos de dano (sem teste) ou acumular 3 sucessos em Diplomacia (CD 35) ou Intimidação (CD 30), cada um exigindo ação completa. Causar dano letal à turba obriga a rolar dois eventos no início da próxima rodada!',
    img: ICONS.comandar
  },
  {
    text: '<strong>Hoste celestial/Horda demoníaca.</strong> Anjos ou demônios surgem — um inimigo por personagem no grupo. Cada um faz um ataque (teste +47, dano 4d12+20) nesta rodada e no início de cada rodada seguinte, até ser morto ou expulso. Estatísticas: Defesa 50, +25 em testes de resistência, 1 PV.',
    img: ICONS.asas
  },
  {
    text: '<strong>Reprovação divina.</strong> A face gigantesca de um deus surge no firmamento e encara o grupo. Todos perdem metade de seus PV e PM atuais, e qualquer habilidade benéfica sob efeito é encerrada.',
    img: ICONS.cajadoDestruicao
  }
];

// ---------------------------------------------------------------------------
// 3. Os 20 Deuses Maiores do Panteão (1d20) — Cap. 3, livro pp. 148–227
// ---------------------------------------------------------------------------
const DEUSES_MAIORES = [
  { nome: 'Aharadak', titulo: 'Deus da Tormenta', portfolio: 'Tormenta, devassidão, dor, loucura, fome, servidão, corrupção, evolução', energia: 'Negativa', arma: 'Corrente de espinhos', page: 148 },
  { nome: 'Allihanna', titulo: 'Deusa da Natureza', portfolio: 'Natureza, animais, plantas, povos bárbaros, terra', energia: 'Positiva', arma: 'Bordão', page: 152 },
  { nome: 'Arsenal', titulo: 'Deus da Guerra', portfolio: 'Guerra, estratégia, armas, vitória', energia: 'Qualquer', arma: 'Martelo de guerra', page: 156 },
  { nome: 'Azgher', titulo: 'Deus-Sol', portfolio: 'Dia, vigilância, proteção, deserto, bom tempo, fogo, luz', energia: 'Positiva', arma: 'Cimitarra', page: 160 },
  { nome: 'Hyninn', titulo: 'Deus da Trapaça', portfolio: 'Ladrões, armadilhas, mentira, ilusão, hynne, disfarces, furtividade, esperteza, crime, masmorras', energia: 'Qualquer', arma: 'Adaga', page: 164 },
  { nome: 'Kallyadranoch', titulo: 'Deus dos Dragões', portfolio: 'Tirania, magia, dragões', energia: 'Negativa', arma: 'Lança', page: 168 },
  { nome: 'Khalmyr', titulo: 'Deus da Justiça', portfolio: 'Justiça, ordem, guerra justa, lei, paladinos, anões, luz, defesa, cavalaria, altruísmo, heroísmo, simetria', energia: 'Positiva', arma: 'Espada longa', page: 172 },
  { nome: 'Lena', titulo: 'Deusa da Vida', portfolio: 'Vida, cura, fertilidade, luz, mulheres, pessoas grávidas', energia: 'Positiva', arma: 'Nenhuma', page: 176 },
  { nome: 'Lin-Wu', titulo: 'Deus da Honra', portfolio: 'Honra, dignidade, honestidade, nobreza, Tamu-ra', energia: 'Qualquer', arma: 'Katana', page: 180 },
  { nome: 'Marah', titulo: 'Deusa da Paz e do Amor', portfolio: 'Paz, amor, paixão, alegria, festas, beleza', energia: 'Positiva', arma: 'Nenhuma', page: 184 },
  { nome: 'Megalokk', titulo: 'Deus dos Monstros', portfolio: 'Monstros, morte, fúria, destruição', energia: 'Negativa', arma: 'Maça', page: 188 },
  { nome: 'Nimb', titulo: 'Deus do Caos', portfolio: 'Caos, sorte, azar, loucura, coragem, destino, mudanças', energia: 'Qualquer', arma: 'Nenhuma e todas (muda constantemente)', page: 192 },
  { nome: 'Oceano', titulo: 'Deus dos Mares', portfolio: 'Mares, criaturas marinhas, marinheiros, água, tempestades', energia: 'Qualquer', arma: 'Tridente', page: 196 },
  { nome: 'Sszzaas', titulo: 'Deus da Traição', portfolio: 'Conhecimento proibido, segredos, manipulação, traição, veneno, serpentes', energia: 'Negativa', arma: 'Adaga', page: 200 },
  { nome: 'Tanna-Toh', titulo: 'Deusa do Conhecimento', portfolio: 'Verdade, descobertas, escrita, artes, investigação, ensino, bardos, povos civilizados, cultura, ciência, livros, progresso', energia: 'Qualquer', arma: 'Bordão', page: 204 },
  { nome: 'Tenebra', titulo: 'Deusa das Trevas', portfolio: 'Noite, anões, mortos-vivos, licantropos, desobediência, criaturas noturnas ou subterrâneas, necromantes, tentação, trevas, pólvora', energia: 'Negativa', arma: 'Adaga', page: 208 },
  { nome: 'Thwor', titulo: 'Deus dos Goblinoides', portfolio: 'Duyshidakk, liberdade, guerra, vida, morte, anarquia, eclipses, lealdade, mudança, destino, superação, vingança, Akzath', energia: 'Qualquer', arma: 'Machado de guerra', page: 212 },
  { nome: 'Thyatis', titulo: 'Deus da Ressurreição e da Profecia', portfolio: 'Ressurreição, profecia, segundas chances, redenção, aventureiros, coragem, fogo', energia: 'Positiva', arma: 'Espada longa', page: 216 },
  { nome: 'Valkaria', titulo: 'Deusa da Ambição e da Humanidade', portfolio: 'Humanos, ambição, ousadia, evolução, conquista, aventuras', energia: 'Positiva', arma: 'Mangual', page: 220 },
  { nome: 'Wynna', titulo: 'Deusa da Magia', portfolio: 'Magia, arcanistas, gênios', energia: 'Qualquer', arma: 'Adaga', page: 224 }
].map((d) => ({
  text: `<strong>${d.nome}</strong> — <em>${d.titulo}</em>. Portfólio: ${d.portfolio}. Energia: <strong>${d.energia}</strong>. Arma preferida: <strong>${d.arma}</strong>. <em>(p. ${d.page})</em>`,
  img: deityIcon(d.nome)
}));

// ---------------------------------------------------------------------------
// 4. Aspectos dos Deuses (1d6) — Cap. 4, livro pp. 264–273 e Tabela 4-1
// ---------------------------------------------------------------------------
const ASPECTOS_DEUSES = [
  {
    nome: 'Allihanna',
    text: '<strong>Aspecto de Allihanna (ND 5).</strong> Encarnação selvagem da Deusa da Natureza; pode lutar, prover sustento nos ermos, guiar, rastrear ou atuar como montaria e besta de carga. <em>(p. 265)</em>',
    img: deityIcon('Allihanna')
  },
  {
    nome: 'Kallyadranoch',
    text: '<strong>Aspecto de Kallyadranoch (ND 6).</strong> Dragão de escamas incandescentes pouco maior que um cavalo; exige súplicas, elogios ou oferendas adequadas para auxiliar mortais. <em>(p. 266)</em>',
    img: deityIcon('Kallyadranoch')
  },
  {
    nome: 'Khalmyr',
    text: '<strong>Aspecto de Khalmyr (ND 5).</strong> Justiça implacável e intolerante; severo com a menor infração da lei, carece da clemência habitual do Deus da Justiça. Empunha uma espada-calibre ou impõe julgamento rígido. <em>(pp. 268–269)</em>',
    img: deityIcon('Khalmyr')
  },
  {
    nome: 'Lin-Wu',
    text: '<strong>Aspecto de Lin-Wu (ND 4).</strong> Manifestação menor do Deus da Honra; preza dignidade, disciplina e etiqueta mesmo em missões breves no plano material. <em>(p. 270)</em>',
    img: deityIcon('Lin-Wu')
  },
  {
    nome: 'Marah',
    text: '<strong>Aspecto de Marah (ND 4).</strong> Dançarina aggelus de magnetismo envolvente e vestes ousadas; sua presença pacífica e cativante aprisiona olhares e desarma hostilidades. <em>(p. 271)</em>',
    img: deityIcon('Marah')
  },
  {
    nome: 'Valkaria',
    text: '<strong>Aspecto de Valkaria (ND 5).</strong> Jovem duelista ou mercenária afoita, cheia de entusiasmo e confiança excessiva; atira-se de cabeça em qualquer perigo em busca de aventura. <em>(pp. 272–273)</em>',
    img: deityIcon('Valkaria')
  }
];

// ---------------------------------------------------------------------------
// 5. Os 5 Antigos Deuses (1d5) — Cap. 3, livro pp. 238–245
// ---------------------------------------------------------------------------
const ANTIGOS_DEUSES = [
  {
    text: '<strong>Glórienn — Deusa dos Elfos.</strong> Outrora Deusa da Perfeição (<em>Sylvara</em>, <em>Nimriel</em>, <em>Vaelyndra</em>). Abatida em avatar por Thwor Ironfist na queda de Lenórienn, buscou vingança e ajudou a trazer a Tormenta a Arton; perdeu o status de deusa maior, mas "últimos paladinos" sem poderes ainda ostentam seu arco e flecha dourados. <em>(pp. 238–240)</em>',
    img: ICONS.arcoLongo
  },
  {
    text: '<strong>Keenn — Deus da Guerra.</strong> Conhecido como <em>Hullaim</em> (anões), <em>Glada</em> (minotauros), <em>Hrumork</em> (orcs) e <em>Gorak</em>. Derrotado por Arsenal, que assumiu o posto de Deus da Guerra; seus poucos devotos remanescentes guardam inveja do usurpador ou foram convertidos pela espada. <em>(pp. 240–241)</em>',
    img: ICONS.martelo
  },
  {
    text: '<strong>Ragnar — Deus da Morte.</strong> Outrora Deus dos Bugbears e dos Goblinoides (<em>Leen</em>, <em>Krogathar</em>, <em>Rakur</em>, <em>Morkhul</em>). Destruído em favor da ascensão de Thwor; seitas goblinoides (sobretudo bugbears) ainda praticam rituais em seu nome, sem receber poderes divinos. <em>(pp. 241–242)</em>',
    img: ICONS.caveiraMaldita
  },
  {
    text: '<strong>Tauron — Deus da Força.</strong> Pai dos Minotauros e Deus da Coragem (<em>Grande Rei Horkkon</em>, <em>Li-Chak</em>). Sua queda abalou o Império de Tauron e o Panteão; seus antigos domínios de força e coragem seguem reverenciados apenas como legado histórico. <em>(pp. 242–243)</em>',
    img: ICONS.chifres
  },
  {
    text: '<strong>Tilliann — Deus dos Gnomos.</strong> Deus da Criatividade e Primeiro Rebelde (<em>Fizzlawack</em>, <em>Craere-Thei-Otita</em>). Criador dos gnomos no plano de Skerry; nunca teve devotos no mundo material de Arton, mas seu legado permanece ligado à engenhosidade e à rebeldia primordial. <em>(pp. 243–245)</em>',
    img: ICONS.ferramenta
  }
];

// ---------------------------------------------------------------------------
// 6. Heranças Planares de Suraggel (1d22) — Cap. 1, livro pp. 36–37
// ---------------------------------------------------------------------------
const HERANCAS_SURAGGEL = [
  { text: '<strong>Herança de Al-Gazara (Nimb).</strong> +1 em um atributo aleatório.', img: deityIcon('Nimb') },
  { text: '<strong>Herança de Arbória (Allihanna).</strong> Recebe <em>Forma Selvagem</em> para uma única forma entre Ágil, Sorrateira e Veloz (se adquirir novamente, custo –1 PM).', img: deityIcon('Allihanna') },
  { text: '<strong>Herança de Chacina (Megalokk).</strong> Recebe <em>Forma Selvagem</em> para uma única forma entre Feroz e Resistente (se adquirir novamente, custo –1 PM).', img: deityIcon('Megalokk') },
  { text: '<strong>Herança de Deathok (Thwor).</strong> +2 em duas perícias à escolha; a cada manhã pode trocar essas perícias.', img: deityIcon('Thwor') },
  { text: '<strong>Herança de Drashantyr (Kallyadranoch).</strong> +1 PM e redução de ácido, eletricidade, fogo, frio, luz e trevas 5.', img: deityIcon('Kallyadranoch') },
  { text: '<strong>Herança de Kundali (Tauron).</strong> +2 na Defesa e em testes de manobras de combate.', img: ICONS.chifres },
  { text: '<strong>Herança de Magika (Wynna).</strong> Aprende e lança uma magia arcana de 1º círculo (Int ou Car; se aprender novamente, custo –1 PM).', img: deityIcon('Wynna') },
  { text: '<strong>Herança de Nivenciuén (Glórienn).</strong> +2 em Misticismo e uma habilidade racial élfica entre <em>Graça de Glórienn</em> e <em>Sangue Mágico</em>.', img: ICONS.arcoLongo },
  { text: '<strong>Herança de Odisseia (Valkaria).</strong> +2 em Iniciativa e Percepção e +2 espaços de capacidade de carga.', img: deityIcon('Valkaria') },
  { text: '<strong>Herança de Ordine (Khalmyr).</strong> +2 em Intuição, Investigação e em testes sem rolagens de dados (ao escolher 0, 10 ou 20).', img: deityIcon('Khalmyr') },
  { text: '<strong>Herança de Pelágia (Oceano).</strong> Escolha três perícias; pode gastar 1 PM para escolher 10 em qualquer situação (exceto ataques).', img: deityIcon('Oceano') },
  { text: '<strong>Herança de Pyra (Thyatis).</strong> Ao fazer teste de resistência ou de atributo para remover condição, pode gastar 2 PM para rolá-lo novamente.', img: deityIcon('Thyatis') },
  { text: '<strong>Herança de Ramknal (Hyninn).</strong> Escolha duas entre Acrobacia, Enganação, Furtividade, Jogatina e Ladinagem; pode gastar 2 PM para +5 no teste.', img: deityIcon('Hyninn') },
  { text: '<strong>Herança de Serena (Marah).</strong> +2 na Defesa e em testes de resistência contra oponentes aos quais não causou dano, perda de PV ou condições (exceto enfeitiçado, fascinado e pasmo) na cena.', img: deityIcon('Marah') },
  { text: '<strong>Herança de Skerry (Tilliann).</strong> Em testes de Ofício, pode gastar 1 PM para ser treinado ou rolar dois dados e usar o melhor.', img: ICONS.ferramenta },
  { text: '<strong>Herança de Solaris (Azgher).</strong> Durante o dia, +1 em todos os testes de perícia (+2 diretamente sob a luz do sol).', img: deityIcon('Azgher') },
  { text: '<strong>Herança de Sombria (Tenebra).</strong> Durante a noite, +1 em todos os testes de perícia (+2 sem nenhuma iluminação artificial).', img: deityIcon('Tenebra') },
  { text: '<strong>Herança de Sora (Lin-Wu).</strong> +2 em Nobreza, Vontade e em testes de perícia estendidos (inclusive contra perigos complexos).', img: deityIcon('Lin-Wu') },
  { text: '<strong>Herança de Terápolis (Tanna-Toh).</strong> +2 em Intuição e Vontade, e pode testá-las automaticamente contra ilusões sem interagir.', img: deityIcon('Tanna-Toh') },
  { text: '<strong>Herança de Venomia (Sszzaas).</strong> +2 em Enganação e em testes para evitar manobras de combate e efeitos de movimento.', img: deityIcon('Sszzaas') },
  { text: '<strong>Herança de Vitalia (Lena).</strong> +5 PV por patamar e recuperação de PV com descanso aumenta em uma categoria.', img: deityIcon('Lena') },
  { text: '<strong>Herança de Werra (Guerra).</strong> +1 em testes de ataque com armas e proficiência com armas marciais ou com duas armas exóticas.', img: deityIcon('Arsenal') }
];

// ---------------------------------------------------------------------------
// 7. Pratos Religiosos & Alimentação Sagrada (1d20) — Tabela 1-3, pp. 50, 52–54
// ---------------------------------------------------------------------------
const PRATOS_RELIGIOSOS = [
  { nome: 'Abraço da noite', preco: 'T$ 3', deus: 'Tenebra', efeito: 'Até o fim do dia, usa Carícia Sombria 1× (ou 4d6 trevas se já possuir). Mortos-vivos também se beneficiam.' },
  { nome: 'Assado de entranhas', preco: 'T$ 2', deus: 'Megalokk', efeito: 'Fabricável com Sobrevivência. Até o fim do dia, +1 em dano corpo a corpo por uma cena.' },
  { nome: 'Bênção dos mares', preco: 'T$ 4', deus: 'Oceano', efeito: 'Até o fim do dia, deslocamento de natação igual ao seu por uma cena (ou +3m se já possuir).' },
  { nome: 'Bolinho de jade', preco: 'T$ 4', deus: 'Lin-Wu', efeito: 'Até o fim do dia, usa Kiai Divino 1× (ou sem custo de PM se já possuir).' },
  { nome: 'Bombas de saber', preco: 'T$ 4', deus: 'Tanna-Toh', efeito: '1× até o fim do dia, recebe benefícios de ser treinado em um teste de perícia.' },
  { nome: 'Caldo de Lena', preco: 'T$ 3', deus: 'Lena', efeito: 'Quando recebe cura mágica de luz, recupera +2 PV.' },
  { nome: 'Coragem de sangue', preco: 'T$ 4', deus: 'Arsenal', efeito: '1× até o fim do dia, ao fazer a ação agredir, executa um ataque extra.' },
  { nome: 'Deleite mágico', preco: 'T$ 18', deus: 'Wynna', efeito: 'Escolha uma magia de 1º círculo; até o fim do dia lança 1× sem aprimoramentos por 2 PM (Sab).' },
  { nome: 'Frescor de Nimb', preco: 'T$ 1', deus: 'Nimb', efeito: 'Escolha um deus aleatoriamente e receba o efeito do prato dele (se Nimb, role 2×).' },
  { nome: 'Joia do deserto', preco: 'T$ 5', deus: 'Azgher', efeito: '1× até o fim do dia, arma corpo a corpo de corte causa +1d6 fogo (+2d6 vs mortos-vivos) por 3 acertos ou cena.' },
  { nome: 'Justos de Khalmyr', preco: 'T$ 2', deus: 'Khalmyr', efeito: 'Até o fim do dia, em um teste de perícia, escolhe 10 em vez de rolar o d20.' },
  { nome: 'Justos virtuosos', preco: 'T$ 6', deus: 'Sszzaas', efeito: '1× no dia, quando inimigo em alcance curto usa habilidade, pode ser afetado como aliado dele.' },
  { nome: 'Manjar da paz', preco: 'T$ 7', deus: 'Marah', efeito: '1× no dia, força criatura em alcance curto a rolar dois dados em um ataque e usar o pior.' },
  { nome: 'Ouro de dragão', preco: 'T$ 6', deus: 'Kallyadranoch', efeito: '1× até o fim do dia, +1 em testes de ataque por uma cena.' },
  { nome: 'Ovos de raposa', preco: 'T$ 3', deus: 'Hyninn', efeito: '1× no dia, rola novamente um teste de Enganação ou Ladinagem recém-feito.' },
  { nome: 'Pão de Thwor', preco: 'T$ 1', deus: 'Thwor', efeito: '1× até o fim do dia, rola novamente um teste de Fortitude ou de perícia baseada em Força.' },
  { nome: 'Presente da terra', preco: 'T$ 3', deus: 'Allihanna', efeito: 'Fabricável com Sobrevivência. 1× até o fim do dia, rola novamente Adestramento ou Sobrevivência.' },
  { nome: 'Renascer gentil', preco: 'T$ 30', deus: 'Thyatis', efeito: 'A 1ª vez até o fim do dia que cair a 0 PV ou menos por dano, fica com 1 PV.' },
  { nome: 'Suflê rubro', preco: 'T$ 3', deus: 'Aharadak', efeito: 'Em cena de ação, role 1d6: ímpar = fascinado na 1ª rodada; par = +5 em um teste de perícia.' },
  { nome: 'Tesouro de Valkaria', preco: 'T$ 2', deus: 'Valkaria', efeito: '1× no dia, +5 em um teste de resistência contra efeitos de movimento.' }
].map((p) => ({
  text: `<strong>${p.nome}</strong> (${p.preco} — <em>${p.deus}</em>). ${p.efeito}`,
  img: deityIcon(p.deus, ICONS.racao)
}));

// ---------------------------------------------------------------------------
// 8. Catalisadores & Alquímicos Religiosos (1d13) — Tabela 1-3, pp. 50, 52
//    4 Alquímicos Preparados + 9 Catalisadores = 13 itens exatos
// ---------------------------------------------------------------------------
const ALQUIMICOS_E_CATALISADORES = [
  // Preparados (4)
  { text: '<strong>[Preparado] Granada redentora</strong> (T$ 60 | 0,5 esp.). Arremesso (ação padrão, curto): criaturas a até 3m recuperam 6d4 PV por luz. Exige devoto de energia positiva.', img: ICONS.pocaoGranada },
  { text: '<strong>[Preparado] Santa granada de mão</strong> (T$ 150 | 0,5 esp.). Acender (movimento) + arremesso (padrão, curto): mortos-vivos e abissais a até 3m sofrem 6d12 dano de luz (Ref CD Sab metade).', img: ICONS.bomba },
  { text: '<strong>[Preparado] Incenso</strong> (T$ 12 | 0,5 esp.). Gasto em uma Missa: cada participante recebe 2 PM temporários cumulativos.', img: ICON_ORACAO },
  { text: '<strong>[Preparado] Lucidílico</strong> (T$ 30 | 0,5 esp.). Beber (padrão); início de cada turno role 1d: ímpar perde 1 PM; par ganha ação de movimento extra (3 pares seguidos → padrão). Dura cena ou até 0 PM.', img: ICON_BEBIDA },
  // Catalisadores (9)
  { text: '<strong>[Catalisador] Água benta</strong> (T$ 10 | 0,5 esp.). Abissais e mortos-vivos afetados pela magia divina sofrem –2 em testes de resistência e +2 dados de dano.', img: ICON_AGUA_BENTA },
  { text: '<strong>[Catalisador] Favo de mel</strong> (T$ 30 | 0,5 esp.). Remove uma condição de cansaço de uma criatura afetada pela magia divina (pode empunhar vários na mesma mão).', img: ICONS.balsamo },
  { text: '<strong>[Catalisador] Fitilho consagrado</strong> (T$ 30 | 0,5 esp.). Amarrado ao pulso (não ocupa espaço vestido): gasta para +1 PM em aprimoramento de magia divina.', img: ICONS.amuleto },
  { text: '<strong>[Catalisador] Flor de orlyn</strong> (T$ 30 | 0,5 esp.). Em magia de cura de alvo único, uma segunda criatura no alcance recupera metade do efeito.', img: ICONS.magiaCura },
  { text: '<strong>[Catalisador] Lantejoula</strong> (T$ 30 | 0,5 esp.). Reduz em –1 PM o custo de magias de ilusão.', img: ICONS.gema },
  { text: '<strong>[Catalisador] Frasco de luz</strong> (T$ 30 | 0,5 esp.). Fornece +2 na CD de magias de luz.', img: ICONS.magiaLuz },
  { text: '<strong>[Catalisador] Pena de anjo</strong> (T$ 30 | 0,5 esp.). Alvos de magia divina lançada com ela recuperam 1d8 PV adicionais.', img: ICONS.asas },
  { text: '<strong>[Catalisador] Pedra de sombras</strong> (T$ 30 | 0,5 esp.). Reduz em –1 PM o custo de magias de trevas.', img: ICON_MANTO_SOMBRAS },
  { text: '<strong>[Catalisador] Vela eclesiástica</strong> (T$ 60 | 0,5 esp.). Uma magia divina sustentada não conta no limite simultâneo enquanto a vela é empunhada e consumida.', img: ICONS.essencia }
];

// ---------------------------------------------------------------------------
// 9–11. Ameaças Divinas por Patamar — Tabela 4-1, livro p. 319
// ---------------------------------------------------------------------------
function threatEntries(list) {
  const iconByGroup = {
    Abissais: ICONS.ataqueTrevas,
    Aspectos: ICONS.concedido,
    Avatares: ICONS.coroa,
    Celestiais: ICONS.asas,
    Fadas: ICONS.magiaLuz,
    Gênios: ICONS.essencia,
    Gigantes: ICONS.martelo,
    Perigos: ICONS.auraAterradora
  };
  return list.map(([nome, grupo, nd]) => ({
    text: `<strong>${nome}</strong> — ${grupo} (<strong>ND ${nd}</strong>)`,
    img: nome.includes('de ') && (grupo === 'Aspectos' || grupo === 'Avatares')
      ? deityIcon(nome, iconByGroup[grupo] || ICONS.defaultWebp)
      : (iconByGroup[grupo] || ICONS.defaultWebp)
  }));
}

// 9. Iniciante (ND 1–4): 13 entradas exatas
const AMEACAS_INICIANTE = threatEntries([
  ['Duende Menor', 'Fadas', '1'],
  ['Sílfide Travessa', 'Fadas', '1'],
  ['Diabrete', 'Abissais', '2'],
  ['Sátiro Arqueiro', 'Fadas', '2'],
  ['Pilly', 'Celestiais', '3'],
  ['Pégaso', 'Celestiais', '3'],
  ['Vento Abrasador', 'Perigos', '3'],
  ['Náiade', 'Fadas', '3'],
  ['Diabrete Negociante', 'Abissais', '4'],
  ['Aspecto de Lin-Wu', 'Aspectos', '4'],
  ['Aspecto de Marah', 'Aspectos', '4'],
  ['Dríade', 'Fadas', '4'],
  ['Dragonete', 'Fadas', '4']
]);

// 10. Veterano (ND 5–10): 27 entradas exatas
const AMEACAS_VETERANO = threatEntries([
  ['Súcubo', 'Abissais', '5'],
  ['Aspecto de Allihanna', 'Aspectos', '5'],
  ['Aspecto de Khalmyr', 'Aspectos', '5'],
  ['Aspecto de Valkaria', 'Aspectos', '5'],
  ['Pântano Amaldiçoado', 'Perigos', '5'],
  ['Duende Maior', 'Fadas', '5'],
  ['Aucharai', 'Abissais', '6'],
  ['Aspecto de Kallyadranoch', 'Aspectos', '6'],
  ['Ninfa', 'Fadas', '6'],
  ['Jairuan', 'Gênios', '6'],
  ['Galokk Capanga', 'Gigantes', '6'],
  ['Rhayrivel', 'Abissais', '7'],
  ['Protetor', 'Celestiais', '7'],
  ['Shiradi', 'Celestiais', '7'],
  ['Eiradaan Guardião', 'Fadas', '7'],
  ['Gigante das Colinas', 'Gigantes', '7'],
  ['Trio de Carvarel', 'Abissais', '8'],
  ['Fado', 'Celestiais', '8'],
  ['Sílfide Encantadora', 'Fadas', '8'],
  ['Velha Bruxa', 'Fadas', '9'],
  ['Kemooz', 'Gênios', '9'],
  ['Gigante das Rochas', 'Gigantes', '9'],
  ['Gigante do Gelo', 'Gigantes', '9'],
  ['Gigante dos Mares', 'Gigantes', '9'],
  ['Jhumariel', 'Abissais', '10'],
  ['Yazzu', 'Gênios', '10'],
  ['Galokk Guarda-Costas', 'Gigantes', '10']
]);

// 11. Campeão & Lenda (ND 11–S+): 38 entradas exatas
const AMEACAS_CAMPEAO_LENDA = threatEntries([
  ['Probo', 'Celestiais', '11'],
  ['Gigante do Fogo', 'Gigantes', '11'],
  ['Gizzehi', 'Gênios', '12'],
  ['Eiradaan Nobre', 'Fadas', '13'],
  ['Gigante Bicéfalo', 'Gigantes', '13'],
  ['Margharon', 'Abissais', '14'],
  ['Parcus', 'Celestiais', '14'],
  ['Allaraz', 'Gênios', '14'],
  ['Pégaso de Khalmyr', 'Celestiais', '15'],
  ['Muhir', 'Celestiais', '15'],
  ['Dabbus', 'Gênios', '15'],
  ['Orel', 'Celestiais', '16'],
  ['Cataclismo', 'Perigos', '17'],
  ['Avatar de Arsenal', 'Avatares', '18'],
  ['Avatar de Thwor', 'Avatares', '18'],
  ['Avatar de Hyninn', 'Avatares', '19'],
  ['Avatar de Lin-Wu', 'Avatares', '19'],
  ['Avatar de Marah', 'Avatares', '19'],
  ['Avatar de Sszzaas', 'Avatares', '19'],
  ['Avatar de Thyatis', 'Avatares', '19'],
  ['Gigante Real', 'Gigantes', '19'],
  ['Avatar de Allihanna', 'Avatares', '20'],
  ['Avatar de Kallyadranoch', 'Avatares', '20'],
  ['Avatar de Lena', 'Avatares', '20'],
  ['Avatar de Megalokk', 'Avatares', '20'],
  ['Avatar de Tanna-Toh', 'Avatares', '20'],
  ['Fúria Extrema', 'Celestiais', '20'],
  ['Abahddon', 'Abissais', 'S'],
  ['Lamashtu', 'Abissais', 'S'],
  ['Avatar de Aharadak', 'Avatares', 'S'],
  ['Avatar de Azgher', 'Avatares', 'S'],
  ['Avatar de Khalmyr', 'Avatares', 'S'],
  ['Avatar do Oceano', 'Avatares', 'S'],
  ['Avatar de Tenebra', 'Avatares', 'S'],
  ['Avatar de Wynna', 'Avatares', 'S'],
  ['Avatar de Nimb', 'Avatares', 'S+'],
  ['Avatar de Valkaria', 'Avatares', 'S+'],
  ['Gigante Máximo', 'Gigantes', 'S+']
]);

// ---------------------------------------------------------------------------
// 12. Presságios & Sinais Divinos (1d12) — Gancho narrativo para Mestres
// ---------------------------------------------------------------------------
const PRESSAGIOS_DIVINOS = [
  { text: '<strong>Sino sem badalo (Khalmyr).</strong> Um sino de templo repica três vezes em silêncio absoluto — alguém próximo quebrou um juramento ou está prestes a ser julgado.', img: deityIcon('Khalmyr') },
  { text: '<strong>Chuva de pétalas ao meio-dia (Marah & Lena).</strong> Pétalas alvas e mornas caem por um minuto sobre um lugar ferido pela guerra; ali, uma trégua ou cura inesperada é possível.', img: deityIcon('Marah') },
  { text: '<strong>Sol encoberto por anel rubi (Azgher / Tenebra).</strong> Por poucos segundos, a luz do dia ganha uma auréola escura — um presságio de confronto entre devotos do Sol e da Noite.', img: deityIcon('Azgher') },
  { text: '<strong>Dados que param de lado (Nimb).</strong> Todos os dados, moedas e ossos de jogo numa taverna equilibram-se sobre a quina. O próximo plano do grupo dará certo pelo motivo mais absurdo.', img: deityIcon('Nimb') },
  { text: '<strong>Pegadas de fera em pedra maciça (Allihanna / Megalokk).</strong> Rastros frescos de lobo ou lagarto gigante aparecem gravados em mármore urbano, apontando para fora das muralhas.', img: deityIcon('Allihanna') },
  { text: '<strong>Página em branco escrita com cinzas (Tanna-Toh / Sszzaas).</strong> Um livro sagrado revela uma linha inédita escrita em fuligem — verdade oculta ou isca envenenada.', img: deityIcon('Tanna-Toh') },
  { text: '<strong>Brasa que se recusa a apagar (Thyatis).</strong> Uma fagulha de fogueira arde sob chuva torrencial durante toda a noite, assumindo a silhueta de asas de fênix ao amanhecer.', img: deityIcon('Thyatis') },
  { text: '<strong>Sal nos bolsos e gosto de mar (Oceano).</strong> Mesmo longe da costa, armas e cantis amanhecem cobertos por cristais de sal — algo antigo desperta nas águas ou no subsolo.', img: deityIcon('Oceano') },
  { text: '<strong>Poeira rubra no horizonte (Aharadak).</strong> O céu tinge-se de vermelho opaco por dez respirações e os animais emudecem. A presença da Tormenta ou de seus cultistas não está longe.', img: deityIcon('Aharadak') },
  { text: '<strong>Espelho de aço rachado em linha reta (Arsenal / Lin-Wu).</strong> Uma lâmina limpa apresenta um trincado súbito, como se aparasse um golpe invisível; um duelo decisivo se aproxima.', img: deityIcon('Arsenal') },
  { text: '<strong>Riso infantil sem dono (Hyninn / Wynna).</strong> Uma risada ecoa atrás de uma porta trancada que agora se abre sozinha, revelando um objeto fora do lugar e cheiro de ozônio arcano.', img: deityIcon('Hyninn') },
  { text: '<strong>Sombra em forma de horizonte (Valkaria / Kallyadranoch).</strong> Ao pôr do sol, a sombra do estandarte ou da estátua local estende-se apontando exatamente para o próximo marco da jornada — glória ou tirania aguardam lá.', img: deityIcon('Valkaria') }
];

module.exports = function buildTables() {
  return [
    makeTable({
      name: 'Eventos do Pântano Amaldiçoado',
      formula: '1d8',
      description: 'Rolagem de evento por rodada para cada personagem que atravessa o perigo complexo Pântano Amaldiçoado (ND 5).',
      page: 316,
      img: ICONS.mordida,
      results: sequentialResults(EVENTOS_PANTANO_AMALDICOADO)
    }),
    makeTable({
      name: 'Eventos do Cataclismo',
      formula: '1d10',
      description: 'Rolagem de evento por rodada para todo o grupo durante a fúria do Panteão no perigo complexo Cataclismo (ND 17).',
      page: '317–318',
      img: ICONS.cajadoDestruicao,
      results: sequentialResults(EVENTOS_CATACLISMO)
    }),
    makeTable({
      name: 'Os 20 Deuses Maiores do Panteão',
      formula: '1d20',
      description: 'Os vinte deuses maiores ativos em Arton (1420), com título, portfólio, energia canalizada e arma preferida.',
      page: '148–227',
      img: ICONS.concedido,
      results: sequentialResults(DEUSES_MAIORES)
    }),
    makeTable({
      name: 'Aspectos dos Deuses',
      formula: '1d6',
      description: 'Encarnações menores dos deuses usadas para tarefas pontuais no plano material (ND 4–6).',
      page: '264–273',
      img: ICONS.auraSagrada,
      results: sequentialResults(ASPECTOS_DEUSES)
    }),
    makeTable({
      name: 'Os 5 Antigos Deuses',
      formula: '1d5',
      description: 'Divindades maiores caídas ou ausentes da história do Panteão — Glórienn, Keenn, Ragnar, Tauron e Tilliann.',
      page: '238–245',
      img: ICONS.caveiraMaldita,
      results: sequentialResults(ANTIGOS_DEUSES)
    }),
    makeTable({
      name: 'Heranças Planares de Suraggel',
      formula: '1d22',
      description: 'As 22 habilidades raciais alternativas de suraggel (aggelus ou sulfure), conforme seu Plano de origem.',
      page: '36–37',
      img: ICONS.suraggel,
      results: sequentialResults(HERANCAS_SURAGGEL)
    }),
    makeTable({
      name: 'Pratos Religiosos & Alimentação Sagrada',
      formula: '1d20',
      description: 'As 20 receitas sagradas dedicadas a cada um dos deuses maiores, conforme a Tabela 1-3: Itens Gerais.',
      page: '50, 52–54',
      img: ICONS.racao,
      results: sequentialResults(PRATOS_RELIGIOSOS)
    }),
    makeTable({
      name: 'Catalisadores & Alquímicos Religiosos',
      formula: '1d13',
      description: 'Os 4 Alquímicos Preparados e os 9 Catalisadores religiosos da Tabela 1-3: Itens Gerais.',
      page: '50, 52',
      img: ICONS.pocao,
      results: sequentialResults(ALQUIMICOS_E_CATALISADORES)
    }),
    makeTable({
      name: 'Ameaças Divinas — Iniciante (ND 1–4)',
      formula: '1d13',
      description: 'Encontros e perigos de patamar Iniciante listados na Tabela 4-1: Ameaças por Nível de Desafio.',
      page: 319,
      img: ICONS.espadaLonga,
      results: sequentialResults(AMEACAS_INICIANTE)
    }),
    makeTable({
      name: 'Ameaças Divinas — Veterano (ND 5–10)',
      formula: '1d27',
      description: 'Encontros e perigos de patamar Veterano listados na Tabela 4-1: Ameaças por Nível de Desafio.',
      page: 319,
      img: ICONS.martelo,
      results: sequentialResults(AMEACAS_VETERANO)
    }),
    makeTable({
      name: 'Ameaças Divinas — Campeão & Lenda (ND 11–S+)',
      formula: '1d38',
      description: 'Encontros, perigos e avatares de patamares Campeão, Lenda e S/S+ listados na Tabela 4-1: Ameaças por Nível de Desafio.',
      page: 319,
      img: ICONS.coroa,
      results: sequentialResults(AMEACAS_CAMPEAO_LENDA)
    }),
    makeTable({
      name: 'Presságios & Sinais Divinos',
      formula: '1d12',
      description: 'Ganchos narrativos e presságios do Panteão artoniano para Mestres inserirem a presença dos deuses em cena.',
      page: '4–6, 10',
      img: ICON_ORACAO,
      results: sequentialResults(PRESSAGIOS_DIVINOS)
    })
  ];
};
