#!/usr/bin/env node
/**
 * Dogmas Fundamentalistas — PUB-DEUSES-DE-ARTON (Tormenta 20 — Deuses de Arton JdA)
 * Capítulo 1 (pp. 11–32): Regra geral + todos os 36 Fundamentalistas:
 *   - 21 Sacerdotes (20 Deuses Maiores + Panteão, pp. 12–21)
 *   - 6 Druidas (Aharadak, Allihanna, Megalokk, Oceano, Tenebra, Arton, pp. 24–27)
 *   - 9 Paladinos (Azgher, Khalmyr, Lena, Lin-Wu, Marah, Tanna-Toh, Thyatis, Valkaria, do Bem, pp. 28–32)
 *
 * Total: 36 itens (`tipo: 'geral'`, `subtipo: 'geral'`), pasta ['Geral', 'Geral', 'Fundamentalistas', <Classe>].
 */

const { makePowerEntry, deityIcon, ICONS } = require('./helpers');

const REGRA_GERAL = 'Você recebe <strong>um poder concedido adicional</strong>, mas além das Obrigações &amp; Restrições de sua divindade deve seguir o dogma abaixo e usar <strong>apenas a arma favorita</strong> de sua divindade. Violar qualquer um deles remove seus PM e habilidades de classe divina até o próximo dia (ou até cumprir penitência imposta por outro fundamentalista se violar novamente na mesma aventura).';

const FUNDAMENTALISTAS = [
  // SACERDOTES (21)
  { classe: 'Sacerdote', deus: 'Aharadak', page: 12, text: 'Diferente de outros deuses, Aharadak tem mais fundamentalistas que liberais — são cultistas maníacos que aterrorizam aldeias, sacrificam vítimas e invocam aberrações. É impossível para tais depravados perder seus poderes; suas almas já pertencem ao Devorador por completo. São obcecados em espalhar a corrupção da Tormenta, não importando quantos precisem sofrer ou morrer.' },
  { classe: 'Sacerdote', deus: 'Allihanna', page: 13, text: 'Totalmente dedicado à proteção e ao bem-estar de sua comunidade, jamais se ausenta em missões ou aventuras, exceto quando essa comunidade está em risco. Mesmo nesses casos, não deve se ausentar por mais de um mês.' },
  { classe: 'Sacerdote', deus: 'Arsenal', page: 13, text: 'Qualquer mínima derrota deve ser imediatamente corrigida com uma vitória. Isso vale para qualquer teste de perícia, qualquer disputa, até mesmo uma discussão ou jogo amigável. Deixar de fazê-lo viola suas Obrigações &amp; Restrições, mesmo quando não houver meio (nesse caso, crie um meio).' },
  { classe: 'Sacerdote', deus: 'Azgher', page: 13, text: 'Não apenas é proibido de se associar a devotos de Tenebra, mas também deve atacar e destruir todos aqueles que encontrar.' },
  { classe: 'Sacerdote', deus: 'Hyninn', page: 14, text: 'Proibido de dizer mais de cinco verdades por dia. Além disso, seu ato de furtividade diário deve ter CD mínima 20 + metade de seu nível.' },
  { classe: 'Sacerdote', deus: 'Kallyadranoch', page: 14, text: 'Deve oferecer servidão a um dragão maligno adulto ou maior (muitos perdem a vida fazendo essa tentativa). Caso consiga, deve cumprir ordens e realizar oferendas regulares a esse patrono, mesmo quando envolvem sacrifícios humanos.' },
  { classe: 'Sacerdote', deus: 'Khalmyr', page: 15, text: 'Em vez de simplesmente esperar por pedidos de ajuda, deve sempre oferecê-la a qualquer pessoa que encontrar. Se houver várias pessoas na cena, oferece ajuda a quem pareça ter mais necessidade. O devoto deve encontrar e ajudar pelo menos um necessitado por dia.' },
  { classe: 'Sacerdote', deus: 'Lena', page: 15, text: 'As mais ferrenhas clérigas de Lena não recusam ajudar qualquer vítima de um conflito, em qualquer dos lados. Sempre que existe uma criatura ferida ao alcance de sua cura, seja aliado ou inimigo, não pode realizar qualquer outra ação exceto curá-la.' },
  { classe: 'Sacerdote', deus: 'Lin-Wu', page: 15, text: 'Sem tolerância à incivilidade estrangeira, o shugenja não permite que seus aliados recorram a ações que exigem testes de Enganação, Ladinagem ou Furtividade; qualquer desses atos é uma desonra!' },
  { classe: 'Sacerdote', deus: 'Marah', page: 16, text: 'Nunca participa de um combate, nem mesmo protegendo ou curando aliados. Jamais lança magias que exigem testes de resistência, pois considera isso uma agressão. Recorre a qualquer meio não violento para encerrar um combate, sacrificando a própria vida se necessário.' },
  { classe: 'Sacerdote', deus: 'Megalokk', page: 16, text: 'Recusa qualquer aliança ou contato pacífico com membros de outros povos, exceto o tipo de monstro que protege. Todos os outros merecem apenas violência e servem apenas como comida.' },
  { classe: 'Sacerdote', deus: 'Nimb', page: 17, text: 'Como oferenda a Nimb, entrega a própria vida ao aleatório. Uma vez a cada sessão (ou a cada mês, em tempo de jogo), coloca-se em uma situação com pelo menos 5% de chance de morte (1 em 1d20). Por exemplo, misturando um doce envenenado a outros dezenove inofensivos e comendo um ao acaso.' },
  { classe: 'Sacerdote', deus: 'Oceano', page: 17, text: 'Jamais pisa em solo firme, exceto quando cercado de água visível em pelo menos três direções (barcos, navios, cais, ilhotas…). Quando absolutamente necessário, deve recorrer a meios especiais, como voo, para evitar que seus pés toquem o chão.' },
  { classe: 'Sacerdote', deus: 'Sszzaas', page: 18, text: 'Conhecidos como sszzaazitas, estes fanáticos são os devotos mais ferrenhos de Sszzaas, não raras vezes traindo e matando seus aliados. Cada vez que sobe de nível, deve realizar um sacrifício (assassinar um humanoide em ritual) ou um ato de corrupção do bem (fazer fracassar uma causa justa, incriminar um inocente por um crime grave, destruir um item sagrado…).' },
  { classe: 'Sacerdote', deus: 'Tanna-Toh', page: 18, text: 'Em vez de esperar perguntas, simplesmente revela tudo que existe para saber, mesmo sem ser perguntado. Também é proibido de fazer testes de Enganação ou Furtividade, ou permitir que sejam feitos em sua presença (caso ocorram, deve revelar a verdade e/ou atrapalhar a ação).' },
  { classe: 'Sacerdote', deus: 'Tenebra', page: 19, text: 'Proibido de recorrer a qualquer forma de iluminação natural, artificial ou mágica; pode apenas usar visão no escuro e outros sentidos. Além disso, não apenas é proibido de associar-se a devotos de Azgher, mas também deve atacar e destruir todos aqueles que encontrar.' },
  { classe: 'Sacerdote', deus: 'Thyatis', page: 20, text: 'Proibido de matar não apenas seres inteligentes, mas quaisquer seres vivos. Além disso, não pode se recusar a ressuscitar nenhuma criatura ao alcance de seus poderes, incluindo inimigos.' },
  { classe: 'Sacerdote', deus: 'Thwor', page: 20, text: 'Atua como protetor de seu povo, mas é um inimigo do Reinado. Suas “missões divinas” se resumem a ataques contra povoados humanos. Todo ser inteligente que recuse devoção a Thwor deve ser destruído.' },
  { classe: 'Sacerdote', deus: 'Valkaria', page: 21, text: 'Nunca permanece mais de uma semana na mesma cidade. Também nunca recusa uma missão ou aventura, por mais perigosa que seja.' },
  { classe: 'Sacerdote', deus: 'Wynna', page: 21, text: 'Jamais impede a execução de uma magia, nem promove seu cancelamento, de aliados ou inimigos. É proibido de usar Dissipar Magia, Campo Antimagia e similares (mas ainda pode interromper suas próprias magias sustentadas).' },
  { classe: 'Sacerdote', deus: 'Panteão', page: 21, text: 'Acredita com fervor que todo o Panteão deve ser cultuado; favorecer este ou aquele deus atrai o desfavor dos outros dezenove. Não se associa a devotos de deuses específicos. Além de PM adicionais (p. 11), recebe um poder de combate ou de destino a sua escolha.' },
  // DRUIDAS (6)
  { classe: 'Druida', deus: 'Aharadak', page: 24, text: 'Jamais ataca lefou e criaturas da Tormenta.' },
  { classe: 'Druida', deus: 'Allihanna', page: 25, text: 'Jamais ataca animais ou monstros com Natureza Vegetal, nem permite que seus aliados o façam. Além disso, não apenas é proibido de se associar a devotos de Megalokk, mas também deve atacar e destruir todos aqueles que encontrar.' },
  { classe: 'Druida', deus: 'Megalokk', page: 25, text: 'Jamais se associa a ninguém. Todos os outros seres, incluindo monstros, servem apenas como oferenda a Megalokk — ou comida.' },
  { classe: 'Druida', deus: 'Oceano', page: 25, text: 'Jamais deixa a água, nem por um instante.' },
  { classe: 'Druida', deus: 'Tenebra', page: 26, text: 'Jamais ataca mortos-vivos, mesmo que seja atacado por eles.' },
  { classe: 'Druida', deus: 'Arton', page: 27, text: 'Jamais mata, nem mesmo para subsistência; deve recorrer a meios mágicos para sustento. Em vez de um poder concedido, o druida de Arton fundamentalista recebe um poder geral.' },
  // PALADINOS (9)
  { classe: 'Paladino', deus: 'Azgher', page: 28, text: 'Segue o dogma do sacerdote de Azgher (atacar e destruir devotos de Tenebra). Além disso, também é proibido de se associar a necromantes e mortos-vivos (incluindo osteon), devendo atacar e destruir todos que encontrar.' },
  { classe: 'Paladino', deus: 'Khalmyr', page: 28, text: 'Segue o mesmo dogma do sacerdote de Khalmyr: sempre oferece ajuda a quem encontrar (priorizando o mais necessitado, ao menos um por dia).' },
  { classe: 'Paladino', deus: 'Lena', page: 29, text: 'Não pode causar nenhum tipo de dano, nem mesmo dano não letal.' },
  { classe: 'Paladino', deus: 'Lin-Wu', page: 30, text: 'Segue o dogma do sacerdote de Lin-Wu (não permite Enganação, Ladinagem ou Furtividade pelos aliados). Além disso, é proibido de se associar a devotos de Aharadak, devendo atacar e destruir todos que encontrar.' },
  { classe: 'Paladino', deus: 'Marah', page: 30, text: 'Nunca permite que seus aliados causem perda de vida ou dano, nem mesmo dano não letal.' },
  { classe: 'Paladino', deus: 'Tanna-Toh', page: 31, text: 'Segue o dogma do sacerdote de Tanna-Toh (revela toda verdade e proíbe Enganação/Furtividade em sua presença). Além disso, sempre informa sua verdadeira identidade e ocupação antes de iniciar uma conversa.' },
  { classe: 'Paladino', deus: 'Thyatis', page: 31, text: 'Proibido de matar não apenas seres inteligentes, mas quaisquer seres vivos.' },
  { classe: 'Paladino', deus: 'Valkaria', page: 32, text: 'Deve sempre buscar novas missões e aventuras, jamais recusando uma missão. Sempre que houver um tempo entre aventuras (Tormenta20, p. 276), deve realizar uma busca relacionada a uma aventura. Também é proibido de usar habilidades que causam condições de movimento. Apenas humanos podem ser paladinos fundamentalistas de Valkaria.' },
  { classe: 'Paladino', deus: 'Bem', page: 32, text: 'Segue o mesmo dogma do sacerdote do Panteão: cultua todo o Panteão sem favorecer um único deus e não se associa a devotos exclusivos.' }
];

module.exports = function buildFundamentalistas() {
  return FUNDAMENTALISTAS.map((f) => {
    const label = f.deus === 'Panteão' || f.deus === 'Bem' ? `do ${f.deus}` : `de ${f.deus}`;
    const name = `Fundamentalista: ${f.classe} ${label}`;
    const icon = deityIcon(f.deus, f.classe === 'Druida' ? ICONS.druida : (f.classe === 'Paladino' ? ICONS.paladino : ICONS.clerigo));
    return makePowerEntry({
      name,
      tipo: 'geral',
      subtipo: 'geral',
      execucao: 'passive',
      custo: 0,
      page: f.page,
      img: icon,
      tags: ['Fundamentalista', f.classe, f.deus],
      folderPath: ['Geral', 'Geral', 'Fundamentalistas', `${f.classe}s`],
      description: `<p><strong>Dogma (${f.classe} ${label}):</strong> ${f.text}</p><p><strong>Regra Geral:</strong> ${REGRA_GERAL}</p>`
    });
  });
};
