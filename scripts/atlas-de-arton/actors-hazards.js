#!/usr/bin/env node
/**
 * Perigos Ambientais & Sociais de PUB-ATLAS-DE-ARTON (Actor:hazard em `pub-atlas-art-ameacas`).
 * Todos usam tokens PNG quadrados em `assets/tokens/2mtt/` (Gate D24) e pastas `Perigos Regionais → ND X`.
 */

const { T, sourceLabel, buildHazardActor } = require('./helpers');
const { detId } = require('../lib/v3-pack-writer');

function buildHazards() {
  const defs = [
    {
      name: 'Área de Caos Arcano',
      nd: '6',
      page: 114,
      token: T('2mtt/atomicelemental1.png'),
      goal: '<p>Conjurar magias arcanas ou atravessar a região de instabilidade mágica em Wynlla sem desencadear efeitos colaterais perigosos.</p>',
      effects: '<p>Lançar qualquer magia arcana em uma área de caos arcano exige um teste de <strong>Misticismo (CD 25 + custo em PM da magia)</strong>. Em caso de falha, role <strong>1d8</strong> na tabela <em>Efeitos Colaterais — Área de Caos Arcano</em> (de falha simples a explosão de 4d6 de essência por círculo da magia ou conjuração gratuita).</p>',
      actions: '<p><strong>Conjurar Magia Arcana:</strong> teste de Misticismo (CD 25 + PM).<br /><strong>Mapear Instabilidade:</strong> expedições contratadas por Wynlla buscam catalogar áreas menores, sazonais ou espontâneas.</p>'
    },
    {
      name: 'Campo de Restrição de Vectora',
      nd: '5',
      page: 168,
      token: T('2mtt/airatronach.png'),
      goal: '<p>Respeitar ou contornar a barreira arcana que protege o Mercado nas Nuvens contra magias ofensivas e manipuladoras.</p>',
      effects: '<p>Magias restritas (<strong>Encantamento, Evocação, Ilusão e Transmutação</strong>) são ilegais e barradas magicamente fora do Parque de Entrada. Conjurar uma delas exige teste de <strong>Misticismo (CD 25 + custo em PM da magia)</strong>. Mesmo em caso de sucesso, o ato continua ilegal.</p>',
      actions: '<p><strong>Conjurar Magia Restrita:</strong> Misticismo (CD 25 + PM).<br /><strong>Obter Autorização:</strong> itens contendo tais magias exigem permissão especial emitida pela Milícia de Vectora.</p>'
    },
    {
      name: 'Fiscalização da Milícia de Vectora',
      nd: '3',
      page: 167,
      token: T('2mtt/heavycrownsguard1.png'),
      goal: '<p>Circular legalmente por estalagens e bazares de Vectora sem ter bens apreendidos ou sofrer expulsão da cidade voadora.</p>',
      effects: '<p>Agentes da Milícia conferem os papéis de viagem dos visitantes. Sem documentação, exige pagamento imediato da taxa mais multa de <strong>T$ 300</strong> (ou <strong>T$ 600</strong> e <strong>CD 30</strong> durante visitas a outros Planos, onde a estadia custa T$ 100/dia).</p>',
      actions: '<p><strong>Evitar Fiscalização:</strong> Furtividade (CD 20; CD 30 em outros Planos).<br /><strong>Forjar Papéis de Viagem:</strong> Enganação (CD 25).<br /><strong>Pagar Taxa:</strong> quita a regularização no ato.</p>'
    },
    {
      name: 'Extração de Madeira Tollon',
      nd: '8',
      page: 278,
      token: T('2mtt/treegolem1.png'),
      goal: '<p>Extrair um fardo aproveitável da sagrada madeira negra na Floresta de Tollon sem quebrar ferramentas especiais nem despertar hostilidades locais.</p>',
      effects: '<p>Metal comum não fere a árvore tollon: apenas ferramentas de <strong>mitral, adamante ou encantadas</strong> funcionam. Uma falha total no teste estendido danifica o instrumento usado na extração. Sucesso rende <strong>1 fardo de madeira Tollon</strong> (2 espaços, T$ 1.500).</p>',
      actions: '<p><strong>Extrair Madeira:</strong> teste estendido de Ofício (artesão) ou Sobrevivência (<strong>CD 30, 5 sucessos</strong>; tipicamente 1 semana de trabalho).</p>'
    },
    {
      name: 'Campo de Energia Positiva de Galrasia',
      nd: '5',
      page: 352,
      token: T('2mtt/arborealregent1.png'),
      goal: '<p>Sobreviver ou conjurar magia necromântica sob a energia vital exacerbada que permeia a ilha de Galrasia.</p>',
      effects: '<p>Criaturas recebem <strong>+5 em testes de resistência contra doenças</strong> (maldições como licantropia podem ser revertidas mais facilmente). Magias que canalizam <strong>energia negativa</strong> exigem teste de <strong>Misticismo (CD 20 + custo em PM)</strong>: falha anula a magia gastando PM; sucesso reduz todos os efeitos variáveis ao mínimo.</p>',
      actions: '<p><strong>Canalizar Energia Negativa:</strong> Misticismo (CD 20 + PM).<br /><strong>Explorar Anomalias:</strong> alguns pontos da ilha nulificam o campo e permitem a presença de mortos-vivos.</p>'
    }
  ];

  return defs.map((d) => {
    const built = buildHazardActor({
      name: d.name,
      nd: d.nd,
      img: d.token,
      tokenImg: d.token,
      goal: d.goal,
      effects: d.effects,
      actions: d.actions
    });
    const doc = built.actorDoc;
    doc._id = detId(`PUB-ATLAS-DE-ARTON:actor:${d.name}`);
    doc.system.detalhes.source = sourceLabel(d.page);
    return {
      actorDoc: doc,
      embeddedDocs: [],
      folderPath: ['Perigos Regionais', `ND ${d.nd}`]
    };
  });
}

module.exports = buildHazards;
