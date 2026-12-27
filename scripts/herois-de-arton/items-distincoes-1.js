#!/usr/bin/env node
/**
 * Distinções (Parte 1 of 2) declarativas v3.3.0 — PUB-HEROIS-DE-ARTON
 * Tormenta 20 — Heróis de Arton (JdA)
 * Capítulo 2: Distinções (PDF pp. 108–161; livro pp. 106–159)
 *
 * Cobre as primeiras 18 Distinções (18 Distinções + 18 Marcas + 99 poderes = 135 itens):
 *  1. Aeronauta Goblin (pp. 106–108) — 5 poderes
 *  2. Algoz da Tormenta (pp. 109–111) — 5 poderes
 *  3. Amazona (pp. 112–114) — 6 poderes
 *  4. Armadilheiro Mestre (pp. 115–117) — 6 poderes
 *  5. Arqueiro de Lenórienn (pp. 118–120) — 7 poderes
 *  6. Bruxo da Tormenta (pp. 121–123) — 5 poderes
 *  7. Caçador de Cabeças (pp. 124–126) — 5 poderes
 *  8. Caçador de Dragões (pp. 127–129) — 5 poderes
 *  9. Campeão de Dojo (pp. 130–132) — 5 poderes
 * 10. Capitão do Conclave Pirata (pp. 133–135) — 5 poderes
 * 11. Carteador (pp. 136–138) — 5 poderes
 * 12. Cavaleiro do Corvo (pp. 139–141) — 7 poderes
 * 13. Cavaleiro Feérico (pp. 142–144) — 6 poderes
 * 14. Chapéu-Preto (pp. 145–147) — 7 poderes
 * 15. Cobaia dos Médicos Monstros (pp. 148–150) — 5 poderes
 * 16. Dracomante Real (pp. 151–153) — 5 poderes
 * 17. Drogadora (pp. 154–156) — 5 poderes
 * 18. Engenhoqueiro Goblin (pp. 157–159) — 5 poderes
 */

const { makePowerEntry, buildActiveEffect, ICONS } = require('./helpers');

// Ícones verificados de scripts/valid-system-icons.json para diversidade temática
const P = {
  // Gerais / Itens
  balaoGoblin: 'systems/tormenta20/icons/itens/gerais/balao-goblin.webp',
  engrenagens: 'systems/tormenta20/icons/itens/gerais/engrenagens.webp',
  chapeuArcano: 'systems/tormenta20/icons/itens/gerais/chapeu-arcano.webp',
  ferramentaPesada: 'systems/tormenta20/icons/itens/gerais/ferramenta-pesada.webp',
  materiaVermelha: 'systems/tormenta20/icons/itens/gerais/materia-vermelha.webp',
  essenciaAbissal: 'systems/tormenta20/icons/itens/gerais/essencia-abissal.webp',
  tabardo: 'systems/tormenta20/icons/itens/gerais/tabardo.webp',
  arpeu: 'systems/tormenta20/icons/itens/gerais/arpeu.webp',
  corda: 'systems/tormenta20/icons/itens/gerais/corda.webp',
  bomba: 'systems/tormenta20/icons/itens/gerais/bomba.webp',
  bombaFumaca: 'systems/tormenta20/icons/itens/gerais/bomba-fumaca.webp',
  fogoAlquimico: 'systems/tormenta20/icons/itens/gerais/fogo-alquimico.webp',
  denteDragao: 'systems/tormenta20/icons/itens/gerais/dente-de-dragao.webp',
  couroDragao: 'systems/tormenta20/icons/itens/gerais/couro-de-dragao.webp',
  veleiro: 'systems/tormenta20/icons/itens/gerais/veleiro.webp',
  mantoCamuflado: 'systems/tormenta20/icons/itens/gerais/manto-camuflado.webp',
  trobo: 'systems/tormenta20/icons/itens/gerais/trobo.webp',
  grimorio: 'systems/tormenta20/icons/itens/gerais/grimorio.webp',
  gorroErvas: 'systems/tormenta20/icons/itens/gerais/gorro-de-ervas.webp',
  maletaMedicamentos: 'systems/tormenta20/icons/itens/gerais/maleta-de-medicamentos.webp',
  liquenLilas: 'systems/tormenta20/icons/itens/gerais/liquen-lilas.webp',
  // Itens mágicos
  botasAladas: 'systems/tormenta20/icons/itens/itens-magicos/botas-aladas.webp',
  botasReforcadas: 'systems/tormenta20/icons/itens/gerais/botas-reforcadas.webp',
  pocaoGranada: 'systems/tormenta20/icons/itens/itens-magicos/pocao-granada.webp',
  pocaoSimples: 'systems/tormenta20/icons/itens/itens-magicos/pocao.webp',
  arcoJuramento: 'systems/tormenta20/icons/itens/itens-magicos/arco-do-juramento.webp',
  arcoPoder: 'systems/tormenta20/icons/itens/itens-magicos/arco-poder.webp',
  bracadeirasArqueiro: 'systems/tormenta20/icons/itens/itens-magicos/bracadeiras-do-arqueiro.webp',
  faixasPugilista: 'systems/tormenta20/icons/itens/itens-magicos/faixas-do-pugilista.webp',
  estolaSerenidade: 'systems/tormenta20/icons/itens/itens-magicos/estola-da-serenidade.webp',
  espadaSortuda: 'systems/tormenta20/icons/itens/itens-magicos/espada-sortuda.webp',
  espadaBaronial: 'systems/tormenta20/icons/itens/itens-magicos/espada-baronial.webp',
  mantoMorcego: 'systems/tormenta20/icons/itens/itens-magicos/manto-do-morcego.webp',
  floreteFugaz: 'systems/tormenta20/icons/itens/itens-magicos/florete-fugaz.webp',
  cotaElfica: 'systems/tormenta20/icons/itens/itens-magicos/cota-elfica.webp',
  machadoSilvestre: 'systems/tormenta20/icons/itens/itens-magicos/machado-silvestre.webp',
  chapeuDisfarce: 'systems/tormenta20/icons/itens/itens-magicos/chapeu-do-disfarse.webp',
  punhalTraicoeiro: 'systems/tormenta20/icons/itens/itens-magicos/punhal-traicoeiro.webp',
  gemaElemental: 'systems/tormenta20/icons/itens/itens-magicos/gema-elemental.webp',
  // Equipamentos
  lancaMontada: 'systems/tormenta20/icons/itens/equipamentos/lanca-montada.webp',
  // Magias
  voo: 'systems/tormenta20/icons/magias/voo.webp',
  quedaSuave: 'systems/tormenta20/icons/magias/queda-suave.webp',
  armaMagica: 'systems/tormenta20/icons/magias/arma-magica.webp',
  setaInfalivel: 'systems/tormenta20/icons/magias/seta-infalivel.webp',
  explosaoChamas: 'systems/tormenta20/icons/magias/explosao-de-chamas.webp',
  formaEterea: 'systems/tormenta20/icons/magias/forma-eterea.webp',
  deflagracaoMana: 'systems/tormenta20/icons/magias/deflagracao-de-mana.webp',
  sussurrosInsanos: 'systems/tormenta20/icons/magias/sussurros-insanos.webp',
  enxameRubro: 'systems/tormenta20/icons/magias/enxame-rubro.webp',
  campoForca: 'systems/tormenta20/icons/magias/campo-de-forca.webp',
  dissiparMagia: 'systems/tormenta20/icons/magias/dissipar-magia.webp',
  resistenciaEnergia: 'systems/tormenta20/icons/magias/resistencia-a-energia.webp',
  camuflagemIlusoria: 'systems/tormenta20/icons/magias/camuflagem-ilusoria.webp',
  primorAtletico: 'systems/tormenta20/icons/magias/primor-atletico.webp',
  orientacao: 'systems/tormenta20/icons/magias/orientacao.webp',
  alterarDestino: 'systems/tormenta20/icons/magias/alterar-destino.webp',
  aviso: 'systems/tormenta20/icons/magias/aviso.webp',
  soproUivantes: 'systems/tormenta20/icons/magias/sopro-das-uivantes.webp',
  curarFerimentos: 'systems/tormenta20/icons/magias/curar-ferimentos.webp',
  engenhoMana: 'systems/tormenta20/icons/magias/engenho-de-mana.webp',
  // Poderes — Concedidos
  concedTormenta: 'systems/tormenta20/icons/poderes/concedidos-tormenta.webp',
  concedGoblinoides: 'systems/tormenta20/icons/poderes/concedidos-goblinoides.webp',
  concedDragoes: 'systems/tormenta20/icons/poderes/concedidos-dragoes.webp',
  concedSamurai: 'systems/tormenta20/icons/poderes/concedidos-samurai.webp',
  concedMares: 'systems/tormenta20/icons/poderes/concedidos-mares.webp',
  concedSorte: 'systems/tormenta20/icons/poderes/concedidos-sorte.webp',
  concedTraicao: 'systems/tormenta20/icons/poderes/concedidos-traicao.webp',
  concedMonstros: 'systems/tormenta20/icons/poderes/concedidos-monstros.webp',
  // Poderes — Ameaças
  insanidadeTormenta: 'systems/tormenta20/icons/poderes/ameacas/insanidade-tormenta.webp',
  sombraRubra: 'systems/tormenta20/icons/poderes/ameacas/sombra-rubra.webp',
  resistenciaMagia: 'systems/tormenta20/icons/poderes/ameacas/resistencia-magia.webp',
  bote: 'systems/tormenta20/icons/poderes/ameacas/bote.webp',
  adagaAberrante: 'systems/tormenta20/icons/poderes/ameacas/adaga-aberrante.webp',
  comandar: 'systems/tormenta20/icons/poderes/ameacas/comandar.webp',
  taticasAlcateia: 'systems/tormenta20/icons/poderes/ameacas/taticas-alcateia.webp',
  odioPuro: 'systems/tormenta20/icons/poderes/ameacas/odio-puro.webp',
  auraAterradora: 'systems/tormenta20/icons/poderes/ameacas/aura-aterradora.webp',
  terceiroBraco: 'systems/tormenta20/icons/poderes/ameacas/terceiro-braco.webp',
  forma: 'systems/tormenta20/icons/poderes/ameacas/forma.webp',
  imunidadeDraconica: 'systems/tormenta20/icons/poderes/ameacas/imunidade-draconica.webp',
  metamorfoseDraconica: 'systems/tormenta20/icons/poderes/ameacas/metamorfose-draconica.webp',
  goblinsConsertadores: 'systems/tormenta20/icons/poderes/ameacas/goblins-consertadores.webp',
  // Poderes — Combatentes
  autoconfianca: 'systems/tormenta20/icons/poderes/classes/combatentes/autoconfianca.webp',
  resoluto: 'systems/tormenta20/icons/poderes/classes/combatentes/resoluto.webp',
  bravuraFinal: 'systems/tormenta20/icons/poderes/classes/combatentes/bravura-final.webp',
  golpeViolento: 'systems/tormenta20/icons/poderes/classes/combatentes/golpe-violento.webp',
  briga: 'systems/tormenta20/icons/poderes/classes/combatentes/briga.webp',
  instintoSelvagem: 'systems/tormenta20/icons/poderes/classes/combatentes/instinto-selvagem.webp',
  cascaGrossa: 'systems/tormenta20/icons/poderes/classes/combatentes/casca-grossa.webp',
  duelo: 'systems/tormenta20/icons/poderes/classes/combatentes/duelo.webp',
  auraSagrada: 'systems/tormenta20/icons/poderes/classes/combatentes/aura-sagrada.webp',
  durao: 'systems/tormenta20/icons/poderes/classes/combatentes/durao.webp',
  // Poderes — Conjuradores
  caminhoBruxo: 'systems/tormenta20/icons/poderes/classes/conjuradores/caminho-arcanista-bruxo.webp',
  linhagemRubra: 'systems/tormenta20/icons/poderes/classes/conjuradores/linhagem-rubra.webp',
  linhagemFeerica: 'systems/tormenta20/icons/poderes/classes/conjuradores/linhagem-feerica.webp',
  linhagemDraconica: 'systems/tormenta20/icons/poderes/classes/conjuradores/linhagem-draconica.webp',
  empatiaSelvagem: 'systems/tormenta20/icons/poderes/classes/conjuradores/empatia-selvagem.webp',
  // Poderes — Especialistas
  esquivaSagaz: 'systems/tormenta20/icons/poderes/classes/especialistas/esquiva-sagaz.webp',
  marcaPresa: 'systems/tormenta20/icons/poderes/classes/especialistas/marca-presa.webp',
  olhosCostas: 'systems/tormenta20/icons/poderes/classes/especialistas/olhos-costas.webp',
  engenhoca: 'systems/tormenta20/icons/poderes/classes/especialistas/engenhoca.webp',
  evasaoAprimorada: 'systems/tormenta20/icons/poderes/classes/especialistas/evasao-aprimorada.webp',
  evasao: 'systems/tormenta20/icons/poderes/classes/especialistas/evasao.webp',
  insolencia: 'systems/tormenta20/icons/poderes/classes/especialistas/insolencia.webp',
  panache: 'systems/tormenta20/icons/poderes/classes/especialistas/panache.webp',
  sorteLouco: 'systems/tormenta20/icons/poderes/classes/especialistas/sorte-louco.webp',
  especialista: 'systems/tormenta20/icons/poderes/classes/especialistas/especialista.webp',
  orgulho: 'systems/tormenta20/icons/poderes/classes/especialistas/orgulho.webp',
  gritarOrdens: 'systems/tormenta20/icons/poderes/classes/especialistas/gritar-ordens.webp',
  olhoDragao: 'systems/tormenta20/icons/poderes/classes/especialistas/olho-do-dragao.webp',
  prototipo: 'systems/tormenta20/icons/poderes/classes/especialistas/prototipo.webp',
  obraPrima: 'systems/tormenta20/icons/poderes/classes/especialistas/obra-prima.webp'
};

function effOn(name, img, description, changes) {
  return buildActiveEffect({
    name,
    img,
    transfer: true,
    disabled: false,
    description,
    origin: name,
    changes
  });
}

function effOff(name, img, description, changes) {
  return buildActiveEffect({
    name,
    img,
    transfer: true,
    disabled: true,
    description,
    origin: name,
    changes
  });
}

function distSummary(nome, { page, img = ICONS.coroa, admissao, marcaNome, extras = '' }) {
  const fullMarcaNome = marcaNome.startsWith('Marca da Distinção: ')
    ? marcaNome
    : `Marca da Distinção: ${marcaNome}`;
  const html = [
    '<h3>Admissão</h3>',
    admissao.startsWith('<') ? admissao : `<p>${admissao}</p>`,
    extras
  ].filter(Boolean).join('');

  const entry = makePowerEntry({
    name: `Distinção: ${nome}`,
    tipo: 'geral',
    subtipo: 'geral',
    execucao: 'passive',
    custo: 0,
    description: html,
    img,
    page,
    tags: ['Distinção'],
    folderPath: ['Geral', 'Geral', 'Distinções']
  });
  entry.distMeta = { marcaNome: fullMarcaNome };
  return entry;
}

function distMarca(distincao, marcaNome, {
  page,
  execucao = 'passive',
  custo = 0,
  description,
  img = ICONS.coroa,
  effects = []
}) {
  const fullMarcaNome = marcaNome.startsWith('Marca da Distinção: ')
    ? marcaNome
    : `Marca da Distinção: ${marcaNome}`;
  return makePowerEntry({
    name: fullMarcaNome,
    tipo: 'geral',
    subtipo: 'distincao',
    execucao,
    custo,
    description: description.startsWith('<') ? description : `<p>${description}</p>`,
    img,
    page,
    tags: ['Distinção', 'Marca da Distinção', distincao],
    folderPath: ['Geral', 'Distinção', 'Marcas'],
    effects
  });
}

function distPower(distincao, name, {
  page,
  execucao = 'passive',
  custo = 0,
  description,
  requisitos = '',
  magico = false,
  extraTags = [],
  img = ICONS.coroa,
  effects = []
}) {
  const baseDesc = description.startsWith('<') ? description : `<p>${description}</p>`;
  const finalDesc = magico ? `${baseDesc}<p><em>Efeito mágico.</em></p>` : baseDesc;
  return makePowerEntry({
    name,
    tipo: 'geral',
    subtipo: 'distincao',
    execucao,
    custo,
    description: finalDesc,
    requisitos,
    img,
    page,
    tags: ['Distinção', distincao, ...extraTags],
    folderPath: ['Geral', 'Distinção', distincao],
    effects
  });
}

// ---------------------------------------------------------------------------
// 1. Aeronauta Goblin (PDF pp. 108–110 | livro pp. 106–108)
// ---------------------------------------------------------------------------
function buildAeronautaGoblin() {
  const D = 'Aeronauta Goblin';
  const M = 'Combate Aéreo';
  return [
    distSummary(D, {
      page: 107,
      img: P.balaoGoblin,
      marcaNome: M,
      admissao: '<p>Exclusivo para <strong>goblins</strong>. O candidato deve construir e testar uma primeira máquina voadora simples (balão ou planador) que voe conforme planejado. Em seguida, deve projetar, construir e testar mais três máquinas progressivamente mais complexas que <em>falhem</em> durante os testes (quedas, explosões ou desastres), levando cada inovação ao limite. Por fim, deve construir e testar sua aeronave definitiva reunindo todas as inovações anteriores — e dessa vez não cair.</p>',
      extras: '<h3>Ornitópteros Goblins</h3>'
        + '<p>Todo ornitóptero é um veículo Grande capaz de transportar uma criatura Pequena e 10 espaços. Tem deslocamento de voo 15m, Defesa 15 (+ Des do piloto), RD 5 e PV iguais à metade dos PV de seu criador. Dentro dele, o piloto recebe cobertura leve e pode executar investidas montadas como se estivesse sobre uma montaria. Fabricado com Ofício (artesão) CD 20, uma semana de trabalho e custo de fabricação T$ 300; só pode ser operado por seu criador.</p>'
        + '<h4>Melhorias para Ornitópteros</h4>'
        + '<p>Com <em>Engenharia Aeronáutica</em>, é possível construir ornitópteros superiores com melhorias da lista abaixo:</p>'
        + '<ul>'
        + '<li><strong>Armado:</strong> suporte para uma arma de fogo (20 munições), usada como se o piloto a empunhasse. Acoplar/remover exige ação completa.</li>'
        + '<li><strong>Blindado:</strong> +10 na Defesa.</li>'
        + '<li><strong>Bombardeiro:</strong> compartimento para 4 preparados alquímicos ou poções; arremessá-los do ornitóptero aumenta o alcance em uma categoria (curto→médio, médio→longo) e soma +2 na CD. Recarregar exige ação completa.</li>'
        + '<li><strong>Camuflado:</strong> +10 em Furtividade; voando, pode se esconder mesmo sem camuflagem ou cobertura.</li>'
        + '<li><strong>Dobrável:</strong> pode ser dobrado em um veículo Médio com deslocamento 12m (não voa) com ação completa, mesmo de dentro.</li>'
        + '<li><strong>Durável:</strong> PV passam a ser iguais aos do criador (em vez de metade).</li>'
        + '<li><strong>Espaçoso:</strong> transporta +1 passageiro Pequeno ou +10 espaços de carga.</li>'
        + '<li><strong>Estável:</strong> +5 em testes de Pilotagem.</li>'
        + '<li><strong>Resistente:</strong> aumenta a RD em +5.</li>'
        + '<li><strong>Veloz:</strong> deslocamento de voo +6m.</li>'
        + '<li><strong>Material Especial:</strong> Aço-rubi (Fortificação 50%, +T$ 6.000); Adamante (RD 5, –2 em Pilotagem, +T$ 18.000); Casco de monstro (+2 Def, +T$ 6.000); Cristal de sol (Red. frio 10, Especial); Couro de bulette (Red. ácido 10, Especial); Couraça de kaiju (RD 10/mágico, Especial); Gelo eterno (Red. fogo 10, +T$ 3.000); Lanajuste (Red. corte 5, +T$ 3.000); Madeira Tollon (RM +5, +T$ 3.000); Matéria vermelha (Camuflagem leve, –2 em perícias de Car exceto Intimidação, +T$ 18.000); Mitral (+2 Pilotagem, +T$ 12.000); Prata (Red. trevas 10, +T$ 3.000); Pena de kraken (quem erra ataque contra o ornitóptero perde 10 PV, Especial).</li>'
        + '</ul>'
    }),
    distMarca(D, M, {
      page: 107,
      img: P.voo,
      description: '<p>O aeronauta goblin sabe se virar contra inimigos nas alturas. Você recebe uma ação de movimento extra por rodada, que só pode ser usada para pilotar sua aeronave, e não sofre penalidades para atacar à distância ou lançar magias por estar a bordo de uma aeronave.</p>',
      effects: [
        effOff('Combate Aéreo (+1 ação mov. p/ pilotar)', P.voo, 'Recebe uma ação de movimento extra por rodada (apenas para pilotar aeronave) e ignora penalidades de ataque à distância/conjuração a bordo.', [])
      ]
    }),
    distPower(D, 'Cabeça nas Nuvens', {
      page: 107,
      img: P.chapeuArcano,
      description: '<p>O aeronauta goblin se sente em casa nos céus, sua mente inspirada pela liberdade de voar. Quando está pilotando uma aeronave, você recebe +1 em testes de perícia, rolagens de dano e na CD das suas habilidades e itens. Esse bônus aumenta em +1 para cada dois outros poderes da distinção que você possui.</p>',
      requisitos: 'Int 2, treinado em Ofício (artesão) e Pilotagem.',
      effects: [
        effOff('Cabeça nas Nuvens (+1 perícias/dano/CD pilotando)', P.chapeuArcano, 'Ative enquanto estiver pilotando uma aeronave (+1 em testes de perícia, rolagens de dano e CD; ajuste em +1 para cada 2 outros poderes da distinção).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '1' },
          { key: 'system.modificadores.dano.geral', mode: 2, value: '1' },
          { key: 'system.attributes.cd', mode: 2, value: '1' }
        ])
      ]
    }),
    distPower(D, 'Engenharia Aeronáutica', {
      page: 107,
      img: P.engrenagens,
      description: '<p>Tendo “dominado” a fabricação de aeronaves, é hora de aprimorar o ornitóptero. Você pode fabricar ornitópteros superiores e acoplar até duas engenhocas neles, seguindo as regras normais de engenhocas. Elas não contam em seu limite de engenhocas e não precisam ser empunhadas ou vestidas, mas só podem ser ativadas se você estiver pilotando o ornitóptero.</p>',
      requisitos: 'Cabeça nas Nuvens, Engenhoqueiro.'
    }),
    distPower(D, 'Estou Bem, Pessoal!', {
      page: 107,
      img: P.quedaSuave,
      description: '<p>Mais do que aprender a pilotar, um bom aeronauta aprende a se acidentar. Você recebe redução de fogo e impacto 5 e sofre apenas metade do dano de quedas.</p>',
      requisitos: 'Cabeça nas Nuvens.',
      effects: [
        effOn('Estou Bem, Pessoal! (Red. Fogo/Impacto 5)', P.quedaSuave, 'Redução de dano de fogo 5 e impacto 5 (metade do dano de quedas).', [
          { key: 'system.tracos.resistencias.fogo.bonus', mode: 2, value: '5' },
          { key: 'system.tracos.resistencias.impacto.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    distPower(D, 'Manobras Defensivas', {
      page: 108,
      execucao: 'reaction',
      custo: 2,
      img: P.esquivaSagaz,
      description: '<p>Às vezes, mais importante que preservar a própria vida é proteger a aeronave! Você soma sua Inteligência na Defesa de qualquer aeronave que estiver pilotando. Além disso, quando você ou a aeronave que você está pilotando sofre dano, você pode gastar 2 PM para fazer um teste de Pilotagem e subtrair o resultado do dano sofrido.</p>',
      requisitos: 'Treinado em Reflexos, Estou Bem, Pessoal!.',
      effects: [
        effOff('Manobras Defensivas (+Int na Defesa da aeronave)', P.esquivaSagaz, 'Ative quando aplicar à ficha da aeronave pilotada (soma Inteligência na Defesa da aeronave).', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '@int' }
        ])
      ]
    }),
    distPower(D, 'Senhor dos Céus', {
      page: 108,
      execucao: 'free',
      custo: 3,
      img: P.botasAladas,
      description: '<p>Tendo derrotado inimigos suficientes, o aeronauta se tornou um verdadeiro ás. Uma vez por rodada, enquanto está pilotando uma aeronave, você pode gastar 3 PM para realizar uma ação padrão adicional.</p>',
      requisitos: 'Manobras Defensivas, derrotar cinco aeronaves e/ou inimigos voadores enquanto pilota uma aeronave.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 2. Algoz da Tormenta (PDF pp. 111–113 | livro pp. 109–111)
// ---------------------------------------------------------------------------
function buildAlgozDaTormenta() {
  const D = 'Algoz da Tormenta';
  const M = 'Servo e Senhor';
  return [
    distSummary(D, {
      page: 111,
      img: P.concedTormenta,
      marcaNome: M,
      admissao: '<p>O candidato deve adentrar uma área de Tormenta e fazer contato físico próximo com um Lorde da Tormenta (uma simples prece ou contato com o sumo-sacerdote de Aharadak não basta). Se aceito, deve cometer um ato terrível, irremediável e imperdoável contra algo ou alguém que ame (matar familiares, trair companheiros fiéis etc.). Após cumprir várias tarefas designadas pelo Lorde, enfrentará o teste final: a tentação de trair seu mestre ou tomar vantagem para si. Rejeitando a chance, é aceito; cedendo, é manipulado até perceber sua pequenez frente aos lefeu e ainda assim transformado em algoz.</p>',
      extras: '<h3>O Algoz da Tormenta em Jogo</h3><p>O algoz da Tormenta não é um herói nem um anti-herói, mas um vilão absoluto e traidor da Criação. Sua presença altera o tom da campanha e aqueles que se associam a ele são vistos como traidores de Arton. Quando seus senhores ordenarem, o algoz trairá até mesmo seus companheiros sem remorso.</p>'
    }),
    distMarca(D, M, {
      page: 111,
      img: P.insanidadeTormenta,
      description: '<p>Após ter sua existência remodelada pela Tormenta, um algoz não questiona seus senhores. Você se torna imune à Insanidade da Tormenta e a efeitos de medo e mentais, exceto aqueles causados pelo lekael a quem serve.</p>',
      effects: [
        effOn('Servo e Senhor (Imune a medo e efeitos mentais)', P.insanidadeTormenta, 'Imune à Insanidade da Tormenta, medo e efeitos mentais (exceto do lekael a quem serve).', [
          { key: 'system.tracos.ic.value', mode: 2, value: 'medo' },
          { key: 'system.tracos.ic.value', mode: 2, value: 'mental' }
        ])
      ]
    }),
    distPower(D, 'Lar Infernal', {
      page: 111,
      img: P.sombraRubra,
      extraTags: ['Tormenta'],
      description: '<p>Acostumado às áreas de Tormenta, o algoz só se sente em casa nesses infernos. Você se torna imune aos efeitos de áreas de Tormenta (Tormenta20, p. 319). Além disso, nessas áreas você recebe +5 em testes de perícia e seu descanso conta como luxuoso.</p>',
      requisitos: 'Dois poderes da Tormenta.',
      effects: [
        effOff('Lar Infernal (+5 em perícias na Tormenta)', P.sombraRubra, 'Ative enquanto estiver dentro de uma área de Tormenta (+5 em testes de perícia).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '5' }
        ])
      ]
    }),
    distPower(D, 'Abraçar Anticriação', {
      page: 111,
      img: P.linhagemRubra,
      extraTags: ['Tormenta'],
      description: '<p>O algoz trai tudo que Arton é, tornando-se de corpo e alma como os invasores. Seu tipo muda para monstro (lefeu) e você recebe todas as habilidades lefeu (Tormenta20, p. 315) — sua Insanidade da Tormenta causa perda de 1d6 PM para cada poder da distinção que você possui (atributo-chave Sabedoria).</p>',
      requisitos: 'General Rubro, 17º nível.'
    }),
    distPower(D, 'Ataque Corrupto', {
      page: 111,
      img: P.materiaVermelha,
      extraTags: ['Tormenta'],
      description: '<p>Os golpes do algoz carregam a Tormenta consigo. Seus ataques recebem o benefício de matéria vermelha (Tormenta20, p. 167), cumulativo com melhorias de material especial (incluindo a própria matéria vermelha), mas seus efeitos nocivos não o afetam. Para cada dois outros poderes da distinção que você possui, o dano extra causado por este poder aumenta em +1d6.</p>',
      requisitos: 'Treinado em Luta ou Pontaria, Lar Infernal.',
      effects: [
        effOn('Ataque Corrupto (+1d6 matéria vermelha)', P.materiaVermelha, 'Seus ataques recebem o dano extra de matéria vermelha (+1d6; aumenta em +1d6 para cada 2 outros poderes da distinção).', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '1d6' }
        ])
      ]
    }),
    distPower(D, 'Desprezo Profano', {
      page: 111,
      img: P.resistenciaMagia,
      extraTags: ['Tormenta'],
      description: '<p>Qualquer forma de magia é patética contra a Anticriação. Você recebe resistência a magia +1 para cada poder da distinção e pode lançar <em>Dissipar Magia</em>, substituindo o teste de Misticismo por Vontade. Esta não é uma habilidade mágica e provém de seu desprezo pela Criação (veja “Magias Simuladas”, p. 44).</p>',
      requisitos: 'Treinado em Vontade, Ataque Corrupto, não ser devoto (exceto de Aharadak).',
      effects: [
        effOff('Desprezo Profano (RM +1 por poder)', P.resistenciaMagia, 'Ative em testes de resistência contra efeitos mágicos (+1 para cada poder da distinção; ajuste conforme adquire poderes).', [
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '1' }
        ])
      ]
    }),
    distPower(D, 'General Rubro', {
      page: 111,
      img: P.essenciaAbissal,
      extraTags: ['Tormenta'],
      description: '<p>Os lefeu reconhecem o algoz como um deles. Lefeu de ND menor do que o seu nível são prestativos a você, enquanto criaturas tocadas pela Tormenta (lefou, pessoas com poderes da Tormenta, cultistas, devotos de Aharadak etc.) capazes de percebê-lo ficam enfeitiçadas (Vontade CD Sab +2 para cada poder da Tormenta evita). Além disso, se você já possuir um parceiro fornecido por outra habilidade, ele se torna também um parceiro aberrante iniciante (veja p. 66).</p>',
      requisitos: 'Desprezo Profano, 11º nível.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 3. Amazona (PDF pp. 114–116 | livro pp. 112–114)
// ---------------------------------------------------------------------------
function buildAmazona() {
  const D = 'Amazona';
  const M = 'Armadura das Amazonas';
  return [
    distSummary(D, {
      page: 114,
      img: P.tabardo,
      marcaNome: M,
      admissao: '<p>Disponível apenas para <strong>mulheres</strong> (independente de raça, origem ou de quando se descobriram mulheres). Há dois caminhos: nativas de uma nação amazona devem primeiro viver em exílio entre outras sociedades até adquirir experiências reais; ao retornar, enfrentam desafios das melhores guerreiras, ginetes e arqueiras e precisam relatar o que aprenderam após cada derrota. Forasteiras devem localizar uma nação amazona sozinhas com sua montaria, persistir quando tentarem despistá-la e suportar provações rigorosas sem equipamento sofisticado nem tocar os pés no chão. Por fim, ambas devem desafiar e vencer uma amazona e libertar uma mulher de uma situação de opressão.</p>'
    }),
    distMarca(D, M, {
      page: 114,
      img: P.autoconfianca,
      description: '<p>Orgulhosas, as amazonas vestem sua autoconfiança como uma verdadeira armadura. Se não estiver usando armadura pesada, você recebe +2 na Defesa.</p>',
      effects: [
        effOff('Armadura das Amazonas (+2 Defesa)', P.autoconfianca, 'Ative se não estiver usando armadura pesada (+2 na Defesa).', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    distPower(D, 'Predadora', {
      page: 114,
      execucao: 'move',
      custo: 2,
      img: P.marcaPresa,
      description: '<p>Improvise. Adapte. Supere. Você pode gastar uma ação de movimento e 2 PM para analisar um inimigo em alcance médio. Até o fim da cena, você recebe +1 em testes de perícia e rolagens de dano contra esse inimigo e outras criaturas do mesmo tipo. Para cada outro poder da distinção, você pode gastar +1 PM para aumentar esses bônus em +1.</p>',
      requisitos: 'Treinada em Sobrevivência.',
      effects: [
        effOff('Predadora (+1 perícias e dano)', P.marcaPresa, 'Ative contra o inimigo analisado e criaturas do mesmo tipo (+1 base; ajuste conforme PM extras gastos).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '1' },
          { key: 'system.modificadores.dano.geral', mode: 2, value: '1' }
        ])
      ]
    }),
    distPower(D, 'Arquearia Montada', {
      page: 114,
      img: ICONS.arcoCurto,
      description: '<p>A morte é uma amazona montada. Enquanto está montada, você pode aplicar quaisquer bônus em testes de ataque e rolagens de dano fornecidos pela montaria em seus ataques à distância.</p>',
      requisitos: 'Bênção de Hippion.'
    }),
    distPower(D, 'Bênção de Hippion', {
      page: 114,
      img: ICONS.animal,
      description: '<p>Que o Trono das Rainhas Guerreiras sempre a acompanhe. Você recebe um cavalo de guerra parceiro veterano. Caso já possua uma montaria fornecida por outra habilidade, em vez disso essa montaria fornece +2 em sua Destreza. Você e sua montaria possuem um vínculo emocional, sendo sempre capazes de entender um ao outro (não é preciso fazer testes de Adestramento). Caso perca sua montaria, você pode treinar outra com uma semana de trabalho.</p>',
      requisitos: 'Ginete, Predadora.',
      effects: [
        effOff('Bênção de Hippion (+2 Destreza)', ICONS.animal, 'Ative se já possuía uma montaria de outra habilidade (fornece +2 em Destreza).', [
          { key: 'system.atributos.des.bonus', mode: 2, value: '2' }
        ])
      ]
    }),
    distPower(D, 'Estilo da Amazona', {
      page: 114,
      execucao: 'free',
      custo: 2,
      img: ICONS.azagaia,
      description: '<p>A amazona é uma guerreira rápida, versátil e letal. Uma vez por rodada, quando faz um ataque corpo a corpo, se uma de suas mãos estiver livre ou empunhando um escudo leve, você pode gastar 2 PM para fazer um ataque adicional com uma arma de arremesso com essa mão.</p>',
      requisitos: 'Estilo de Arremesso, Predadora.'
    }),
    distPower(D, 'Nunca Ceder', {
      page: 114,
      execucao: 'reaction',
      custo: 2,
      img: P.resoluto,
      description: '<p>Amazonas não se dobram às ferramentas dos opressores. Quando falha em um teste de resistência contra um efeito de um inimigo, você pode gastar 2 PM para repetir esse teste, com um bônus igual ao total de poderes da distinção que você possui. Você só pode usar este poder uma vez por efeito.</p>',
      requisitos: 'Estilo da Amazona.',
      effects: [
        effOff('Nunca Ceder (+1 por poder ao repetir resistência)', P.resoluto, 'Ative ao repetir um teste de resistência falho (+bônus igual ao total de poderes da distinção; ajuste o valor).', [
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '1' }
        ])
      ]
    }),
    distPower(D, 'Rainha Amazona', {
      page: 114,
      img: ICONS.coroa,
      description: '<p>A amazona se torna uma campeã de sua causa — uma inspiração para suas irmãs e um pesadelo para seus inimigos. Você recebe +1 em Carisma e, quando usa <em>Predadora</em>, aplica o bônus recebido como RD contra criaturas desse tipo.</p>',
      requisitos: 'Arquearia Montada, Nunca Ceder, ter realizado um grande feito ou missão em nome das amazonas.',
      effects: [
        effOn('Rainha Amazona (+1 Carisma)', ICONS.coroa, 'Você recebe +1 em Carisma.', [
          { key: 'system.atributos.car.bonus', mode: 2, value: '1' }
        ]),
        effOff('Rainha Amazona (RD por Predadora)', ICONS.coroa, 'Ative contra criaturas do tipo analisado por Predadora (RD igual ao bônus de Predadora; ajuste o valor).', [
          { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '1' }
        ])
      ]
    })
  ];
}

// ---------------------------------------------------------------------------
// 4. Armadilheiro Mestre (PDF pp. 117–119 | livro pp. 115–117)
// ---------------------------------------------------------------------------
function buildArmadilheiroMestre() {
  const D = 'Armadilheiro Mestre';
  const M = 'Armadilheiro Experiente';
  return [
    distSummary(D, {
      page: 116,
      img: P.arpeu,
      marcaNome: M,
      admissao: '<p>O candidato deve obter conhecimentos especializados sobre fabricação de armadilhas com um mentor veterano ou em bibliotecas restritas (frequentemente ligadas a guildas de ladrões). Depois, deve invadir uma masmorra grande (mais de um dia de exploração) e encontrar e desarmar <em>sozinho</em> todas as armadilhas usando apenas seu conhecimento (sem magia, força bruta ou apenas disparando-as). Por fim, deve preparar uma área com ao menos dez armadilhas e atrair cinco vítimas reais (não aliados) para que sejam mortas, capturadas ou afugentadas por elas.</p>',
      extras: '<h3>Combinando Armadilhas</h3><p>Armadilhas fabricadas por outras habilidades (como os poderes de Armadilha do caçador) também são afetadas pelos poderes de armadilheiro mestre, e vice-versa.</p>'
        + '<h3>Armadilhas de Armadilheiro</h3>'
        + '<ul>'
        + '<li><strong>Atordoante:</strong> 4d8 dano de impacto e atordoada por 1 rodada (Fort CD Int evita a condição; máx. 1x/cena por criatura).</li>'
        + '<li><strong>Barril de Óleo:</strong> criaturas na área ficam vulneráveis a fogo até se limparem (ação completa).</li>'
        + '<li><strong>Buraco Portátil:</strong> fosso de 6m causa 4d6 dano de impacto (Atletismo CD 20 para escalar, Ref CD Int evita e move para fora).</li>'
        + '<li><strong>Constrangedora:</strong> piche e penas; vítima fica pasma por 1 rodada e frustrada (Von CD Int evita pasmo; máx. 1x/cena por criatura).</li>'
        + '<li><strong>Fumaça:</strong> nuvem até o fim da cena; camuflagem leve até 1,5m e camuflagem total a partir de 3m.</li>'
        + '<li><strong>Luz:</strong> cegas por 1d4 rodadas e depois ofuscadas (Ref CD Int evita cego).</li>'
        + '<li><strong>Mola:</strong> empurrada 9m para longe do centro e caída (Ref CD Int evita empurrão). Colisão com obstáculo causa 2d6 dano de impacto.</li>'
        + '<li><strong>Mina:</strong> 4d6 dano de impacto e empurrada 3m para longe do centro (Ref CD Int reduz à metade e evita empurrão).</li>'
        + '<li><strong>Substância Enervante:</strong> impede ações que exijam calma ou concentração (como lançar magias) até se limpar (ação padrão).</li>'
        + '</ul>'
    }),
    distMarca(D, M, {
      page: 116,
      img: P.olhosCostas,
      description: '<p>Você recebe +2 em testes de perícia relacionados a armadilhas, incluindo testes para encontrar, desarmar e resistir a seus efeitos. Além disso, sempre que desarma uma armadilha que não seja sua, você recupera 1 PM.</p>',
      effects: [
        effOff('Armadilheiro Experiente (+2 armadilhas)', P.olhosCostas, 'Ative em testes de perícia relacionados a armadilhas (encontrar, desarmar, resistir).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    distPower(D, 'Armadilha Instantânea', {
      page: 117,
      img: P.engenhoca,
      description: '<p>Combinando o ambiente e seus próprios mecanismos, o armadilheiro produz armadilhas em um piscar de olhos. Escolha duas armadilhas entre as de armadilheiro e as de caçador. Uma vez feita, essa escolha não pode ser mudada. Você pode preparar as armadilhas escolhidas conforme as regras de Armadilhas (Tormenta20, p. 51), mas não precisa estar em um ambiente propício (porque usa seus próprios materiais) e pode usar Inteligência como atributo-chave da CD para encontrar, desarmar e evitar essas armadilhas. A cada novo poder da distinção, você pode escolher uma nova armadilha.</p>',
      requisitos: 'Treinado em Ladinagem e Ofício (artesão).'
    }),
    distPower(D, 'Armadilha Distante', {
      page: 117,
      execucao: 'free',
      custo: 1,
      img: P.corda,
      description: '<p>Se o alvo não vem até a armadilha, a armadilha vai até o alvo. Quando prepara uma armadilha, você pode gastar 1 PM para preparar essa armadilha em qualquer espaço desocupado em alcance curto.</p>',
      requisitos: 'Des 1, Armadilha Instantânea.'
    }),
    distPower(D, 'Armadilha Furtiva', {
      page: 117,
      img: ICONS.furtivo,
      description: '<p>O armadilheiro prepara surpresas particularmente letais. A CD para encontrar, desarmar e resistir às suas armadilhas aumenta em +5 e você adiciona o dano de seu Ataque Furtivo ao dano que elas causam. Este poder não funciona contra criaturas que não fiquem desprevenidas ou surpreendidas.</p>',
      requisitos: 'Armadilha Instantânea, Ataque Furtivo.',
      effects: [
        effOff('Armadilha Furtiva (+5 CD de armadilhas)', ICONS.furtivo, 'Ative ao calcular a CD para encontrar, desarmar e resistir às suas armadilhas (+5 na CD).', [
          { key: 'system.attributes.cd', mode: 2, value: '5' }
        ])
      ]
    }),
    distPower(D, 'Armadilha Recarregável', {
      page: 117,
      execucao: 'reaction',
      custo: 1,
      img: P.bomba,
      description: '<p>As armadilhas do armadilheiro continuam perigosas mesmo após serem disparadas. Quando uma de suas armadilhas em alcance médio é disparada, você pode gastar 1 PM. Se fizer isso, a armadilha é rearmada automaticamente no início do seu próximo turno.</p>',
      requisitos: 'Armadilha Instantânea.'
    }),
    distPower(D, 'Aumentar Complexidade', {
      page: 117,
      img: P.bombaFumaca,
      description: '<p>Mais complexas, mais engenhosas, mais perigosas, mais mortais. Você soma sua Inteligência no dano e na CD de suas armadilhas (cumulativo) e elas passam a ocupar uma área de 4,5m de lado. Além disso, se você estiver em alcance médio de uma de suas armadilhas, pode dispará-la como uma ação livre.</p>',
      requisitos: 'Armadilha Instantânea.',
      effects: [
        effOff('Aumentar Complexidade (+Int CD de armadilhas)', P.bombaFumaca, 'Ative ao calcular a CD das suas armadilhas (soma Inteligência cumulativamente).', [
          { key: 'system.attributes.cd', mode: 2, value: '@int' }
        ])
      ]
    }),
    distPower(D, 'Tripla Ameaça', {
      page: 117,
      execucao: 'special',
      custo: 10,
      img: P.pocaoGranada,
      description: '<p>Mas e se pudesse ser mais…? Você pode gastar 10 PM para preparar até 3 armadilhas ao mesmo tempo. Cada uma aparece em um ponto diferente em alcance curto.</p>',
      requisitos: 'Aumentar Complexidade.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 5. Arqueiro de Lenórienn (PDF pp. 120–122 | livro pp. 118–120)
// ---------------------------------------------------------------------------
function buildArqueiroDeLenorienn() {
  const D = 'Arqueiro de Lenórienn';
  const M = 'O Arco Arcano';
  return [
    distSummary(D, {
      page: 120,
      img: P.arcoJuramento,
      marcaNome: M,
      admissao: '<p>O candidato deve atrair a atenção de um mentor arqueiro de Lenórienn, provando aptidão em arquearia e magia arcana e respeito pelos valores élficos (goblinoides não são aceitos). A etapa inicial é a <em>Provação das Três Setas</em>: com apenas um arco e duas flechas e sem se deslocar, atingir três vezes um alvo distante (alguns mentores exigem também provas de arco, magia e ambos). Em seguida, deve passar uma estação inteira em isolamento completo treinando com o mentor sem nenhuma interrupção. Por fim, deve cumprir um último desafio único em serviço ao povo élfico.</p>'
    }),
    distMarca(D, M, {
      page: 120,
      img: P.arcoPoder,
      description: '<p>A conquista do título de arqueiro de Lenórienn é marcada pela transformação da arma do candidato em um arco arcano. Seu arco se transforma em um arco arcano. Além de seus benefícios normais, ele conta como um item esotérico de um tipo a sua escolha e pode receber melhorias e encantos tanto de armas quanto de esotéricos (respeitando os limites normais). Se receber um desses benefícios que se aplique tanto a armas quanto a esotéricos, você deve escolher a qual dos dois ele será aplicado. Se perder seu arco arcano, você pode transformar outro com um ritual que dura 1 dia e consome T$ 100 em componentes.</p>',
      effects: [
        effOff('O Arco Arcano (Arco conta como esotérico)', P.arcoPoder, 'Seu arco conta como item esotérico de um tipo à escolha e aceita melhorias/encantos de armas e esotéricos.', [])
      ]
    }),
    distPower(D, 'Energizar Arco', {
      page: 120,
      img: P.armaMagica,
      magico: true,
      description: '<p>A primeira técnica aprendida pelo arqueiro de Lenórienn é entrelaçar sua magia com sua arma. Você aprende a magia <em>Arma Mágica</em> e pode lançá-la em seu arco arcano como uma ação de movimento (em vez de uma ação padrão). Se aprender novamente essa magia, seu custo diminui em –1 PM.</p>',
      requisitos: 'Treinado em Misticismo e Pontaria, habilidade de classe Magias, Foco em Arma (qualquer arco).'
    }),
    distPower(D, 'Chuva de Flechas', {
      page: 120,
      execucao: 'action',
      custo: 2,
      img: ICONS.arcoLongo,
      magico: true,
      description: '<p>Combinando magia e arco, o arqueiro de Lenórienn cobre seus inimigos com flechas mortais. Você pode gastar uma ação padrão e 2 PM para multiplicar seu disparo. Faça um ataque à distância com seu arco e compare-o com a Defesa de um número de inimigos a sua escolha, no alcance do arco, limitado por seu atributo-chave para magias arcanas. Então faça uma única rolagem de dano e aplique-a a cada inimigo atingido. Você gasta apenas uma munição.</p>',
      requisitos: 'Energizar Arco, lançar magias arcanas de 3º círculo.'
    }),
    distPower(D, 'Encantar Flechas', {
      page: 120,
      img: P.bracadeirasArqueiro,
      magico: true,
      description: '<p>O arqueiro de Lenórienn aprende a usar sua magia para criar flechas encantadas. Você recebe 20 flechas mágicas menores a sua escolha e passa a poder fabricar flechas mágicas menores. Se tiver acesso a magias arcanas de 3º círculo, você pode fabricar flechas mágicas médias e, se tiver acesso a magias arcanas de 4º círculo, pode fabricar flechas maiores. Se você disparar todo o pacote de flechas, a energia mística imbuída nelas volta para você e você recupera os PM sacrificados para fabricá-las.</p>',
      requisitos: 'Treinado em Ofício (armeiro), Energizar Arco, lançar magias arcanas de 2º círculo.'
    }),
    distPower(D, 'Flecha da Morte', {
      page: 120,
      img: ICONS.flechas,
      magico: true,
      description: '<p>Tendo superado todos os tipos de inimigos, o arqueiro de Lenórienn aprende a infundir a essência da morte em suas flechas. Você pode gastar 1 dia e T$ 100 para criar uma flecha mágica chamada flecha da morte. Ela causa 1 dado extra de dano, fornece +2 na margem de ameaça e, se for usada em conjunto com <em>Flecha de Toque</em> ou <em>Flecha Explosiva</em>, aumenta a CD para resistir às magias em +2. Para cada dois outros poderes da distinção que você possui, esses bônus e a quantidade de dados extras de dano aumentam em +1. Você pode ter um máximo de flechas da morte igual ao total de poderes da distinção que possui (se criar uma além do seu limite, a flecha mais antiga perde seu poder).</p>',
      requisitos: 'Encantar Flechas, deve ter feito um acerto crítico com um arco em uma criatura de cada tipo (Tormenta20, p. 284).',
      effects: [
        effOff('Flecha da Morte (+2 CD de magia)', ICONS.flechas, 'Ative ao disparar uma flecha da morte com Flecha de Toque ou Flecha Explosiva (+2 na CD base; +1 para cada 2 outros poderes da distinção).', [
          { key: 'system.attributes.cd', mode: 2, value: '2' }
        ])
      ]
    }),
    distPower(D, 'Flecha de Toque', {
      page: 120,
      img: P.setaInfalivel,
      magico: true,
      description: '<p>Com um sussurro mágico, o arqueiro faz sua flecha transportar uma de suas magias. Quando lança uma magia que permite fazer um ataque corpo a corpo como parte de sua execução (como <em>Infligir Ferimentos</em> ou <em>Toque Chocante</em> aprimoradas), você pode substituir esse ataque por um ataque à distância com seu arco arcano.</p>',
      requisitos: 'Energizar Arco.'
    }),
    distPower(D, 'Flecha Explosiva', {
      page: 120,
      execucao: 'free',
      custo: 2,
      img: P.explosaoChamas,
      magico: true,
      description: '<p>Aprofundando seu treinamento, o arqueiro de Lenórienn aprende a lançar magias mais potentes com suas flechas. Suas magias de área recebem um novo aprimoramento. <strong>+2 PM:</strong> como parte da execução da magia, você faz um ataque à distância com seu arco arcano contra uma criatura ou objeto. Se acertar, causa o dano do ataque e o efeito da magia (o centro desse efeito é o alvo atingido).</p>',
      requisitos: 'Flecha de Toque.'
    }),
    distPower(D, 'Flecha Fantasma', {
      page: 120,
      execucao: 'free',
      custo: 2,
      img: P.formaEterea,
      magico: true,
      description: '<p>Com um sussurro arcano, o arqueiro faz com que sua flecha alterne entre os Planos. Quando faz um ataque com arco, você pode gastar 2 PM para transformar sua flecha em uma munição etérea. Uma flecha etérea fornece +5 no teste de ataque e ignora cobertura leve e 20 pontos da redução de dano do alvo.</p>',
      requisitos: 'Energizar Arco, Forma Etérea.',
      effects: [
        effOff('Flecha Fantasma (+5 ataque à distância)', P.formaEterea, 'Ative ao disparar uma flecha etérea (+5 no teste de ataque; ignora cobertura leve e 20 de RD).', [
          { key: 'system.modificadores.ataque.ad', mode: 2, value: '5' }
        ])
      ]
    })
  ];
}

// ---------------------------------------------------------------------------
// 6. Bruxo da Tormenta (PDF pp. 123–125 | livro pp. 121–123)
// ---------------------------------------------------------------------------
function buildBruxoDaTormenta() {
  const D = 'Bruxo da Tormenta';
  const M = 'Insanidade Controlada';
  return [
    distSummary(D, {
      page: 123,
      img: P.caminhoBruxo,
      marcaNome: M,
      admissao: '<p>O candidato deve ser aceito em um centro de ensino arcano avançado capaz de lidar com a Tempestade Rubra (como a Academia Arcana), comprovando que não é um cultista infiltrado nem espião lefeu. Após estudar aulas, livros, espécimes lefeu e amostras de matéria vermelha junto a orientadores, deve realizar uma pesquisa independente com contato direto com os lefeu (entrar em uma área de Tormenta, invadir um culto etc.), descobrir algo inédito sobre eles e defender um tratado acadêmico perante uma banca de professores.</p>',
      extras: '<h3>Pontos de Insanidade (PI)</h3><p>Você possui um limite de pontos de insanidade igual a <strong>5 vezes seu total de poderes da Tormenta</strong>. Quando usa seus poderes de bruxo da Tormenta, pode receber PI para fortalecer seus efeitos. Se seu total de PI ultrapassar metade do limite, você fica <em>frustrado</em>; se alcançar o limite, fica <em>alquebrado</em> e <em>esmorecido</em> (não pode receber mais PI que seu limite). Pontos de insanidade são removidos por descanso, à taxa de 1 PI por nível, modificado pelas condições do descanso.</p>'
    }),
    distMarca(D, M, {
      page: 123,
      img: P.deflagracaoMana,
      description: '<p>Um bruxo da Tormenta já testemunhou numerosas atrocidades lefeu. Quando lança uma magia, você pode receber uma quantidade de pontos de insanidade (veja o resumo da distinção) limitada pelo círculo da magia. Cada PI recebido dessa forma paga 1 PM do custo da magia.</p>',
      effects: [
        effOff('Insanidade Controlada (PI paga 1 PM/ponto)', P.deflagracaoMana, 'Ao lançar magia, receba PI (até o círculo da magia) para pagar 1 PM por PI recebido.', [])
      ]
    }),
    distPower(D, 'Conjuração Insana', {
      page: 123,
      img: P.sussurrosInsanos,
      description: '<p>O bruxo da Tormenta alimenta suas magias com seus próprios demônios. Quando lança uma magia, você pode receber uma quantidade de pontos de insanidade, limitada pelo total de poderes da distinção que você possui. Se fizer isso, a CD dessa magia aumenta em +1 por PI recebido.</p>',
      requisitos: 'Int 2, Caminho do Arcanista (Mago ou Bruxo), um poder da Tormenta.',
      effects: [
        effOff('Conjuração Insana (+1 CD por PI)', P.sussurrosInsanos, 'Ative ao gastar PI para aumentar a CD de uma magia (+1 por PI recebido; ajuste o valor).', [
          { key: 'system.attributes.cd', mode: 2, value: '1' }
        ])
      ]
    }),
    distPower(D, 'Corromper Magia', {
      page: 123,
      img: P.enxameRubro,
      description: '<p>A corrupção empregada pelo bruxo da Tormenta se espalha através de suas magias. Quando lança uma magia de dano, você pode receber uma quantidade de pontos de insanidade limitada pelo total de poderes da distinção que você possui. Se fizer isso, para cada PI recebido, a magia causa +1d6 pontos de dano de essência.</p>',
      requisitos: 'Magia Antiaberrante, Resistência à Tormenta.',
      effects: [
        effOff('Corromper Magia (+1d6 dano mágico por PI)', P.enxameRubro, 'Ative ao gastar PI em magia de dano (+1d6 pontos de dano de essência por PI recebido; ajuste a fórmula).', [
          { key: 'system.modificadores.dano.mag', mode: 2, value: '1d6' }
        ])
      ]
    }),
    distPower(D, 'Escudo Rubro', {
      page: 123,
      execucao: 'reaction',
      custo: 0,
      img: P.campoForca,
      description: '<p>O bruxo da Tormenta usa sua loucura como uma armadura. Quando faz um teste de resistência ou sofre dano, você pode receber uma quantidade de pontos de insanidade limitada pelo total de poderes da distinção que possui. Se fizer isso, para cada PI recebido você recebe +2 nesse teste de resistência ou 5 pontos de RD contra esse dano. Esses benefícios são dobrados contra efeitos da Tormenta, de suas criaturas e de devotos de Aharadak.</p>',
      requisitos: 'Resistência à Tormenta.',
      effects: [
        effOff('Escudo Rubro (+2 resistência por PI)', P.campoForca, 'Ative ao receber PI em um teste de resistência (+2 por PI; dobrado contra Tormenta/lefeu/Aharadak).', [
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '2' }
        ]),
        effOff('Escudo Rubro (RD 5 por PI)', P.campoForca, 'Ative ao receber PI contra dano (RD 5 por PI; dobrado contra Tormenta/lefeu/Aharadak).', [
          { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5' }
        ])
      ]
    }),
    distPower(D, 'Magia Antiaberrante', {
      page: 123,
      img: P.dissiparMagia,
      description: '<p>Um bruxo da Tormenta conjura magias mais efetivas contra seres antinaturais. Quando lança uma magia, você pode receber uma quantidade de pontos de insanidade igual ao círculo dela. Se fizer isso, ela ignora 10 pontos da RD dos alvos e, se algum deles for lefeu, ignora também suas imunidades.</p>',
      requisitos: 'Conjuração Insana.'
    }),
    distPower(D, 'Resistência à Tormenta', {
      page: 123,
      img: P.resistenciaEnergia,
      description: '<p>O relâmpago de sangue cai dos céus, mas o bárbaro não parece ter sido afetado. Você aprende e pode lançar <em>Resistência a Energia</em>. Caso aprenda novamente essa magia, seu custo diminui em –1 PM. Além disso, ela recebe o seguinte aprimoramento. <strong>+2 PM:</strong> o alvo é protegido de certos efeitos de áreas de Tormenta e templos de Aharadak (Ameaças de Arton, p. 60). Ao entrar nesses locais, ele não fica frustrado, seus itens mágicos encantados não perdem encantos e ele recebe +5 em testes de resistência contra Fenômenos Rubros (Ameaças de Arton, p. 360).</p>',
      requisitos: 'Conjuração Insana.',
      effects: [
        effOff('Resistência à Tormenta (+5 vs. Fenômenos Rubros)', P.resistenciaEnergia, 'Ative sob efeito do aprimoramento +2 PM de Resistência a Energia em testes contra Fenômenos Rubros.', [
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '5' }
        ])
      ]
    })
  ];
}

// ---------------------------------------------------------------------------
// 7. Caçador de Cabeças (PDF pp. 126–128 | livro pp. 124–126)
// ---------------------------------------------------------------------------
function buildCacadorDeCabecas() {
  const D = 'Caçador de Cabeças';
  const M = 'Terror de Lamnor';
  return [
    distSummary(D, {
      page: 126,
      img: P.concedGoblinoides,
      marcaNome: M,
      admissao: '<p>Apenas <strong>duyshidakk</strong> (nascidos entre esse povo ou aceitos por sacrifício em prol deles) podem ser caçadores de cabeças. O candidato deve localizar um mestre caçador de cabeças e provar que seu treinamento contribuirá para a criação do Mundo Como Deve Ser. Segue-se um longo período isolado nas florestas de Lamnor. Quando o próprio candidato julgar estar pronto, passa por três testes sem segunda chance: fabricar um “truque” (bomba de fumaça, veneno, armadilha etc.), permanecer oculto de seu mestre por um dia inteiro e assassinar um alvo designado, trazendo sua cabeça como prova.</p>'
    }),
    distMarca(D, M, {
      page: 126,
      img: P.mantoCamuflado,
      description: '<p>No continente bestial, o silêncio assusta mais que qualquer rugido. Você recebe +2 em Furtividade e +2 na margem de ameaça de ataques contra criaturas desprevenidas.</p>',
      effects: [
        effOn('Terror de Lamnor (+2 Furtividade)', P.mantoCamuflado, 'Você recebe +2 em Furtividade (+2 na margem de ameaça contra criaturas desprevenidas).', [
          { key: 'system.pericias.furt.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    distPower(D, 'Predador Alfa', {
      page: 126,
      execucao: 'move',
      custo: 2,
      img: P.bote,
      description: '<p>O caçador de cabeças se move tão silenciosamente que parece se teleportar. Uma vez por rodada, você pode gastar uma ação de movimento e 2 PM para fazer um teste de Furtividade oposto à Percepção de uma criatura em alcance curto. Se vencer o teste, você “surge” adjacente ao alvo e é considerado invisível contra ele até o início do seu próximo turno. Esta habilidade exige liberdade de movimentos; você não pode usá-la se estiver de armadura pesada ou na condição imóvel.</p>',
      requisitos: 'Treinado em Furtividade, Lobo Solitário, ser duyshidakk.'
    }),
    distPower(D, 'Arsenal do Caçador', {
      page: 126,
      img: P.fogoAlquimico,
      description: '<p>Além de furtividade, o caçador de cabeças emprega uma variedade de itens alquímicos. Você soma sua Sabedoria na CD e nas rolagens de dano (ou de perda de vida) dos preparados alquímicos e venenos que usa, e o alcance em que pode arremessá-los aumenta em uma categoria (de curto para médio e de médio para longo). Além disso, se o item exigir uma ação de movimento para ser preparado (como acender o pavio de uma bomba ou aplicar um veneno em sua arma), você pode fazer isso como uma ação livre.</p>',
      requisitos: 'Predador Alfa, Saque Rápido.',
      effects: [
        effOff('Arsenal do Caçador (+Sab CD de alquímicos/venenos)', P.fogoAlquimico, 'Ative ao calcular CD e dano de preparados alquímicos e venenos (soma Sabedoria).', [
          { key: 'system.attributes.cd', mode: 2, value: '@sab' }
        ])
      ]
    }),
    distPower(D, 'Camuflagem do Caçador', {
      page: 126,
      img: P.camuflagemIlusoria,
      description: '<p>Quando está oculto, o caçador de cabeças é capaz de apagar completamente sua presença. Quando você está sob camuflagem, seus inimigos aplicam a chance de erro por camuflagem a qualquer efeito contra você (não apenas ataques).</p>',
      requisitos: 'Camuflagem, Predador Alfa.'
    }),
    distPower(D, 'Exterminar Presa', {
      page: 126,
      img: P.adagaAberrante,
      description: '<p>Quando alcança seu alvo, o caçador de cabeças não oferece segundas chances. Quando usa <em>Marca da Presa</em>, para cada poder da distinção você recebe 1 PM temporário que só pode ser usado contra a criatura marcada. Além disso, se fizer um acerto crítico contra essa criatura, seu dano adicional por Marca da Presa também é multiplicado.</p>',
      requisitos: 'Espreitar, Predador Alfa.',
      effects: [
        effOff('Exterminar Presa (+1 PM temp por poder)', P.adagaAberrante, 'Ative ao usar Marca da Presa (+1 PM temporário por poder da distinção, usável apenas contra a criatura marcada).', [
          { key: 'system.attributes.pm.temp', mode: 2, value: '1' }
        ])
      ]
    }),
    distPower(D, 'Sentidos de Caçada', {
      page: 126,
      img: ICONS.visao,
      description: '<p>O caçador de cabeças aprende a não depender dos sentidos para abater sua presa. Você enxerga perfeitamente no escuro, incluindo escuridão mágica, e ignora camuflagem por fumaça ou névoa.</p>',
      requisitos: 'Predador Alfa, Sentidos Aguçados.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 8. Caçador de Dragões (PDF pp. 129–131 | livro pp. 127–129)
// ---------------------------------------------------------------------------
function buildCacadorDeDragoes() {
  const D = 'Caçador de Dragões';
  const M = 'Escama da Honra';
  return [
    distSummary(D, {
      page: 129,
      img: P.concedDragoes,
      marcaNome: M,
      admissao: '<p>O candidato deve ingressar em uma organização de caçadores de dragões (como as Lanças de Sckharshantallas, os Escamas Vivas ou o Bando da Lança Rubra), cumprindo seus testes de aptidão, juramentos e cerca de seis meses de treinamento. Como teste final, deve localizar um dragão específico aprovado pela organização, estudar seu covil, hábitos e fraquezas, elaborar um plano de ataque e matá-lo liderando a caçada (pode ter aliados seguindo seu plano), trazendo um troféu (cabeça, chifres, couro etc.) para a organização.</p>'
    }),
    distMarca(D, M, {
      page: 129,
      img: P.denteDragao,
      description: '<p>Como símbolo de sua iniciação, cada caçador de dragões ostenta um amuleto feito de uma escama do primeiro dragão que derrotou. Você recebe um amuleto de escama da honra, um item de vestuário que não ocupa espaço nem conta em seu limite de itens vestidos. Enquanto estiver usando esse amuleto, uma vez por rodada, quando causa dano com um ataque corpo a corpo, você pode causar +1d6 pontos de dano de um tipo escolhido entre os dos sopros dos dragões que você já derrotou. Se perder seu amuleto, você pode confeccionar outro em um processo que demora 1 dia e exige uma escama de um dragão que você tenha matado há menos de 30 dias.</p>',
      effects: [
        effOff('Escama da Honra (+1d6 dano elemental corpo a corpo)', P.denteDragao, 'Ative uma vez por rodada ao causar dano corpo a corpo usando o amuleto (tipo de sopro de dragão já derrotado).', [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1d6' }
        ])
      ]
    }),
    distPower(D, 'Destemor Inflamado', {
      page: 129,
      img: P.bravuraFinal,
      description: '<p>A presença de um dragão é suficiente para destruir a coragem de muitos, mas não de um caçador de dragões. Você é imune a medo (exceto fobias raciais). Além disso, quando um inimigo usa um efeito de medo contra você, você recebe +2 em testes de perícia e rolagens de dano até o fim da cena. Para cada dois outros poderes da distinção que você possuir, esse bônus aumenta em +1.</p>',
      requisitos: 'Treinado em Vontade.',
      effects: [
        effOff('Destemor Inflamado (+2 perícias e dano)', P.bravuraFinal, 'Ative até o fim da cena após um inimigo usar efeito de medo contra você (+2 base; +1 para cada 2 outros poderes da distinção).', [
          { key: 'system.modificadores.pericias.geral', mode: 2, value: '2' },
          { key: 'system.modificadores.dano.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    distPower(D, 'Alçar aos Céus', {
      page: 129,
      execucao: 'full',
      custo: 2,
      img: P.lancaMontada,
      description: '<p>O caçador pega impulso, dando um salto impressionante para reduzir a distância até seu alvo, acertando-o com um ataque fulminante. Você pode gastar 2 PM e uma ação completa para fazer uma investida saltando sobre uma criatura em alcance médio. Esse ataque causa um dado extra de dano, mais um dado extra para cada dois outros poderes da distinção. Se o alvo for um dragão, esses dados extras são dobrados. Após o ataque, você aterrissa em um espaço desocupado adjacente à criatura. Se a criatura for maior que você, você pode aterrissar sobre ela (nas costas, no dorso etc.) enquanto faz o ataque.</p>',
      requisitos: 'Treinado em Atletismo, Destemor Inflamado.'
    }),
    distPower(D, 'Danificar as Asas', {
      page: 129,
      execucao: 'free',
      custo: 2,
      img: ICONS.derrubar,
      description: '<p>Com um ataque certeiro, o caçador de dragões atrapalha os movimentos do dragão. Quando você faz um ataque, pode gastar 2 PM para machucar as asas ou outro membro locomotor do alvo. Se você acertar o ataque, o alvo fica caído e lento (Fort CD For ou Des reduz para lento por 1 rodada e a criatura não pode mais ser afetada por este poder nessa cena). Para cada poder da distinção, a CD aumenta em +1. Esse aumento é dobrado contra dragões.</p>',
      requisitos: 'Destemor Inflamado.'
    }),
    distPower(D, 'Entortar Escamas', {
      page: 129,
      img: P.golpeViolento,
      description: '<p>O caçador sabe enfraquecer aos poucos sua presa dracônica. Quando faz um acerto crítico, você enfraquece as defesas do alvo. Até o fim da cena, a criatura sofre –2 na Defesa e sua redução de dano diminui em –5. Se você tiver cinco poderes da distinção, em vez disso a criatura sofre –5 na Defesa e sua redução de dano diminui em –10.</p>',
      requisitos: 'Destemor Inflamado, outro poder da distinção.'
    }),
    distPower(D, 'Evasão do Caçador', {
      page: 129,
      img: P.evasaoAprimorada,
      description: '<p>O caçador de dragões sabe o momento exato em que deve se esquivar. Quando sofre um efeito que permite um teste de Reflexos para reduzir o dano à metade, você não sofre dano nenhum se passar e sofre apenas metade do dano se falhar. Além disso, uma vez por rodada, quando passa em um teste de Reflexos, você pode percorrer até metade do seu deslocamento. Esta habilidade exige liberdade de movimentos; você não pode usá-la se estiver na condição imóvel.</p>',
      requisitos: 'Treinado em Reflexos, Destemor Inflamado.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 9. Campeão de Dojo (PDF pp. 132–134 | livro pp. 130–132)
// ---------------------------------------------------------------------------
function buildCampeaoDeDojo() {
  const D = 'Campeão de Dojo';
  const M = 'Foco Marcial';
  return [
    distSummary(D, {
      page: 132,
      img: P.concedSamurai,
      marcaNome: M,
      admissao: '<p>O candidato deve ter treinado em um dojo tradicional tamuraniano durante boa parte de sua vida, sem se desviar do estilo nem aprender técnicas alheias, visitando regularmente o dojo e o mestre até atingir a graduação máxima. Então deve desafiar e vencer, em um único dia com breves pausas, todos os alunos graduados de nível comparável (relatando ao mestre o que aprendeu após cada luta), o próprio mestre e o campeão atual, caso exista. O título deve ser defendido sempre que desafiado.</p>'
    }),
    distMarca(D, M, {
      page: 132,
      execucao: 'move',
      custo: 0,
      img: P.faixasPugilista,
      description: '<p>O campeão de dojo aprende a concentrar sua mente em um único ataque. Você pode gastar uma ação de movimento para receber +1d8 na rolagem de dano de seu próximo ataque desarmado feito nessa rodada.</p>',
      effects: [
        effOff('Foco Marcial (+1d8 dano desarmado)', P.faixasPugilista, 'Ative após gastar uma ação de movimento (+1d8 no próximo ataque desarmado nessa rodada).', [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1d8' }
        ])
      ]
    }),
    distPower(D, 'Golpe Concentrado', {
      page: 132,
      execucao: 'move',
      custo: 2,
      img: P.briga,
      description: '<p>A primeira técnica dominada pelo campeão é canalizar sua energia em seus golpes. Você pode gastar uma ação de movimento e 2 PM para se concentrar em seus golpes. Quando faz isso, até o fim da cena você recebe +1d8 em suas rolagens de dano desarmado.</p>',
      requisitos: 'Sab 2, Briga.',
      effects: [
        effOff('Golpe Concentrado (+1d8 dano desarmado)', P.briga, 'Ative até o fim da cena ao gastar ação de movimento e 2 PM (+1d8 em rolagens de dano desarmado).', [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1d8' }
        ])
      ]
    }),
    distPower(D, 'Caminho da Mão Armada', {
      page: 132,
      img: ICONS.bordao,
      description: '<p>O treinamento de um campeão por vezes envolve dominar as armas tradicionais de seu dojo. Escolha três armas corpo a corpo com as quais tenha proficiência. Para você, essas armas contam como ataques desarmados para efeitos que interagem com eles de qualquer forma e, quando ataca com uma delas, você pode usar o dano básico da arma ou seu dano desarmado, o que for melhor.</p>',
      requisitos: 'Golpe Concentrado.'
    }),
    distPower(D, 'Caminhar do Dragão', {
      page: 132,
      execucao: 'free',
      custo: 1,
      img: P.primorAtletico,
      description: '<p>O treinamento do campeão de dojo torna seus passos mais leves que o ar. Você recebe +5 em Atletismo e pode gastar 1 PM para “correr no ar” por 1 rodada, como se tivesse deslocamento de voo igual ao seu deslocamento base. Você deve terminar seu movimento sobre o chão ou outra superfície firme, ou cairá ao solo.</p>',
      requisitos: 'Treinado em Atletismo, Golpe Concentrado.',
      effects: [
        effOn('Caminhar do Dragão (+5 Atletismo)', P.primorAtletico, 'Você recebe +5 em Atletismo.', [
          { key: 'system.pericias.atle.outros', mode: 2, value: '5' }
        ])
      ]
    }),
    distPower(D, 'Controlar a Respiração', {
      page: 132,
      execucao: 'move',
      custo: 1,
      img: P.estolaSerenidade,
      description: '<p>Graças a seu treinamento intenso, o campeão de dojo se torna mestre do próprio corpo. Você pode gastar uma ação de movimento e uma quantidade de PM limitada por sua Sabedoria. Para cada PM que gastar, recupera 2d6 pontos de vida. Para cada dois outros poderes da distinção que você possui, cada dado de cura aumenta em um passo.</p>',
      requisitos: 'Golpe Concentrado.'
    }),
    distPower(D, 'Sentidos do Tigre', {
      page: 132,
      img: P.instintoSelvagem,
      description: '<p>Aprimorados por anos de treinamento, os sentidos do campeão protegem-no de qualquer ameaça. Você soma sua Sabedoria na Defesa e em Reflexos. Esta habilidade exige liberdade de movimentos; você não pode usá-la se estiver de armadura pesada ou na condição imóvel.</p>',
      requisitos: 'Golpe Concentrado.',
      effects: [
        effOff('Sentidos do Tigre (+Sab Defesa e Reflexos)', P.instintoSelvagem, 'Ative se não estiver de armadura pesada nem imóvel (soma Sabedoria na Defesa e em Reflexos).', [
          { key: 'system.attributes.defesa.outros', mode: 2, value: '@sab' },
          { key: 'system.pericias.refl.outros', mode: 2, value: '@sab' }
        ])
      ]
    })
  ];
}

// ---------------------------------------------------------------------------
// 10. Capitão do Conclave Pirata (PDF pp. 135–137 | livro pp. 133–135)
// ---------------------------------------------------------------------------
function buildCapitaoDoConclavePirata() {
  const D = 'Capitão do Conclave Pirata';
  const M = 'Membro do Conclave';
  return [
    distSummary(D, {
      page: 135,
      img: P.concedMares,
      marcaNome: M,
      admissao: '<p>O candidato deve adquirir seu próprio navio e uma tripulação leal (ou obediente) e cruzar o Mar Negro provando ser capaz de enfrentar seus perigos. Recebendo a localização do navio-fortaleza <em>Sentença</em>, deve pedir audiência com a Dupla Coroa (Izzy Tarante e Sidrius Tirallis) e jurar lealdade ao Conclave: repassar ao menos 10% do saque ao <em>Sentença</em>, sempre ajudar outros membros e caçar puristas. Depois, sem hastear bandeira, deve conquistar um saque significativo de inimigos do Conclave e entregá-lo integralmente ao <em>Sentença</em> para poder hastear a bandeira do Conclave.</p>',
      extras: '<h3>Solidariedade Pirata</h3><p>Uma vez por aventura, você pode solicitar ajuda ao Conclave Pirata (resposta em 1d3 dias) na forma de pessoal (até quatro parceiros iniciantes ou um parceiro veterano), equipamento (até T$ 1.000 x nível) ou informações (escolher 20 em um teste para interrogar), com a contrapartida de ajudar outros capitães nos mesmos termos. É possível solicitar ajuda do próprio <em>Sentença</em> em casos de extrema gravidade (exige retribuição posterior à Dupla Coroa).</p>'
    }),
    distMarca(D, M, {
      page: 135,
      img: P.veleiro,
      description: '<p>Quando enfrenta um capitão do Conclave, você enfrenta todos. Você recebe +2 em Acrobacia e Pilotagem e não sofre as penalidades por atacar à distância ou lançar magias a bordo de um veículo (veja p. 243). Além disso, pode recorrer à Solidariedade Pirata (veja o resumo da distinção).</p>',
      effects: [
        effOn('Membro do Conclave (+2 Acrobacia e Pilotagem)', P.veleiro, 'Você recebe +2 em Acrobacia e Pilotagem.', [
          { key: 'system.pericias.acro.outros', mode: 2, value: '2' },
          { key: 'system.pericias.pilo.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    distPower(D, 'Içar a Bandeira Preta', {
      page: 135,
      execucao: 'move',
      custo: 5,
      img: P.comandar,
      description: '<p>A bandeira do Conclave Pirata inspira medo nos inimigos e esperança nos aliados. Uma vez por cena, você pode gastar uma ação de movimento e 5 PM para motivar seus aliados e assustar seus inimigos. Aliados em alcance curto recebem 5 PV e 1 PM temporários para cada poder da distinção que você possui, que duram até o fim da cena. Inimigos em alcance curto ficam abalados por 1d4 rodadas (Vontade CD Car evita). Caso sua bandeira já esteja visível no começo da cena, você pode usar este poder gastando apenas uma ação livre e 3 PM.</p>',
      requisitos: 'Treinado em Intimidação e Pilotagem, Audácia.',
      effects: [
        effOff('Içar a Bandeira Preta (+5 PV e +1 PM temp por poder)', P.comandar, 'Ative em aliados em alcance curto (5 PV e 1 PM temporários por poder da distinção; ajuste conforme total de poderes).', [
          { key: 'system.attributes.pv.temp', mode: 2, value: '5' },
          { key: 'system.attributes.pm.temp', mode: 2, value: '1' }
        ])
      ]
    }),
    distPower(D, 'Língua Afiada', {
      page: 135,
      img: P.insolencia,
      description: '<p>Certos insultos doem mais do que golpes de espada. Quando vence um teste oposto de Enganação contra uma criatura inteligente (Int –3 ou maior), para cada poder da distinção que possuir você também pode causar 2d6 pontos de dano psíquico não letal a ela (apenas uma vez por cena). Além disso, se você usar <em>Audácia</em> em testes de Enganação, Diplomacia ou Intimidação, seu custo diminui em –1 PM.</p>',
      requisitos: 'Içar a Bandeira Preta.'
    }),
    distPower(D, 'Lutar Sujo', {
      page: 135,
      execucao: 'action',
      custo: 0,
      img: P.panache,
      description: '<p>Um pirata não tem nenhum pudor sobre chutar ferimentos ou enfiar dedos em olhos. Qualquer coisa vale a pena para vencer. Você pode fazer um teste de manobra (Tormenta20, p. 234) para executar um truque sujo contra um inimigo. Se vencer, o inimigo sofre uma condição a sua escolha entre cego, enjoado, lento ou surdo por 1 rodada — ou até ele usar uma ação padrão para se recompor.</p>',
      requisitos: 'Içar a Bandeira Preta.'
    }),
    distPower(D, 'Sentença de Bolso', {
      page: 135,
      img: ICONS.mosquete,
      description: '<p>Os canhões do <em>Sentença</em> são os mais terríveis de toda Arton. A mera menção de seu poder deixa qualquer marujo com as pernas bambas. Você recebe +2 em Intimidação e na margem de ameaça com armas de fogo, e causa +2d6 pontos de dano com armas de fogo em oponentes desprevenidos.</p>',
      requisitos: 'Proficiência com armas de fogo, Içar a Bandeira Preta.',
      effects: [
        effOn('Sentença de Bolso (+2 Intimidação)', ICONS.mosquete, 'Você recebe +2 em Intimidação (+2 na margem de ameaça com armas de fogo).', [
          { key: 'system.pericias.inti.outros', mode: 2, value: '2' }
        ]),
        effOff('Sentença de Bolso (+2d6 vs. desprevenido)', ICONS.mosquete, 'Ative ao atacar um oponente desprevenido com arma de fogo (+2d6 de dano).', [
          { key: 'system.modificadores.dano.ad', mode: 2, value: '2d6' }
        ])
      ]
    }),
    distPower(D, 'Vento em Popa', {
      page: 135,
      execucao: 'free',
      custo: 2,
      img: ICONS.botas,
      description: '<p>Os capitães mais ligeiros têm os navios mais rápidos. Uma vez por rodada, você pode gastar 2 PM para realizar uma ação de movimento adicional em seu turno. Se tiver o poder <em>Velocidade Ladina</em>, em vez disso o custo para usá-lo diminui em –1 PM. Em ambos os casos, o custo diminui em –1 PM (cumulativo com este poder) se você estiver a bordo de um veículo aquático. Por fim, se você usar <em>Audácia</em> em testes de Acrobacia, Atletismo ou Pilotagem, seu custo diminui em –1 PM.</p>',
      requisitos: 'Treinado em Pilotagem, Içar a Bandeira Preta, Pernas do Mar.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 11. Carteador (PDF pp. 138–140 | livro pp. 136–138)
// ---------------------------------------------------------------------------
function buildCarteador() {
  const D = 'Carteador';
  const M = 'Sorte de Principiante';
  return [
    distSummary(D, {
      page: 138,
      img: P.concedSorte,
      marcaNome: M,
      admissao: '<p>Se não for natural de Ahlen, Três Mares, Smokestone, Fortuna ou locais semelhantes, o candidato deve passar um período extenso num desses lugares até adotar a mentalidade fora da lei. Deve dominar ao menos três jogos de azar diferentes (como Wyrt, Cavillan e Dhagn’dir) e vencer três partidas contra oponentes mestres que não sejam aliados, cada uma cumprindo uma condição (pura habilidade quando a sorte trai; pura sorte sem técnica; trapaça do início ao fim quebrando cada regra básica sem ser pego) e envolvendo três apostas diferentes (uma dívida de anos/décadas, a própria vida e a própria alma). Por fim, deve desafiar outro carteador e vencê-lo apostando as capacidades da distinção.</p>'
    }),
    distMarca(D, M, {
      page: 138,
      img: P.orientacao,
      description: '<p>Sorte grande, não é? Você aprende e pode lançar <em>Orientação</em>, mas apenas em você mesmo e apenas para testes de Jogatina. Alternativamente, se possuir o suplemento <em>Deuses de Arton</em>, você aprende e pode lançar <em>Sorriso da Fortuna</em> (atributo-chave Carisma, p. 64) e pode usá-la em jogos mágicos. Em ambos os casos, esta não é uma habilidade mágica e provém de sua capacidade de… sutilmente torcer as regras do jogo a seu favor (veja “Magias Simuladas”, p. 44).</p>',
      effects: [
        effOff('Sorte de Principiante (Orientação em Jogatina)', P.orientacao, 'Lança Orientação (em si mesmo, apenas Jogatina) ou Sorriso da Fortuna como magia simulada.', [])
      ]
    }),
    distPower(D, 'Dado Viciado', {
      page: 138,
      execucao: 'free',
      custo: 1,
      img: P.sorteLouco,
      description: '<p>A realidade é só mais uma mesa de jogo, onde vence quem tem os melhores dados. No início de cada cena, você recebe 1d6 como dado de auxílio, +1d6 para cada dois outros poderes da distinção que possua. Quando faz um teste de perícia, você pode pagar 1 PM para cada dado de auxílio que quiser gastar, e soma o resultado deles como bônus no teste. Além disso, sempre que rolar mais de um dado de auxílio e o resultado de pelo menos dois deles for igual, você ganha 1 PM temporário por dado igual.</p>',
      requisitos: 'Treinado em Jogatina.'
    }),
    distPower(D, 'Ás na Manga', {
      page: 138,
      execucao: 'free',
      custo: 2,
      img: P.especialista,
      description: '<p>O arsenal de trapaças de um carteador é praticamente infinito. Quando você faz um teste de perícia, pode gastar 2 PM para usar Jogatina no lugar dessa perícia. Você só pode fazer isso uma vez para cada perícia a cada cena.</p>',
      requisitos: 'Dado Viciado.'
    }),
    distPower(D, 'Jogo Perigoso', {
      page: 138,
      execucao: 'full',
      custo: 0,
      img: P.alterarDestino,
      magico: true,
      description: '<p>Só um tolo joga com as cartas que lhe foram dadas. Você pode gastar uma ação completa para fazer uma aposta com uma entidade sobrenatural. Escolha uma magia de 1º círculo, arcana ou divina, e faça um teste de Jogatina (CD 20 + o custo em PM da magia). Se passar, até o fim da cena, ou até usar este poder novamente, você pode lançar essa magia (atributo-chave Carisma) e pode usar seus aprimoramentos como se tivesse acesso aos mesmos círculos de magia que um bardo do seu nível. Se falhar, você perde 2 PM para cada círculo da magia. A cada dois outros poderes da distinção, você pode escolher magias de um círculo acima do 1º.</p>',
      requisitos: 'Treinado em Misticismo, Ás na Manga.'
    }),
    distPower(D, 'Resultado Destinado', {
      page: 138,
      execucao: 'free',
      custo: 5,
      img: P.orgulho,
      description: '<p>Um carteador é capaz de trapacear com seus inimigos, com os deuses e com o próprio destino. Uma vez por cena, você pode pagar 5 PM. Escolha uma habilidade de classe de até 5º nível de uma classe que não seja a sua. Você recebe essa habilidade e pode usá-la como se tivesse 5 níveis nessa classe (se escolher a habilidade Magias, você aprende uma única magia, mas não soma o atributo-chave da habilidade em seu total de PM) até o fim da cena. Seu atributo-chave para a habilidade é Carisma. Você não pode escolher a mesma habilidade de classe duas vezes na mesma aventura.</p>',
      requisitos: 'Jogo Perigoso, 17º nível de personagem.'
    }),
    distPower(D, 'Seduzir a Sorte', {
      page: 138,
      execucao: 'free',
      custo: 1,
      img: P.espadaSortuda,
      description: '<p>Contam-se histórias sobre um carteador capaz de rolar um 7 num dado de 6 faces. Quando rola um ou mais dados de auxílio, você pode pagar 1 PM para fazer uma aposta com o mestre. Você rola os seus dados de auxílio e soma o resultado, enquanto o mestre rola a mesma quantidade do mesmo tipo de dados em segredo. Após rolar seus dados, você deve adivinhar qual o maior resultado total (entre a sua rolagem e a do mestre). Se adivinhar corretamente, você recupera os dados de auxílio gastos. Se perder, fica frustrado.</p>',
      requisitos: 'Dado Viciado.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 12. Cavaleiro do Corvo (PDF pp. 141–143 | livro pp. 139–141)
// ---------------------------------------------------------------------------
function buildCavaleiroDoCorvo() {
  const D = 'Cavaleiro do Corvo';
  const M = 'Não Tenho Nome';
  return [
    distSummary(D, {
      page: 141,
      img: P.mantoMorcego,
      marcaNome: M,
      admissao: '<p>O candidato deve localizar o Ninho do Corvo (um antigo castelo de gigantes nas Montanhas Lannestul), fazer juramento absoluto de segredo (inclusive por eventuais acompanhantes) e se voluntariar para um treinamento sem volta: passar por um ritual que simula a corrupção da Tormenta e sobreviver a meses de provações brutais e missões em território hostil. Sobrevivendo, abandona seu nome e recebe um codinome dado por superiores e companheiros.</p>',
      extras: '<h3>A Língua dos Corvos</h3><p>Composta por jargões, expressões e gestos, permite transmitir informações e comandos silenciosamente. Você pode gastar uma ação de movimento e 1 PM para transmitir informações para um aliado em alcance curto. Funciona como o efeito básico da magia <em>Aviso</em>, mas você se comunica por gestos (sem falar) e o alvo deve ser capaz de vê-lo.</p>'
    }),
    distMarca(D, M, {
      page: 141,
      img: P.aviso,
      description: '<p>O treinamento de um Cavaleiro do Corvo é potencialmente letal, mas eficiente. Você aprende a Língua dos Corvos (veja o resumo da distinção) e recebe imunidade a medo. Além disso, perde a habilidade Código de Honra (caso a tenha).</p>',
      effects: [
        effOn('Não Tenho Nome (Imune a medo)', P.aviso, 'Recebe imunidade a medo e aprende a Língua dos Corvos (perde Código de Honra).', [
          { key: 'system.tracos.ic.value', mode: 2, value: 'medo' }
        ])
      ]
    }),
    distPower(D, 'Reconhecimento e Infiltração', {
      page: 141,
      img: ICONS.manto,
      description: '<p>Para cumprir sua missão, o Corvo deve se mover de forma rápida e silenciosa mesmo equipado. Seu deslocamento aumenta em +3m, você não sofre penalidade por armadura e a penalidade que você sofre por fazer uma ação chamativa quando usa Furtividade muda para –10.</p>',
      requisitos: 'Treinado em Furtividade e Guerra, proficiência com armaduras pesadas.',
      effects: [
        effOn('Reconhecimento e Infiltração (+3m Desl.)', ICONS.manto, 'Seu deslocamento aumenta em +3m e você não sofre penalidade por armadura.', [
          { key: 'system.attributes.movement.walk.bonus', mode: 2, value: '3' }
        ])
      ]
    }),
    distPower(D, 'A Qualquer Custo', {
      page: 141,
      execucao: 'day',
      custo: 0,
      img: P.taticasAlcateia,
      description: '<p>Para um Cavaleiro do Corvo, nada é mais importante que o sucesso da missão. Você pode declarar um determinado objetivo como sua missão. A preparação leva 1 dia, exige T$ 500 em materiais e serviços (mapas, informantes etc.) e fornece um dos benefícios abaixo (um benefício adicional diferente para cada dois outros poderes da distinção):</p><ul><li><strong>Busca e Destruição:</strong> uma de suas armas se torna uma arma anticriatura contra um tipo a sua escolha.</li><li><strong>Guerra Não Convencional:</strong> você se torna treinado em duas perícias a sua escolha.</li><li><strong>Inteligência Militar:</strong> você pode usar Guerra no lugar de duas perícias a sua escolha entre Conhecimento, Intuição, Investigação, Percepção e Sobrevivência.</li></ul><p>Você só pode ter uma missão de cada vez.</p>',
      requisitos: 'Reconhecimento e Infiltração.'
    }),
    distPower(D, 'Atrás das Linhas Inimigas', {
      page: 141,
      img: P.cascaGrossa,
      description: '<p>O Cavaleiro do Corvo aprende a sobreviver em território dominado pelo inimigo. Você recebe imunidade a atordoamento e cansaço e sua recuperação por descanso nunca é inferior a normal.</p>',
      requisitos: 'Reconhecimento e Infiltração.'
    }),
    distPower(D, 'Das Trevas', {
      page: 141,
      img: P.duelo,
      description: '<p>Para o Cavaleiro do Corvo, a melhor tática é matar o inimigo antes que ele perceba a morte chegando. Quando ataca um oponente desprevenido ou que você esteja flanqueando, e que você tenha escolhido como alvo da habilidade <em>Duelo</em>, os bônus dessa habilidade contra esse oponente aumentam em +2.</p>',
      requisitos: 'Duelo, Atrás das Linhas Inimigas.',
      effects: [
        effOff('Das Trevas (+2 nos bônus de Duelo)', P.duelo, 'Ative ao atacar alvo de Duelo desprevenido ou flanqueado (+2 em ataque e dano).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' },
          { key: 'system.modificadores.dano.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    distPower(D, 'Ferramenta de Morte', {
      page: 141,
      execucao: 'move',
      custo: 1,
      img: P.gritarOrdens,
      description: '<p>O Cavaleiro do Corvo aprende a compartilhar seu treinamento com seus aliados. Você pode gastar uma ação de movimento e uma quantidade de PM a sua escolha (limitada pela sua Inteligência) para coordenar um ataque contra um oponente em alcance curto. Até o início do seu próximo turno, você e seus aliados recebem um bônus igual ao total de PM gastos em testes de ataque e rolagens de dano e na margem de ameaça contra esse oponente. Este poder só pode ser usado uma vez contra a mesma criatura em cada cena.</p>',
      requisitos: 'A Qualquer Custo, deve ter liderado um grupo de aventureiros em pelo menos dois combates vitoriosos (participando apenas auxiliando aliados, como com testes para ajudar ou habilidades que forneçam bônus).',
      effects: [
        effOff('Ferramenta de Morte (+1 ataque/dano por PM)', P.gritarOrdens, 'Ative até o início do seu próximo turno ao coordenar ataque (+bônus igual aos PM gastos; ajuste o valor).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '1' },
          { key: 'system.modificadores.dano.geral', mode: 2, value: '1' }
        ])
      ]
    }),
    distPower(D, 'Postura de Combate: Tomada Furtiva', {
      page: 141,
      img: P.olhoDragao,
      description: '<p>Cavaleiros do Corvo aprendem a se mover em silêncio, enquanto avançam pelas linhas inimigas. Você pode realizar a ação mirar como ação livre, não sofre penalidade em testes de Furtividade por se mover ao seu deslocamento normal e recebe +2 em testes de ataque e rolagens de dano com ataques à distância. Esse bônus aumenta em +1 para cada dois outros poderes da distinção.</p>',
      requisitos: 'Treinado em Pontaria, Reconhecimento e Infiltração.',
      effects: [
        effOff('Tomada Furtiva (+2 ataque e dano à distância)', P.olhoDragao, 'Ative enquanto mantiver a postura Tomada Furtiva (+2 base; +1 para cada 2 outros poderes da distinção).', [
          { key: 'system.modificadores.ataque.ad', mode: 2, value: '2' },
          { key: 'system.modificadores.dano.ad', mode: 2, value: '2' }
        ])
      ]
    }),
    distPower(D, 'Trazemos a Luz', {
      page: 141,
      execucao: 'move',
      custo: 3,
      img: P.auraSagrada,
      description: '<p>O Cavaleiro do Corvo une corpo, mente e conhecimento em um conjunto letal. Uma vez por combate, você pode gastar uma ação de movimento e 3 PM para fazer um teste de Guerra. Você recebe uma quantidade de PV temporários igual ao resultado desse teste e, para cada 10 pontos no resultado, recebe +1 em testes de ataque e rolagens de dano. Além disso, se o resultado for 30 ou mais, você ignora a imunidade a acertos críticos e ataques furtivos de seus inimigos. Esses efeitos duram até o fim da cena.</p>',
      requisitos: 'Das Trevas.',
      effects: [
        effOff('Trazemos a Luz (+1 ataque e dano / 10 Guerra)', P.auraSagrada, 'Ative até o fim da cena após o teste de Guerra (+1 para cada 10 pontos no resultado; ajuste o valor).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '1' },
          { key: 'system.modificadores.dano.geral', mode: 2, value: '1' }
        ])
      ]
    })
  ];
}

// ---------------------------------------------------------------------------
// 13. Cavaleiro Feérico (PDF pp. 144–146 | livro pp. 142–144)
// ---------------------------------------------------------------------------
function buildCavaleiroFeerico() {
  const D = 'Cavaleiro Feérico';
  const M = 'Conexão Feérica';
  return [
    distSummary(D, {
      page: 144,
      img: P.linhagemFeerica,
      marcaNome: M,
      admissao: '<p>Sem uma ordem formal desde a queda de Lenórienn, o candidato deve encontrar um mestre sobrevivente e passar um inverno inteiro treinando isolado com ele e a floresta (artes da guerra, história élfica e caminhos das fadas). No inverno seguinte, deve retornar trazendo uma oferenda digna; se aceita, participa de uma cerimônia em uma clareira, bebendo um chá de ervas de Lamnor em três goles e respondendo “Ainda não, mas sigo em busca da perfeição” às três perguntas tradicionais sobre espada, magia e arte.</p>'
    }),
    distMarca(D, M, {
      page: 144,
      img: P.empatiaSelvagem,
      description: '<p>O cavaleiro feérico vive em harmonia com o mundo natural. Você recebe a habilidade <em>Empatia Selvagem</em> (Tormenta20, p. 21) e +1 PM para cada poder da distinção que possuir.</p>',
      effects: [
        effOn('Conexão Feérica (+1 PM por poder)', P.empatiaSelvagem, 'Recebe +1 PM para cada poder da distinção que possuir (ajuste o valor conforme adquire novos poderes).', [
          { key: 'system.attributes.pm.bonus.total', mode: 2, value: '1' }
        ])
      ]
    }),
    distPower(D, 'Arte Élfica', {
      page: 144,
      execucao: 'free',
      custo: 2,
      img: P.floreteFugaz,
      description: '<p>Cada tinir da espada é um acorde. Cada rugido de batalha é um verso. O esplendor de cada vitória é uma canção. Uma vez por rodada, quando acerta um ataque com espada longa ou florete, você pode gastar 2 PM para ativar uma <em>Música</em> de bardo ou lançar uma magia arcana com execução de ação de movimento ou padrão como uma ação livre. O círculo máximo de magias que você pode lançar com este poder é limitado pela quantidade de poderes da distinção que possui.</p>',
      requisitos: 'Habilidade de classe Magias, treinado em Atuação e Luta, Foco em Arma (espada longa ou florete).'
    }),
    distPower(D, 'Arma da Floresta', {
      page: 144,
      execucao: 'free',
      custo: 1,
      img: ICONS.espadaLonga,
      magico: true,
      description: '<p>Os espíritos da natureza tornam a elegante lâmina do cavaleiro feérico ainda mais letal. Você pode gastar 1 PM para invocar elementos naturais, como madeira, folhas ou pólen, para cobrir uma espada longa ou florete. O dano da arma é considerado mágico e aumenta em um passo até o fim da cena. Caso você use este poder em uma floresta, o efeito dura 1 dia — ou até você sair dela.</p>',
      requisitos: 'Arte Élfica.'
    }),
    distPower(D, 'Armadura da Floresta', {
      page: 144,
      img: P.cotaElfica,
      description: '<p>O tributo do candidato retorna ao cavaleiro na forma da mais magnífica das armaduras. Você recebe uma armadura completa feita de madeira levíssima, folhas e flores. Essa armadura não reduz seu deslocamento, e com ela você pode somar sua Destreza na Defesa e lançar magias arcanas sem necessidade de testes de Misticismo. A cada dois outros poderes da distinção que você possui, a armadura recebe uma melhoria a sua escolha, cujos pré-requisitos ela cumpra (exceto material especial). Se outra criatura tentar vestir essa armadura, ela murcha e morre em instantes. Se a armadura for destruída, renasce ao seu redor em 1 dia.</p>',
      requisitos: 'Arte Élfica.'
    }),
    distPower(D, 'Flagelo dos Duyshidakk', {
      page: 144,
      execucao: 'free',
      custo: 2,
      img: P.machadoSilvestre,
      description: '<p>Dez deles por um dos nossos. Você soma seu total de poderes da distinção em rolagens de dano contra bandos, enxames e duyshidakk. Além disso, uma vez por rodada, quando reduz um oponente a 0 PV ou menos com um ataque corpo a corpo, você pode gastar 2 PM para percorrer até o seu deslocamento e fazer um ataque corpo a corpo contra outro inimigo.</p>',
      requisitos: 'Arte Élfica.',
      effects: [
        effOff('Flagelo dos Duyshidakk (+1 dano por poder)', P.machadoSilvestre, 'Ative contra bandos, enxames e duyshidakk (soma total de poderes da distinção; ajuste o valor).', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '1' }
        ])
      ]
    }),
    distPower(D, 'Lâminas Feéricas', {
      page: 144,
      img: ICONS.florete,
      description: '<p>As tradicionais armas élficas são a base do treinamento de um cavaleiro feérico. Para você, espadas longas são armas ágeis. Além disso, quando usa uma espada longa ou um florete, você soma o círculo máximo de magias que pode lançar ao dano e aumenta sua margem de ameaça em +1 para cada dois poderes da distinção.</p>',
      requisitos: 'Arte Élfica.',
      effects: [
        effOff('Lâminas Feéricas (+dano círculo máximo)', ICONS.florete, 'Ative ao usar espada longa ou florete (soma círculo máximo de magias que pode lançar; ajuste o valor).', [
          { key: 'system.modificadores.dano.cac', mode: 2, value: '1' }
        ])
      ]
    }),
    distPower(D, 'Montaria Feérica', {
      page: 144,
      img: P.trobo,
      description: '<p>O respeito do cavaleiro feérico pela natureza é recompensado na forma de um aliado leal. Você recebe um parceiro montaria veterano, escolhido entre cavalo de guerra, trobo ou outra criatura que, a critério do mestre, tenha uma natureza feérica. Caso já possua uma montaria fornecida por outra habilidade, em vez disso essa montaria se torna também um parceiro combatente iniciante. Você recebe +5 em testes de Cavalgar para correr e saltar com sua montaria. Caso perca sua montaria, você pode treinar outra com uma semana de trabalho.</p>',
      requisitos: 'Treinado em Cavalgar, Arte Élfica.',
      effects: [
        effOff('Montaria Feérica (+5 Cavalgar correr/saltar)', P.trobo, 'Ative em testes de Cavalgar para correr e saltar com sua montaria.', [
          { key: 'system.pericias.cava.outros', mode: 2, value: '5' }
        ])
      ]
    })
  ];
}

// ---------------------------------------------------------------------------
// 14. Chapéu-Preto (PDF pp. 147–149 | livro pp. 145–147)
// ---------------------------------------------------------------------------
function buildChapeuPreto() {
  const D = 'Chapéu-Preto';
  const M = 'Esse Maldito Chapéu';
  return [
    distSummary(D, {
      page: 147,
      img: P.concedTraicao,
      marcaNome: M,
      admissao: '<p>O candidato deve testemunhar ao menos três atos de maldade marcante (dos quais ao menos um tenha relação direta consigo), sofrendo prejuízos reais e profundos (um mês sem dormir direito, perda de vínculos/patrocínio ou ferimento permanente assustador/limitante). Após todo esse sofrimento, deve renegar laços com organizações ou entidades justas/bondosas (incluindo devoções divinas e grupos justos). A maldição então se manifesta num objeto sinistro sempre visível — o “chapéu preto”.</p>',
      extras: '<h3>A Maldição do Chapéu Preto</h3><p>O objeto (chapéu, colar, fivela, arma etc.) é sempre visível e imediatamente reconhecido como sinistro. Se perdido, roubado ou destruído, reaparece no corpo do personagem na cena seguinte. Nem mesmo <em>Purificação</em>, <em>Forma Selvagem</em> ou <em>Disfarce Ilusório</em> o escondem. Apenas uma jornada de redenção (a critério do mestre) pode removê-lo, fazendo o personagem perder a distinção e seus poderes (substituíveis por treinamento).</p>'
    }),
    distMarca(D, M, {
      page: 147,
      img: P.chapeuDisfarce,
      description: '<p>Você recebe um “chapéu preto”, um item que representa sua maldição (veja o resumo da distinção). Você recebe +2 em Intimidação e na CD dos seus efeitos de medo, mas sofre –2 em Adestramento, Atuação e Diplomacia.</p>',
      effects: [
        effOn('Esse Maldito Chapéu (+2 Inti / –2 Ades, Atua, Dipl)', P.chapeuDisfarce, 'Concede +2 em Intimidação e impõe –2 em Adestramento, Atuação e Diplomacia.', [
          { key: 'system.pericias.inti.outros', mode: 2, value: '2' },
          { key: 'system.pericias.ades.outros', mode: 2, value: '-2' },
          { key: 'system.pericias.atua.outros', mode: 2, value: '-2' },
          { key: 'system.pericias.dipl.outros', mode: 2, value: '-2' }
        ]),
        effOff('Esse Maldito Chapéu (+2 CD efeitos de medo)', P.chapeuDisfarce, 'Ative ao calcular a CD dos seus efeitos de medo (+2 na CD).', [
          { key: 'system.attributes.cd', mode: 2, value: '2' }
        ])
      ]
    }),
    distPower(D, 'Coração Duro', {
      page: 147,
      img: P.odioPuro,
      description: '<p>Não é fácil abalar o chapéu-preto, pois ele próprio já cometeu todo tipo de atrocidades. Você recebe +2 em rolagens de dano com armas e imunidade a medo (ou +2 em Vontade, se já for imune a medo). Este poder não elimina fobias raciais, como o medo de altura dos minotauros.</p>',
      requisitos: 'Treinado em Luta ou Pontaria, Presença Aterradora.',
      effects: [
        effOff('Coração Duro (+2 dano com armas)', P.odioPuro, 'Ative em ataques com armas (+2 em rolagens de dano).', [
          { key: 'system.modificadores.dano.geral', mode: 2, value: '2' }
        ]),
        effOff('Coração Duro (+2 Vontade se já imune a medo)', P.odioPuro, 'Ative se você já possuía imunidade a medo (+2 em Vontade).', [
          { key: 'system.pericias.vont.outros', mode: 2, value: '2' }
        ])
      ]
    }),
    distPower(D, 'Bala nas Costas', {
      page: 147,
      execucao: 'free',
      custo: 1,
      img: ICONS.balas,
      description: '<p>Se um chapéu-preto realmente hábil quiser matá-lo, você não ficará sabendo — já estará morto. Sempre que atacar um oponente pela primeira vez na cena, você pode gastar 1 PM para receber +10 na margem de ameaça desse ataque.</p>',
      requisitos: 'Coração Duro, dois outros poderes da distinção.'
    }),
    distPower(D, 'Congelar o Inferno', {
      page: 147,
      execucao: 'free',
      custo: 2,
      img: P.soproUivantes,
      description: '<p>Quando surge um bandido realmente assustador, o tempo esfria, o sol empalidece, os animais fogem e até as pedras tremem de medo. Quando usa um efeito de medo, você pode gastar 2 PM para ignorar quaisquer imunidades a medo e efeitos mentais dos alvos.</p>',
      requisitos: 'Coração Duro, dois outros poderes da distinção.'
    }),
    distPower(D, 'Dance!', {
      page: 147,
      execucao: 'free',
      custo: 2,
      img: ICONS.pistola,
      description: '<p>Todos os gestos do chapéu-preto inspiram ameaça. Quando faz um teste de Intimidação, você pode gastar 2 PM para fazer uma demonstração de habilidade com sua arma como parte desse teste. Se fizer isso, você recebe um bônus em seu teste de Intimidação igual ao atributo-chave de ataque com a arma que está usando.</p>',
      requisitos: 'Coração Duro.'
    }),
    distPower(D, 'Olhos de Chumbo', {
      page: 147,
      img: P.auraAterradora,
      description: '<p>Você projeta uma aura de medo com 9m de raio. Todas as criaturas a sua escolha nessa aura sofrem –2 em rolagens de dano e na Defesa. Essa penalidade aumenta em –1 para cada dois outros poderes da distinção que você possuir. <em>Medo.</em></p>',
      requisitos: 'Coração Duro, ser procurado pelas autoridades por um crime.'
    }),
    distPower(D, 'Rápido ou Morto', {
      page: 147,
      img: P.botasReforcadas,
      description: '<p>Quanto mais notório o bandido, mais ele precisa estar preparado para matar. Você recebe +2 em Iniciativa e +3m em seu deslocamento. Esses bônus aumentam respectivamente em +1 e +1,5m para cada dois outros poderes da distinção que você possuir.</p>',
      requisitos: 'Treinado em Iniciativa, Coração Duro.',
      effects: [
        effOn('Rápido ou Morto (+2 Iniciativa / +3m Desl.)', P.botasReforcadas, 'Você recebe +2 em Iniciativa e +3m em deslocamento (+1 e +1,5m para cada 2 outros poderes da distinção).', [
          { key: 'system.pericias.inic.outros', mode: 2, value: '2' },
          { key: 'system.attributes.movement.walk.bonus', mode: 2, value: '3' }
        ])
      ]
    }),
    distPower(D, 'Tiro à Traição', {
      page: 147,
      img: P.punhalTraicoeiro,
      description: '<p>Nunca dê as costas a um chapéu-preto. O dano de seus ataques com armas contra alvos desprevenidos ou sob alguma condição de medo aumenta em um passo.</p>',
      requisitos: 'Coração Duro, ter feito pelo menos três acertos críticos em alvos desprevenidos.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 15. Cobaia dos Médicos Monstros (PDF pp. 150–152 | livro pp. 148–150)
// ---------------------------------------------------------------------------
function buildCobaiaDosMedicosMonstros() {
  const D = 'Cobaia dos Médicos Monstros';
  const M = 'Procedimento Inicial';
  return [
    distSummary(D, {
      page: 149,
      img: P.concedMonstros,
      marcaNome: M,
      admissao: '<p>O candidato deve encontrar um antigo paciente do Grêmio dos Médicos Monstros e convencê-lo a ser seu “padrinho” (normalmente mediante favor ou serviço). Em seguida, deve ir até Vectora, no bairro de Numen, citar o padrinho e aguardar confirmação — candidatos muito famosos, autoridades ou ligados à lei são rejeitados. Por fim, paga pelo procedimento desejado e passa pela cirurgia de enxerto.</p>',
      extras: '<h3>Implantes</h3><p>A cirurgia demora 1 dia (metade do preço se levar suas próprias partes). A recuperação é um teste estendido de Fortitude (CD 25, 3 sucessos; 1 teste/dia). Cada implante impõe –2 em Adestramento, Diplomacia e Fortitude (–1 com <em>Procedimento Inicial</em>). Máximo de implantes igual à Constituição (mínimo 1). Implantes contam como poderes para todos os efeitos.</p>'
        + '<ul>'
        + '<li><strong>Asas (T$ 20.000):</strong> voo igual ao deslocamento base; fica vulnerável enquanto voa dessa forma.</li>'
        + '<li><strong>Braço de Ogro (T$ 36.000):</strong> +2 em Força e +1,5m de alcance natural com este braço (substitui um braço).</li>'
        + '<li><strong>Cauda com Ferrão (T$ 27.000):</strong> arma natural ferrão (1d6, x2, perfuração); 1x/rodada após agredir com outra arma, gaste 1 PM para atacar com ela. Ao causar dano, gaste 1 PM para inocular veneno (perda de 1d12 PV).</li>'
        + '<li><strong>Escamas (T$ 12.000):</strong> +2 na Defesa (pode enxertar segunda vez para +5).</li>'
        + '<li><strong>Garras (T$ 27.000):</strong> duas armas naturais garra (1d6 cada, x2, corte); ataque extra com 1 PM quando livre, ou uso como arma secundária.</li>'
        + '<li><strong>Olho Anulador (T$ 30.000, mágico):</strong> lança <em>Dissipar Magia</em> em cone de 9m usando Vontade no lugar de Misticismo.</li>'
        + '<li><strong>Olho Desintegrador (T$ 50.000, mágico):</strong> lança <em>Desintegrar</em> (atributo-chave Constituição).</li>'
        + '<li><strong>Olho Petrificante (T$ 18.000):</strong> recebe <em>Olhar Atordoante</em> (Tormenta20, p. 29) ou +2 na CD se já tiver.</li>'
        + '<li><strong>Patas de Aranha (T$ 12.000):</strong> deslocamento de escalada igual ao base (ou +6m se já tiver).</li>'
        + '<li><strong>Tentáculo com Garras (T$ 27.000):</strong> arma natural tentáculo (1d4, x2, impacto) com +1,5m de alcance; 1x/rodada após agredir com outra arma, gaste 1 PM para ataque extra.</li>'
        + '</ul>'
    }),
    distMarca(D, M, {
      page: 149,
      img: P.terceiroBraco,
      description: '<p>A cobaia se entrega de corpo, literalmente, à ciência dos Médicos Monstros. Você se torna um monstro em adição ao seu tipo. Além disso, a penalidade em perícias que sofre por receber implantes diminui de –2 por implante para –1 e você paga 20% a menos pelos implantes enxertados em seu corpo.</p>',
      effects: [
        effOff('Procedimento Inicial (Penalidade –1/implante, –20% custo)', P.terceiroBraco, 'Tipo adicional Monstro; penalidade por implante reduzida de –2 para –1; implantes custam 20% menos.', [])
      ]
    }),
    distPower(D, 'Enxerto Experimental', {
      page: 149,
      img: ICONS.garra,
      description: '<p>Em busca de aperfeiçoamento, a cobaia se submete a procedimentos altamente experimentais. Você recebe um implante de até T$ 18.000. Ele não conta em seu limite de implantes, mas foi enxertado de forma experimental. No início de cada cena, role 1d4. Em um resultado 1, o implante não funciona nessa cena. Para cada outro poder da distinção, esse dado aumenta em um passo.</p>',
      requisitos: 'Foco em Perícia (Fortitude).'
    }),
    distPower(D, 'Corpo Resiliente', {
      page: 149,
      img: P.durao,
      description: '<p>Sucessivas cirurgias resultaram em um fortalecimento inesperado do organismo da cobaia. Você não sofre a penalidade em Fortitude por implantes e seu limite de implantes aumenta em +1, +1 para cada dois outros poderes da distinção.</p>',
      requisitos: 'Enxerto Experimental.'
    }),
    distPower(D, 'Extrapolar o Próprio Corpo', {
      page: 149,
      img: P.forma,
      description: '<p>Implantes convencionais extraídos de monstros não satisfazem mais a sede de alterações da cobaia. Escolha um poder racial (p. 84) cujos pré-requisitos você cumpra (ignorando requisitos de raça) e que seja aprovado pelo mestre. Você recebe um implante que fornece o benefício do poder escolhido.</p>',
      requisitos: 'Implante Exclusivo.'
    }),
    distPower(D, 'Glândula de Infusão', {
      page: 150,
      img: ICONS.veneno,
      description: '<p>Como um verdadeiro experimento, a cobaia recebe a vanguarda dos procedimentos do Grêmio. Escolha uma magia de até 2º círculo com alvo você ou 1 criatura. Você recebe um implante que permite lançar essa magia seguindo as regras de engenhocas (Tormenta20, p. 70), mas você usa Constituição e Fortitude respectivamente no lugar de Inteligência e Ofício (engenhoqueiro) e só pode ter você como alvo. Este é um efeito orgânico e não é afetado por efeitos que afetem especificamente engenhocas.</p>',
      requisitos: 'Enxerto Experimental.'
    }),
    distPower(D, 'Implante Exclusivo', {
      page: 150,
      execucao: 'move',
      custo: 1,
      img: P.espadaBaronial,
      description: '<p>Uma cobaia tem acesso a serviços exclusivos, reservados apenas aos melhores clientes do Grêmio. Escolha um encanto de armas sem nenhum pré-requisito. Você pode gastar uma ação de movimento e 1 PM para colocar esse encanto em uma arma que esteja empunhando. Ele não conta no limite de encantos da arma, e termina se você soltar o item ou no fim da cena.</p>',
      requisitos: 'Enxerto Experimental.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 16. Dracomante Real (PDF pp. 153–155 | livro pp. 151–153)
// ---------------------------------------------------------------------------
function buildDracomanteReal() {
  const D = 'Dracomante Real';
  const M = 'Mestre Dracônico';
  return [
    distSummary(D, {
      page: 153,
      img: P.couroDragao,
      marcaNome: M,
      admissao: '<p>O candidato deve ser um <strong>mago</strong> e manter sua ambição em segredo (outros dracomantes reais tentam matar concorrentes). Deve ter contato direto com os resíduos e efeitos de uma magia do Dragão-Real que deseja estudar (não de sua baforada) e analisá-los a fundo. Em seguida, deve ter contato direto com o próprio Dragão-Real em forma dracônica, a poucos passos dele (para Beluhga, contato com uma presença viva dela além de seu esquife).</p>',
      extras: '<h3>Benthos e a Magia</h3><p>Como Benthos não domina magia arcana (até onde se sabe), o candidato precisa invocá-lo de seu covil subaquático (por exemplo, convencendo xamãs de Khubar a realizar o ritual) e lidar com as consequências disso.</p>'
    }),
    distMarca(D, M, {
      page: 153,
      img: ICONS.sopro,
      description: '<p>Um dracomante real não serve, ele almeja. Escolha um Dragão-Real para ser seu mestre, entre Beluhga (frio ou luz), Benthos (ácido), Hydora (eletricidade), Mzzileyn (trevas), Sckhar (fogo), Tarso (trevas) e Zadbblein (ácido). Uma vez feita, essa escolha não pode ser mudada. Quando você lança uma magia de dano ou perda de PV do mesmo tipo da essência de seu mestre, ela causa +2 pontos de dano ou perda de PV.</p>',
      effects: [
        effOff('Mestre Dracônico (+2 dano mágico elemental)', ICONS.sopro, 'Ative ao lançar magia de dano ou perda de PV do tipo da essência de seu Dragão-Real.', [
          { key: 'system.modificadores.dano.mag', mode: 2, value: '2' }
        ])
      ]
    }),
    distPower(D, 'Afinidade Dracônica', {
      page: 153,
      img: P.linhagemDraconica,
      description: '<p>O primeiro passo de um dracomante real é dominar o elemento regido por seu mestre. Você recebe +2 na CD de suas magias que causam dano do tipo da essência dracônica do seu mestre e, para cada poder da distinção, recebe redução 3 contra esse tipo de dano.</p>',
      requisitos: '5º nível de Mago.',
      effects: [
        effOff('Afinidade Dracônica (+2 CD elemental)', P.linhagemDraconica, 'Ative em magias de dano do tipo da essência dracônica do seu mestre (+2 na CD). Também concede redução 3 por poder da distinção contra esse elemento.', [
          { key: 'system.attributes.cd', mode: 2, value: '2' }
        ])
      ]
    }),
    distPower(D, 'Dracomancia', {
      page: 153,
      img: P.imunidadeDraconica,
      description: '<p>Ao usar seu poder, o dracomante real se aproxima da forma de seu mestre. Quando lança uma magia, você recebe redução de dano 5 e resistência a magia +5 até o início de seu próximo turno.</p>',
      requisitos: 'Afinidade Dracônica.',
      effects: [
        effOff('Dracomancia (RD 5 e RM +5)', P.imunidadeDraconica, 'Ative até o início do próximo turno após lançar uma magia (RD 5 e +5 em testes de resistência contra magia).', [
          { key: 'system.tracos.resistencias.dano.bonus', mode: 2, value: '5' },
          { key: 'system.modificadores.pericias.resistencia', mode: 2, value: '5' }
        ])
      ]
    }),
    distPower(D, 'Majestade Elemental', {
      page: 153,
      img: P.gemaElemental,
      magico: true,
      description: '<p>Assim como a fúria de um Dragão-Real, o poder do dracomante não pode ser detido. Suas magias que causam dano do mesmo tipo da essência dracônica do seu mestre ignoram até 20 pontos de RD e, contra criaturas imunes, ainda causam metade do dano.</p>',
      requisitos: 'Lançar magias arcanas de 3º círculo, Dracomancia.'
    }),
    distPower(D, 'Memória Dracônica', {
      page: 153,
      img: P.grimorio,
      description: '<p>Assim como um verdadeiro dragão, o dracomante usa seu elemento de forma natural e instintiva. Você pode memorizar um número de magias adicionais por dia igual ao total de poderes da distinção que possui, mas só pode memorizar dessa forma magias que causam dano do mesmo tipo que a essência dracônica de seu mestre.</p>',
      requisitos: 'Dracomancia.'
    }),
    distPower(D, 'Verdadeiro Poder', {
      page: 153,
      img: P.metamorfoseDraconica,
      magico: true,
      description: '<p>O ápice do poder dracônico é se tornar um dragão. Você aprende e pode lançar <em>Metamorfose</em> e, enquanto estiver sob efeito dessa magia, pode lançar magias normalmente. Alternativamente, se tiver o suplemento <em>Ameaças de Arton</em>, em vez disso aprende e pode lançar <em>Transformação em Dragão</em> (p. 405) e não precisa de componente material para se transformar em um dragão do tipo da essência dracônica de seu mestre. Se você aprender a magia fornecida por este poder novamente, seu custo diminui em –1 PM.</p>',
      requisitos: 'Lançar magias arcanas de 4º círculo, quatro poderes da distinção.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 17. Drogadora (PDF pp. 156–158 | livro pp. 154–156)
// ---------------------------------------------------------------------------
function buildDrogadora() {
  const D = 'Drogadora';
  const M = 'Tradição da Cura';
  return [
    distSummary(D, {
      page: 156,
      img: P.gorroErvas,
      marcaNome: M,
      admissao: '<p>Criaturas sem metabolismo natural (como construtos e mortos-vivos) não podem se tornar drogadoras; em geral apenas mulheres humanoides aprendem estas técnicas. A candidata deve ser aceita em uma comunidade thera que possua drogadoras (realizando grandes serviços ou missões), ser aceita como aprendiz pela drogadora local e passar por anos de treinamento (ou uma estação sob provações extremas), expondo seu próprio corpo a venenos, toxinas e tônicos e preparando um antídoto único. Por fim, sobrevive a um ritual secreto e doloroso de reclusão ingerindo o próprio antídoto na última noite.</p>',
      extras: '<h3>Receitas da Drogadora</h3><p>Ao adquirir <em>Remédios da Floresta</em>, você aprende uma quantidade de receitas (magias divinas ou arcanas usadas para fabricar poções com esse poder) de 1º círculo igual à sua Sabedoria. Para cada poder da distinção, aprende uma receita adicional de até 2º círculo. Tradição oral, sem necessidade de registro escrito.</p>'
    }),
    distMarca(D, M, {
      page: 156,
      img: ICONS.balsamo,
      description: '<p>Para uma drogadora, o preparo de remédios e poções é um ato instintivo e natural. Você pode usar Sabedoria como atributo-chave de Ofício (alquimista) em vez de Inteligência. Se já faz isso por outro efeito, em vez disso recebe +2 nessa perícia.</p>',
      effects: [
        effOff('Tradição da Cura (Sab em Alquimista / +2 se já usa Sab)', ICONS.balsamo, 'Usa Sabedoria em Ofício (alquimista); se já fazia isso, recebe +2 nessa perícia.', [])
      ]
    }),
    distPower(D, 'Curandeira Exímia', {
      page: 156,
      img: P.maletaMedicamentos,
      description: '<p>A drogadora aprende técnicas curativas que usam seu próprio corpo para fortalecer remédios. Seu corpo conta como uma maleta de medicamentos e instrumentos de Ofício (alquimista) e fornece um bônus nessas perícias igual ao total de poderes da distinção que você possui. Além disso, quando usa um preparado de cura que você mesma tenha fabricado, você soma sua Constituição no total de pontos de vida recuperados pelo item.</p>',
      requisitos: 'Treinada em Cura e Ofício (alquimista), Vitalidade.',
      effects: [
        effOn('Curandeira Exímia (+1 Cura por poder)', P.maletaMedicamentos, 'Fornece bônus em Cura igual ao total de poderes da distinção (ajuste o valor conforme adquire novos poderes; aplique também em Ofício (alquimista)).', [
          { key: 'system.pericias.cura.outros', mode: 2, value: '1' }
        ])
      ]
    }),
    distPower(D, 'Aspersão Curativa', {
      page: 156,
      execucao: 'action',
      custo: 0,
      img: P.curarFerimentos,
      description: '<p>As emanações corporais da drogadora atuam como medicamentos poderosos sob seu controle. Você pode gastar uma ação padrão e 3 PV (que não podem ser temporários) para secretar um líquido curativo sobre outra criatura adjacente. A criatura cura 3d6+3 pontos de vida ou uma de suas condições entre abalado, apavorado, alquebrado, atordoado, cego, confuso, debilitado, enjoado, envenenado, esmorecido, exausto, fascinado, fatigado, fraco, frustrado, lento, ofuscado, paralisado, pasmo ou surdo. Para cada dois outros poderes da distinção, você pode gastar mais 3 PV quando usa este poder para curar mais 3d6+3 PV ou mais uma condição (em qualquer combinação de efeitos). Pontos de vida gastos dessa forma só podem ser recuperados com descanso.</p>',
      requisitos: 'Curandeira Exímia.'
    }),
    distPower(D, 'Laboratório Natural', {
      page: 156,
      execucao: 'free',
      custo: 0,
      img: ICONS.pocao,
      description: '<p>O corpo da drogadora se torna um laboratório natural, capaz de converter ingredientes em fórmulas como um processo biológico. Um número de vezes por dia igual ao seu número de poderes da distinção, você pode fazer um teste de Ofício (alquimista) para fabricar um item alquímico ou uma poção, sem gastar tempo (mas você ainda gasta as matérias-primas).</p>',
      requisitos: 'Remédios da Floresta.'
    }),
    distPower(D, 'Perfume Intoxicante', {
      page: 156,
      img: P.liquenLilas,
      description: '<p>A drogadora aprende a metabolizar feromônios em seu corpo, capazes de marcar perigos e preparar seus aliados contra eles. Você recebe +2 em Adestramento e Diplomacia e, quando você sofre um ataque corpo a corpo (sendo acertada ou não), o atacante é marcado por seus feromônios até o fim da cena. Você e seus aliados ignoram a camuflagem de criaturas marcadas dessa forma e recebem +2 em testes de ataque corpo a corpo ou à distância em alcance curto contra elas. Para cada dois outros poderes da distinção, todos os bônus fornecidos por este poder aumentam em +1.</p>',
      requisitos: 'Curandeira Exímia.',
      effects: [
        effOn('Perfume Intoxicante (+2 Ades e Dipl)', P.liquenLilas, 'Você recebe +2 em Adestramento e Diplomacia (+1 para cada 2 outros poderes da distinção).', [
          { key: 'system.pericias.ades.outros', mode: 2, value: '2' },
          { key: 'system.pericias.dipl.outros', mode: 2, value: '2' }
        ]),
        effOff('Perfume Intoxicante (+2 ataque em alvo marcado)', P.liquenLilas, 'Ative ao atacar uma criatura marcada por feromônios em alcance curto (+2 base).', [
          { key: 'system.modificadores.ataque.geral', mode: 2, value: '2' }
        ])
      ]
    }),
    distPower(D, 'Remédios da Floresta', {
      page: 156,
      execucao: 'action',
      custo: 0,
      img: P.pocaoSimples,
      description: '<p>A drogadora aprende a empregar seu próprio corpo para produzir poções mágicas. Você aprende suas primeiras receitas de drogadora (veja o resumo da distinção) e pode gastar uma ação padrão para fabricar uma poção com essas receitas instantaneamente. Você não paga seu custo em tibares, mas gasta uma quantidade de PV (que não podem ser temporários) igual ao custo em PM da magia, e a poção só dura até o fim da cena. Pontos de vida perdidos dessa forma só podem ser recuperados por descanso.</p>',
      requisitos: 'Curandeira Exímia.'
    })
  ];
}

// ---------------------------------------------------------------------------
// 18. Engenhoqueiro Goblin (PDF pp. 159–161 | livro pp. 157–159)
// ---------------------------------------------------------------------------
function buildEngenhoqueiroGoblin() {
  const D = 'Engenhoqueiro Goblin';
  const M = 'Engenhocaria Goblinoide';
  return [
    distSummary(D, {
      page: 158,
      img: P.goblinsConsertadores,
      marcaNome: M,
      admissao: '<p>Exclusivo para <strong>goblins</strong>. Durante pelo menos duas estações, o candidato deve construir engenhocas sem qualquer medida de segurança (escolhendo sempre a opção mais espetacular e arriscada). Nesse período, ao menos uma engenhoca deve sofrer uma falha desastrosa não proposital (explosão ou equivalente) e ao menos uma deve ser improvisada com sucata sem os materiais normais. Por fim, deve construir um grande invento e testá-lo diante de um ou mais engenhoqueiros goblins — e ele precisa funcionar (se explodir depois, tarde demais: já é um engenhoqueiro).</p>'
    }),
    distMarca(D, M, {
      page: 158,
      img: P.prototipo,
      description: '<p>Um bom engenhoqueiro aprende a tirar bobagens como segurança do caminho de seu ofício. Você gasta 1 dia e metade do custo em tibares para fabricar uma engenhoca. Entretanto, você nunca pode escolher 0, 10 ou 20 para ativar uma engenhoca e, se falhar no teste de ativação por 5 ou mais (ou se rolar 1 no dado), a engenhoca explode e causa 2d6 pontos de dano de impacto por círculo da magia em você e todas as criaturas a até 3m (Reflexos CD da engenhoca reduz à metade).</p>',
      effects: [
        effOff('Engenhocaria Goblinoide (1 dia / ½ custo, risco de explosão)', P.prototipo, 'Fabrica engenhocas em 1 dia por metade do custo; falha por 5+ ou 1 natural explode (2d6/círculo impacto em 3m).', [])
      ]
    }),
    distPower(D, 'Aprimorar Bugiganga', {
      page: 159,
      execucao: 'hour',
      custo: 0,
      img: ICONS.ferramenta,
      description: '<p>Aceitando uma explosão ocasional, o engenhoqueiro fica livre para tentar criações ainda “melhores”. Você pode gastar 1 hora de trabalho e T$ 100 para instalar uma das gambiarras a seguir em uma de suas engenhocas. Cada engenhoca pode ter uma gambiarra para cada poder da distinção que você possui. Cada gambiarra aumenta o valor de falha automática da engenhoca em 1 (duas gambiarras = falha automática em 1, 2 ou 3). Gambiarras iguais não se acumulam, mas acumulam com aparatos (p. 235). O efeito é rolado a cada uso:</p><ul><li><strong>Bateria Potente:</strong> CD para resistir aumenta em +1d4.</li><li><strong>Bobina Poderosa:</strong> aumenta dados de cura ou dano em um passo (máx. d12).</li><li><strong>Cristal Canalizador:</strong> aumenta limite de PM em aprimoramentos em +1d4.</li><li><strong>Etiqueta de Instruções:</strong> CD do teste para ativar diminui em –1d10.</li><li><strong>Luneta Aproximadora:</strong> aumenta alcance em 1d3 – 1 passos (curto→médio→longo).</li></ul>',
      requisitos: 'Engenhoqueiro, Vitalidade.'
    }),
    distPower(D, 'Abandonar Geringonça', {
      page: 159,
      execucao: 'reaction',
      custo: 1,
      img: P.evasao,
      description: '<p>Acostumado a ver seus inventos explodindo, o engenhoqueiro goblin sabe reconhecer os sinais de mau funcionamento e pular fora na hora certa. Quando falha na ativação de uma engenhoca por 5 ou mais (ou rola uma falha automática), você pode gastar 1 PM para arremessar a engenhoca em um ponto em alcance curto antes que ela exploda.</p>',
      requisitos: 'Aprimorar Bugiganga, deve ter sofrido dano de uma de suas engenhocas que falhou em ativar pelo menos uma vez.'
    }),
    distPower(D, 'Autodestruição', {
      page: 159,
      execucao: 'full',
      custo: 1,
      img: P.engenhoMana,
      description: '<p>O engenhoqueiro conhece muito bem a dor de uma explosão na cara. E está mais do que disposto a compartilhar esse conhecimento. Você pode gastar uma ação completa e uma quantidade de PM limitada pelo total de poderes da distinção que possui para forçar uma falha crítica em uma engenhoca (veja <em>Engenhocaria Goblinoide</em>) e arremessá-la em um ponto em alcance curto para que exploda. A explosão atinge uma esfera com 1d4 x 1,5m de raio e seu dano aumenta em +2d6 pontos por PM gasto.</p>',
      requisitos: 'Abandonar Geringonça.'
    }),
    distPower(D, 'Enjambração', {
      page: 159,
      execucao: 'full',
      custo: 0,
      img: P.obraPrima,
      description: '<p>Um engenhoqueiro precavido sempre tem a ferramenta certa. Já um engenhoqueiro goblin improvisa. Você pode gastar uma ação completa para fabricar uma engenhoca com uma magia qualquer de até um círculo abaixo do círculo máximo de engenhocas que você pode fabricar. Você não gasta tibares para fabricar essa engenhoca, mas gasta os PM da magia para ativá-la (mesmo se falhar no teste de ativação). A engenhoca não conta em seu limite, dura até o fim da cena e sua chance de falha automática aumenta em +1d6.</p>',
      requisitos: 'Aprimorar Bugiganga, outro poder da distinção.'
    }),
    distPower(D, 'Manutenção Precária', {
      page: 159,
      execucao: 'special',
      custo: 0,
      img: P.ferramentaPesada,
      description: '<p>Se algo se move e não devia, basta amarrar. Se não se move e devia, é só passar óleo. Você pode usar um tempo entre aventuras (Tormenta20, p. 276) para fabricar um número de engenhocas igual a 1d3 + o número de poderes da distinção que você possui. Você precisa pagar os custos normais e fazer os testes normais para fabricá-las. Essas engenhocas não contam no seu limite de engenhocas e deixam de funcionar no fim da próxima aventura.</p>',
      requisitos: 'Aprimorar Bugiganga.'
    })
  ];
}

function buildDistincoesPart1() {
  return [
    ...buildAeronautaGoblin(),
    ...buildAlgozDaTormenta(),
    ...buildAmazona(),
    ...buildArmadilheiroMestre(),
    ...buildArqueiroDeLenorienn(),
    ...buildBruxoDaTormenta(),
    ...buildCacadorDeCabecas(),
    ...buildCacadorDeDragoes(),
    ...buildCampeaoDeDojo(),
    ...buildCapitaoDoConclavePirata(),
    ...buildCarteador(),
    ...buildCavaleiroDoCorvo(),
    ...buildCavaleiroFeerico(),
    ...buildChapeuPreto(),
    ...buildCobaiaDosMedicosMonstros(),
    ...buildDracomanteReal(),
    ...buildDrogadora(),
    ...buildEngenhoqueiroGoblin()
  ];
}

module.exports = buildDistincoesPart1;
