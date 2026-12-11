#!/usr/bin/env node
/**
 * Injeção Canônica de Itens, Raça, Classe, Magia, Origens, Poderes e Distinções da DB #233
 * Packs hierárquicos sob packs/revistas/dragao-brasil/edicao-233/
 */

const { openHierarchicalPack, saveItemToPack } = require('./hierarchical-pack-utils');

const BASE_PACK = 'packs/revistas/dragao-brasil/edicao-233';
const SOURCE_DB233 = 'Dragão Brasil #233';

function pId(prefix, n) {
  return `${prefix}${String(n).padStart(16 - prefix.length, '0')}`;
}

const ICONS = {
  agua: 'systems/tormenta20/icons/magias/controlar-agua.webp',
  ar: 'systems/tormenta20/icons/magias/controlar-clima.webp',
  fogo: 'systems/tormenta20/icons/magias/explosao-de-chamas.webp',
  luz: 'systems/tormenta20/icons/magias/luz.webp',
  terra: 'systems/tormenta20/icons/magias/controlar-terra.webp',
  trevas: 'systems/tormenta20/icons/magias/escuridao.webp',
  trovao: 'systems/tormenta20/icons/magias/relampago.webp',
  lamina: 'systems/tormenta20/icons/itens/equipamentos/espada-longa.webp',
  zipana: 'systems/tormenta20/icons/itens/equipamentos/adaga.webp',
  qareen: 'systems/tormenta20/icons/racas/qareen.webp',
  mistico: 'systems/tormenta20/icons/classes/arcanista.webp',
  poder: 'systems/tormenta20/icons/poderes/classes/conjuradores/alta-arcana.webp',
  origem: 'systems/tormenta20/icons/itens/gerais/tomo-hermetico.webp',
  distincao: 'systems/tormenta20/icons/poderes/classes/combatentes/ataque-especial.webp',
  parceiro: 'systems/tormenta20/icons/classes/inventor.webp'
};

// =========================================================================
// 1. MÍSTICO — HABILIDADES DE CLASSE E 46 PODERES DE CLASSE (DB #233, p. 24-29)
// =========================================================================
const MISTICO_HABILIDADES = [
  ['Afinidade Elemental', 'passive', 0, ICONS.mistico, '<p>Escolha um elemento entre água, ar, fogo, luz, terra e trevas. Uma vez feita, essa escolha não pode ser mudada. Você recebe redução 5 contra o tipo de dano associado ao seu elemento para cada círculo de magia que pode lançar. Além disso, cada elemento adiciona uma perícia à sua lista de perícias de classe e causa um efeito adicional em Combate Elemental.</p>'],
  ['Magias (Místico)', 'passive', 0, ICONS.poder, '<p>Você pode lançar magias arcanas de 1º círculo de evocação, de uma segunda escola definida por seu elemento e de uma terceira escola à sua escolha (uma vez feita, não pode ser mudada). Círculos maiores nos níveis 6º, 10º e 14º. Começa com Criar Elementos e duas magias de 1º círculo; aprende +1 magia a cada nível par. Atributo-chave: Sabedoria (soma Sab no total de PM). Pode lançar vestindo armaduras leves sem testes de Misticismo.</p>'],
  ['Combate Elemental', 'free', 1, ICONS.fogo, '<p>Quando faz um ataque com uma arma corpo a corpo, pode gastar PM (limitado ao círculo máximo de magias) para infundir a arma com seu elemento: +1d6 de dano extra do elemento por PM gasto e impõe a condição do elemento por 1 rodada se causar dano. Se lançou uma magia do seu elemento neste turno, recebe bônus no ataque igual ao dobro do círculo da magia.</p>'],
  ['Língua Primordial', 'passive', 0, ICONS.ar, '<p>No 2º nível, você pode se comunicar com qualquer espírito com quem compartilhe Afinidade Elemental. Recebe +5 em testes de Carisma e de perícias originalmente baseadas em Carisma com essas criaturas.</p>'],
  ['Moldar Elemento', 'move', 0, ICONS.terra, '<p>No 3º nível, em contato com uma expressão natural do seu elemento de tamanho Grande (Médio no 8º, Pequeno no 15º), pode gastar uma ação de movimento para aumentar seu limite de PM para magias do seu elemento em +1 (+2 no 8º, +3 no 15º).</p>'],
  ['Tradição Oral', 'free', 1, ICONS.origem, '<p>A partir do 3º nível, pode fazer testes de Conhecimento mesmo sem ser treinado e, quando faz um teste de Conhecimento ou Misticismo, pode gastar 1 PM para rolá-lo novamente.</p>'],
  ['Sexto Sentido', 'passive', 0, ICONS.luz, '<p>No 4º nível, você pode somar sua Sabedoria, limitada pelo seu nível, à sua Defesa.</p>'],
  ['Afinidade Evoluída', 'passive', 0, ICONS.poder, '<p>No 6º nível, escolha: <strong>Afinidade Concentrada</strong> (+2 na CD de magias e +1 dado de dano extra em magias de dano) ou <strong>Afinidade Expandida</strong> (escolhe um segundo elemento para Afinidade Elemental).</p>'],
  ['Comunhão Suprema', 'move', 0, ICONS.mistico, '<p>No 20º nível, torna-se imune ao dano de sua Afinidade Elemental, usa Moldar Elemento como ação livre com expressão Minúscula (+4), uma vez por cena pode gastar ação de movimento para receber três poderes de magia até o fim da cena (1 PM/poder ignora pré-requisitos) e pode gastar o dobro de PM em Combate Elemental.</p>']
];

const MISTICO_PODERES = [
  ['Absorver Elemento', 'move', 0, ICONS.poder, '<p>Uma vez por cena, em contato com uma expressão natural do seu elemento de tamanho Médio ou maior, gasta uma ação de movimento e adquire PM temporários igual ao seu círculo máximo de magias (duração: cena, não cumulativos).</p>'],
  ['Afinidade Maior', 'passive', 0, ICONS.poder, '<p>Escolha um terceiro elemento para sua habilidade Afinidade Elemental (treinamento na perícia, redução de dano, escola e efeitos). <em>Pré-requisitos:</em> 12º nível de místico, Afinidade Expandida.</p>'],
  ['Andar pelas Paredes', 'passive', 0, ICONS.terra, '<p>Você recebe deslocamento de escalada igual ao seu deslocamento padrão e não fica desprevenido enquanto escala desse modo. <em>Pré-requisito:</em> Afinidade Elemental (terra).</p>'],
  ['Armadura Rochosa', 'move', 1, ICONS.terra, '<p>Ação de movimento e 1 PM: cria uma couraça ou meia armadura de terra e rocha sem interferência arcana, com proficiência, pela cena (–1 na penalidade se em contato com expressão natural de terra Grande ou maior). <em>Pré-requisitos:</em> 4º nível de místico, Afinidade Elemental (terra).</p>'],
  ['Aumento de Atributo (Místico)', 'passive', 0, ICONS.poder, '<p>Você recebe +1 em um atributo. Pode ser escolhido várias vezes, apenas uma vez por patamar para o mesmo atributo.</p>'],
  ['Auréola Celeste', 'move', 1, ICONS.luz, '<p>Ao usar magia de abjuração ou de dano de luz, gasta ação de movimento e PM para criar uma auréola sobre um aliado em alcance curto: 5 PV temporários por PM gasto e +1 em testes de resistência enquanto durar. <em>Pré-requisito:</em> Afinidade Elemental (luz).</p>'],
  ['Busca Mágica', 'special', 0, ICONS.poder, '<p>Seu guia elemental atravessa os planos (1h/círculo, +1h escola fora, +1h divina) para que você aprenda e lance por um dia uma magia de círculo acessível, mesmo de outra escola ou divina. <em>Pré-requisito:</em> Pacto Elemental.</p>'],
  ['Contramágica Elemental', 'reaction', 0, ICONS.poder, '<p>Pode fazer contramágicas contra magias do seu elemento usando qualquer magia do mesmo círculo; se usar magia do seu elemento, faz como reação.</p>'],
  ['Contramágica Poderosa', 'reaction', 0, ICONS.poder, '<p>Ao fazer contramágicas usando magias do seu elemento, pode usar magias um círculo abaixo da magia que quer anular. <em>Pré-requisito:</em> Contramágica Elemental.</p>'],
  ['Corpo Elemental', 'move', 0, ICONS.poder, '<p>Uma vez por cena, ação de movimento concede PV temporários igual a 5x círculo máximo de magias (dobro em contato com expressão natural do elemento Média ou maior). Duração: cena.</p>'],
  ['Ditame Absoluto', 'passive', 0, ICONS.poder, '<p>Você ganha acesso ao 5º círculo de magias e aprende uma magia de uma escola associada à sua Afinidade Elemental (máximo 1 magia de 5º círculo). <em>Pré-requisitos:</em> 17º nível de místico, dois poderes de ditame.</p>'],
  ['Ditame do Breu', 'passive', 0, ICONS.trevas, '<p>Você aprende <em>Escuridão</em>. No 10º nível, aprende <em>Anular a Luz</em> e <em>Manto de Sombras</em>. <em>Pré-requisito:</em> Afinidade Elemental (trevas).</p>'],
  ['Ditame das Brumas', 'passive', 0, ICONS.agua, '<p>Você aprende <em>Névoa</em>. No 6º nível, aprende <em>Camuflagem Ilusória</em> e <em>Miasma Mefítico</em>. <em>Pré-requisito:</em> Afinidade Elemental (água ou ar).</p>'],
  ['Ditame das Chamas', 'passive', 0, ICONS.fogo, '<p>Você aprende <em>Explosão de Chamas</em>. No 6º nível, aprende <em>Controlar Fogo</em>. No 10º nível, aprende <em>Muralha Elemental</em> (somente fogo). <em>Pré-requisito:</em> Afinidade Elemental (fogo).</p>'],
  ['Ditame da Chuva', 'passive', 0, ICONS.agua, '<p>Você aprende <em>Área Escorregadia</em>. No 6º nível, aprende <em>Tempestade Divina</em>. No 10º nível, aprende <em>Controlar Água</em>. <em>Pré-requisito:</em> Afinidade Elemental (água).</p>'],
  ['Ditame do Crepúsculo', 'passive', 0, ICONS.trevas, '<p>Você aprende <em>Consagrar</em> e <em>Profanar</em>. No 6º nível, aprende <em>Crânio Voador de Vladislav</em>. <em>Pré-requisito:</em> Afinidade Elemental (luz ou trevas).</p>'],
  ['Ditame da Cura', 'passive', 0, ICONS.luz, '<p>Você aprende <em>Curar Ferimentos</em>. No 6º nível, aprende <em>Purificação</em>. No 10º nível, aprende <em>Sopro da Salvação</em>. <em>Pré-requisito:</em> Afinidade Elemental (luz).</p>'],
  ['Ditame do Espadachim', 'passive', 0, ICONS.lamina, '<p>Você aprende <em>Concentração de Combate</em>. No 6º nível, aprende <em>Velocidade</em>. No 10º nível, aprende <em>Transformação de Guerra</em>. <em>Pré-requisito:</em> treinado em Luta.</p>'],
  ['Ditame da Manhã', 'passive', 0, ICONS.luz, '<p>Você aprende <em>Luz</em> com todos os aprimoramentos arcanos e divinos. No 6º nível, aprende <em>Raio Solar</em>. No 10º nível, aprende <em>Coluna de Chamas</em>. <em>Pré-requisito:</em> Afinidade Elemental (fogo ou luz).</p>'],
  ['Ditame da Montanha', 'passive', 0, ICONS.terra, '<p>Você aprende <em>Primor Atlético</em>. No 10º nível, aprende <em>Controlar Terra</em>. No 14º nível, aprende <em>Terremoto</em>. <em>Pré-requisito:</em> Afinidade Elemental (terra).</p>'],
  ['Ditame dos Portais', 'passive', 0, ICONS.poder, '<p>Você aprende <em>Salto Dimensional</em>. No 10º nível, aprende <em>Teletransporte</em>. No 14º nível, aprende <em>Viagem Planar</em>. <em>Pré-requisito:</em> 6º nível de místico.</p>'],
  ['Ditame da Profecia', 'passive', 0, ICONS.luz, '<p>Você aprende <em>Augúrio</em>. No 10º nível, aprende <em>Lendas & Histórias</em> e <em>Vidência</em>. Sem chance de falha em Augúrio em contato com expressão natural Grande ou maior. <em>Pré-requisito:</em> 6º nível de místico.</p>'],
  ['Ditame dos Ventos', 'passive', 0, ICONS.ar, '<p>Você aprende <em>Queda Suave</em>. No 6º nível, aprende <em>Controlar Ar</em>. No 14º nível, aprende <em>Controlar o Clima</em>. <em>Pré-requisito:</em> Afinidade Elemental (ar).</p>'],
  ['Disparo em Linha', 'free', 2, ICONS.trovao, '<p>Ao usar Disparo Elemental, pode gastar 2 PM para comparar o ataque à distância contra a Defesa de cada inimigo em uma linha de 9m. <em>Pré-requisito:</em> Disparo Elemental.</p>'],
  ['Disparo Elemental', 'passive', 0, ICONS.ar, '<p>Você pode usar Combate Elemental com armas de ataque à distância. <em>Pré-requisito:</em> treinado em Pontaria.</p>'],
  ['Elemento Indomável', 'free', 5, ICONS.poder, '<p>Quando usa Elemento Penetrante, se gastar 5 PM, também ignora imunidade dos alvos. <em>Pré-requisito:</em> 17º nível de místico.</p>'],
  ['Elemento Penetrante', 'free', 1, ICONS.poder, '<p>Ao causar dano do seu elemento, pode gastar PM (limitado ao círculo máximo) para ignorar 10 pontos de RD por PM gasto contra esse dano.</p>'],
  ['Elemento Poderoso', 'free', 1, ICONS.poder, '<p>Ao lançar magia do seu elemento, pode gastar PM (limitado ao círculo máximo) para aumentar a CD em +1 por PM gasto. <em>Pré-requisito:</em> 6º nível de místico.</p>'],
  ['Empuxo', 'passive', 0, ICONS.agua, '<p>Você sempre flutua na superfície de corpos d’água ou fluidos similares e ganha deslocamento de natação igual ao padrão. <em>Pré-requisito:</em> Afinidade Elemental (água ou ar).</p>'],
  ['Escavadeira', 'passive', 0, ICONS.terra, '<p>Você recebe deslocamento de escavar igual ao seu deslocamento padrão. <em>Pré-requisito:</em> Afinidade Elemental (terra).</p>'],
  ['Estabilidade Terrena', 'passive', 0, ICONS.terra, '<p>Você recebe um bônus igual ao seu círculo máximo de magias em testes de manobra para se defender. <em>Pré-requisito:</em> Afinidade Elemental (terra).</p>'],
  ['Escudo Elemental', 'free', 0, ICONS.poder, '<p>Ao usar Combate Elemental, recebe bônus na Defesa e em testes de resistência igual aos PM gastos por 1 rodada (e RD igual ao dobro do círculo da magia se lançou magia do seu elemento neste turno).</p>'],
  ['Familiar Elemental', 'passive', 0, ICONS.mistico, '<p>Você recebe um familiar arcano elemental com quem compartilhe Afinidade Elemental.</p>'],
  ['Flagelo Elemental', 'passive', 0, ICONS.fogo, '<p>Em acertos críticos com Combate Elemental, o dano extra é multiplicado junto com a arma; se lançou magia de 4º ou 5º círculo do seu elemento neste turno, aumenta o multiplicador de crítico em +1.</p>'],
  ['Frenesi Elemental', 'free', 2, ICONS.trovao, '<p>Uma vez por rodada, em acerto crítico corpo a corpo, pode gastar 2 PM para lançar uma magia do seu elemento (sem aprimoramentos) como parte da mesma ação.</p>'],
  ['Hidratação', 'free', 1, ICONS.agua, '<p>Ao lançar magia de encantamento ou de dano de frio, pode gastar PM para curar 5 PV por PM gasto. <em>Pré-requisito:</em> Afinidade Elemental (água).</p>'],
  ['Oito Nuvens', 'move', 1, ICONS.ar, '<p>Ao lançar magia de ilusão ou de eletricidade, gasta ação de movimento e até 8 PM para gerar até 8 nuvens até o fim da cena (+1 Defesa por nuvem; camuflagem com 5+ nuvens; ataque errado dissipa 1 nuvem). <em>Pré-requisito:</em> Afinidade Elemental (ar).</p>'],
  ['Pacto Cooperativo', 'free', 0, ICONS.mistico, '<p>Uma vez por rodada, dá ordens ao guia elemental como ação livre; seu guia também fornece bônus de flanquear contra um inimigo por rodada. <em>Pré-requisito:</em> Pacto Elemental.</p>'],
  ['Pacto Elemental', 'passive', 0, ICONS.mistico, '<p>Cria vínculo mágico com um guia elemental do mesmo tipo da sua Afinidade Elemental (invocado com ação de movimento e 2 PM). <em>Pré-requisito:</em> 6º nível de místico.</p>'],
  ['Pacto Hábil', 'passive', 0, ICONS.mistico, '<p>Recebe +2 nos testes do guia elemental (+3 no 5º, +4 no 11º, +5 no 17º nível). <em>Pré-requisito:</em> Pacto Elemental.</p>'],
  ['Perícia Mística', 'passive', 0, ICONS.poder, '<p>Recebe +2 nos testes da perícia da sua Afinidade Elemental (+3 no 5º, +4 no 11º, +5 no 17º nível).</p>'],
  ['Propulsão', 'free', 1, ICONS.ar, '<p>Gasta 1 PM para adquirir voo 12m (cai se não terminar em superfície sólida). A partir do 10º nível, aprende e pode lançar <em>Voo</em>. <em>Pré-requisito:</em> Afinidade Elemental (ar ou fogo).</p>'],
  ['Resistência Tenebrosa', 'free', 1, ICONS.trevas, '<p>Ao fazer teste de resistência, pode gastar 1 PM para receber bônus igual ao círculo máximo de magias que pode lançar. <em>Pré-requisito:</em> Afinidade Elemental (trevas).</p>'],
  ['Supernova', 'free', 0, ICONS.fogo, '<p>Ao lançar magia instantânea de dano de fogo, pode perder PV (até 5x círculo máximo): cada 5 PV perdidos aumenta o dano em +1d12. <em>Pré-requisito:</em> Afinidade Elemental (fogo).</p>'],
  ['Sustento Primordial', 'passive', 0, ICONS.terra, '<p>Ao descansar em contato com expressão natural do seu elemento Grande ou maior, condições de descanso melhoram em um passo.</p>'],
  ['Visão Noturna', 'passive', 0, ICONS.trevas, '<p>Recebe visão na penumbra (ou visão no escuro se já tiver; ou reduz chance de falha por camuflagem em 10% se já tiver ambas). <em>Pré-requisito:</em> Afinidade Elemental (trevas).</p>']
];

const GUIAS_ELEMENTAIS = [
  ['Guia Elemental: Água', ICONS.agua, '<p><strong>Parceiro:</strong> Assassino, perseguidor ou vigilante (iniciante; +1 PM veterano no 7º, +2 PM mestre no 15º).</p><ul><li><strong>Bolha:</strong> Raio Sab x3m, respira embaixo d’água, natação 9m (+3m/PM).</li><li><strong>Escudo Hídrico:</strong> +2 Defesa até próximo turno; 1 PM empurrar como reação se atingido corpo a corpo.</li><li><strong>Jato Hidráulico (1 PM):</strong> Alcance curto, 3d6 impacto (+1d6/patamar) e caído (Fort CD Sab reduz metade e evita).</li></ul>'],
  ['Guia Elemental: Ar', ICONS.ar, '<p><strong>Parceiro:</strong> Ajudante, guardião ou médico.</p><ul><li><strong>Barreira Eólica:</strong> Camuflagem contra ataques à distância e +2 Reflexos por 1 rodada.</li><li><strong>Bons Ventos (Reação):</strong> Lança <em>Queda Suave</em> em você mesmo.</li><li><strong>Planar (2 PM):</strong> Criatura em alcance curto recebe voo 12m por 1 rodada.</li></ul>'],
  ['Guia Elemental: Fogo', ICONS.fogo, '<p><strong>Parceiro:</strong> Atirador, combatente ou fortão.</p><ul><li><strong>Aura de Calor:</strong> Inimigos que terminarem turnos adjacentes sofrem 2d6+2 de fogo.</li><li><strong>Chicote de Chamas (2 PM):</strong> Alcance curto, 4d6 de fogo (Ref CD Sab metade).</li><li><strong>Labareda Propulsora:</strong> +10 Atletismo para correr e saltar por 1 rodada.</li></ul>'],
  ['Guia Elemental: Luz', ICONS.luz, '<p><strong>Parceiro:</strong> Guardião, médico ou vigilante.</p><ul><li><strong>Brilhar:</strong> Luz como tocha; criatura em alcance curto fica ofuscada por 1 rodada (Von CD Sab evita).</li><li><strong>Curar (2 PM):</strong> Criatura em alcance curto cura 4d8 PV.</li><li><strong>Cegar:</strong> Criatura em alcance curto fica cega por 1 rodada (1x/cena, Von CD Sab evita).</li></ul>'],
  ['Guia Elemental: Terra', ICONS.terra, '<p><strong>Parceiro:</strong> Combatente, guardião ou montaria.</p><ul><li><strong>Arremesso de Rocha (2 PM):</strong> Alcance médio, 5d6 impacto (Ref CD Sab evita).</li><li><strong>Muralha:</strong> Resistência a corte, impacto e perfuração 10 por 1 rodada.</li><li><strong>Tunelar:</strong> Deslocamento escalada 12m ou escavar 9m por 1 rodada.</li></ul>'],
  ['Guia Elemental: Trevas', ICONS.trevas, '<p><strong>Parceiro:</strong> Assassino, magivocador ou perseguidor.</p><ul><li><strong>Manto Sombrio:</strong> +10 Furtividade para se esconder por 1 rodada.</li><li><strong>Tentáculo Obscuro (2 PM):</strong> Agarra criatura em alcance médio com tentáculo.</li><li><strong>Apavorar:</strong> Criatura em alcance curto fica abalada (Von CD Sab evita).</li></ul>']
];

const DISTINCOES = [
  // Gêmeo do Trovão
  ['Marca: Comunhão Elétrica (Gêmeo do Trovão)', 'passive', 0, ICONS.trovao, '<p><strong>Marca da Distinção (Gêmeo do Trovão, p. 35):</strong> Você tem redução de eletricidade 10 (+5 por poder da distinção obtido) e vulnerabilidade a ácido. Pode alterar a CD dos poderes da distinção para seu atributo-chave de magias, em vez de Con.</p>'],
  ['Dínamo Vivo', 'move', 1, ICONS.trovao, '<p>Gasta ação de movimento e PM para gerar cargas elétricas até o fim da cena (máximo = poderes da distinção + Con). Armas naturais/metálicas causam +1 eletricidade por carga; ação padrão dispara linha 30m (1d6 eletricidade/carga + ofuscado 1d4 rodadas, Ref CD Con metade/evita). <em>Requisitos:</em> treinado em Reflexos e Vontade.</p>'],
  ['Atração e Repulsão', 'move', 1, ICONS.trovao, '<p>Com carga elétrica, ação de movimento e 1 PM manipula metal em alcance curto (For = Con + poderes; ou manobra com bônus Con); ação padrão gasta cargas para emitir onda (1d6 eletricidade + empurra 1,5m por carga, Ref CD Con metade/impede). <em>Requisito:</em> Dínamo Vivo.</p>'],
  ['Escudo Cintilante', 'free', 1, ICONS.trovao, '<p>Ao usar Dínamo Vivo, +1 PM soma +1 na Defesa por carga; quem o acerta fica ofuscado 1d4 rodadas (Fort CD Con evita) e você recebe 1 carga; ação livre gasta cargas para ganhar 5 PV temporários por carga. <em>Requisito:</em> Dínamo Vivo.</p>'],
  ['Salto Trovejante', 'free', 1, ICONS.trovao, '<p>Seu deslocamento aumenta em +1,5m por carga elétrica. Pode gastar 1 PM para voar 9m como ação livre (e gastar 1 carga para atordoar criaturas a 1,5m, Fort CD Con evita, 1x/cena). <em>Requisito:</em> Atração e Repulsão.</p>'],
  ['Super Choque', 'free', 0, ICONS.trovao, '<p>Dínamo Vivo dispara raios com 1d12 por carga (+1 PM ignora redução a eletricidade); críticos com armas naturais/metálicas atordoam 1 rodada (1x/cena, Fort CD Con evita); gera cargas como ação livre 1x/rodada. <em>Requisitos:</em> Escudo Cintilante, Salto Trovejante.</p>'],
  // Retalhador Panzajiri
  ['Marca: Instinto Assassino (Retalhador Panzajiri)', 'passive', 0, ICONS.trevas, '<p><strong>Marca da Distinção (Retalhador Panzajiri, p. 40):</strong> Você recebe +2 em Furtividade e no dano de armas de corte corpo a corpo (+1 para cada dois poderes da distinção).</p>', [{ _id: 'e8233InstAssassA', name: 'Instinto Assassino', changes: [{ key: 'system.pericias.furt.bonus', mode: 2, value: '2', priority: 20 }] }]],
  ['Talho Tenebroso', 'free', 1, ICONS.trevas, '<p>Em ataque com arma de corte corpo a corpo, gasta 1 PM para +1d8 de dano de trevas (multiplicado no crítico; aumenta 1 passo a cada 2 poderes) e impede cura de PV por 1 rodada. <em>Requisitos:</em> proficiente em arma de corte marcial, Furtividade, Luta.</p>'],
  ['Ardil da Lâmina', 'passive', 0, ICONS.trevas, '<p>Em acerto crítico ou acerto contra alvo desprevenido com arma de corte corpo a corpo, recebe camuflagem leve por escuridão contra o alvo até seu próximo turno. <em>Requisito:</em> Talho Tenebroso.</p>'],
  ['Cortar Almas', 'passive', 0, ICONS.trevas, '<p>Talho Tenebroso ignora RD e imunidade contra corte e trevas (exceto se imune a ambos); em crítico ou redução a 0 PV, recebe 1 PM temporário por poder da distinção. <em>Requisito:</em> Talho Tenebroso.</p>'],
  ['Mortalha Afiada', 'reaction', 1, ICONS.trevas, '<p>Quando alvo de um ataque, gasta 1 PM para camuflagem leve por escuridão (ou total se já tiver leve); se o ataque errar, o inimigo sofre dano de trevas igual a Talho Tenebroso. <em>Requisito:</em> Talho Tenebroso.</p>'],
  ['Passo Instantâneo', 'free', 1, ICONS.lamina, '<p>Recebe +3m de deslocamento e +2 em Acrobacia; ao mover mais de 6m, pode gastar 1 PM para fintar como ação livre usando Furtividade em alcance 9m. <em>Requisitos:</em> Acrobacia, Ardil da Lâmina.</p>', [{ _id: 'e8233PassoInstan', name: 'Passo Instantâneo', changes: [{ key: 'system.pericias.acro.bonus', mode: 2, value: '2', priority: 20 }, { key: 'system.attributes.movement.walk', mode: 2, value: '3', priority: 20 }] }]],
  // Senhor das Chamas
  ['Marca: Abraço da Chama (Senhor das Chamas)', 'passive', 0, ICONS.fogo, '<p><strong>Marca da Distinção (Senhor das Chamas, p. 41):</strong> Você tem redução de fogo 10 (+5 por poder da distinção obtido) e vulnerabilidade a frio. Pode alterar a CD dos poderes da distinção para seu atributo-chave de magias, em vez de Con.</p>'],
  ['Labaredas', 'free', 1, ICONS.fogo, '<p>Gasta 1 PM para conceder <em>flamejante</em> às armas/ataques desarmados até o fim da cena (dado de labareda aumenta 1 passo a cada 2 outros poderes); ao agredir, pode gastar 1 PM para disparar rajadas de fogo em alcance curto (2 dados de labareda); ação de movimento cauteriza condição <em>sangrando</em>. <em>Requisitos:</em> Fortitude, Sobrevivência.</p>'],
  ['Contos nas Cinzas', 'passive', 0, ICONS.fogo, '<p>Aprende e lança <em>Augúrio</em> simulada usando cinzas; com 5 poderes, lança <em>Lendas e Histórias</em> simulada (–1 PM se já aprendidas). <em>Requisito:</em> Labaredas.</p>'],
  ['Em Chamas', 'move', 2, ICONS.fogo, '<p>2 PM e ação de movimento imolam seu corpo até o fim da cena: luz como tocha, voo igual ao deslocamento padrão, rerrola 1 ou 2 no dado de labareda e criaturas a 1,5m sofrem dano e ficam em chamas (Ref CD Con evita). <em>Requisito:</em> Labaredas.</p>'],
  ['Moldar Fogo', 'passive', 0, ICONS.fogo, '<p>Pode lançar <em>Explosão de Chamas</em> e <em>Bola de Fogo</em> simuladas; com 5 poderes, <em>Muralha Elemental</em> (fogo) simulada (–1 PM se já aprendidas). <em>Requisito:</em> Labaredas.</p>'],
  ['Obliterar', 'free', 1, ICONS.fogo, '<p>Ao causar dano de fogo, pode gastar PM (até poderes da distinção) para +1 dado extra por PM; +1 PM ignora redução de fogo e +3 PM ignora imunidade a fogo. <em>Requisito:</em> Labaredas.</p>']
];

async function injectItems() {
  console.log('\n--- Injetando Itens, Raça, Classe, Magia e Poderes da DB #233 ---');

  // 1. Arma: Zipana
  const armasDb = await openHierarchicalPack(`${BASE_PACK}/db-0233-armas`);
  await saveItemToPack(armasDb, {
    _id: 'i8233ZipanaArmaA',
    name: 'Zipana',
    type: 'arma',
    img: ICONS.zipana,
    description: `<p><strong>Arma Marcial Leve (DB #233, p. 21):</strong> Estilha de cristal alquímico com cabo em X de osso de dracofera ornamentado com os símbolos dos elementos, Kallyadranoch e Wynna.</p>
<ul>
  <li><strong>Preço:</strong> T$ 500 • <strong>Dano:</strong> 1d4 • <strong>Crítico:</strong> 19 • <strong>Espaços:</strong> 1 • <strong>Tipo:</strong> Corte.</li>
  <li><strong>Borir Zipana (1 PM):</strong> Se capaz de lançar magias arcanas e possuir redução de ácido, eletricidade, fogo, frio, luz ou trevas (mesmo temporária), gaste 1 PM para causar <strong>1d8 pontos de dano do elemento</strong> ao qual possui redução até o final da cena.</li>
  <li>Requer treinamento em Ofício (alquimia) para fabricar; não pode receber a melhoria material especial.</li>
</ul>`,
    system: {
      empunhadura: 'leve',
      dano: '1d4',
      tipoDano: 'corte',
      criticoM: 19,
      criticoX: 2,
      alcance: '',
      preco: 500,
      espacos: 1,
      equipado: false,
      proficiencia: 'marcial',
      proposito: 'corpo-a-corpo',
      source: SOURCE_DB233,
      tags: ['arma', 'ubani', 'zipana', 'marcial']
    },
    rolls: [
      { name: 'Ataque', key: 'ataque0', type: 'ataque', parts: [['1d20', '', ''], ['luta', '', ''], ['0', '', '']], versatil: '' },
      { name: 'Dano', key: 'dano1', type: 'dano', parts: [['1d4', 'corte', ''], ['for', '', '']], versatil: '' }
    ]
  });
  console.log('✓ Arma "Zipana" salva em db-0233-armas.');
  await armasDb.close();

  // 2. Raça: Qareen Ubaneri
  const racasDb = await openHierarchicalPack(`${BASE_PACK}/db-0233-racas`);
  await saveItemToPack(racasDb, {
    _id: 'i8233QareenUbanA',
    name: 'Qareen Ubaneri',
    type: 'race',
    img: ICONS.qareen,
    description: `<p><strong>Raça Variante (DB #233, p. 17):</strong> Por influência de Kallyadranoch, a linhagem das kipane é uma variante da raça qareen.</p>
<p>Use as habilidades de qareen, substituindo os modificadores de atributos e <em>Desejos</em> por: <strong>Sabedoria +1, +1 em dois atributos</strong> e <strong>Linhagem Kipane</strong> (Água, Ar, Fogo, Luz, Terra ou Trevas).</p>`,
    system: {
      source: SOURCE_DB233,
      tags: ['Qareen', 'Variante', 'Ubani']
    },
    extraSystem: {
      atributos: { for: 0, des: 0, con: 0, int: 0, sab: 1, car: 0 },
      atributosDinamicos: { value: [], description: 'Sabedoria +1, +1 em dois atributos à escolha.' }
    }
  });
  console.log('✓ Raça "Qareen Ubaneri" salva em db-0233-racas.');
  await racasDb.close();

  // 3. Classe: Místico
  const classesDb = await openHierarchicalPack(`${BASE_PACK}/db-0233-classes`);
  await saveItemToPack(classesDb, {
    _id: 'i8233ClasseMisti',
    name: 'Místico',
    type: 'classe',
    img: ICONS.mistico,
    description: `<p><strong>Nova Classe Básica (DB #233, p. 22-32):</strong> Conjuradores especializados que dominam os seis elementos primordiais por meio de tradições orais e comunhão.</p>
<ul>
  <li><strong>Pontos de Vida:</strong> 16 + Con no 1º nível; +4 PV (+ Con) por nível seguinte.</li>
  <li><strong>Pontos de Mana:</strong> 4 PM por nível (+ Sabedoria somada ao total de PM).</li>
  <li><strong>Perícias:</strong> Misticismo (Int) e Vontade (Sab), mais 4 entre Atletismo, Conhecimento, Fortitude, Iniciativa, Luta, Ofício, Percepção, Pontaria e Reflexos (+1 perícia pelo elemento escolhido).</li>
  <li><strong>Proficiências:</strong> Armas marciais. <strong>Devoção:</strong> Allihanna, Kallyadranoch e Wynna.</li>
</ul>`,
    system: {
      source: SOURCE_DB233,
      tags: ['Classe', 'Místico', 'Ubani']
    },
    extraSystem: {
      niveis: 20,
      pvPorNivel: 4,
      pmPorNivel: 4,
      inicial: true,
      pericias: { inatas: 'mist,vont', numero: 4 }
    }
  });
  console.log('✓ Classe "Místico" salva em db-0233-classes.');
  await classesDb.close();

  // 4. Magia: Controlar Ar
  const magiasDb = await openHierarchicalPack(`${BASE_PACK}/db-0233-magias`);
  await saveItemToPack(magiasDb, {
    _id: 'i8233ControlarAr',
    name: 'Controlar Ar',
    type: 'magia',
    img: ICONS.ar,
    description: `<p><strong>Divina 2 (Transmutação)</strong> — Execução: padrão; Alcance: médio; Área: veja texto; Duração: cena; Resistência: veja texto.</p>
<p>Você pode controlar os movimentos e comportamentos de massas de ar. Ao lançar a magia, escolha um dos efeitos: <em>Ascender</em> (ergue alvo Médio até 30m; vulnerável e –2 em ataque; Fort no início do turno evita), <em>Sopro</em> (cone 4,5m empurra com atributo-chave) ou <em>Vento</em> (cria/aumenta vento forte). <strong>+2 PM:</strong> aumenta limite de tamanho em um passo.</p>`,
    system: {
      circulo: 2,
      tipo: 'div',
      escola: 'tra',
      ativacao: { execucao: 'action', custo: 3 },
      alcance: 'medium',
      area: 'varia',
      duracao: { value: 0, units: 'scene' },
      resistencia: { pericia: '', atributo: 'sab', txt: 'veja texto' },
      source: SOURCE_DB233,
      tags: ['magia', 'divina', 'transmutacao', 'ubani']
    }
  });
  console.log('✓ Magia "Controlar Ar" salva em db-0233-magias.');
  await magiasDb.close();

  // 5. Poderes, Origens, Linhagens, Distinções e Parceiro (db-0233-poderes)
  const pwDb = await openHierarchicalPack(`${BASE_PACK}/db-0233-poderes`);
  let totalPowers = 0;

  // 5.1 4 Origens Regionais de Ubani
  const origens = [
    {
      _id: 'i8233OrigAjudant',
      name: 'Origem: Ajudante Nato (Ubani)',
      description: '<p><strong>Origem Regional (DB #233, p. 20):</strong> Recebe +10 em testes de perícia para ajudar e pode ajudar mesmo sem treinamento. Torna-se treinado em uma perícia à escolha e recebe um alikunhá (Atlas de Arton, p. 471). <em>Itens:</em> Essência de mana x2, pergaminho de 1º círculo, lança.</p>',
      rawEffects: []
    },
    {
      _id: 'i8233OrigBoriEnr',
      name: 'Origem: Bori Enredado (Ubani)',
      description: '<p><strong>Origem Regional (DB #233, p. 20):</strong> Recebe +3 PM, +2 em Misticismo e +1 na CD de suas magias. Porém, resultados 2 ou 3 no d20 são falha automática. <em>Itens:</em> Essência de mana, esotérico (até T$ 500) ou zipana.</p>',
      rawEffects: [
        {
          _id: 'e8233BoriEnredAA',
          name: 'Bori Enredado (+3 PM, +2 Misticismo)',
          changes: [
            { key: 'system.attributes.pm.bonus', mode: 2, value: '3', priority: 20 },
            { key: 'system.pericias.mist.bonus', mode: 2, value: '2', priority: 20 }
          ]
        }
      ]
    },
    {
      _id: 'i8233OrigCelebra',
      name: 'Origem: Celebrante da Vida (Ubani)',
      description: '<p><strong>Origem Regional (DB #233, p. 20):</strong> Torna-se treinado em Diplomacia e Religião. Usando traje da corte, recebe +5 em Diplomacia para mudar atitude de ubaneris. <em>Itens:</em> Pergaminho de Bênção, poção de Santuário, símbolo sagrado, traje da corte.</p>',
      rawEffects: []
    },
    {
      _id: 'i8233OrigVerdugo',
      name: 'Origem: Verdugo da Morte (Ubani)',
      description: '<p><strong>Origem Regional (DB #233, p. 21):</strong> Torna-se treinado em Religião e proficiente com cimitarra e espada longa. 1x/rodada, ao acertar alvo sangrando ou morto-vivo com arma de corte, gaste 1 PM para +1 dado de dano extra. <em>Itens:</em> Água benta x2, cimitarra ou espada longa, símbolo sagrado, T$ 50.</p>',
      rawEffects: []
    }
  ];
  for (const o of origens) {
    await saveItemToPack(pwDb, {
      _id: o._id,
      name: o.name,
      type: 'poder',
      img: ICONS.origem,
      description: o.description,
      rawEffects: o.rawEffects,
      system: { type: 'poder', tipo: 'origem', source: SOURCE_DB233, tags: ['origem', 'ubani'] }
    });
    totalPowers++;
  }

  // 5.2 6 Linhagens Kipane (p. 17)
  const linhagens = [
    ['Água', 'acro', 'Acrobacia', '1 PM para se mover 6m como ação livre (1x/rodada)', ICONS.agua, 'e8233KipAguaAAAA'],
    ['Ar', 'perc', 'Percepção', '+2 ao escolher 10 e +5 para manter concentração em magias', ICONS.ar, 'e8233KipArAAAAAA'],
    ['Fogo', 'dipl', 'Diplomacia', '+1 ponto de dano por dado de dano psíquico', ICONS.fogo, 'e8233KipFogoAAAA'],
    ['Luz', 'cava', 'Cavalgar', 'aumenta um bônus de parceiro em +1', ICONS.luz, 'e8233KipLuzAAAAA'],
    ['Terra', 'atle', 'Atletismo', '+2 em manobras de combate', ICONS.terra, 'e8233KipTerraAAA'],
    ['Trevas', 'furt', 'Furtividade', '+2 em testes de resistência contra venenos', ICONS.trevas, 'e8233KipTrevasAA']
  ];
  for (let i = 0; i < linhagens.length; i++) {
    const [elem, skKey, skLabel, extra, img, effId] = linhagens[i];
    await saveItemToPack(pwDb, {
      _id: pId('i8233Kip', i + 1),
      name: `Linhagem Kipane: ${elem}`,
      type: 'poder',
      img,
      description: `<p><strong>Qareen Ubaneri — Linhagem Kipane (${elem}, p. 17):</strong> Recebe +2 em ${skLabel} e ${extra}.</p>`,
      rawEffects: [
        {
          _id: effId,
          name: `Linhagem Kipane (${elem})`,
          changes: [{ key: `system.pericias.${skKey}.bonus`, mode: 2, value: '2', priority: 20 }]
        }
      ],
      system: { type: 'poder', tipo: 'racial', source: SOURCE_DB233, tags: ['qareen', 'ubani', 'kipane'] }
    });
    totalPowers++;
  }

  // 5.3 Místico: 9 Habilidades + 46 Poderes + 6 Guias
  MISTICO_HABILIDADES.forEach((h, idx) => {
    const [name, execucao, custo, img, description] = h;
    MISTICO_HABILIDADES[idx] = {
      _id: pId('i8233MisHab', idx + 1),
      name,
      execucao,
      custo,
      img,
      description
    };
  });
  for (const h of MISTICO_HABILIDADES) {
    await saveItemToPack(pwDb, {
      _id: h._id,
      name: h.name,
      type: 'poder',
      img: h.img,
      description: h.description,
      system: { type: 'poder', tipo: 'classe', ativacao: { execucao: h.execucao, custo: h.custo }, source: SOURCE_DB233, tags: ['mistico', 'classe'] }
    });
    totalPowers++;
  }

  for (let i = 0; i < MISTICO_PODERES.length; i++) {
    const [name, execucao, custo, img, description] = MISTICO_PODERES[i];
    await saveItemToPack(pwDb, {
      _id: pId('i8233MisPod', i + 1),
      name,
      type: 'poder',
      img,
      description,
      system: { type: 'poder', tipo: 'classe', ativacao: { execucao, custo }, source: SOURCE_DB233, tags: ['mistico', 'poder'] }
    });
    totalPowers++;
  }

  for (let i = 0; i < GUIAS_ELEMENTAIS.length; i++) {
    const [name, img, description] = GUIAS_ELEMENTAIS[i];
    await saveItemToPack(pwDb, {
      _id: pId('i8233GuiaEl', i + 1),
      name,
      type: 'poder',
      img,
      description,
      system: { type: 'poder', tipo: 'classe', subtipo: 'parceiro', ativacao: { execucao: 'move', custo: 2 }, source: SOURCE_DB233, tags: ['mistico', 'guia-elemental', 'parceiro'] }
    });
    totalPowers++;
  }

  // 5.4 3 Distinções (Marcas + 15 Poderes)
  for (let i = 0; i < DISTINCOES.length; i++) {
    const [name, execucao, custo, img, description, rawEffects] = DISTINCOES[i];
    await saveItemToPack(pwDb, {
      _id: pId('i8233Dist', i + 1),
      name,
      type: 'poder',
      img,
      description,
      rawEffects: rawEffects || [],
      system: { type: 'poder', tipo: 'distincao', ativacao: { execucao, custo }, source: SOURCE_DB233, tags: ['distincao', 'ubani'] }
    });
    totalPowers++;
  }

  // 5.5 Parceiro: Kharad (p. 52)
  await saveItemToPack(pwDb, {
    _id: 'i8233ParcKharadA',
    name: 'Parceiro: Kharad (Especial — Coração de Aço)',
    type: 'poder',
    img: ICONS.parceiro,
    description: `<p><strong>Parceiro Especial (Vulnerável, p. 52):</strong></p>
<ul>
  <li>Fornece <strong>+5 em testes relacionados a mecanismos e tecnologia</strong> (como Ladinagem para desarmar armadilhas).</li>
  <li>Uma vez por rodada, o personagem acompanhado pode, como <strong>ação livre</strong>, causar <strong>2d6 pontos de dano de eletricidade</strong> em um alvo em alcance curto.</li>
</ul>`,
    rolls: [{ name: 'Descarga Elétrica', key: 'dano0', type: 'dano', parts: [['2d6', 'eletricidade', '']] }],
    rawEffects: [
      {
        _id: 'e8233ParcKharadE',
        name: 'Parceiro: Kharad (+5 Mecanismos)',
        changes: [{ key: 'system.pericias.ladi.bonus', mode: 2, value: '5', priority: 20 }]
      }
    ],
    system: { type: 'poder', tipo: 'geral', subtipo: 'parceiro', ativacao: { execucao: 'free', custo: 0 }, source: SOURCE_DB233, tags: ['parceiro', 'coracao-de-aco'] }
  });
  totalPowers++;

  console.log(`✓ ${totalPowers} itens de db-0233-poderes salvos.`);
  await pwDb.close();
}

if (require.main === module) {
  injectItems().catch((err) => {
    console.error('❌ Erro ao injetar itens DB #233:', err);
    process.exit(1);
  });
}

module.exports = { injectItems };
