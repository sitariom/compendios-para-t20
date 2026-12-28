'use strict';
/**
 * Parceiros, Montarias e Familiares standalone — Tormenta 20: Deuses de Arton (JdA)
 * Espelha integralmente as 18 características de Parceiro/Montaria/Familiar presentes nos atores do Cap. 4
 * (Abissais, Aspectos, Celestiais, Fadas e Gênios), no mesmo padrão canônico de PUB-LIVRO-BASICO.
 *
 * Taxonomia:
 *  - Parceiro: <Nome>  → tipo: 'geral', subtipo: 'geral', tags: ['Parceiro', ...], folderPath: ['Geral', 'Geral', 'Parceiros']
 *  - Montaria: <Nome>  → tipo: 'geral', subtipo: 'geral', tags: ['Montaria', ...], folderPath: ['Geral', 'Geral', 'Montarias']
 *  - Familiar: <Nome>  → tipo: 'geral', subtipo: 'geral', tags: ['Familiar', ...], folderPath: ['Geral', 'Geral', 'Familiares']
 */

const { makePowerEntry, safeIcon } = require('./helpers');
const { buildActiveEffect } = require('../create-entry');

const PA = (f) => safeIcon(`systems/tormenta20/icons/poderes/ameacas/${f}`);
const PC = (f) => safeIcon(`systems/tormenta20/icons/poderes/classes/${f}`);
const PD = (f) => safeIcon(`systems/tormenta20/icons/poderes/geral/concedidos/${f}`);
const GE = (f) => safeIcon(`systems/tormenta20/icons/itens/gerais/${f}`);

function eff(itemName, label, img, description, changes = [], disabled = true) {
  return buildActiveEffect({
    name: `${itemName} — ${label}`,
    img,
    transfer: true,
    disabled,
    origin: itemName,
    description,
    changes
  });
}

function makeTieredEntry({ name, kind, page, img, extraTags = [], description, tiers = [], singleEffect = null }) {
  const folderLabel = kind === 'Familiar' ? 'Familiares' : (kind === 'Montaria' ? 'Montarias' : 'Parceiros');
  const effects = [];
  if (singleEffect) {
    effects.push(eff(name, singleEffect.label, img, singleEffect.description, singleEffect.changes, singleEffect.disabled ?? true));
  }
  for (const t of tiers) {
    effects.push(eff(name, t.label, img, t.description, t.changes, true));
  }
  return makePowerEntry({
    name,
    tipo: 'geral',
    subtipo: 'geral',
    execucao: 'passive',
    custo: 0,
    page,
    img,
    folderPath: ['Geral', 'Geral', folderLabel],
    tags: ['Deuses de Arton', kind, ...extraTags],
    description,
    effects
  });
}

function buildParceirosDeuses() {
  return [
    // =========================================================================
    // ABISSAIS (1)
    // =========================================================================
    makeTieredEntry({
      name: 'Familiar: Diabrete',
      kind: 'Familiar',
      page: 254,
      img: PA('veneno.webp'),
      extraTags: ['Abissal', 'Diabrete'],
      description:
        '<p><strong>Criatura:</strong> Diabrete (ND 2, <em>Deuses de Arton</em>, p. 254)</p>' +
        '<p><strong>Benefício:</strong> Um diabrete fornece <strong>+1 PM para gastar em aprimoramentos</strong> sempre que você lança uma magia de <strong>ilusão</strong> ou <strong>veneno</strong>.</p>' +
        '<p><em>Familiar Arcano (parceiro especial): você pode se comunicar telepaticamente com ele em alcance longo. Se morrer, você fica atordoado por 1 rodada; invocar um novo exige um dia e T$ 100 em ingredientes.</em></p>',
      singleEffect: {
        label: 'Familiar (+1 PM aprim. ilusão/veneno)',
        description: 'Efeito situacional: +1 PM para aprimoramentos ao lançar magias de ilusão ou veneno.',
        changes: []
      }
    }),

    // =========================================================================
    // ASPECTOS (6)
    // =========================================================================
    makeTieredEntry({
      name: 'Parceiro: Aspecto de Allihanna',
      kind: 'Parceiro',
      page: 265,
      img: PD('natureza-protetora.webp'),
      extraTags: ['Aspecto', 'Allihanna', 'Veterano'],
      description:
        '<p><strong>Criatura:</strong> Aspecto de Allihanna (ND 5, <em>Deuses de Arton</em>, p. 265)</p>' +
        '<p><strong>Veterano:</strong> O aspecto de Allihanna é um parceiro veterano que fornece os benefícios de <strong>dois tipos de parceiro</strong>, escolhidos entre os disponíveis para companheiros animais (<em>Tormenta20</em>, p. 62). Uma vez por rodada, você pode gastar uma ação de movimento e 2 PM para mudar os tipos escolhidos. Um aspecto de Allihanna só irá seguir um devoto de Allihanna.</p>',
      tiers: [
        {
          label: 'Veterano (2 tipos de companheiro animal)',
          description: 'Escolha dois tipos de parceiro disponíveis para companheiros animais (Tormenta20, p. 62). Ação de movimento e 2 PM para alternar.',
          changes: []
        }
      ]
    }),

    makeTieredEntry({
      name: 'Parceiro: Aspecto de Kallyadranoch',
      kind: 'Parceiro',
      page: 266,
      img: PA('sopro.webp'),
      extraTags: ['Aspecto', 'Kallyadranoch', 'Montaria', 'Mestre'],
      description:
        '<p><strong>Criatura:</strong> Aspecto de Kallyadranoch (ND 6, <em>Deuses de Arton</em>, p. 266)</p>' +
        '<p><strong>Mestre (Dragão / Montaria):</strong> No improvável caso de o aspecto considerar alguém digno de cavalgá-lo em combate, ele funciona como um <strong>parceiro dragão jovem mestre</strong> (<em>Deuses de Arton</em>, p. 141).</p>',
      tiers: [
        {
          label: 'Mestre (Dragão Jovem)',
          description: 'Funciona como um parceiro dragão jovem mestre (veja Deuses de Arton, p. 141).',
          changes: []
        }
      ]
    }),

    makeTieredEntry({
      name: 'Parceiro: Aspecto de Khalmyr',
      kind: 'Parceiro',
      page: 267,
      img: PD('espada-justiceira.webp'),
      extraTags: ['Aspecto', 'Khalmyr', 'Veterano'],
      description:
        '<p><strong>Criatura:</strong> Aspecto de Khalmyr (ND 5, <em>Deuses de Arton</em>, p. 267)</p>' +
        '<p><strong>Veterano:</strong> O aspecto de Khalmyr é um parceiro veterano que fornece <strong>+3 na Defesa</strong> e <strong>imunidade a acertos críticos e medo</strong>. Ele apoia apenas personagens que considere dignos e que não tenham cometido crimes.</p>',
      tiers: [
        {
          label: 'Veterano (+3 Defesa, imune críticos/medo)',
          description: '+3 na Defesa e imunidade a acertos críticos e medo.',
          changes: [
            { key: 'system.attributes.defesa.outros', mode: 2, value: '3' }
          ]
        }
      ]
    }),

    makeTieredEntry({
      name: 'Montaria: Aspecto de Lin-Wu',
      kind: 'Montaria',
      page: 268,
      img: PC('combatentes/caminho-cavaleiro-montaria.webp'),
      extraTags: ['Aspecto', 'Lin-Wu', 'Dragão Celestial', 'Grande'],
      description:
        '<p><strong>Criatura:</strong> Aspecto de Lin-Wu (ND 4, <em>Deuses de Arton</em>, p. 268) — <em>Tamanho: Grande.</em></p>' +
        '<p>O aspecto de Lin-Wu é um parceiro montaria (Grande) que fornece os benefícios a seguir: seu deslocamento muda para <strong>voo 24m</strong>, você recebe <strong>+2 em Nobreza e Vontade</strong> e a habilidade <em>Conduta Honrosa</em>. Entretanto, se violar os códigos impostos por essa habilidade, você não pode mais usar esta montaria.</p>' +
        '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Sem treinamento em Cavalgar, exige ação de movimento e teste de Cavalgar (CD 10) por turno para receber os benefícios.</em></p>',
      tiers: [
        {
          label: 'Ativo (Voo 24m, +2 Nobreza/Vontade)',
          description: 'Deslocamento voo 24m, +2 em Nobreza e Vontade, e Conduta Honrosa.',
          changes: [
            { key: 'system.attributes.movement.fly.base', mode: 5, value: '24' },
            { key: 'system.pericias.nobr.outros', mode: 2, value: '2' },
            { key: 'system.pericias.vont.outros', mode: 2, value: '2' }
          ]
        }
      ]
    }),

    makeTieredEntry({
      name: 'Parceiro: Aspecto de Marah',
      kind: 'Parceiro',
      page: 269,
      img: PD('aura-da-paz.webp'),
      extraTags: ['Aspecto', 'Marah', 'Veterano'],
      description:
        '<p><strong>Criatura:</strong> Aspecto de Marah (ND 4, <em>Deuses de Arton</em>, p. 269)</p>' +
        '<p><strong>Veterano:</strong> O aspecto de Marah é um parceiro veterano que fornece <strong>+2 em Atuação e Diplomacia</strong> e na CD de suas habilidades que causem as condições <em>enfeitiçado</em>, <em>fascinado</em> e <em>pasmo</em> sem causar dano. Também permite que você utilize <em>Músicas de bardo</em> sem precisar empunhar um instrumento. Caso você viole as Obrigações &amp; Restrições de Marah, o aspecto deixa de apoiá-lo.</p>',
      tiers: [
        {
          label: 'Veterano (+2 Atuação/Diplomacia/CD)',
          description: '+2 em Atuação, Diplomacia e CD de habilidades de enfeitiçado/fascinado/pasmo sem dano.',
          changes: [
            { key: 'system.pericias.atua.outros', mode: 2, value: '2' },
            { key: 'system.pericias.dipl.outros', mode: 2, value: '2' }
          ]
        }
      ]
    }),

    makeTieredEntry({
      name: 'Parceiro: Aspecto de Valkaria',
      kind: 'Parceiro',
      page: 270,
      img: PD('coragem-total.webp'),
      extraTags: ['Aspecto', 'Valkaria', 'Veterano'],
      description:
        '<p><strong>Criatura:</strong> Aspecto de Valkaria (ND 5, <em>Deuses de Arton</em>, p. 270)</p>' +
        '<p><strong>Veterano:</strong> O aspecto de Valkaria é um parceiro veterano que fornece <strong>+2 em Acrobacia</strong> e em testes opostos e de resistência contra efeitos de movimento. Também permite que você use a habilidade <em>Bloqueio Contundente</em> (se evitar o ataque, você causa dano igual ao dano básico de sua arma). Caso você viole as Obrigações &amp; Restrições de Valkaria, o aspecto deixa de apoiá-lo.</p>',
      tiers: [
        {
          label: 'Veterano (+2 Acrobacia/contra movimento)',
          description: '+2 em Acrobacia e testes opostos/resistência contra efeitos de movimento.',
          changes: [
            { key: 'system.pericias.acro.outros', mode: 2, value: '2' }
          ]
        }
      ]
    }),

    // =========================================================================
    // CELESTIAIS (4)
    // =========================================================================
    makeTieredEntry({
      name: 'Parceiro: Pilly',
      kind: 'Parceiro',
      page: 275,
      img: PA('asas.webp'),
      extraTags: ['Celestial', 'Pilly'],
      description:
        '<p><strong>Criatura:</strong> Pilly (ND 3, <em>Deuses de Arton</em>, p. 275)</p>' +
        '<p>Um pilly parceiro fornece os benefícios a seguir:</p>' +
        '<ul><li><strong>Iniciante:</strong> reduz o custo de magias divinas de encantamento em <strong>–1 PM</strong>.</li>' +
        '<li><strong>Veterano:</strong> como acima, e você ganha deslocamento de <strong>voo 9m</strong>.</li>' +
        '<li><strong>Mestre:</strong> como acima, mas muda a redução de custo de magias de encantamento para <strong>–2 PM</strong>.</li></ul>' +
        '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
      tiers: [
        {
          label: 'Iniciante (–1 PM encantamento divino)',
          description: 'Reduz o custo de magias divinas de encantamento em –1 PM.',
          changes: []
        },
        {
          label: 'Veterano (–1 PM encantamento, voo 9m)',
          description: 'Como Iniciante e deslocamento de voo 9m.',
          changes: [
            { key: 'system.attributes.movement.fly.base', mode: 5, value: '9' }
          ]
        },
        {
          label: 'Mestre (–2 PM encantamento, voo 9m)',
          description: 'Como Veterano, mas redução de custo muda para –2 PM.',
          changes: [
            { key: 'system.attributes.movement.fly.base', mode: 5, value: '9' }
          ]
        }
      ]
    }),

    makeTieredEntry({
      name: 'Parceiro: Luminar',
      kind: 'Parceiro',
      page: 277,
      img: PD('dedo-entropico.webp'),
      extraTags: ['Celestial', 'Luminar'],
      description:
        '<p><strong>Criatura:</strong> Luminar (ND ?, <em>Deuses de Arton</em>, p. 277)</p>' +
        '<p>Um luminar parceiro fornece os benefícios a seguir:</p>' +
        '<ul><li><strong>Iniciante:</strong> uma vez por rodada, você pode gastar <strong>1 PM</strong> para curar <strong>2d4 PV por luz</strong> ou causar <strong>2d4 pontos de dano não letal de luz</strong> em uma criatura em alcance curto.</li>' +
        '<li><strong>Veterano:</strong> como acima, mas você também pode gastar <strong>2 PM</strong> para conceder um bônus de <strong>+2 em seus testes de ataque e de resistência</strong>, e nos de seus aliados em alcance curto, por 1 rodada.</li>' +
        '<li><strong>Mestre:</strong> como acima, mas você pode gastar <strong>3 PM</strong> para curar <strong>6d4 PV</strong> ou causar <strong>6d4 pontos de dano não letal de luz</strong>.</li></ul>' +
        '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
      tiers: [
        {
          label: 'Iniciante (1 PM: 2d4 luz)',
          description: '1×/rodada, 1 PM: cura 2d4 PV por luz ou causa 2d4 de dano não letal de luz em alcance curto.',
          changes: []
        },
        {
          label: 'Veterano (2 PM: +2 ataque/resistência)',
          description: 'Como Iniciante; também 2 PM para +2 em ataque e resistência (próprio e aliados em alcance curto) por 1 rodada.',
          changes: []
        },
        {
          label: 'Mestre (3 PM: 6d4 luz)',
          description: 'Como Veterano; também 3 PM para curar 6d4 PV ou causar 6d4 de dano não letal de luz.',
          changes: []
        }
      ]
    }),

    makeTieredEntry({
      name: 'Montaria: Pégaso',
      kind: 'Montaria',
      page: 279,
      img: GE('animal-comum.webp'),
      extraTags: ['Celestial', 'Pégaso', 'Grande'],
      description:
        '<p><strong>Criatura:</strong> Pégaso (ND 3, <em>Deuses de Arton</em>, p. 279) — <em>Tamanho: Grande.</em></p>' +
        '<p>O pégaso é um parceiro montaria (Grande) que aceita apenas devotos de deuses que possuem paladinos e que fornece os benefícios a seguir:</p>' +
        '<ul><li><strong>Iniciante:</strong> você recebe <strong>+2 em Intuição</strong> e seu deslocamento muda para <strong>15m</strong> (um pégaso iniciante ainda não consegue voar com um cavaleiro).</li>' +
        '<li><strong>Veterano:</strong> como acima, mas seu deslocamento muda para <strong>voo 15m</strong> e você recebe <strong>+2 em Vontade</strong>.</li>' +
        '<li><strong>Mestre:</strong> você recebe uma ação de movimento extra por turno (apenas para se deslocar) e <strong>+2 em testes de ataque</strong>.</li></ul>' +
        '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
      tiers: [
        {
          label: 'Iniciante (15m, +2 Intuição)',
          description: '+2 em Intuição e deslocamento terrestre 15m.',
          changes: [
            { key: 'system.pericias.intu.outros', mode: 2, value: '2' },
            { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' }
          ]
        },
        {
          label: 'Veterano (Voo 15m, +2 Intuição/Vontade)',
          description: '+2 em Intuição e Vontade, deslocamento de voo 15m.',
          changes: [
            { key: 'system.pericias.intu.outros', mode: 2, value: '2' },
            { key: 'system.pericias.vont.outros', mode: 2, value: '2' },
            { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' },
            { key: 'system.attributes.movement.fly.base', mode: 5, value: '15' }
          ]
        },
        {
          label: 'Mestre (Voo 15m, +2 ataque, ação mov. extra)',
          description: 'Como Veterano, mais ação de movimento extra e +2 em testes de ataque.',
          changes: [
            { key: 'system.pericias.intu.outros', mode: 2, value: '2' },
            { key: 'system.pericias.vont.outros', mode: 2, value: '2' },
            { key: 'system.attributes.movement.walk.base', mode: 5, value: '15' },
            { key: 'system.attributes.movement.fly.base', mode: 5, value: '15' },
            { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' }
          ]
        }
      ]
    }),

    makeTieredEntry({
      name: 'Montaria: Pégaso de Khalmyr',
      kind: 'Montaria',
      page: 280,
      img: PC('combatentes/bencao-justica-montaria.webp'),
      extraTags: ['Celestial', 'Pégaso', 'Khalmyr', 'Grande', 'Mestre'],
      description:
        '<p><strong>Criatura:</strong> Pégaso de Khalmyr (ND 15, <em>Deuses de Arton</em>, p. 280) — <em>Tamanho: Grande.</em></p>' +
        '<p><strong>Mestre:</strong> O Pégaso de Khalmyr é um parceiro montaria (Grande) mestre que aceita ser montado apenas por personagens que julgue dignos ou que sejam devotos de Khalmyr. Seu deslocamento muda para <strong>18m (voo 36m)</strong> e você recebe uma <strong>ação de movimento extra por turno</strong> (apenas para se deslocar). Além disso, você pode lançar <em>Círculo da Justiça</em>. Caso aprenda essa magia, seu custo diminui em <strong>–1 PM</strong>.</p>' +
        '<p><em>Regras de montaria: montar/desmontar exige ação de movimento.</em></p>',
      tiers: [
        {
          label: 'Mestre (18m, Voo 36m, Círculo da Justiça)',
          description: 'Deslocamento 18m (voo 36m), ação de movimento extra e acesso a Círculo da Justiça (–1 PM se aprendida).',
          changes: [
            { key: 'system.attributes.movement.walk.base', mode: 5, value: '18' },
            { key: 'system.attributes.movement.fly.base', mode: 5, value: '36' }
          ]
        }
      ]
    }),

    // =========================================================================
    // FADAS (2)
    // =========================================================================
    makeTieredEntry({
      name: 'Parceiro: Dragonete',
      kind: 'Parceiro',
      page: 285,
      img: PA('asas.webp'),
      extraTags: ['Fada', 'Dragonete'],
      description:
        '<p><strong>Criatura:</strong> Dragonete (ND 1, <em>Deuses de Arton</em>, p. 285)</p>' +
        '<p>Um dragonete parceiro fornece os benefícios a seguir:</p>' +
        '<ul><li><strong>Iniciante:</strong> diminui o custo de magias de encantamento e ilusão em <strong>–1 PM</strong>.</li>' +
        '<li><strong>Veterano:</strong> aumenta o alcance de magias de encantamento e ilusão em <strong>um passo</strong> (de curto para médio e de médio para longo).</li>' +
        '<li><strong>Mestre:</strong> a redução de custo em magias de encantamento e ilusão se torna <strong>cumulativa com outras reduções</strong> e você fica sempre sob o efeito básico da magia <em>Visão Mística</em>.</li></ul>' +
        '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
      tiers: [
        {
          label: 'Iniciante (–1 PM encantamento/ilusão)',
          description: 'Diminui o custo de magias de encantamento e ilusão em –1 PM.',
          changes: []
        },
        {
          label: 'Veterano (alcance +1 passo)',
          description: 'Como Iniciante, e aumenta alcance de encantamento/ilusão em um passo.',
          changes: []
        },
        {
          label: 'Mestre (redução cumulativa + Visão Mística)',
          description: 'Redução de custo cumulativa e efeito básico permanente de Visão Mística.',
          changes: []
        }
      ]
    }),

    makeTieredEntry({
      name: 'Montaria: Gamo Celestial',
      kind: 'Montaria',
      page: 289,
      img: GE('animal-comum.webp'),
      extraTags: ['Fada', 'Eiradaan', 'Gamo Celestial', 'Grande'],
      description:
        '<p><strong>Criatura:</strong> Montaria do Eiradaan Nobre (ND 13, <em>Deuses de Arton</em>, p. 289) — <em>Tamanho: Grande.</em></p>' +
        '<p>O gamo celestial é um parceiro montaria (Grande) que fornece os benefícios a seguir:</p>' +
        '<ul><li><strong>Iniciante:</strong> seu deslocamento muda para <strong>12m</strong> e você ignora terreno difícil.</li>' +
        '<li><strong>Veterano:</strong> você ganha deslocamento de <strong>voo 12m</strong>.</li>' +
        '<li><strong>Mestre:</strong> você pode gastar uma ação completa e <strong>10 PM</strong> para transportar você e o gamo para o Plano Etéreo (como o efeito básico da magia <em>Forma Etérea</em>), com duração sustentada (encerra se você desmontar).</li></ul>' +
        '<p><em>Regras de montaria: montar/desmontar exige ação de movimento. Ative apenas o efeito do nível atual da montaria.</em></p>',
      tiers: [
        {
          label: 'Iniciante (12m, ignora terreno difícil)',
          description: 'Deslocamento terrestre 12m e ignora terreno difícil.',
          changes: [
            { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' }
          ]
        },
        {
          label: 'Veterano (12m, Voo 12m)',
          description: 'Deslocamento terrestre 12m, voo 12m e ignora terreno difícil.',
          changes: [
            { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
            { key: 'system.attributes.movement.fly.base', mode: 5, value: '12' }
          ]
        },
        {
          label: 'Mestre (Transporte Etéreo, 10 PM)',
          description: 'Como Veterano, e ação completa + 10 PM para Transporte Etéreo (sustentado).',
          changes: [
            { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
            { key: 'system.attributes.movement.fly.base', mode: 5, value: '12' }
          ]
        }
      ]
    }),

    // =========================================================================
    // GÊNIOS (5)
    // =========================================================================
    makeTieredEntry({
      name: 'Parceiro: Yazzu (Gênio da Água)',
      kind: 'Parceiro',
      page: 299,
      img: PD('anfibio.webp'),
      extraTags: ['Gênio', 'Água', 'Yazzu'],
      description:
        '<p><strong>Criatura:</strong> Yazzu (Gênio da Água) (ND 10, <em>Deuses de Arton</em>, p. 299)</p>' +
        '<p>O yazzu é um parceiro que fornece os benefícios a seguir:</p>' +
        '<ul><li><strong>Iniciante:</strong> você recebe <strong>+2 em testes contra manobras de combate e efeitos de movimento</strong>.</li>' +
        '<li><strong>Veterano:</strong> uma vez por rodada, você pode gastar uma ação de movimento e 4 PM para criar uma onda mágica de água em um cubo de 4,5m em alcance curto. Criaturas nessa área sofrem <strong>4d4 pontos de dano de impacto</strong> e ficam <em>caídas</em>.</li>' +
        '<li><strong>Mestre:</strong> como acima, mas o bônus em testes aumenta para <strong>+4</strong> e o dano da onda aumenta para <strong>4d6</strong>.</li></ul>' +
        '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
      tiers: [
        {
          label: 'Iniciante (+2 contra manobras/movimento)',
          description: '+2 em testes contra manobras de combate e efeitos de movimento.',
          changes: []
        },
        {
          label: 'Veterano (Onda 4d4, 4 PM)',
          description: 'Como Iniciante; ação de movimento + 4 PM cria onda de 4d4 de impacto e derruba.',
          changes: []
        },
        {
          label: 'Mestre (+4 contra manobras, Onda 4d6)',
          description: '+4 em testes contra manobras/movimento e onda causa 4d6 de impacto.',
          changes: []
        }
      ]
    }),

    makeTieredEntry({
      name: 'Parceiro: Jairuan (Gênio do Ar)',
      kind: 'Parceiro',
      page: 300,
      img: PA('asas.webp'),
      extraTags: ['Gênio', 'Ar', 'Jairuan'],
      description:
        '<p><strong>Criatura:</strong> Jairuan (Gênio do Ar) (ND 6, <em>Deuses de Arton</em>, p. 300)</p>' +
        '<p>O jairuan é um parceiro que fornece os benefícios a seguir:</p>' +
        '<ul><li><strong>Iniciante:</strong> você pode lançar uma magia de encantamento ou ilusão de 1º círculo (definida pelo jairuan; atributo-chave Carisma).</li>' +
        '<li><strong>Veterano:</strong> seu deslocamento muda para <strong>12m (normal e de voo)</strong>.</li>' +
        '<li><strong>Mestre:</strong> seu deslocamento normal e de voo muda para <strong>18m</strong> e, quando voa, você pode carregar uma criatura Média ou menor sem penalidades por carga.</li></ul>' +
        '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
      tiers: [
        {
          label: 'Iniciante (magia 1º círculo Car)',
          description: 'Permite lançar uma magia de encantamento ou ilusão de 1º círculo (Carisma).',
          changes: []
        },
        {
          label: 'Veterano (12m / Voo 12m)',
          description: 'Deslocamento normal e de voo mudam para 12m.',
          changes: [
            { key: 'system.attributes.movement.walk.base', mode: 5, value: '12' },
            { key: 'system.attributes.movement.fly.base', mode: 5, value: '12' }
          ]
        },
        {
          label: 'Mestre (18m / Voo 18m + carga Média)',
          description: 'Deslocamento normal e de voo mudam para 18m; carrega criatura Média sem penalidade ao voar.',
          changes: [
            { key: 'system.attributes.movement.walk.base', mode: 5, value: '18' },
            { key: 'system.attributes.movement.fly.base', mode: 5, value: '18' }
          ]
        }
      ]
    }),

    makeTieredEntry({
      name: 'Parceiro: Gizzehi (Gênio do Fogo)',
      kind: 'Parceiro',
      page: 301,
      img: PA('sopro.webp'),
      extraTags: ['Gênio', 'Fogo', 'Gizzehi'],
      description:
        '<p><strong>Criatura:</strong> Gizzehi (Gênio do Fogo) (ND 12, <em>Deuses de Arton</em>, p. 301)</p>' +
        '<p>O gizzehi é um parceiro que fornece os benefícios a seguir:</p>' +
        '<ul><li><strong>Iniciante:</strong> seus ataques corpo a corpo deixam o alvo <em>em chamas</em> mágicas.</li>' +
        '<li><strong>Veterano:</strong> quando você deixa uma criatura em chamas, o dano dessa condição aumenta para <strong>1d8</strong>.</li>' +
        '<li><strong>Mestre:</strong> quando você deixa uma criatura em chamas, ela precisa gastar uma <strong>ação completa</strong> (em vez de padrão) para tentar apagar o fogo.</li></ul>' +
        '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
      tiers: [
        {
          label: 'Iniciante (ataques deixam em chamas)',
          description: 'Seus ataques corpo a corpo deixam o alvo em chamas mágicas.',
          changes: []
        },
        {
          label: 'Veterano (dano em chamas 1d8)',
          description: 'Dano da condição em chamas que você causa aumenta para 1d8.',
          changes: []
        },
        {
          label: 'Mestre (ação completa para apagar)',
          description: 'Alvos em chamas precisam de ação completa para tentar apagar o fogo.',
          changes: []
        }
      ]
    }),

    makeTieredEntry({
      name: 'Parceiro: Allaraz (Gênio da Luz)',
      kind: 'Parceiro',
      page: 303,
      img: PD('escudo-da-fe.webp'),
      extraTags: ['Gênio', 'Luz', 'Allaraz'],
      description:
        '<p><strong>Criatura:</strong> Allaraz (Gênio da Luz) (ND 14, <em>Deuses de Arton</em>, p. 303)</p>' +
        '<p>O allaraz é um parceiro que fornece os benefícios a seguir:</p>' +
        '<ul><li><strong>Iniciante:</strong> você pode lançar uma magia de ilusão ou evocação de 1º círculo (definida pelo allaraz; atributo-chave Carisma).</li>' +
        '<li><strong>Veterano:</strong> você pode lançar <em>Campo de Força</em>.</li>' +
        '<li><strong>Mestre:</strong> uma vez por rodada, você pode gastar <strong>4 PM</strong> para curar <strong>5d8+5 PV</strong> em uma criatura em alcance curto.</li></ul>' +
        '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
      tiers: [
        {
          label: 'Iniciante (magia 1º círculo Car)',
          description: 'Permite lançar uma magia de ilusão ou evocação de 1º círculo (Carisma).',
          changes: []
        },
        {
          label: 'Veterano (Campo de Força)',
          description: 'Permite lançar Campo de Força.',
          changes: []
        },
        {
          label: 'Mestre (4 PM: curar 5d8+5 PV)',
          description: '1×/rodada, 4 PM para curar 5d8+5 PV em criatura em alcance curto.',
          changes: []
        }
      ]
    }),

    makeTieredEntry({
      name: 'Parceiro: Kemooz (Gênio da Terra)',
      kind: 'Parceiro',
      page: 304,
      img: PD('carapaca.webp'),
      extraTags: ['Gênio', 'Terra', 'Kemooz'],
      description:
        '<p><strong>Criatura:</strong> Kemooz (Gênio da Terra) (ND 9, <em>Deuses de Arton</em>, p. 304)</p>' +
        '<p>O kemooz é um parceiro que fornece os benefícios a seguir:</p>' +
        '<ul><li><strong>Iniciante:</strong> uma vez por rodada, você pode criar um cubo de terra de 1,5m de lado em um espaço desocupado a até 9m (RD 5, 30 PV, dura até o fim da cena ou acumular 4 cubos).</li>' +
        '<li><strong>Veterano:</strong> você recebe <strong>+2 na Defesa</strong>.</li>' +
        '<li><strong>Mestre:</strong> você pode lançar <em>Controlar Terra</em> (atributo-chave Carisma).</li></ul>' +
        '<p><em>Ative apenas o efeito correspondente ao nível de poder atual do parceiro.</em></p>',
      tiers: [
        {
          label: 'Iniciante (cubo de terra 1,5m)',
          description: '1×/rodada, cria cubo de terra de 1,5m (RD 5, 30 PV; máx. 4).',
          changes: []
        },
        {
          label: 'Veterano (+2 Defesa)',
          description: 'Você recebe +2 na Defesa.',
          changes: [
            { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
          ]
        },
        {
          label: 'Mestre (+2 Defesa, Controlar Terra)',
          description: '+2 na Defesa e pode lançar Controlar Terra (Carisma).',
          changes: [
            { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
          ]
        }
      ]
    })
  ];
}

module.exports = buildParceirosDeuses;
