#!/usr/bin/env node
/**
 * Parceiros Regionais (Alikunhá, Irmão Cavalo, Kami Incorpóreo, Animal Convocado, Povo Comum)
 * e Regras Regionais Especiais de PUB-ATLAS-DE-ARTON (pp. 471–479).
 */

const { ICONS, makePowerEntry } = require('./helpers');

function buildParceirosERegras() {
  const alikunha = [
    { el: 'Ar', tipos: 'assassino, perseguidor ou vigilante', img: ICONS.origem },
    { el: 'Água', tipos: 'ajudante, guardião ou médico', img: ICONS.natureza },
    { el: 'Fogo', tipos: 'atirador, combatente ou fortão', img: ICONS.combate },
    { el: 'Terra', tipos: 'combatente, guardião ou montaria', img: ICONS.monstros },
    { el: 'Luz', tipos: 'guardião, médico ou vigilante', img: ICONS.concedido },
    { el: 'Trevas', tipos: 'assassino, magivocador ou perseguidor', img: ICONS.tormenta }
  ].map((a) =>
    makePowerEntry({
      name: `Parceiro: Alikunhá (${a.el})`,
      subtipo: 'geral',
      page: 471,
      img: a.img,
      tags: ['Parceiro', 'Ubani', 'Alikunhá'],
      folderPath: ['Parceiros Regionais', 'Alikunhá (Ubani)'],
      description: `<p>Espírito elemental de <strong>${a.el}</strong> que acompanha os ubaneri. Conta como um <strong>parceiro iniciante</strong> de um tipo à sua escolha entre <strong>${a.tipos}</strong>. Concedido por <em>Andarilho Ubaneri</em> ou <em>Emissário Ubaneri</em>, não conta em seu limite de parceiros.</p>`,
      effects: [
        {
          name: `Alikunhá (${a.el}) — Iniciante (${a.tipos})`,
          disabled: true,
          transfer: true,
          changes: []
        }
      ]
    })
  );

  const outrosParceiros = [
    makePowerEntry({
      name: 'Parceiro: Irmão Cavalo (Sem Esporas)',
      subtipo: 'geral',
      page: 476,
      img: ICONS.natureza,
      tags: ['Parceiro', 'Montaria', 'Namalkah'],
      folderPath: ['Parceiros Regionais'],
      description: '<p>Cavalo de guerra parceiro iniciante que cresceu junto com o personagem em Namalkah. Fornece <strong>+1 em testes de ataque e Reflexos</strong>. Pode acumular esses bônus caso você receba uma montaria especial.</p>',
      effects: [
        {
          name: 'Irmão Cavalo (+1 Reflexos)',
          changes: [{ key: 'system.pericias.refl.outros', mode: 2, value: '1', priority: 20 }]
        }
      ]
    }),
    makePowerEntry({
      name: 'Parceiro: Kami Incorpóreo (Um com os Kami)',
      subtipo: 'geral',
      page: 479,
      img: ICONS.concedido,
      tags: ['Parceiro', 'Tamu-ra'],
      folderPath: ['Parceiros Regionais'],
      description: '<p>Espírito divino incorpóreo e invisível de Tamu-ra (não conta em seu limite de parceiros). Permite ver criaturas incorpóreas invisíveis e tratar ataques/habilidades como mágicos. 1×/rodada, gaste <strong>1 PM</strong> para manipular um objeto solto em alcance curto (ação de movimento). Se destruído, retorna na próxima cena.</p>',
      effects: [
        {
          name: 'Kami Incorpóreo — Ver Incorpóreos & Ataques Mágicos',
          disabled: true,
          transfer: true,
          changes: []
        }
      ]
    }),
    makePowerEntry({
      name: 'Parceiro: Animal Convocado (Dama Altiva)',
      subtipo: 'geral',
      page: 478,
      img: ICONS.natureza,
      tags: ['Parceiro', 'Moreania'],
      folderPath: ['Parceiros Regionais'],
      description: '<p>Animal Minúsculo convocado em Moreania (1 minuto e <strong>1 PM</strong>), como um falcão ou gato. Fornece <strong>+2 em testes de uma perícia específica</strong> adequada às suas capacidades até o fim da cena. Máximo simultâneo igual à sua Sabedoria (mínimo 1).</p>',
      effects: [
        {
          name: 'Animal Convocado (+2 perícia escolhida)',
          disabled: true,
          transfer: true,
          changes: []
        }
      ]
    }),
    makePowerEntry({
      name: 'Parceiro: Povo Comum (Rebelde Agitador)',
      subtipo: 'geral',
      page: 477,
      img: ICONS.origem,
      tags: ['Parceiro', 'Sckharshantallas'],
      folderPath: ['Parceiros Regionais'],
      description: '<p>Uma vez por aventura (gastando 1 dia), teste Diplomacia (CD 10) para convencer pessoas comuns (+1 a cada 10 pontos acima da CD). Cada uma atua como parceiro iniciante à escolha por uma cena sem contar no limite.</p>',
      effects: [
        {
          name: 'Povo Comum — Aliados Iniciantes por Cena',
          disabled: true,
          transfer: true,
          changes: []
        }
      ]
    })
  ];

  const regras = [
    makePowerEntry({
      name: 'Regra: Encontrando-se Consigo Mesmo (Duplo Feérico)',
      subtipo: 'geral',
      page: 474,
      img: ICONS.magia,
      tags: ['Regra', 'Pondsmânia', 'Duplo Feérico'],
      folderPath: ['Regras Regionais'],
      description: '<p>Quando um <em>Duplo Feérico</em> encontra sua versão original, deve passar em um teste de <strong>Vontade (CD igual ao próprio Carisma)</strong>. Em caso de falha, entra em frenesi homicida até o fim da cena para matar o original. Se um dos dois morrer, o sobrevivente herda todas as lembranças e uma perícia treinada do morto, mas perde permanentemente <strong>1 ponto de Carisma</strong>.</p>'
    }),
    makePowerEntry({
      name: 'Regra: Por um Punhado de Tibares (Procurado)',
      subtipo: 'geral',
      page: 477,
      img: ICONS.combate,
      tags: ['Regra', 'Smokestone'],
      folderPath: ['Regras Regionais'],
      description: '<p>Personagens com a origem <em>Procurado: Vivo ou Morto</em> são caçados por pistoleiros e mercenários. Uma vez por aventura, a critério do mestre, o grupo é atacado por caçadores de recompensa (encontro de ND igual ou inferior ao do grupo).</p>'
    }),
    makePowerEntry({
      name: 'Regra: Personagens Puristas (Restrição)',
      subtipo: 'geral',
      page: 472,
      img: ICONS.tormenta,
      tags: ['Regra', 'Supremacia Purista'],
      folderPath: ['Regras Regionais'],
      description: '<p>Puristas não são uma opção jogável de personagem, pois representam vilões absolutos e uma cultura de ódio. A única maneira de interpretar um nativo da Supremacia Purista é escolhendo a origem regional <strong>Desertor da Supremacia</strong>.</p>'
    }),
    makePowerEntry({
      name: 'Presente de Wynlla',
      subtipo: 'magia',
      page: 113,
      img: ICONS.magia,
      tags: ['Poder de Magia', 'Wynlla', 'Atlas de Arton'],
      folderPath: ['Poderes Regionais', 'Wynlla'],
      description: '<p>Escolha uma magia arcana de 1º círculo que você saiba lançar. Quando lança esta magia, o custo total de seus aprimoramentos é reduzido em –1 PM. Quando está em Wynlla, em vez disso o custo em PM total dos aprimoramentos de suas magias arcanas é reduzido em um valor igual ao seu atributo-chave para magias arcanas. Estes efeitos são cumulativos com reduções no custo básico da magia. <strong>Pré-requisito:</strong> lançar magia arcana.</p>',
      effects: [
        {
          name: 'Presente de Wynlla (–1 PM em aprimoramentos)',
          disabled: true,
          transfer: true,
          changes: []
        }
      ]
    })
  ];

  return [...alikunha, ...outrosParceiros, ...regras];
}

module.exports = buildParceirosERegras;
