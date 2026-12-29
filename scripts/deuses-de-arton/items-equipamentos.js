#!/usr/bin/env node
/**
 * Equipamentos Religiosos, Itens Gerais & Melhorias — PUB-DEUSES-DE-ARTON
 * Fonte: Tormenta 20 — Deuses de Arton (JdA), Capítulo 1, livro pp. 48–54 (PDF pp. 50–56).
 *
 * Cobertura integral:
 *   - Tabela 1-3: Itens Gerais (p. 50):
 *     - Equipamento de Aventura (13)
 *     - Ferramentas (1)
 *     - Vestuário (11)
 *     - Esotéricos (9)
 *     - Alquímicos — Preparados (4) [type: 'consumivel']
 *     - Alquímicos — Catalisadores (9) [type: 'consumivel']
 *     - Alimentação — Pratos Especiais Divinos (20) [type: 'consumivel']
 *     - Serviços (3)
 *   - Tabela 1-4: Melhorias (p. 54):
 *     - Novas Melhorias para Itens Superiores (5)
 *
 * Total: 75 itens.
 */

const {
  ICONS,
  safeIcon,
  deityIcon,
  makeGearEntry,
  buildActiveEffect
} = require('./helpers');

const GE = (file) => safeIcon(`systems/tormenta20/icons/itens/gerais/${file}`, ICONS.mochila);
const IM = (file) => safeIcon(`systems/tormenta20/icons/itens/itens-magicos/${file}`, ICONS.amuleto);
const EQ = (file) => safeIcon(`systems/tormenta20/icons/itens/equipamentos/${file}`, ICONS.maca);

function eff({ name, img, description, changes, disabled = false, origin = '' }) {
  return buildActiveEffect({
    name,
    img: safeIcon(img, ICONS.defaultWebp),
    transfer: true,
    disabled,
    description: description || name,
    origin: origin || name,
    changes: changes.map((c) => ({
      key: c.key,
      mode: c.mode ?? 2,
      value: String(c.value)
    }))
  });
}

function buildAventura() {
  const folderPath = ['Equipamentos', 'Aventura'];
  return [
    makeGearEntry({
      name: 'Água Benta Concentrada',
      type: 'equipamento',
      tipo: 'geral',
      preco: 60,
      espacos: 0.5,
      img: GE('agua-benta.webp'),
      page: 48,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Aventura'],
      description: '<p>Criada com os mais puros ingredientes, esta água funciona como água benta (<em>Tormenta20</em>, p. 155), mas causa <strong>4d10 pontos de dano</strong>. É fabricada com o mesmo aprimoramento de <em>Abençoar Alimentos</em>, mas seu componente material custa T$ 30.</p>'
    }),
    makeGearEntry({
      name: 'Amuleto de Khalmyr',
      type: 'equipamento',
      tipo: 'geral',
      preco: 30,
      espacos: 1,
      img: deityIcon('Khalmyr', IM('amuleto.webp')),
      page: 48,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Aventura', 'Khalmyr'],
      description: '<p>Este amuleto em formato de balança não é usado apenas por devotos de Khalmyr — todos os artonianos podem se beneficiar dele. Contudo, por não ser mágico, dizem que apenas os chatos mais previsíveis o utilizam… Quando faz um teste de perícia, você pode fazer um teste de Sabedoria (CD 10). Se passar, pode <strong>escolher 10</strong> para esse teste de perícia (em vez de usar o valor rolado no d20). Uma vez que você use este efeito em um teste, o amuleto perde seus “poderes”, tornando-se inútil.</p>'
    }),
    makeGearEntry({
      name: 'Amuleto de Nimb',
      type: 'equipamento',
      tipo: 'geral',
      preco: 30,
      espacos: 1,
      img: deityIcon('Nimb', IM('amuleto.webp')),
      page: 48,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Aventura', 'Nimb'],
      description: '<p>Este amuleto em formato de dado não é usado apenas por devotos de Nimb — todos os artonianos podem se beneficiar dele. Contudo, por não ser mágico, dizem que apenas os crédulos o utilizam… Quando faz um teste de perícia, você pode fazer um teste de Inteligência (CD 10). Se fizer o teste de Inteligência e <strong>falhar</strong> nele, pode rolar novamente o teste de perícia e usar o melhor resultado. Uma vez que você use este efeito em um teste, o amuleto perde seus “poderes”, tornando-se inútil.</p>'
    }),
    makeGearEntry({
      name: 'Apanhador de Sonhos',
      type: 'equipamento',
      tipo: 'geral',
      preco: 40,
      espacos: 1,
      img: IM('pingente.webp'),
      page: 48,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Aventura'],
      description: '<p>Muitos artonianos acreditam que ficam mais vulneráveis enquanto estão dormindo — não apenas a ataques físicos, mas também a espíritos inquietos, tentações demoníacas e, é claro, pesadelos. Este item é uma pequena estrutura de madeira, cordões, contas e penas feita por um sacerdote para proteger o descanso de seus fiéis. Se estiver em posse de um apanhador de sonhos, recebe <strong>+2 em testes de resistência</strong> quando estiver dormindo.</p>',
      effects: [
        eff({
          name: 'Apanhador de Sonhos (+2 em resistências dormindo)',
          img: IM('pingente.webp'),
          disabled: true,
          origin: 'Apanhador de Sonhos',
          description: 'Ative enquanto estiver dormindo (+2 em Fortitude, Reflexos e Vontade).',
          changes: [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Aspersório',
      type: 'equipamento',
      tipo: 'geral',
      preco: 50,
      espacos: 1,
      img: EQ('maca.webp'),
      page: 48,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Aventura'],
      description: '<p>Este item parece uma maça, mas sua cabeça é um reservatório de água benta feito de metal perfurado. Você pode gastar uma ação padrão para dispersar uma dose de água benta (normal ou concentrada) em um <strong>cone de 4,5m</strong>; a CD para resistir à água benta aumenta em <strong>+2</strong>. Um aspersório pode armazenar até 3 doses de água benta. Carregá-lo exige uma ação completa e o gasto das doses.</p>',
      effects: [
        eff({
          name: 'Aspersório (+2 CD água benta)',
          img: EQ('maca.webp'),
          disabled: true,
          origin: 'Aspersório',
          description: 'Ative ao dispersar água benta com o aspersório (+2 na CD para resistir).',
          changes: [{ key: 'system.attributes.cd', mode: 2, value: '2' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Cajado de Pastor',
      type: 'equipamento',
      tipo: 'geral',
      preco: 12,
      espacos: 2,
      img: GE('cajado-arcano.webp'),
      page: 48,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Aventura'],
      description: '<p>Um cajado comprido, com uma extremidade reta e a outra em semicírculo. Usado originalmente para guiar ovelhas, é símbolo de algumas religiões pacíficas e campestres. Se você rezar uma <em>Missa</em> (<em>Tormenta20</em>, p. 58) usando um cajado de pastor, cada participante recebe <strong>5 PV e 1 PM temporários</strong> (cumulativos com os efeitos da missa).</p>',
      effects: [
        eff({
          name: 'Cajado de Pastor (+5 PV e +1 PM temporários)',
          img: GE('cajado-arcano.webp'),
          disabled: true,
          origin: 'Cajado de Pastor',
          description: 'Ative em participantes de uma Missa rezada com o cajado de pastor.',
          changes: [
            { key: 'system.attributes.pv.temp', mode: 2, value: '5' },
            { key: 'system.attributes.pm.temp', mode: 2, value: '1' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Cálice Consagrado',
      type: 'equipamento',
      tipo: 'geral',
      preco: 300,
      espacos: 1,
      img: GE('caneca.webp'),
      page: 48,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Aventura'],
      description: '<p>Um cálice santificado feito de um material relacionado ao deus (ouro para Azgher, madeira para Allihanna, obsidiana para Tenebra…). Se você for um devoto da divindade, pode usar o cálice para beber uma poção ou para aplicá-la em um aliado. Se fizer isso, o efeito da poção aumenta em <strong>+1 dado do mesmo tipo</strong>. Para usar o cálice você precisa gastar uma ação de movimento derramando a poção em seu interior, além do tempo necessário para consumi-la ou aplicá-la. A critério do mestre, esse efeito pode não funcionar com devotos de um deus inimigo (por exemplo, Azgher e Tenebra).</p>'
    }),
    makeGearEntry({
      name: 'Colar do Suplicante',
      type: 'equipamento',
      tipo: 'geral',
      preco: 100,
      espacos: 1,
      img: IM('colar-guardiao.webp'),
      page: 48,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Aventura'],
      description: '<p>Este colar simples possui 10 contas de um material ligado à divindade em questão, como jade para Lin-Wu ou cristal para Wynna. Se você estiver vestindo um colar do suplicante de um deus do qual é devoto, uma vez por dia você pode gastar uma ação de movimento e uma das contas para <strong>recuperar 1 PM</strong>. Uma vez que as contas sejam gastas, o colar perde seu efeito.</p>'
    }),
    makeGearEntry({
      name: 'Emblema Religioso',
      type: 'equipamento',
      tipo: 'geral',
      preco: 30,
      espacos: 1,
      img: GE('medalhao-de-prata.webp'),
      page: 48,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Aventura'],
      description: '<p>Esta chapa fina de cobre maleável é gravada com a imagem de uma figura religiosa importante e vendida ou distribuída para peregrinos e fiéis em igrejas e templos. É um lembrete dos ensinamentos religiosos que até mesmo os devotos mais humildes ou ignorantes recebem. Existem emblemas religiosos específicos para cada deus e eles só funcionam com devotos da divindade específica. Você pode gastar uma ação de movimento e 1 PM para receber os benefícios de ser <strong>treinado em Religião</strong> em um teste dessa perícia até o fim da cena.</p>'
    }),
    makeGearEntry({
      name: 'Férula',
      type: 'equipamento',
      tipo: 'geral',
      preco: 100,
      espacos: 1,
      img: IM('cajado-da-vida.webp'),
      page: 49,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Aventura'],
      description: '<p>Um cajado luxuoso (feito de madeira de boa qualidade ou de um metal precioso) com um símbolo sagrado no topo. Usado em procissões, na leitura de textos sagrados e na administração de sacramentos. O efeito de sua habilidade <em>Canalizar Energia</em> aumenta em <strong>+1d6</strong>. Uma férula pode ser usada como arma, com as estatísticas de uma maça.</p>'
    }),
    makeGearEntry({
      name: 'Panfleto de Aforismos',
      type: 'equipamento',
      tipo: 'geral',
      preco: 60,
      espacos: 1,
      img: GE('organizador-de-pergaminhos.webp'),
      page: 49,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Aventura'],
      description: '<p>Às vezes as religiões artonianas contam com tomos de fácil leitura, sem conteúdo pesado — apenas citações motivadoras, conselhos simples, dicas de exercícios de respiração e pequenos excertos que ajudam o fiel a relaxar. Cada panfleto de aforismos é específico de um deus e só funciona com seus devotos. Se estiver <em>debilitado</em>, <em>enjoado</em>, <em>exausto</em>, <em>fatigado</em>, <em>fraco</em> ou <em>vulnerável</em>, você pode gastar uma ação completa e 1 PM para remover uma dessas condições.</p>'
    }),
    makeGearEntry({
      name: 'Patuá',
      type: 'equipamento',
      tipo: 'geral',
      preco: 50,
      espacos: 1,
      img: IM('amuleto.webp'),
      page: 49,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Aventura'],
      description: '<p>Vários deuses artonianos ensinam seus devotos a fazer pequenos sacos contendo ervas, substâncias sagradas, pedaços de pergaminhos com orações e outros objetos minúsculos. Esses saquinhos são vestidos como amuletos, pendurados no pescoço, e protegem o devoto de todos os males. Se tiver uma devoção, você recebe <strong>redução de dano 2/mundano</strong> e <strong>resistência a magia +1</strong>.</p>',
      effects: [
        eff({
          name: 'Patuá (RD 2/mundano e Resistência a Magia +1)',
          img: IM('amuleto.webp'),
          disabled: true,
          origin: 'Patuá',
          description: 'Ative se possuir uma devoção (RD 2/mundano e resistência a magia +1).',
          changes: [
            { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '2' },
            { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '1' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Texto Sagrado',
      type: 'equipamento',
      tipo: 'geral',
      preco: 60,
      espacos: 1,
      img: GE('colecao-de-livros.webp'),
      page: 49,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Aventura'],
      description: '<p>Todas as religiões de Arton têm um ou mais textos sagrados — escrituras, parábolas, relatos históricos ou até mesmo diagramas que contêm os maiores valores da divindade e oferecem alento a seus fiéis em momentos de necessidade. Cada texto sagrado é específico de um deus e só funciona com seus devotos. Se estiver <em>abalado</em>, <em>alquebrado</em>, <em>apavorado</em>, <em>esmorecido</em> ou <em>frustrado</em>, você pode gastar uma ação completa e 1 PM para remover uma dessas condições.</p>'
    })
  ];
}

function buildFerramentas() {
  const folderPath = ['Equipamentos', 'Ferramentas'];
  return [
    makeGearEntry({
      name: 'Trombeta do Cruzado',
      type: 'equipamento',
      tipo: 'ferramenta',
      preco: 100,
      espacos: 1,
      img: GE('instrumento-musical.webp'),
      page: 49,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Ferramenta', 'Instrumento Musical'],
      description: '<p>Esta trombeta santificada infunde energia divina nas criaturas que você convoca. Se estiver empunhando esta trombeta quando usa um poder concedido ou uma magia divina que convoca capangas (como <em>Servos do Dragão</em> ou <em>Conjurar Mortos-vivos</em>), o custo da habilidade é reduzido em <strong>–1 PM</strong> e os capangas convocados recebem <strong>+2 em rolagens de dano</strong>. Conta como um instrumento musical.</p>',
      effects: [
        eff({
          name: 'Trombeta do Cruzado (–1 PM em convocações)',
          img: GE('instrumento-musical.webp'),
          disabled: true,
          origin: 'Trombeta do Cruzado',
          description: 'Ative ao lançar poder concedido ou magia divina que convoca capangas (–1 PM e +2 dano aos capangas).',
          changes: [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }]
        })
      ]
    })
  ];
}

function buildVestuario() {
  const folderPath = ['Equipamentos', 'Vestuário'];
  return [
    makeGearEntry({
      name: 'Anel Eclesiástico',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 50,
      espacos: 1,
      img: GE('anel-sinete.webp'),
      page: 49,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Vestuário'],
      description: '<p>Este anel é um símbolo da autoridade de um sacerdote. Pessoas comuns tendem a se impressionar com estes anéis, até mesmo se ajoelhando para beijá-los na mão de seus portadores. Se for um <strong>clérigo ou frade</strong> e estiver vestindo um anel eclesiástico, você recebe <strong>+1 em Diplomacia e Intimidação</strong>.</p>',
      effects: [
        eff({
          name: 'Anel Eclesiástico (+1 Diplomacia e Intimidação)',
          img: GE('anel-sinete.webp'),
          disabled: true,
          origin: 'Anel Eclesiástico',
          description: 'Ative se for clérigo ou frade e estiver vestindo o anel.',
          changes: [
            { key: 'system.pericias.dipl.outros', mode: 2, value: '1' },
            { key: 'system.pericias.inti.outros', mode: 2, value: '1' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Carcaça do Predador Primal',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 150,
      espacos: 1,
      img: GE('capa-pesada.webp'),
      page: 49,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Vestuário'],
      description: '<p>Esta carcaça de um animal ou monstro é trabalhada na forma de uma capa ou manto. Quando adquire a forma de uma criatura selvagem (como pelo poder <em>Forma Selvagem</em> ou pela magia <em>Metamorfose</em>), o bônus na Defesa concedido pela forma aumenta em <strong>+1</strong>.</p>',
      effects: [
        eff({
          name: 'Carcaça do Predador Primal (+1 Defesa em forma selvagem)',
          img: GE('capa-pesada.webp'),
          disabled: true,
          origin: 'Carcaça do Predador Primal',
          description: 'Ative enquanto estiver sob efeito de Forma Selvagem, Metamorfose ou similar.',
          changes: [{ key: 'system.attributes.defesa.outros', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Garras do Predador Primal',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 300,
      espacos: 1,
      img: GE('garra-ganchador.webp'),
      page: 49,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Vestuário'],
      description: '<p>Estas garras de um animal ou monstro são trabalhadas na forma de um colar ou um par de braceletes. Quando adquire a forma de uma criatura selvagem (como pelo poder <em>Forma Selvagem</em> ou pela magia <em>Metamorfose</em>), você recebe <strong>+1 nas rolagens de dano com armas naturais</strong>.</p>',
      effects: [
        eff({
          name: 'Garras do Predador Primal (+1 dano armas naturais)',
          img: GE('garra-ganchador.webp'),
          disabled: true,
          origin: 'Garras do Predador Primal',
          description: 'Ative enquanto estiver em forma selvagem usando armas naturais.',
          changes: [{ key: 'system.modificadores.dano.cac', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Hábito Monástico',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 30,
      espacos: 1,
      img: GE('farrapos-de-ermitao.webp'),
      page: 49,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Vestuário'],
      description: '<p>Uma vestimenta simples, em geral de tecido cru, amarrada com um cinto de corda. A humildade dos religiosos que vestem estes hábitos só é rivalizada por sua temperança. Fornece <strong>+2 em Vontade contra efeitos mentais</strong> e aumenta em <strong>+2 a CD da magia <em>Tranquilidade</em></strong>. Porém, impõe <strong>–2 em perícias baseadas em Carisma</strong> contra pessoas ricas, nobres ou arrogantes.</p>',
      effects: [
        eff({
          name: 'Hábito Monástico (+2 Vontade vs. efeitos mentais)',
          img: GE('farrapos-de-ermitao.webp'),
          disabled: true,
          origin: 'Hábito Monástico',
          description: 'Ative contra efeitos mentais.',
          changes: [{ key: 'system.pericias.vont.outros', mode: 2, value: '2' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Hábito Sacerdotal',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 30,
      espacos: 1,
      img: GE('traje-de-sacerdote.webp'),
      page: 49,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Vestuário'],
      description: '<p>Para o sacerdote que dedica sua vida à fé, mas não de forma tão extrema quanto os monges, uma roupa mais atraente e confortável. A aparência desta batina varia muito de acordo com a religião do devoto, mas ela sempre concede <strong>+2 em testes de perícias baseadas em Carisma</strong> com devotos da mesma divindade.</p>',
      effects: [
        eff({
          name: 'Hábito Sacerdotal (+2 Carisma vs. mesma devoção)',
          img: GE('traje-de-sacerdote.webp'),
          disabled: true,
          origin: 'Hábito Sacerdotal',
          description: 'Ative em testes de perícias baseadas em Carisma com devotos da mesma divindade.',
          changes: [
            { key: 'system.pericias.ades.outros', mode: 2, value: '2' },
            { key: 'system.pericias.atua.outros', mode: 2, value: '2' },
            { key: 'system.pericias.dipl.outros', mode: 2, value: '2' },
            { key: 'system.pericias.enga.outros', mode: 2, value: '2' },
            { key: 'system.pericias.inti.outros', mode: 2, value: '2' },
            { key: 'system.pericias.joga.outros', mode: 2, value: '2' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Manto de Alto Sacerdote',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 100,
      espacos: 1,
      img: GE('manto-eclesiastico.webp'),
      page: 49,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Vestuário'],
      description: '<p>Um manto longo com mangas, que cobre todo o corpo. Esta batina é ricamente adornada, feita de tecidos finos de alta qualidade, e tem mais em comum com as vestimentas de um nobre do que com o hábito de um frade. Se você possuir o poder <em>Autoridade Eclesiástica</em>, recebe <strong>+1 PM por patamar acima de iniciante</strong> (somente após um dia de uso).</p>',
      effects: [
        eff({
          name: 'Manto de Alto Sacerdote (+1 PM — Veterano)',
          img: GE('manto-eclesiastico.webp'),
          disabled: true,
          origin: 'Manto de Alto Sacerdote',
          description: 'Ative se possuir Autoridade Eclesiástica e patamar Veterano (+1 PM; ajuste para +2 Campeão / +3 Lenda).',
          changes: [{ key: 'system.attributes.pm.bonus.total', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Penas do Predador Primal',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 100,
      espacos: 1,
      img: GE('capa-esvoacante.webp'),
      page: 49,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Vestuário'],
      description: '<p>Estas penas de um animal ou monstro são costuradas como uma capa ou um capuz. Quando adquire a forma de uma criatura selvagem (como pelo poder <em>Forma Selvagem</em> ou pela magia <em>Metamorfose</em>), enquanto estiver nessa forma você recebe <strong>+2 em Atletismo</strong> e seu deslocamento aumenta em <strong>+3m</strong>.</p>',
      effects: [
        eff({
          name: 'Penas do Predador Primal (+2 Atletismo e +3m deslocamento)',
          img: GE('capa-esvoacante.webp'),
          disabled: true,
          origin: 'Penas do Predador Primal',
          description: 'Ative enquanto estiver em forma selvagem.',
          changes: [
            { key: 'system.pericias.atle.outros', mode: 2, value: '2' },
            { key: 'system.attributes.movement.walk.bonus', mode: 2, value: '3' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Piercing de Umbigo',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 50,
      espacos: 1,
      img: IM('brincos.webp'),
      page: 51,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Vestuário', 'Marah'],
      description: '<p>Esta joia, muito apreciada por devotos de Marah, deve ser usada na barriga ou em outra parte do corpo visível e, por assim dizer, sensual. A CD para resistir às suas habilidades que causam as condições <em>enfeitiçado</em>, <em>fascinado</em> ou <em>pasmo</em> aumenta em <strong>+1</strong>, mas apenas se você estiver sem armadura ou usando uma armadura sensual (<em>Heróis de Arton</em>, Capítulo 3: Arsenal dos Heróis).</p>',
      effects: [
        eff({
          name: 'Piercing de Umbigo (+1 CD enfeitiçado/fascinado/pasmo)',
          img: IM('brincos.webp'),
          disabled: true,
          origin: 'Piercing de Umbigo',
          description: 'Ative ao usar habilidades que causem enfeitiçado, fascinado ou pasmo sem armadura ou com armadura sensual.',
          changes: [{ key: 'system.attributes.cd', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Sandálias',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 9,
      espacos: 1,
      img: GE('sapatos-de-camurca.webp'),
      page: 51,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Vestuário'],
      description: '<p>Um solado resistente para proteger os pés de objetos pontiagudos como pedras e espinhos, mas não da chuva. Muitas vezes sandálias são usadas como sinal de humildade e abnegação. Impõem uma penalidade de <strong>–2 em testes para resistir a condições climáticas e para evitar ser derrubado</strong> no chão. Entretanto, fornecem <strong>+1 ponto de mana</strong>, mas apenas se você for um conjurador divino.</p>',
      effects: [
        eff({
          name: 'Sandálias (+1 PM para conjurador divino)',
          img: GE('sapatos-de-camurca.webp'),
          disabled: true,
          origin: 'Sandálias',
          description: 'Ative se for um conjurador divino vestindo as sandálias.',
          changes: [{ key: 'system.attributes.pm.bonus.total', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Tonsura',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 3,
      espacos: 0,
      img: GE('cosmetico.webp'),
      page: 51,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Vestuário'],
      description: '<p>Não uma roupa, mas um estilo de cabelo. A tonsura pode significar que o devoto tem o topo da cabeça raspado, ou toda a frente do couro cabeludo, ou ainda algum corte mais exótico. A maioria das pessoas acha um sacerdote tonsurado bastante engraçado e “bonitinho”. Impõe <strong>–5 em Intimidação</strong>, mas permite usar o poder <em>Aparência Inofensiva</em>. Se já tiver este poder, em vez disso você pode usá-lo contra as duas primeiras criaturas inteligentes que o atacarem em uma cena. Uma tonsura conta como um item vestido porque você precisa deixar a cabeça à mostra, mas não ocupa um espaço.</p>',
      effects: [
        eff({
          name: 'Tonsura (–5 Intimidação)',
          img: GE('cosmetico.webp'),
          disabled: false,
          origin: 'Tonsura',
          description: 'Penalidade contínua de –5 em testes de Intimidação.',
          changes: [{ key: 'system.pericias.inti.outros', mode: 2, value: '-5' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Túnica do Virtuoso',
      type: 'equipamento',
      tipo: 'vestuario',
      preco: 25,
      espacos: 1,
      img: GE('tabardo.webp'),
      page: 51,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Vestuário', 'Paladino'],
      description: '<p>Esta túnica de algodão tem um corte simples e prático, que faz jus às verdadeiras virtudes de um paladino. Conta como uma <em>Virtude Paladinesca</em> (<em>Tormenta20</em>, p. 84) para cálculo dos PM adicionais que você recebe por esses poderes (somente após um dia de uso).</p>'
    })
  ];
}

function buildEsotericos() {
  const folderPath = ['Equipamentos', 'Esotéricos'];
  return [
    makeGearEntry({
      name: 'Afiador Solar',
      type: 'equipamento',
      tipo: 'esoterico',
      preco: 100,
      espacos: 1,
      img: GE('seixo-de-ambar.webp'),
      page: 51,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Esotérico'],
      description: '<p>Esta pequena pedra de amolar canaliza luz para suas armas. Quando lança uma magia que tenha como alvo uma arma e que forneça dados adicionais de dano a ela, você pode mudar o tipo desse dano adicional para <strong>luz</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Báculo da Retribuição',
      type: 'equipamento',
      tipo: 'esoterico',
      preco: 200,
      espacos: 1,
      img: IM('cajado-da-vida.webp'),
      page: 51,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Esotérico'],
      description: '<p>Este bastão longo possui uma ponta curva, geralmente adornada com um símbolo religioso. Sempre que gastar pelo menos 1 PM em uma magia de cura de luz, role <strong>1d4</strong>. Com um resultado <strong>4</strong>, além do normal, a magia recupera <strong>1 PM</strong> de cada criatura curada.</p>'
    }),
    makeGearEntry({
      name: 'Contas de Oração',
      type: 'equipamento',
      tipo: 'esoterico',
      preco: 500,
      espacos: 1,
      img: IM('colar-guardiao.webp'),
      page: 51,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Esotérico'],
      description: '<p>Este item está presente em muitas religiões artonianas, consistindo de várias pequenas esferas, miçangas, conchas ou outros ornamentos parecidos, presos por um cordão. Elas têm a função de ajudar o devoto a contar as orações ou cânticos que já fez, assim auxiliando-o a se concentrar em suas orações. Aumenta seu <strong>limite de PM para magias divinas em +1</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Estola',
      type: 'equipamento',
      tipo: 'esoterico',
      preco: 150,
      espacos: 1,
      img: IM('estola-da-serenidade.webp'),
      page: 51,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Esotérico'],
      description: '<p>Uma faixa larga e comprida que sacerdotes usam em torno do pescoço. Cada estola é adornada com símbolos que remetem a uma magia divina específica, e o uso de um destes acessórios indica que o sacerdote está ocupado com algum dever eclesiástico ligado a essa magia. A CD para resistir à magia divina representada na estola aumenta em <strong>+2</strong>. Ao contrário de outros itens esotéricos, uma estola pode ser <strong>vestida</strong> em vez de empunhada.</p>',
      effects: [
        eff({
          name: 'Estola (+2 CD na magia específica)',
          img: IM('estola-da-serenidade.webp'),
          disabled: true,
          origin: 'Estola',
          description: 'Ative ao lançar a magia divina específica representada na estola.',
          changes: [{ key: 'system.attributes.cd', mode: 2, value: '2' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Frasco Purificador',
      type: 'equipamento',
      tipo: 'esoterico',
      preco: 100,
      espacos: 1,
      img: GE('agua-benta.webp'),
      page: 51,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Esotérico'],
      description: '<p>Este pequeno vasilhame contém <strong>10 doses</strong> de uma combinação de água e especiarias santificadas. Quando lança uma magia que tenha uma criatura como alvo, você pode gastar uma quantidade dessas doses (limitada por sua Sabedoria); para cada dose gasta, o alvo da magia também recupera <strong>1d4 PV</strong>. Recarregar um frasco purificador é uma ação completa e consome 2 doses de água benta. Um frasco purificador só pode ser usado por devotos de divindades que canalizam energia positiva.</p>'
    }),
    makeGearEntry({
      name: 'Medalhão Afiado',
      type: 'equipamento',
      tipo: 'esoterico',
      preco: 900,
      espacos: 1,
      img: GE('medalhao-de-prata.webp'),
      page: 51,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Esotérico'],
      description: '<p>Um pequeno medalhão com bordas afiadas e a imagem de uma arma gravada. Quando você lança uma magia que fornece um bônus em testes de ataque, ela também fornece <strong>+1 na margem de ameaça</strong> desses ataques.</p>'
    }),
    makeGearEntry({
      name: 'Ostensório Santificado',
      type: 'equipamento',
      tipo: 'esoterico',
      preco: 750,
      espacos: 1,
      img: IM('simbolo-abencoado.webp'),
      page: 51,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Esotérico'],
      description: '<p>Uma obra de arte dedicada ao deus, muitas vezes contendo uma relíquia. Escolha uma magia que você possa lançar. Seu custo diminui em <strong>–1 PM</strong> (cumulativo com outras reduções), mas somente se for lançada em devotos do seu deus.</p>',
      effects: [
        eff({
          name: 'Ostensório Santificado (–1 PM em devotos do seu deus)',
          img: IM('simbolo-abencoado.webp'),
          disabled: true,
          origin: 'Ostensório Santificado',
          description: 'Ative ao lançar a magia escolhida em devotos do seu deus.',
          changes: [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Rede de Almas',
      type: 'equipamento',
      tipo: 'esoterico',
      preco: 600,
      espacos: 1,
      img: GE('ossos-de-monstro.webp'),
      page: 52,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Esotérico'],
      description: '<p>Esta pequena rede decorada com ossos só pode ser usada por devotos de divindades que canalizam energia negativa. Quando lança uma magia divina de trevas, para cada resultado máximo nos dados de dano da magia (incluindo dados maximizados), você recebe <strong>1 PV temporário</strong> cumulativo.</p>'
    }),
    makeGearEntry({
      name: 'Turíbulo Ungido',
      type: 'equipamento',
      tipo: 'esoterico',
      preco: 100,
      espacos: 1,
      img: GE('fogo-alquimico.webp'),
      page: 52,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Esotérico'],
      description: '<p>Um vaso ou incensário formado por um fornilho na ponta de uma corrente, onde se queimam ervas e incensos. Aumenta a <strong>área de suas magias em +1,5m</strong> (uma magia que afeta um raio de 3m passa a afetar um raio de 4,5m, por exemplo).</p>'
    })
  ];
}

function buildAlquimicosPreparados() {
  const folderPath = ['Consumíveis', 'Alquímicos', 'Preparados'];
  return [
    makeGearEntry({
      name: 'Granada Redentora',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'prepared',
      preco: 60,
      espacos: 0.5,
      img: IM('pocao-granada.webp'),
      page: 52,
      folderPath,
      tags: ['Deuses de Arton', 'Alquímico', 'Preparado'],
      description: '<p>Este dispositivo contém uma carga de um preparado curativo santificado. Para usar a granada redentora, você precisa empunhá-la e gastar uma ação padrão para arremessá-la em um ponto em alcance curto. Criaturas a até 3m desse ponto recuperam <strong>6d4 pontos de vida por luz</strong>. Este item só pode ser fabricado por devotos de deuses que canalizam energia positiva.</p>'
    }),
    makeGearEntry({
      name: 'Incenso',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'prepared',
      preco: 12,
      espacos: 0.5,
      img: GE('bomba-fumaca.webp'),
      page: 52,
      folderPath,
      tags: ['Deuses de Arton', 'Alquímico', 'Preparado'],
      description: '<p>Estes bastões delgados podem ser acesos, lentamente liberando um cheiro agradável no ambiente. Como alternativa, incensos podem ser grânulos queimados em braseiros. Seja como for, a atmosfera criada pela queima de um incenso facilita a conexão com os deuses. Se gastar um incenso como parte de uma <em>Missa</em>, cada participante recebe <strong>2 PM temporários</strong> (cumulativos com os efeitos da Missa).</p>',
      effects: [
        eff({
          name: 'Incenso (+2 PM temporários)',
          img: GE('bomba-fumaca.webp'),
          disabled: true,
          origin: 'Incenso',
          description: 'Ative em participantes de uma Missa na qual o incenso foi gasto.',
          changes: [{ key: 'system.attributes.pm.temp', mode: 2, value: '2' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Lucidílico',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'prepared',
      preco: 30,
      espacos: 0.5,
      img: IM('pocao.webp'),
      page: 52,
      folderPath,
      tags: ['Deuses de Arton', 'Alquímico', 'Preparado', 'Nimb'],
      description: '<p>Este líquido, uma criação atribuída a devotos de Nimb, parece ser formado por cores e texturas variadas, frequentemente em movimento. Bebê-lo é uma ação padrão; ao fazer isso, e no início de cada um dos seus turnos, role um dado. Em um resultado <strong>ímpar</strong>, você perde <strong>1 PM</strong>. Em um resultado <strong>par</strong>, você pode executar uma ação de movimento adicional nesse turno. A cada três resultados pares em sequência, a ação adicional pode ser padrão. O efeito do lucidílico dura até o fim da cena ou até você ficar sem PM.</p>'
    }),
    makeGearEntry({
      name: 'Santa Granada de Mão',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'prepared',
      preco: 150,
      espacos: 0.5,
      img: GE('bomba.webp'),
      page: 52,
      folderPath,
      tags: ['Deuses de Arton', 'Alquímico', 'Preparado'],
      description: '<p>Unindo fé e ciência, este controverso equipamento é a melhor escolha contra hordas de mortos-vivos e abissais. Para usar a granada, você precisa empunhá-la, gastar uma ação de movimento para acender seu pavio e uma ação padrão para arremessá-la em um ponto em alcance curto. Mortos-vivos e abissais a até 3m desse ponto sofrem <strong>6d12 pontos de dano de luz</strong> (Reflexos CD Sab reduz à metade). Este item só pode ser fabricado por devotos de deuses que canalizam energia positiva.</p>'
    })
  ];
}

function buildAlquimicosCatalisadores() {
  const folderPath = ['Consumíveis', 'Alquímicos', 'Catalisadores'];
  return [
    makeGearEntry({
      name: 'Água Benta (Catalisador)',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'catalyst',
      preco: 10,
      espacos: 0.5,
      img: GE('agua-benta.webp'),
      page: 52,
      folderPath,
      tags: ['Deuses de Arton', 'Alquímico', 'Catalisador'],
      description: '<p>Além de seus usos tradicionais, água benta pode ser usada como um catalisador. Abissais e mortos-vivos afetados por uma magia divina lançada com ela sofrem <strong>–2 em testes de resistência</strong> e <strong>2 dados extras de dano</strong> (se aplicável).</p>'
    }),
    makeGearEntry({
      name: 'Favo de Mel',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'catalyst',
      preco: 30,
      espacos: 0.5,
      img: GE('seixo-de-ambar.webp'),
      page: 52,
      folderPath,
      tags: ['Deuses de Arton', 'Alquímico', 'Catalisador'],
      description: '<p>Um favo doce e saboroso. Quando lança uma magia divina, você pode remover uma condição de <strong>cansaço</strong> de uma das criaturas afetadas por ela. Ao contrário de outros catalisadores, você pode empunhar vários favos de mel na mesma mão e usá-los na mesma magia para afetar criaturas diferentes.</p>'
    }),
    makeGearEntry({
      name: 'Fitilho Consagrado',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'catalyst',
      preco: 30,
      espacos: 0.5,
      img: GE('bandana.webp'),
      page: 52,
      folderPath,
      tags: ['Deuses de Arton', 'Alquímico', 'Catalisador'],
      description: '<p>Esta pequena fita é amarrada ao pulso (não precisa ser empunhada, nem conta como um item vestido). Quando lança uma magia divina, você pode gastar o fitilho para receber <strong>+1 PM para gastar em um aprimoramento</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Flor de Orlyn',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'catalyst',
      preco: 30,
      espacos: 0.5,
      img: GE('liquen-lilas.webp'),
      page: 52,
      folderPath,
      tags: ['Deuses de Arton', 'Alquímico', 'Catalisador'],
      description: '<p>Quando aplicada a uma magia de cura que afeta uma criatura, esta flor dourada faz com que uma segunda criatura no alcance da magia recupere uma quantidade de PV igual à <strong>metade do efeito da magia</strong>.</p>'
    }),
    makeGearEntry({
      name: 'Frasco de Luz',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'catalyst',
      preco: 30,
      espacos: 0.5,
      img: IM('gema-da-luminosidade.webp'),
      page: 52,
      folderPath,
      tags: ['Deuses de Arton', 'Alquímico', 'Catalisador'],
      description: '<p>Este pequeno frasco cristalino contém uma gota de um líquido luminoso. Fornece <strong>+2 na CD de magias de luz</strong>.</p>',
      effects: [
        eff({
          name: 'Frasco de Luz (+2 CD magias de luz)',
          img: IM('gema-da-luminosidade.webp'),
          disabled: true,
          origin: 'Frasco de Luz',
          description: 'Ative ao usar o frasco como catalisador em uma magia de luz.',
          changes: [{ key: 'system.attributes.cd', mode: 2, value: '2' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Lantejoula',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'catalyst',
      preco: 30,
      espacos: 0.5,
      img: GE('po-de-cristal.webp'),
      page: 52,
      folderPath,
      tags: ['Deuses de Arton', 'Alquímico', 'Catalisador'],
      description: '<p>Um pequeno pedaço de um material reflexivo, que é consumido como parte da magia. Diminui o custo de <strong>magias de ilusão em –1 PM</strong>.</p>',
      effects: [
        eff({
          name: 'Lantejoula (–1 PM magias de ilusão)',
          img: GE('po-de-cristal.webp'),
          disabled: true,
          origin: 'Lantejoula',
          description: 'Ative ao usar a lantejoula como catalisador em uma magia de ilusão.',
          changes: [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Pena de Anjo',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'catalyst',
      preco: 30,
      espacos: 0.5,
      img: GE('po-de-giz.webp'),
      page: 52,
      folderPath,
      tags: ['Deuses de Arton', 'Alquímico', 'Catalisador'],
      description: '<p>Um presente sagrado, estas penas são concedidas apenas aos mais devotados… ou compradas nos templos das principais religiões de Arton. Os alvos de uma magia divina lançada com uma pena de anjo recuperam <strong>1d8 PV</strong> (além dos efeitos da magia).</p>'
    }),
    makeGearEntry({
      name: 'Pedra de Sombras',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'catalyst',
      preco: 30,
      espacos: 0.5,
      img: GE('terra-de-cemiterio.webp'),
      page: 52,
      folderPath,
      tags: ['Deuses de Arton', 'Alquímico', 'Catalisador'],
      description: '<p>Este fragmento de escuridão sólida reduz em <strong>–1 PM</strong> o custo de magias de trevas.</p>',
      effects: [
        eff({
          name: 'Pedra de Sombras (–1 PM magias de trevas)',
          img: GE('terra-de-cemiterio.webp'),
          disabled: true,
          origin: 'Pedra de Sombras',
          description: 'Ative ao usar a pedra de sombras como catalisador em uma magia de trevas.',
          changes: [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Vela Eclesiástica',
      type: 'consumivel',
      tipo: 'alchemy',
      subtipo: 'catalyst',
      preco: 60,
      espacos: 0.5,
      img: GE('tocha.webp'),
      page: 52,
      folderPath,
      tags: ['Deuses de Arton', 'Alquímico', 'Catalisador'],
      description: '<p>Esta vela sagrada funciona como um foco para suas preces. Usada como catalisador em uma magia divina com duração sustentada, permite que ela <strong>não conte no limite de magias que você pode sustentar simultaneamente</strong>. Ao contrário de outros catalisadores, a vela é consumida lentamente enquanto a magia é sustentada. Por isso, ela deve ser empunhada por toda a duração da magia. Você só pode ter uma magia sustentada adicional dessa forma por vez.</p>'
    })
  ];
}

function buildAlimentacao() {
  const folderPath = ['Consumíveis', 'Alimentação'];
  const prato = (name, preco, deity, img, page, text, effects = []) => makeGearEntry({
    name,
    type: 'consumivel',
    tipo: 'food',
    preco,
    espacos: 0,
    img: safeIcon(img, GE('refeicao-comum.webp')),
    page,
    folderPath,
    tags: ['Deuses de Arton', 'Alimentação', 'Prato Especial Divino', deity],
    description: `${text}<p><strong>Divindade:</strong> ${deity} (só pode ser preparado por devotos desta divindade).</p>`,
    effects
  });

  return [
    prato('Abraço da Noite', 3, 'Tenebra', GE('gorad-quente.webp'), 52,
      '<p>Dizem que este doce gelado e aveludado como a noite foi criado por clérigos anões para homenagear sua mãe Ayrelynn (Tenebra). Até o fim do dia, você pode usar o poder <em>Carícia Sombria</em> uma vez. Se já o possui, pode usá-lo uma vez causando <strong>4d6 pontos de dano de trevas</strong> (em vez de 2d6). Pela graça da Mãe Noite, mortos-vivos podem receber o benefício deste prato especial.</p>'),
    prato('Assado de Entranhas', 2, 'Megalokk', GE('prato-aventureiro.webp'), 53,
      '<p>Este assado tem uma aparência pouco agradável, mas desperta os instintos mais primais. Feito com técnicas simples dos ermos, pode ser fabricado também com <strong>Sobrevivência</strong>. Até o fim do dia, você pode invocar esses instintos para receber <strong>+1 nas rolagens de dano com armas corpo a corpo</strong> por uma cena.</p>',
      [eff({
        name: 'Assado de Entranhas (+1 dano corpo a corpo)',
        img: GE('prato-aventureiro.webp'),
        disabled: true,
        origin: 'Assado de Entranhas',
        description: 'Ative durante uma cena até o fim do dia.',
        changes: [{ key: 'system.modificadores.dano.cac', mode: 2, value: '1' }]
      })]),
    prato('Bênção dos Mares', 4, 'Oceano', GE('sopa-peixe.webp'), 53,
      '<p>Este festival de ostras se tornou uma lenda entre as gentes do mar. Dizem que, em momentos de grande aflição, o próprio deus envia estes presentes para restaurar a força de quem depende do mar. Até o fim do dia, você pode invocar o poder do Deus dos Mares para adquirir <strong>deslocamento de natação igual ao seu deslocamento</strong> por uma cena (se já possuir esse deslocamento, em vez disso ele aumenta em +3m).</p>'),
    prato('Bolinho de Jade', 4, 'Lin-Wu', GE('refeicao-comum.webp'), 53,
      '<p>Este prosaico bolinho de ervas é como a honra pregada por Lin-Wu: simples, direto e verdadeiro. Até o fim do dia, você pode usar o poder <em>Kiai Divino</em> uma vez. Se já o possui, pode usá-lo uma vez sem pagar seu custo em PM.</p>'),
    prato('Bombas de Saber', 4, 'Tanna-Toh', GE('batata-ambiciosa.webp'), 53,
      '<p>O estudo é a maior paixão dos devotos de Tanna-Toh. Este doce assado recheado com creme lhes dá a energia para estudar noite adentro. Uma vez até o fim do dia, quando vai fazer um teste de perícia, você pode receber os benefícios de ser <strong>treinado nessa perícia</strong> para esse teste.</p>'),
    prato('Caldo de Lena', 3, 'Lena', GE('sopa-peixe.webp'), 53,
      '<p>Esta sobremesa a base de milho é perfeita para celebrar a fertilidade do campo. Uma comida tão doce é ideal para acalentar aventureiros cansados após um dia difícil. Quando recebe cura mágica de luz, você recupera <strong>+2 PV</strong>.</p>'),
    prato('Coragem de Sangue', 4, 'Arsenal', GE('bebida-comum.webp'), 53,
      '<p>Açúcar para energia, especiarias com propriedades fortificantes e vinho para coragem são misturados em uma receita de gosto forte e pungente, servida em chamas, que desperta o instinto de luta. Uma vez até o fim do dia, quando faz a ação agredir, você pode executar um <strong>ataque extra</strong>.</p>'),
    prato('Deleite Mágico', 18, 'Wynna', GE('essencia-mana.webp'), 53,
      '<p>Em Arton, a magia pode ser comum, mas não deixa de ser especial. Ao consumir este folhado místico, escolha uma <strong>magia de 1º círculo</strong>. Até o fim do dia, você pode lançá-la uma única vez, sem aprimoramentos, gastando 2 PM (atributo-chave Sabedoria).</p>'),
    prato('Frescor de Nimb', 1, 'Nimb', GE('refeicao-comum.webp'), 53,
      '<p>Mesmo os paladares mais refinados têm dificuldade em descrever o frescor de Nimb. Ao ingerir este prato, escolha um deus aleatoriamente. Você recebe o benefício do prato desse deus (se for Nimb, role novamente duas vezes, repetindo isso sempre que rolar o Deus do Caos).</p>'),
    prato('Joia do Deserto', 5, 'Azgher', GE('refeicao-comum.webp'), 53,
      '<p>Este doce a base de tâmaras mostra o amor do povo de Azgher por seu patrono. Uma vez até o fim do dia, você pode fazer uma arma corpo a corpo de corte que esteja empunhando se cobrir de chamas. Ela causa <strong>+1d6 pontos de dano de fogo</strong> (ou +2d6 contra mortos-vivos). As chamas duram até você acertar três ataques ou até o fim da cena (o que acontecer primeiro).</p>',
      [eff({
        name: 'Joia do Deserto (+1d6 fogo CaC)',
        img: GE('refeicao-comum.webp'),
        disabled: true,
        origin: 'Joia do Deserto',
        description: 'Ative com arma corpo a corpo de corte (+1d6 de fogo, ou +2d6 contra mortos-vivos, por até 3 acertos ou fim da cena).',
        changes: [{ key: 'system.modificadores.dano.cac', mode: 2, value: '1d6' }]
      })]),
    prato('Justos de Khalmyr', 2, 'Khalmyr', GE('racao-viagem.webp'), 53,
      '<p>Assim como a justiça, este biscoitinho foi criado para chegar a todos. Até o fim do dia, quando fizer um teste de perícia, você pode gastar o efeito deste prato para <strong>escolher 10</strong> nesse teste (em vez de usar o valor rolado no d20).</p>'),
    prato('Justos Virtuosos', 6, 'Sszzaas', GE('racao-viagem.webp'), 53,
      '<p>Este biscoito, propositalmente semelhante à receita de Khalmyr, guarda uma surpresa na forma de um recheio azedo, capaz de estragar qualquer apetite. Uma vez nesse dia, quando um inimigo em alcance curto usa uma habilidade, você pode invocar o poder deste doce para ser afetado por essa habilidade como se fosse um <strong>aliado desse inimigo</strong> (se aplicável).</p>'),
    prato('Manjar da Paz', 7, 'Marah', GE('refeicao-comum.webp'), 53,
      '<p>Esta delícia, compartilhada com alegria pelos devotos de Marah, é degustada em toda Arton. Uma vez nesse dia, quando uma criatura em alcance curto fizer um ataque, você pode fazer com que ela role <strong>dois dados e use o pior resultado</strong>.</p>'),
    prato('Ouro de Dragão', 6, 'Kallyadranoch', GE('gorad-quente.webp'), 53,
      '<p>Este creme doce é considerado uma iguaria reservada aos maiores sacerdotes de Kallyadranoch. Uma vez até o fim do dia, você pode evocar a força de Kallyadranoch para receber <strong>+1 em testes de ataque</strong> por uma cena.</p>',
      [eff({
        name: 'Ouro de Dragão (+1 ataque por uma cena)',
        img: GE('gorad-quente.webp'),
        disabled: true,
        origin: 'Ouro de Dragão',
        description: 'Ative durante uma cena até o fim do dia.',
        changes: [{ key: 'system.modificadores.ataque.geral', mode: 2, value: '1' }]
      })]),
    prato('Ovos de Raposa', 3, 'Hyninn', GE('ovo.webp'), 53,
      '<p>O tempero do Deus dos Ladrões garante que estes ovos recheados tenham sempre um sabor diferente e inesperado. Uma vez nesse dia, você pode rolar novamente um teste de <strong>Enganação ou Ladinagem</strong> recém-feito.</p>'),
    prato('Pão de Thwor', 1, 'Thwor', GE('racao-viagem.webp'), 53,
      '<p>O pão, um alimento tão simples quanto importante, simboliza a tenacidade e resistência duyshidakk. Uma vez até o fim do dia, quando faz um teste de <strong>Fortitude ou de perícia baseada em Força</strong>, você pode rolá-lo novamente.</p>'),
    prato('Presente da Terra', 3, 'Allihanna', GE('macarrao-de-mineiro.webp'), 54,
      '<p>Esta granola especial usa ingredientes acessíveis, encontrados em qualquer ambiente natural; você pode usar <strong>Sobrevivência</strong> no lugar de Ofício (cozinheiro) para fabricar este prato. Uma vez até o fim do dia, você pode rolar novamente um teste de <strong>Adestramento ou Sobrevivência</strong> recém-feito.</p>'),
    prato('Renascer Gentil', 30, 'Thyatis', GE('baga-de-fogo.webp'), 54,
      '<p>Esta pastilha refrescante e ardida, tradicionalmente distribuída por devotos a pessoas em dificuldade, é carregada de esperanças. A primeira vez até o fim do dia em que seus PV forem reduzidos a 0 ou menos por dano, em vez disso eles são reduzidos a <strong>1</strong>.</p>'),
    prato('Suflê Rubro', 3, 'Aharadak', GE('materia-vermelha.webp'), 54,
      '<p>Quase um alimento ritualístico, este prato oferece um vislumbre do raciocínio alienígena e incompreensível dos lefeu. No início de qualquer cena de ação, role <strong>1d6</strong>. Com um resultado ímpar, você fica <em>fascinado</em> na primeira rodada, perdido em devaneios sobre a futilidade da vida. Com um resultado par, entretanto, você enxerga falhas na Criação que podem ser exploradas a seu favor. Você recebe <strong>+5 em um teste de perícia</strong> a sua escolha feito até o fim de seu próximo turno.</p>',
      [eff({
        name: 'Suflê Rubro (+5 em um teste de perícia)',
        img: GE('materia-vermelha.webp'),
        disabled: true,
        origin: 'Suflê Rubro',
        description: 'Ative se rolar resultado par em 1d6 no início de cena de ação (+5 em um teste de perícia até o fim do próximo turno).',
        changes: [{ key: 'system.modificadores.pericias.geral', mode: 2, value: '5' }]
      })]),
    prato('Tesouro de Valkaria', 2, 'Valkaria', GE('prato-aventureiro.webp'), 54,
      '<p>Este prato, que mistura grãos com carnes menos nobres e temperos fortes, é popular entre viajantes, sendo frequentemente preparado em acampamentos à beira das estradas. Uma vez nesse dia, você recebe <strong>+5 em um teste de resistência contra efeitos de movimento</strong>.</p>',
      [eff({
        name: 'Tesouro de Valkaria (+5 resistência vs. movimento)',
        img: GE('prato-aventureiro.webp'),
        disabled: true,
        origin: 'Tesouro de Valkaria',
        description: 'Ative uma vez no dia em um teste de resistência contra efeitos de movimento.',
        changes: [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '5' }]
      })])
  ];
}

function buildServicos() {
  const folderPath = ['Equipamentos', 'Serviços'];
  return [
    makeGearEntry({
      name: 'Casamento (por pessoa)',
      type: 'equipamento',
      tipo: 'servico',
      preco: 150,
      espacos: 0,
      img: GE('joia-familia.webp'),
      page: 54,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Serviço'],
      description: '<p>Você se casa com uma pessoa amada. Em geral, casamentos são entre duas pessoas, mas algumas religiões (notavelmente Marah) permitem a poligamia. O poder do amor fornece aos pombinhos uma <strong>reserva conjunta de 3 PM</strong>, que eles só podem usar se estiverem em alcance curto um do outro. Qualquer um deles pode recuperar esses PM (inclusive com descanso). O suplemento <em>Só Aventuras</em> descreve casamentos específicos de cada religião.</p>'
    }),
    makeGearEntry({
      name: 'Cerimônia Religiosa',
      type: 'equipamento',
      tipo: 'servico',
      preco: 20,
      espacos: 0,
      img: GE('simbolo-sagrado.webp'),
      page: 54,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Serviço'],
      description: '<p>Frades e clérigos podem celebrar ritos em campo, mas para um fiel, nada se compara a ouvir as palavras sagradas na casa de seu deus. Assistir a uma cerimônia em um templo da divindade da qual você é devoto fornece <strong>+1 em Religião e Vontade</strong> e <strong>+2 PM</strong> até o fim da aventura.</p>',
      effects: [
        eff({
          name: 'Cerimônia Religiosa (+1 Religião/Vontade, +2 PM)',
          img: GE('simbolo-sagrado.webp'),
          disabled: true,
          origin: 'Cerimônia Religiosa',
          description: 'Ative até o fim da aventura após assistir a uma cerimônia em templo do seu deus.',
          changes: [
            { key: 'system.pericias.reli.outros', mode: 2, value: '1' },
            { key: 'system.pericias.vont.outros', mode: 2, value: '1' },
            { key: 'system.attributes.pm.bonus.total', mode: 2, value: '2' }
          ]
        })
      ]
    }),
    makeGearEntry({
      name: 'Sacramento',
      type: 'equipamento',
      tipo: 'servico',
      preco: 50,
      espacos: 0,
      img: IM('simbolo-abencoado.webp'),
      page: 54,
      folderPath,
      tags: ['Deuses de Arton', 'Religioso', 'Serviço'],
      description: '<p>Este rito religioso transfere uma fração de poder divino para um fiel. Por sua importância e dificuldade, é reservado para aqueles mais propensos a fazer bom uso desta dádiva; em geral, aventureiros envolvidos em uma missão de cunho divino. Escolha uma <strong>magia divina de 1º círculo</strong>; até o fim da aventura, você pode lançá-la uma única vez, sem aprimoramentos, gastando 2 PM (atributo-chave Sabedoria). Apenas devotos podem receber um sacramento e, obviamente, somente em templos de sua divindade.</p>'
    })
  ];
}

function buildMelhorias() {
  const folderPath = ['Equipamentos', 'Melhorias'];
  return [
    makeGearEntry({
      name: 'Melhoria: Canônico',
      type: 'equipamento',
      tipo: 'geral',
      preco: 0,
      espacos: 0,
      img: IM('simbolo-abencoado.webp'),
      page: 54,
      folderPath,
      tags: ['Deuses de Arton', 'Item Superior', 'Melhoria'],
      description: '<p><strong>Categoria:</strong> Armas, armaduras, escudos, ferramentas e vestuários (segue o custo padrão de melhorias de itens superiores em <em>Tormenta20</em>, p. 164).</p><p>O item possui inscrições sagradas referentes a uma divindade específica. Se você for devoto dessa divindade, a <strong>CD de suas habilidades mágicas divinas aumenta em +1</strong>.</p>',
      effects: [
        eff({
          name: 'Melhoria: Canônico (+1 CD habilidades mágicas divinas)',
          img: IM('simbolo-abencoado.webp'),
          disabled: true,
          origin: 'Melhoria: Canônico',
          description: 'Ative se for devoto da divindade inscrita no item.',
          changes: [{ key: 'system.attributes.cd', mode: 2, value: '1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Melhoria: Conduíte',
      type: 'equipamento',
      tipo: 'geral',
      preco: 0,
      espacos: 0,
      img: GE('simbolo-sagrado.webp'),
      page: 54,
      folderPath,
      tags: ['Deuses de Arton', 'Item Superior', 'Melhoria'],
      description: '<p><strong>Categoria:</strong> Armas (segue o custo padrão de melhorias de itens superiores em <em>Tormenta20</em>, p. 164).</p><p>A empunhadura da arma é ornamentada com uma medalha ou outro objeto minúsculo de significado religioso que a torna mais propícia para receber bênçãos. O custo para usar o poder <em>Abençoar Arma</em> nela é reduzido em <strong>–1 PM</strong>.</p>',
      effects: [
        eff({
          name: 'Melhoria: Conduíte (–1 PM em Abençoar Arma)',
          img: GE('simbolo-sagrado.webp'),
          disabled: true,
          origin: 'Melhoria: Conduíte',
          description: 'Ative ao usar o poder Abençoar Arma nesta arma.',
          changes: [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Melhoria: Devotado',
      type: 'equipamento',
      tipo: 'geral',
      preco: 0,
      espacos: 0,
      img: IM('medalhao-deusa-da-vida.webp'),
      page: 54,
      folderPath,
      tags: ['Deuses de Arton', 'Item Superior', 'Melhoria'],
      description: '<p><strong>Categoria:</strong> Armas, armaduras, escudos, ferramentas e vestuários (segue o custo padrão de melhorias de itens superiores em <em>Tormenta20</em>, p. 164). <strong>Pré-requisito:</strong> Inscrito.</p><p>O item foi banhado em água abençoada e sintonizado com o espírito de seu usuário. Escolha um <strong>poder concedido</strong> com custo em PM. Esse custo é reduzido em <strong>–1 PM</strong>.</p>',
      effects: [
        eff({
          name: 'Melhoria: Devotado (–1 PM poder concedido)',
          img: IM('medalhao-deusa-da-vida.webp'),
          disabled: true,
          origin: 'Melhoria: Devotado',
          description: 'Ative ao usar o poder concedido escolhido sintonizado ao item.',
          changes: [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Melhoria: Diligente',
      type: 'equipamento',
      tipo: 'geral',
      preco: 0,
      espacos: 0,
      img: GE('manto-cerimonial.webp'),
      page: 54,
      folderPath,
      tags: ['Deuses de Arton', 'Item Superior', 'Melhoria'],
      description: '<p><strong>Categoria:</strong> Armaduras, escudos, ferramentas e vestuários (segue o custo padrão de melhorias de itens superiores em <em>Tormenta20</em>, p. 164).</p><p>O item é decorado com símbolos que evocam aspectos divinos de combate ou proteção. Reduz o custo do poder <em>Prece de Combate</em> em <strong>–1 PM</strong>.</p>',
      effects: [
        eff({
          name: 'Melhoria: Diligente (–1 PM em Prece de Combate)',
          img: GE('manto-cerimonial.webp'),
          disabled: true,
          origin: 'Melhoria: Diligente',
          description: 'Ative ao usar o poder Prece de Combate.',
          changes: [{ key: 'system.modificadores.custoPM', mode: 2, value: '-1' }]
        })
      ]
    }),
    makeGearEntry({
      name: 'Melhoria: Inscrito',
      type: 'equipamento',
      tipo: 'geral',
      preco: 0,
      espacos: 0,
      img: GE('simbolo-sagrado.webp'),
      page: 54,
      folderPath,
      tags: ['Deuses de Arton', 'Item Superior', 'Melhoria'],
      description: '<p><strong>Categoria:</strong> Armaduras, escudos, ferramentas e vestuários (segue o custo padrão de melhorias de itens superiores em <em>Tormenta20</em>, p. 164).</p><p>O item possui inscrições religiosas de uma divindade específica e conta como um <strong>símbolo sagrado</strong> desse deus (inclusive fornecendo o bônus de <strong>+1 em testes de resistência</strong>).</p>',
      effects: [
        eff({
          name: 'Melhoria: Inscrito (+1 em testes de resistência)',
          img: GE('simbolo-sagrado.webp'),
          disabled: true,
          origin: 'Melhoria: Inscrito',
          description: 'Ative quando o item inscrito estiver em uso como símbolo sagrado de seu deus.',
          changes: [{ key: 'system.modificadores.pericias.resistencia', mode: 2, value: '1' }]
        })
      ]
    })
  ];
}

module.exports = function buildEquipamentos() {
  return [
    ...buildAventura(),
    ...buildFerramentas(),
    ...buildVestuario(),
    ...buildEsotericos(),
    ...buildAlquimicosPreparados(),
    ...buildAlquimicosCatalisadores(),
    ...buildAlimentacao(),
    ...buildServicos(),
    ...buildMelhorias()
  ];
};
