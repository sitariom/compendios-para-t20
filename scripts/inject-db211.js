#!/usr/bin/env node
/**
 * Adaptação da Dragão Brasil #211 (bloco *NPCs e Criaturas*, p. 64–66) — Tormenta20.
 *
 * Change: `2026-12-01-adaptacao-onda-1-edicoes-t20`.
 *
 * Fonte: `catalogo/materiais/DB-0211/extracao.json.gz`, páginas 64, 65 e 66.
 * Só o bloco Tormenta20 é adaptado: as páginas 80–82 da mesma edição são
 * Ordem Paranormal (Conde Orlok/Nosferatu em OPRPG) e a p. 84 é 3DeT Victory,
 * portanto ficam de fora.
 *
 * Gera:
 *   packs/revistas/dragao-brasil/edicao-211/db-0211-ameacas  (8 atores)
 *   packs/revistas/dragao-brasil/edicao-211/db-0211-diarios  (1 diário, 3 páginas verbatim)
 * e registra os dois packs em `module.json`.
 */

const fs = require('fs');
const path = require('path');
const { ClassicLevel } = require('classic-level');

const {
  buildNpcActor,
  buildCanonicalBiography,
  buildSkills,
  buildWeaponAttack,
  buildSpecialPower,
  buildJournalEntry
} = require('./create-entry');
const { lerExtracao } = require('./catalogo-intake');

const ROOT = path.resolve(__dirname, '..');
const MATERIAL = 'DB-0211';
const PAGINAS = [64, 65, 66];
const FONTE = (pagina) => `Dragão Brasil #211, p. ${pagina}`;
const PACKS = {
  ameacas: 'packs/revistas/dragao-brasil/edicao-211/db-0211-ameacas',
  diarios: 'packs/revistas/dragao-brasil/edicao-211/db-0211-diarios'
};
const IDS = {
  claudius: 'fld211Claudius01',
  dortharamm: 'fld211Dortharamm',
  jirp: 'fld211Jirp000001',
  symelle: 'fld211Symelle001',
  felken: 'fld211Felken0001',
  reinner: 'fld211Reinner001',
  trorokya: 'fld211Trorokya01',
  frenesi: 'fld211Frenesi001',
  diario: 'db211Ameacas0001',
  paginas: ['db211Pagina00001', 'db211Pagina00002', 'db211Pagina00003']
};

/* ------------------------------------------------------------------ *
 * Fonte: páginas 64–66
 * ------------------------------------------------------------------ */

function textoDaPagina(pagina) {
  const extracao = lerExtracao(path.join(ROOT, 'catalogo', 'materiais', MATERIAL));
  if (!extracao) throw new Error(`Extração ausente para ${MATERIAL}`);
  const alvo = extracao.paginas.find((p) => p.pagina === pagina);
  if (!alvo) throw new Error(`Página ${pagina} ausente na extração de ${MATERIAL}`);
  return String(alvo.texto || '');
}

function textos() {
  const mapa = {};
  for (const p of PAGINAS) mapa[p] = textoDaPagina(p);
  return mapa;
}

/** Garante que a linha publicada existe na página — falha rápido se a fonte mudar. */
function exigirNaFonte(texto, trecho, pagina) {
  const alvo = texto.replace(/\s+/g, ' ').toLowerCase();
  const agulha = trecho.replace(/\s+/g, ' ').toLowerCase();
  if (!alvo.includes(agulha)) {
    throw new Error(`Trecho não encontrado na p. ${pagina} de ${MATERIAL}: "${trecho.slice(0, 80)}"`);
  }
}

/* ------------------------------------------------------------------ *
 * Atores — valores transcritos das páginas 64, 65 e 66
 * ------------------------------------------------------------------ */

const SPECS = [
  {
    chave: 'claudius',
    nome: 'Claudius',
    id: IDS.claudius,
    pagina: 64,
    nd: '1/2',
    papel: 'lacaio',
    tipoMonstro: 'hum',
    raca: 'Humanoide (minotauro)',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'faro',
    pv: 23,
    pm: 0,
    defesa: 16,
    base: 16,
    atributos: { for: 4, des: 0, con: 3, int: 1, sab: 0, car: 0 },
    pericias: { inic: 0, perc: 0, fort: 5, refl: 0, vont: 0, luta: 6 },
    equipamento: 'Couro batido, escudo leve, machado de batalha.',
    tesouro: 'Nenhum.',
    ataquescac: 'Machado de batalha +6 (1d8+4) e chifres +6 (1d6+4)',
    verbatim: [
      'Claudius',
      'Humanoide (minotauro) Médio',
      'InIcIatIva +0, PercePção +0, faro',
      'Defesa 16, fort +5, ref +0, von +0',
      'Pontos De vIDa 23',
      'corPo a corPo Machado de batalha +6 (1d8+4)',
      'e chifres +6 (1d6+4).',
      'For 4, Des 0, Con 3, Int 1, Sab 0, Car 0'
    ],
    armas: [
      {
        name: 'Machado de batalha',
        dano: '1d8+4',
        tipoDano: 'corte',
        description: '<p><strong>Corpo a corpo:</strong> Machado de batalha +6 (1d8+4).</p>',
        flavorPhrase: 'A testa baixa primeiro.',
        flavorAction: 'O machado desce com o peso do minotauro'
      },
      {
        name: 'Chifres',
        dano: '1d6+4',
        tipoDano: 'perfuracao',
        description: '<p><strong>Corpo a corpo:</strong> chifres +6 (1d6+4).</p>',
        flavorPhrase: 'Ele cobra a aposta com a cabeça.',
        flavorAction: 'Os chifres encontram o alvo antes da lâmina'
      }
    ],
    poderes: [],
    citacao: 'Eu venho da arena, escriba. Lá a gente não pedia licença para lutar.',
    observador:
      'Achei o minotauro na taverna da guilda, contando cicatrizes em vez de moedas. Contratado por pouco, luta como quem quer provar o dobro. Registro o cheiro de arena e a pressa de brigar na frente dos outros. Teste de aventureiro é o que ele chama de diversão.',
    descricao:
      'é o líder do grupo rival de aventureiros: minotauro Médio, couro batido, escudo leve e machado de batalha, com chifres para o segundo golpe. Luta na linha de frente e enfrenta o melhor combatente do grupo adversário.',
  },
  {
    chave: 'dortharamm',
    nome: 'Dortharamm',
    id: IDS.dortharamm,
    pagina: 64,
    nd: '1/2',
    papel: 'lacaio',
    tipoMonstro: 'hum',
    raca: 'Humanoide (anão)',
    tamanho: 'med',
    deslocamento: '6m (4q)',
    sentidos: 'visão no escuro',
    pv: 20,
    pm: 9,
    defesa: 15,
    base: 16,
    atributos: { for: 2, des: -1, con: 2, int: 0, sab: 4, car: 2 },
    pericias: { inic: -1, perc: 4, fort: 5, refl: 0, vont: 7, luta: 4, reli: 6 },
    equipamento: 'Brunea, escudo leve, maça, símbolo sagrado de Khalmyr.',
    tesouro: 'Nenhum.',
    ataquescac: 'Maça +4 (1d8+2)',
    verbatim: [
      'Dortharamm',
      'Humanoide (anão) Médio',
      'InIcIatIva –1, PercePção +4, visão no escuro',
      'Defesa 15, fort +5, ref +0, von +7',
      'Pontos De vIDa 20',
      'Deslocamento 6m (4q)',
      'Pontos De mana 9',
      'corPo a corPo Maça +4 (1d8+2).',
      'clérigo de Khalmyr de 1º',
      'For 2, Des –1, Con 2, Int 0, Sab 4, Car 2',
      'Religião +6.'
    ],
    armas: [
      {
        name: 'Maça',
        dano: '1d8+2',
        tipoDano: 'impacto',
        description: '<p><strong>Corpo a corpo:</strong> Maça +4 (1d8+2).</p>',
        flavorPhrase: 'A maça é só o lembrete.',
        flavorAction: 'O anão ergue a maça sem afastar os olhos do ferido'
      }
    ],
    poderes: [
      {
        name: 'Magias de clérigo (Khalmyr)',
        description:
          '<p>Como um clérigo de Khalmyr de 1º nível (CD 14).</p>' +
          '<p><strong>Benção</strong> (Padrão, 1PM) Seus aliados em alcance curto recebem +1 em testes de ataque e rolagens de dano.</p>' +
          '<p><strong>Curar Ferimentos</strong> (Padrão, 1 PM) Uma criatura adjacente recupera 2d8+2 PV.</p>',
        tipo: 'magia',
        subtipo: 'divina'
      }
    ],
    citacao: 'Khalmyr me deu a mão que cura e a que abençoa. Não me peça para escolher.',
    observador:
      'Encontrei o anão atrás de uma barricada, remendando o colega de grupo enquanto discutia teologia com quem não perguntou nada. Fica atrás, cura e abençoa, e só pega a maça se alguém chegar perto. Reporto que as preces dele funcionam, e que ele prefere curar o próximo a se defender.',
    descricao:
      'é o clérigo do grupo rival: anão Médio de brunea e escudo leve, maça na reserva e magias de Khalmyr de 1º nível (CD 14) — <strong>Benção</strong> e <strong>Curar Ferimentos</strong>. Apoia e cura os companheiros, deixando a maça para quem se aproximar.',
  },
  {
    chave: 'jirp',
    nome: 'Jirp',
    id: IDS.jirp,
    pagina: 64,
    nd: '1/2',
    papel: 'lacaio',
    tipoMonstro: 'hum',
    raca: 'Humanoide (goblin)',
    tamanho: 'peq',
    deslocamento: '9m (6q)',
    sentidos: 'visão no escuro',
    pv: 14,
    pm: 0,
    defesa: 16,
    base: 12,
    atributos: { for: -1, des: 4, con: 2, int: 5, sab: -1, car: 0 },
    pericias: { inic: 6, perc: -1, fort: 4, refl: 4, vont: -1, alqu: 7 },
    equipamento: 'Armadura de couro, ácido x5, besta leve, fogo alquímico x5, virotes x20.',
    tesouro: 'Nenhum.',
    ataquescac: '',
    verbatim: [
      'Jirp',
      'Humanoide (goblin) Pequeno',
      'InIcIatIva +6, PercePção –1, visão no escuro',
      'Defesa 16, fort +4, ref +4, von –1',
      'Pontos De vIDa 14'
    ],
    verbatimPorPagina: {
      65: [
        'saque ráPIDo Jirp pode sacar ou guardar itens',
        'For –1, Des 4, Con 2, Int 5, Sab –1, Car 0',
        'Ofício (alquimia) +7.',
        'Armadura de couro, ácido x5, besta'
      ]
    },
    armas: [],
    poderes: [
      {
        name: 'Saque Rápido',
        description:
          '<p>Jirp pode sacar ou guardar itens ou recarregar sua besta leve como uma ação livre.</p>',
        tipo: 'geral',
        subtipo: 'ameaca'
      }
    ],
    citacao: 'Frasco na mão esquerda, besta na direita. Se eu errar os dois, ainda corro bem.',
    observador:
      'O goblin não para quieto: saca vidro, guarda vidro, recarrega a besta no meio da frase. Guarda cinco frascos de ácido e cinco de fogo alquímico na armadura de couro, e diz que o Ofício paga melhor que aventura. Aviso: o material dele é instável, e ele sabe disso.',
    descricao:
      'é o alquimista do grupo rival: goblin Pequeno de armadura de couro, ácido e fogo alquímico nos bolsos e besta leve como reserva, com o poder <strong>Saque Rápido</strong>. Lança frascos até acabarem e então se junta aos companheiros atrás das barricadas.',
  },
  {
    chave: 'symelle',
    nome: 'Symelle',
    id: IDS.symelle,
    pagina: 65,
    nd: '1/2',
    papel: 'lacaio',
    tipoMonstro: 'hum',
    raca: 'Humanoide (elfo)',
    tamanho: 'med',
    deslocamento: '12m (8q)',
    sentidos: 'visão na penumbra',
    pv: 8,
    pm: 12,
    defesa: 14,
    base: 10,
    atributos: { for: 0, des: 4, con: 0, int: 5, sab: 0, car: 2 },
    pericias: { inic: 6, perc: 0, fort: 0, refl: 6, vont: 2, pont: 6, mist: 7 },
    equipamento: 'Arco longo, flechas x20, grimório.',
    tesouro: 'Nenhum.',
    ataquescac: '',
    ataquesad: 'Arco longo +6 (1d8+4, x3)',
    verbatim: [
      'Symelle',
      'Humanoide (elfo) Médio',
      'InIcIatIva +6, PercePção +0, visão na penumbra',
      'Defesa 14, fort 0, ref +6, von +2',
      'Pontos De vIDa 8',
      'Deslocamento 12m (8q)',
      'Pontos De mana 12',
      'À DIstâncIa Arco longo +6 (1d8+4, x3).',
      'maga de 1º nível (CD 15).',
      'For 0, Des 4, Con 0, Int 5, Sab 0, Car 2',
      'Misticismo +7.'
    ],
    armas: [
      {
        name: 'Arco longo',
        dano: '1d8+4',
        tipoDano: 'perfuracao',
        criticoMultiplicador: 3,
        alcance: 'distancia',
        proposito: 'distancia',
        periciaAtaque: 'pont',
        description: '<p><strong>À distância:</strong> Arco longo +6 (1d8+4, x3).</p>',
        flavorPhrase: 'Uma flecha, uma magia, uma barricada.',
        flavorAction: 'A flecha sai da sombra da barricada'
      }
    ],
    poderes: [
      {
        name: 'Magias de maga',
        description:
          '<p>Como uma maga de 1º nível (CD 15).</p>' +
          '<p><strong>Área escorregadia</strong> (Padrão, 1 PM) Até o fim da cena, criaturas em um quadrado de 3m de lado em alcance curto ficam caídas (Ref evita). Criaturas que se movimentem na área ficam caídas (Acrobacia CD 10 evita).</p>' +
          '<p><strong>Seta Infalível de Talude</strong> (Padrão, 1 PM) Projeta duas setas de energia distribuídas em até duas criaturas em alcance médio. Cada seta causa 1d4+1 pontos de dano de essência.</p>',
        tipo: 'magia',
        subtipo: 'arcana'
      }
    ],
    citacao: 'Eu estudo magia, mas ninguém reclama quando a flecha acerta antes do feitiço.',
    observador:
      'A elfa se esconde atrás da barricada e alterna: uma rodada de magia, uma de flecha. Grimório no colo, arco apoiado na madeira, e uma calma que não combina com o tamanho do grupo. Reporto que ela é a cabeça fria da equipe rival.',
    descricao:
      'é a maga do grupo rival: elfa Médio, deslocamento 12m, arco longo à distância e magias de maga de 1º nível (CD 15) — <strong>Área escorregadia</strong> e <strong>Seta Infalível de Talude</strong>. Atira de trás da barricada, alternando magia e flecha.',
  },
  {
    chave: 'felken',
    nome: 'Felken',
    id: IDS.felken,
    pagina: 65,
    nd: '1/2',
    papel: 'lacaio',
    tipoMonstro: 'hum',
    raca: 'Humanoide (humano)',
    tamanho: 'med',
    deslocamento: '6m (4q)',
    sentidos: '',
    pv: 20,
    pm: 0,
    defesa: 17,
    base: 15,
    atributos: { for: 3, des: 2, con: 2, int: 0, sab: 0, car: 2 },
    pericias: { inic: 4, perc: 2, fort: 6, refl: 3, vont: 0, luta: 8, enga: 4, guer: 2 },
    equipamento: 'Cota de malha, escudo leve, espada bastarda.',
    tesouro: 'Nenhum.',
    ataquescac: 'Espada bastarda +8 (1d8+5, 19)',
    verbatim: [
      'Felken',
      'Humanoide (humano) Médio',
      'InIcIatIva +4, PercePção +2',
      'Defesa 17, fort +6, ref +3, von +0',
      'Pontos De vIDa 20',
      'Deslocamento 6m (4q)',
      'corPo a corPo Espada bastarda +8 (1d8+5, 19).',
      'grItar orDens (PaDrão)',
      'ÓDIo Puro Como um purista',
      'For 3, Des 2, Con 2, Int 0, Sab 0, Car 2',
      'Enganação +4, Guerra +2.'
    ],
    armas: [
      {
        name: 'Espada bastarda',
        dano: '1d8+5',
        tipoDano: 'corte',
        criticoMargem: 19,
        description: '<p><strong>Corpo a corpo:</strong> Espada bastarda +8 (1d8+5, 19).</p>',
        flavorPhrase: 'Ordem primeira: exterminar o que não é puro.',
        flavorAction: 'A lâmina desce junto com o grito de ordem'
      }
    ],
    poderes: [
      {
        name: 'Gritar Ordens',
        description:
          '<p>(Padrão) Felken grita ordens para seus aliados em alcance curto. Eles recebem +1 em testes de perícia até o fim da cena.</p>',
        tipo: 'geral',
        subtipo: 'ameaca'
      },
      {
        name: 'Ódio Puro',
        description:
          '<p>Como um purista, Felken recebe +5 em testes de Vontade quando está seguindo ordens de um superior (qualquer purista com ND maior) e +2 em rolagens de dano contra humanoides não humanos.</p>',
        tipo: 'geral',
        subtipo: 'ameaca'
      }
    ],
    citacao: 'Nasci antes da Guerra Artoniana e aprendi a matar antes das primeiras palavras.',
    observador:
      'O humano de cabelos raspados fala com a convicção de quem foi criado no ódio e nunca duvidou. Grita ordens e o grupo obedece; a lâmina só vem depois. Anoto duas coisas: ele ganha valentia na frente do superior purista e perde a cabeça por completo contra quem ele chama de impuro.',
    descricao:
      'é o líder do grupo dos vilões: humano Médio em cota de malha com escudo leve e espada bastarda de margem 19, que <strong>Grita Ordens</strong> (+1 em perícias dos aliados) e carrega o <strong>Ódio Puro</strong> dos puristas (+5 em Vontade sob comando de purista mais forte, +2 de dano contra humanoides não humanos).',
  },
  {
    chave: 'reinner',
    nome: 'Reinner',
    id: IDS.reinner,
    pagina: 66,
    nd: '1/2',
    papel: 'lacaio',
    tipoMonstro: 'hum',
    raca: 'Humanoide (humano)',
    tamanho: 'med',
    deslocamento: '6m (4q)',
    sentidos: '',
    pv: 15,
    pm: 8,
    defesa: 16,
    base: 16,
    atributos: { for: 2, des: 0, con: 3, int: 1, sab: 3, car: -1 },
    pericias: { inic: 2, perc: 5, fort: 3, refl: -1, vont: 6, luta: 5, mist: 3, reli: 5 },
    equipamento: 'Brunea, escudo leve, martelo de guerra, símbolo sagrado de Arsenal.',
    tesouro: 'Nenhum.',
    resistenciasTexto: 'Imunidade a medo.',
    ataquescac: 'Martelo de guerra +5 (1d8+5, x3)',
    verbatim: [
      'Reinner',
      'Humanoide (humano) Médio',
      'InIcIatIva +2, PercePção +5',
      'Defesa 16, fort +3, ref –1, von +6, imunidade',
      'Pontos De vIDa 15',
      'Deslocamento 6m (4q)',
      'Pontos De mana 8',
      'corPo a corPo Martelo de guerra +5 (1d8+5, x3).',
      'clérigo de Arsenal de 1º nível',
      'For 2, Des 0, Con 3, Int 1, Sab 3, Car –1',
      'Misticismo +3, Religião +5.'
    ],
    armas: [
      {
        name: 'Martelo de guerra',
        dano: '1d8+5',
        tipoDano: 'impacto',
        criticoMultiplicador: 3,
        description: '<p><strong>Corpo a corpo:</strong> Martelo de guerra +5 (1d8+5, x3).</p>',
        flavorPhrase: 'Arsenal abençoa o golpe, não o inimigo.',
        flavorAction: 'O martelo desce sem hesitação'
      }
    ],
    poderes: [
      {
        name: 'Magias de clérigo (Arsenal)',
        description:
          '<p>Como um clérigo de Arsenal de 1º nível (CD 13).</p>' +
          '<p><strong>Arma Mágica</strong> (Padrão, 1 PM) Até o fim da cena, uma arma adjacente se torna mágica, fornecendo +1 nos testes de ataque e rolagens de dano.</p>' +
          '<p><strong>Benção</strong> (Padrão, 1PM) Aliados em alcance curto recebem +1 em testes de ataque e rolagens de dano até o fim da cena.</p>',
        tipo: 'magia',
        subtipo: 'divina'
      }
    ],
    citacao: 'Massacrei os noviços para ser sagrado. Arsenal aceitou — pergunte a ele.',
    observador:
      'O sacerdote é o mais quieto dos três, e o mais assustador. Não sente medo, abençoa a arma antes do combate e reza enquanto luta. Guardei a lembrança do que ele contou sobre os noviços: o escriba registra, mas não recomenda investigar a capela.',
    descricao:
      'é o clérigo purista do grupo dos vilões: humano Médio com brunea, escudo leve e martelo de guerra, <strong>imune a medo</strong> e com magias de clérigo de Arsenal de 1º nível (CD 13) — <strong>Arma Mágica</strong> e <strong>Benção</strong>.',
  },
  {
    chave: 'trorokya',
    nome: 'Trorokya',
    id: IDS.trorokya,
    pagina: 66,
    nd: '1/2',
    papel: 'lacaio',
    tipoMonstro: 'mon',
    raca: 'Monstro (finntroll)',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: 'visão no escuro',
    pv: 11,
    pm: 11,
    defesa: 12,
    base: 11,
    atributos: { for: -1, des: 1, con: 1, int: 5, sab: 2, car: -1 },
    pericias: { inic: 3, perc: 4, fort: 0, refl: 3, vont: 6 },
    equipamento: 'Varinha.',
    tesouro: 'Nenhum.',
    resistenciasTexto: 'Cura acelerada 5/ácido ou fogo, resistência a magia +2.',
    verbatim: [
      'Trorokya',
      'Monstro (finntroll) Médio',
      'InIcIatIva +3, PercePção +4, visão no escuro',
      'Defesa 12, fort +0, ref +3, von +6, cura acelerada',
      'Pontos De vIDa 11',
      'Deslocamento 9m (6q)',
      'Pontos De mana 11',
      'natureza vegetal Trorokya é imune a atordoa-',
      'magias Como uma bruxa de 1º nível (CD 15).',
      'sensIbIlIDaDe a luz Quando Trorokya exposta à',
      'For –1, Des 1, Con 1, Int 5, Sab 2, Car –1',
      'Varinha. tesouro Nenhum.'
    ],
    armas: [],
    poderes: [
      {
        name: 'Natureza vegetal',
        description:
          '<p>Trorokya é imune a atordoamento e metamorfose, mas é afetada por efeitos que afetem plantas monstruosas. No caso de magias sem teste de resistência, ela tem direito a um teste de Fortitude (CD da magia) para evitar o efeito.</p>',
        tipo: 'geral',
        subtipo: 'ameaca'
      },
      {
        name: 'Magias de bruxa',
        description:
          '<p>Como uma bruxa de 1º nível (CD 15). Seu foco arcano é uma varinha.</p>' +
          '<p><strong>Adaga Mental</strong> (Padrão, 1 PM) Uma criatura em alcance curto sofre 2d6 pontos de dano psíquico e fica atordoada por 1 rodada (Von reduz o dano à metade e evita a condição). Uma criatura só pode ser atordoada por esta magia uma vez por cena.</p>' +
          '<p><strong>Raio do Enfraquecimento</strong> (Padrão, 1 PM) Uma criatura escolhida em alcance curto fica fatigado (Fort muda para vulnerável).</p>',
        tipo: 'magia',
        subtipo: 'arcana'
      },
      {
        name: 'Sensibilidade à luz',
        description:
          '<p>Quando Trorokya está exposta à luz do sol ou similar, ela fica ofuscada.</p>',
        tipo: 'geral',
        subtipo: 'ameaca'
      }
    ],
    citacao: 'Humano, finntroll, lefou — todos servem. A diferença é quanto tempo duram no escuro.',
    observador:
      'A finntroll não se importa com os humanos do grupo, e disse isso na frente deles. Ajuda pelos escravos que talvez ganhe. Guarda uma varinha e trabalha no escuro, onde ninguém a vê ofuscada pela luz do sol. Registro também o que o escriba aprendeu em campo: ela recupera ferimentos sozinha, mas ácido e fogo doem nela como em planta.',
    descricao:
      'é a bruxa finntroll do grupo dos vilões: Monstro Médio com <strong>cura acelerada 5/ácido ou fogo</strong>, resistência a magia +2 e <strong>natureza vegetal</strong> (imune a atordoamento e metamorfose). Conjura como bruxa de 1º nível (CD 15) — <strong>Adaga Mental</strong> e <strong>Raio do Enfraquecimento</strong> — e fica ofuscada sob a luz do sol.',
  },
  {
    chave: 'frenesi',
    nome: 'Frenesi Rubro',
    id: IDS.frenesi,
    pagina: 66,
    nd: '1',
    papel: 'padrao',
    tipoMonstro: 'mon',
    raca: 'Monstro (lefou)',
    tamanho: 'med',
    deslocamento: '9m (6q)',
    sentidos: '',
    pv: 20,
    pm: 0,
    defesa: 15,
    base: 14,
    atributos: { for: 4, des: 1, con: 1, int: -1, sab: -1, car: -2 },
    pericias: { inic: 3, perc: 1, fort: 10, refl: 5, vont: 1, luta: 13 },
    equipamento: '',
    tesouro: 'Nenhum.',
    ataquescac: 'Mordida +13 (1d6+11, x3)',
    verbatim: [
      'Frenesi Rubro',
      'Monstro (lefou) Médio',
      'InIcIatIva +3, PercePção +1',
      'Defesa 15, fort +10, ref +5, von +1',
      'Pontos De vIDa 20',
      'Deslocamento 9m (6q)',
      'corPo a corPo Mordida +13 (1d6+11, x3).',
      'frenesI Insano',
      'For 4, Des 1, Con 1, Int –1, Sab –1, Car –2'
    ],
    armas: [
      {
        name: 'Mordida',
        dano: '1d6+11',
        tipoDano: 'perfuracao',
        criticoMultiplicador: 3,
        description: '<p><strong>Corpo a corpo:</strong> Mordida +13 (1d6+11, x3).</p>',
        flavorPhrase: 'O rubro não escolhe alvo, escolhe o mais perto.',
        flavorAction: 'A mordida vem antes de qualquer pensamento'
      }
    ],
    poderes: [
      {
        name: 'Frenesi Insano',
        description:
          '<p>Quando causa ou sofre dano, Frenesi Rubro recebe um bônus cumulativo de +1 em testes de ataque e rolagens de dano até o fim da cena.</p>',
        tipo: 'geral',
        subtipo: 'ameaca'
      }
    ],
    citacao: 'O lefou não fala. O lefou morde.',
    observador:
      'Encontrei o lefou onde a finntroll o deixou: como animal de caça. Foi enviado antes do grupo, para causar problema mesmo se morresse. Aviso de escriba: cada golpe que ele dá ou leva o deixa mais forte, e ele não tem qualquer interesse em recuar.',
    descricao:
      'é o lefou escravizado pela finntroll, usado como animal de caça: Monstro Médio com mordida de margem 19–20 (x3) e o <strong>Frenesi Insano</strong>, bônus cumulativo de +1 em ataques e dano a cada dano causado ou sofrido, até o fim da cena.',
  }
];

/* ------------------------------------------------------------------ *
 * Diário verbatim
 * ------------------------------------------------------------------ */

const TITULOS = new Set([
  'npc e criaturas',
  'npcs e criaturas',
  'grupo rival',
  'grupo dos vilões',
  'claudius',
  'dortharamm',
  'jirp',
  'symelle',
  'felken',
  'reinner',
  'trorokya',
  'frenesi rubro'
]);

function escaparHtml(linha) {
  return String(linha)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function paginasDoDiario(textos) {
  return PAGINAS.map((pagina, indice) => {
    const linhas = String(textos[pagina] || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !/^\d{1,3}$/.test(l));
    const blocos = linhas.map((linha) => {
      const chave = linha.toLowerCase();
      const semRotulo = chave.replace(/[.:]+$/, '');
      if (TITULOS.has(chave) || TITULOS.has(semRotulo)) return `<h3>${escaparHtml(linha)}</h3>`;
      if (/^(For|Des|PerÍcIas|Perícias|equIPamento|Equipamento|corPo a corPo|À DIstâncIa|magIas|Pontos)/i.test(linha)) {
        return `<p><strong>${escaparHtml(linha)}</strong></p>`;
      }
      return `<p>${escaparHtml(linha)}</p>`;
    });
    return {
      _id: IDS.paginas[indice],
      title: `NPCs e Criaturas — p. ${pagina}`,
      text: `<h2>Dragão Brasil #211 — p. ${pagina}</h2>${blocos.join('')}`
    };
  });
}

/* ------------------------------------------------------------------ *
 * Construção dos atores
 * ------------------------------------------------------------------ */

function construirAtor(spec, textos) {
  const texto = textos[spec.pagina];
  for (const linha of spec.verbatim) exigirNaFonte(texto, linha, spec.pagina);
  for (const [pagina, linhas] of Object.entries(spec.verbatimPorPagina || {})) {
    const alvo = textos[Number(pagina)] || '';
    for (const linha of linhas) exigirNaFonte(alvo, linha, Number(pagina));
  }

  const pericias = buildSkills(spec.nd === '1/2' ? 0.5 : Number(spec.nd) || 1, spec.atributos, spec.pericias);

  const biography = buildCanonicalBiography({
    nome: spec.nome,
    citacao: spec.citacao,
    observador: spec.observador,
    observadorAutor: 'Grunk Ferroforja',
    observadorCargo: 'Goblin Escriba',
    descricao: spec.descricao,
    fonte: FONTE(spec.pagina)
  });

  const items = [
    ...spec.armas.map((arma) => buildWeaponAttack(arma)),
    ...spec.poderes.map((poder) =>
      buildSpecialPower({
        name: poder.name,
        description: poder.description,
        tipo: poder.tipo,
        subtipo: poder.subtipo
      })
    )
  ];

  const attributes = {
    pv: { value: spec.pv, max: spec.pv },
    pm: { value: spec.pm, max: spec.pm },
    defesa: { value: spec.defesa, base: spec.base }
  };

  const built = buildNpcActor({
    id: spec.id,
    name: spec.nome,
    nd: spec.nd,
    papel: spec.papel,
    tipoMonstro: spec.tipoMonstro,
    raca: spec.raca,
    tamanho: spec.tamanho,
    deslocamento: spec.deslocamento,
    sentidos: spec.sentidos,
    tesouro: spec.tesouro,
    equipamento: spec.equipamento,
    atributos: spec.atributos,
    attributes,
    resistencias: {},
    resistenciasTexto: spec.resistenciasTexto || 'Nenhuma.',
    pericias,
    items,
    ataquescac: spec.ataquescac || '',
    ataquesad: spec.ataquesad || '',
    biography
  });

  return built;
}

/* ------------------------------------------------------------------ *
 * Escrita
 * ------------------------------------------------------------------ */

async function abrirPack(rel) {
  const dir = path.join(ROOT, rel);
  fs.mkdirSync(dir, { recursive: true });
  const db = new ClassicLevel(dir, { keyEncoding: 'utf8', valueEncoding: 'json' });
  await db.open();
  return db;
}

/**
 * Grava os atores já com os itens embutidos resolvidos por `buildNpcActor`
 * (o ator devolve `items` como documentos prontos em `_source`).
 */
async function gravarAtoresComItens(atores) {
  const db = await abrirPack(PACKS.ameacas);
  for (const { actorDoc, embeddedDocs } of atores) {
    actorDoc.folder = null;
    for await (const [key] of db.iterator({
      gte: `!actors.items!${actorDoc._id}.`,
      lte: `!actors.items!${actorDoc._id}.￿`
    })) {
      await db.del(key);
    }
    for await (const [key] of db.iterator({
      gte: `!actors.items.effects!${actorDoc._id}.`,
      lte: `!actors.items.effects!${actorDoc._id}.￿`
    })) {
      await db.del(key);
    }
    await db.put(`!actors!${actorDoc._id}`, actorDoc);
    for (const ed of embeddedDocs) await db.put(ed.key, ed.doc);
    console.log(`✓ ${actorDoc.name} (ND ${actorDoc.system.attributes.nd}) — ${embeddedDocs.length} subdocumentos`);
  }
  await db.close();
}

async function gravarDiario(paginas) {
  const diario = buildJournalEntry({
    name: 'Dragão Brasil #211 — NPCs e Criaturas',
    pages: paginas,
    folder: null
  });
  diario._id = IDS.diario;
  diario.ownership = { default: -1 };
  diario.pages.forEach((page, indice) => {
    page._id = IDS.paginas[indice];
    page.ownership = { default: -1 };
  });

  const db = await abrirPack(PACKS.diarios);
  await db.put(`!journal!${diario._id}`, diario);
  for (const page of diario.pages) {
    await db.put(`!journal.pages!${diario._id}.${page._id}`, page);
  }
  await db.close();
  console.log(`✓ Diário "${diario.name}" — ${diario.pages.length} páginas`);
}

function registrarPacks() {
  const modulePath = path.join(ROOT, 'module.json');
  const mod = JSON.parse(fs.readFileSync(modulePath, 'utf8'));
  const novos = [
    { name: 'db-0211-ameacas', label: 'Ameaças (DB-0211)', path: PACKS.ameacas, type: 'Actor', system: 'tormenta20' },
    { name: 'db-0211-diarios', label: 'Diários (DB-0211)', path: PACKS.diarios, type: 'JournalEntry', system: 'tormenta20' }
  ];
  let adicionados = 0;
  for (const novo of novos) {
    if (!mod.packs.some((p) => p.name === novo.name)) {
      mod.packs.push(novo);
      adicionados++;
    }
  }
  mod.packs.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  fs.writeFileSync(modulePath, JSON.stringify(mod, null, 2) + '\n', 'utf8');
  console.log(`✓ module.json — ${adicionados} pack(s) novo(s), total ${mod.packs.length}`);
}

async function main() {
  const mapa = textos();
  for (const p of PAGINAS) {
    console.log(`Fonte ${MATERIAL} p. ${p}: ${mapa[p].length} caracteres.`);
  }

  const atores = SPECS.map((spec) => construirAtor(spec, mapa));
  await gravarAtoresComItens(atores);
  await gravarDiario(paginasDoDiario(mapa));
  registrarPacks();

  console.log(`\nPacks gerados:\n  ${PACKS.ameacas}\n  ${PACKS.diarios}`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Falha na adaptação de DB-0211:', err);
    process.exit(1);
  });
}

module.exports = { SPECS, paginasDoDiario, IDS, PACKS, PAGINAS };
