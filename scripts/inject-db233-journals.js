#!/usr/bin/env node
/**
 * Injeção Canônica dos Diários da DB #233 em db-0233-diarios
 *
 * Diários Oficiais:
 * 1. Ancestral: Ubani (DB #233)
 * 2. Supremo Tribunal Regreiro — Súmula de 11/2026 (DB #233)
 * 3. Aventura: Coração de Aço (DB #233)
 * 4. Gazeta do Reinado — Edição 165 (DB #233)
 */

const { openHierarchicalPack, saveJournalToPack } = require('./hierarchical-pack-utils');

const PACK_DIARIOS = 'packs/revistas/dragao-brasil/edicao-233/db-0233-diarios';

async function injectJournals() {
  console.log('\n--- Injetando Diários da DB #233 em db-0233-diarios ---');
  const db = await openHierarchicalPack(PACK_DIARIOS);

  const journals = [
    {
      _id: 'j8233UbaniAncest',
      name: 'Ancestral: Ubani (DB #233)',
      sort: 100000,
      pages: [
        {
          _id: 'p8233UbaniHist01',
          name: '1. História e Sociedade de Ubani',
          content: `<h2>Ancestral: Ubani — A Grande Savana</h2>
<p><em>Por Thiago Rosa. Arte por Janio Garcia e Samuel Marcelino (DB #233, p. 10–16).</em></p>
<p>Fundada pelas kipanes ancestrais em 635 sob liderança de Nnedi Ojumajele, Ubani preza pela unidade comunitária ("Unidos?" — "Eternos!") e pela convivência íntima com elementais e espíritos alikunhás.</p>
<p>Gere nomes tradicionais com @UUID[Compendium.compendios-para-t20.db-0233-tabelas.RollTable.t8233NomesUbaner]{Nomes Ubaneri (1d100)}.</p>`
        },
        {
          _id: 'p8233UbaniDiv002',
          name: '2. A Família Divina e Locais de Interesse',
          content: `<h2>Família Divina Ubaneri &amp; Locais</h2>
<ul>
  <li><strong>Allihanna e Wynna ("As Boas Irmãs"):</strong> Harmonia natural e magia arcana essenciais ao povo ubaneri.</li>
  <li><strong>Kallyadranoch ("O Pai"):</strong> Reverenciado em ecos antigos entre qareen e Escamas Vivas.</li>
  <li><strong>Hyninn ("Outro Primo") &amp; Megalokk ("Primo Bruto"):</strong> Respeitados e temidos com cautela.</li>
  <li><strong>Tenebra:</strong> Outrora celebrada em Ojumajele antes de sua destruição.</li>
</ul>
<h3>Locais e Organizações (p. 16–19)</h3>
<p>Irmandade Talabina (Ejotó), Frota Fantasma (Kivulisi), Círculo de Pedra (Ardile), Liceu de Fogo e Aço (Ejotó) e Pontal Jengu.</p>`
        },
        {
          _id: 'p8233UbaniMec003',
          name: '3. Qareen Ubaneri, Origens e Zipana',
          content: `<h2>Opções de Personagem em Ubani (p. 17–21)</h2>
<ul>
  <li><strong>Raça Variante:</strong> @UUID[Compendium.compendios-para-t20.db-0233-racas.Item.i8233QareenUbanA]{Qareen Ubaneri} (Linhagens Kipane disponíveis em Poderes).</li>
  <li><strong>Origens Regionais:</strong> @UUID[Compendium.compendios-para-t20.db-0233-poderes.Item.i8233OrigAjudant]{Ajudante Nato}, @UUID[Compendium.compendios-para-t20.db-0233-poderes.Item.i8233OrigBoriEnr]{Bori Enredado}, @UUID[Compendium.compendios-para-t20.db-0233-poderes.Item.i8233OrigCelebra]{Celebrante da Vida}, @UUID[Compendium.compendios-para-t20.db-0233-poderes.Item.i8233OrigVerdugo]{Verdugo da Morte}.</li>
  <li><strong>Nova Arma:</strong> @UUID[Compendium.compendios-para-t20.db-0233-equipamentos.Item.db233Zipana00001]{Zipana}.</li>
  <li><strong>Nova Magia:</strong> @UUID[Compendium.compendios-para-t20.db-0233-magias.Item.i8233ControlarAr]{Controlar Ar}.</li>
</ul>`
        },
        {
          _id: 'p8233UbaniMis004',
          name: '4. Classe Místico & Guias Elementais',
          content: `<h2>Nova Classe: Místico (p. 22–32)</h2>
<p>@UUID[Compendium.compendios-para-t20.db-0233-classes.Item.i8233ClasseMisti]{Místico}: PV 16 (+4/nível), PM 4/nível (+Sab), Misticismo e Vontade +4 perícias (+1 elemental), Armas Marciais.</p>
<p>Consulte os elementos e correspondências em @UUID[Compendium.compendios-para-t20.db-0233-tabelas.RollTable.t8233SeisElement]{Os Seis Elementos do Místico (1d6)} e todos os 46 poderes e 6 guias em <strong>db-0233-poderes</strong>.</p>`
        },
        {
          _id: 'p8233UbaniDis005',
          name: '5. Novas Distinções (Admissão & Poderes)',
          content: `<h2>Novas Distinções de Ubani (p. 34–43)</h2>
<ul>
  <li><strong>Gêmeo do Trovão (p. 34–37):</strong> Comunhão profunda com espírito elemental do trovão/relâmpago, seguindo os passos de Gilvir Mirandege. Marca: @UUID[Compendium.compendios-para-t20.db-0233-poderes.Item.i8233Dist0000001]{Comunhão Elétrica}.</li>
  <li><strong>Retalhador Panzajiri (p. 38–40):</strong> Especialista em lâminas retas e furtividade, treinado em rito hipnótico da mortalidade (ex.: Gizachini Ojumajele). Marca: @UUID[Compendium.compendios-para-t20.db-0233-poderes.Item.i8233Dist0000007]{Instinto Assassino}.</li>
  <li><strong>Senhor das Chamas (p. 41–43):</strong> Treinamento extremo em Halak-Tûr, regiões vulcânicas e em Pyra (mundo de Thyatis). Marca: @UUID[Compendium.compendios-para-t20.db-0233-poderes.Item.i8233Dist0000013]{Abraço da Chama}.</li>
</ul>`
        }
      ]
    },
    {
      _id: 'j8233StrSumula11',
      name: 'Supremo Tribunal Regreiro — Súmula de 11/2026 (DB #233)',
      sort: 200000,
      pages: [
        {
          _id: 'p8233StrPagina01',
          name: '1. Pareceres Oficiais (Páginas 44–48)',
          content: `<h2>Supremo Tribunal Regreiro — Súmula de 11/2026</h2>
<p><em>Exmos. Ministros Thiago Rosa Moreira e Rafael Dei Svaldi (DB #233, p. 44–48).</em></p>
<ul>
  <li><strong>Origem Pedinte + Bombardeiro Furtivo:</strong> Todos os dados de Ataque Furtivo são rolados novamente.</li>
  <li><strong>Tempero Especial:</strong> Soma +1 mesmo em bônus expressos em dados (+1d4 vira +1d4+1).</li>
  <li><strong>Poder Glutão (Ghanor) em T20:</strong> Compatível mediante aprovação do mestre; efeitos que dobram são aplicados antes de efeitos que somam (T20, p. 226).</li>
  <li><strong>Abençoar Arma + Armamento Sagrado:</strong> Recebe proficiência na arma forjada; ferramenta <em>inscrita</em> conta como símbolo sagrado para Energizar Símbolo Sagrado se empunhada; Desprezo Pelo Ordinário reduz à metade antes da RD.</li>
  <li><strong>O Dobro ou Nada:</strong> Não se aplica a Bombardeio Sequencial (afeta CD de item, sem CD própria).</li>
  <li><strong>Criatura da Noite (Vigilante Mascarado):</strong> Segue regras normais de Forma Selvagem e não permite empunhar itens.</li>
  <li><strong>Maaais Klunc em Melhor Amigo:</strong> Ainda exige testes de Inteligência normalmente.</li>
  <li><strong>Glamour + Preparar Poção (Duende):</strong> Pela regra rígida, possível, mas o mestre pode vetar por serem ilusões.</li>
  <li><strong>Instante Estoico vs. Dano Misto:</strong> Ataques de armas mágicas com dano elemental adicional são um dano único mágico, ignorando a RD contra dano não mágico.</li>
  <li><strong>Conjurar Armadilha (aprimoramento de 2º círculo):</strong> Exige acesso real ao 2º círculo; quem lança por habilidade excepcional sem ter o círculo não usa o aprimoramento.</li>
  <li><strong>Ventanista (Disfarce Elaborado):</strong> Usa seu nível de ventanista para requisitos de nível de classe.</li>
  <li><strong>Substituição de Perícia de Resistência:</strong> A perícia substituta passa a receber bônus de perícias de resistência.</li>
  <li><strong>Fabricar Itens Mágicos (PM sacrificados):</strong> Só recupera destruindo o item normalmente (T20, p. 334).</li>
  <li><strong>Língua dos Becos + Devoto de Megalokk:</strong> Não viola O&amp;R pois a perícia deixa de ser baseada em Carisma temporariamente.</li>
  <li><strong>Dilacerar / Mutagênico Despersonalizante / Magia Ampliada:</strong> Gatilho dispara 1x por rodada; dois personalizantes não acumulam; Magia Ampliada só dobra a área uma vez (FAQ, p. 36).</li>
</ul>`
        }
      ]
    },
    {
      _id: 'j8233CoracaoAcoJ',
      name: 'Aventura: Coração de Aço (DB #233)',
      sort: 300000,
      pages: [
        {
          _id: 'p8233CorAcoPg001',
          name: '1. Sinopse e Gancho (Cenas 1–2)',
          content: `<h2>Breves Jornadas: Coração de Aço (Nível 4)</h2>
<p><em>Por Daniel Duran. Arte por Dan Ramos (DB #233, p. 50–58).</em></p>
<p>Em Coridrian (Wynlla), o velho inventor anão insciente @UUID[Compendium.compendios-para-t20.db-0233-poderes.Item.i8233ParcKharadA]{Kharad (Parceiro Especial)} contrata o grupo por T$ 500 cada para retomar sua fábrica de construtos.</p>
<p><strong>Cena 2 — Portão Principal:</strong> Análise Ofício/Ladinagem CD 15; abertura com teste estendido Ofício, Ladinagem ou Força CD 20 (5 sucessos; falha total causa 3d6 fogo). Portão: DEF 5, RD 10, 200 PV (destruir causa 4d6 fogo e fere Kharad).</p>`
        },
        {
          _id: 'p8233CorAcoPg002',
          name: '2. Interior da Fábrica (Cenas 3–5)',
          content: `<h2>Perigos Térmicos, Óleo e Construtos</h2>
<ul>
  <li><strong>Calor Contínuo:</strong> A cada cena no interior, Fortitude CD 15 (+1 por teste anterior) ou sofre 1d6 fogo (só curado fora da fábrica).</li>
  <li><strong>Cena 3 — Vazamento de Óleo:</strong> Acrobacia CD 10 ao se mover ou cai; ataque de 8 @UUID[Compendium.compendios-para-t20.db-0233-ameacas.Actor.gq8233GlopOleoAA]{Glops de Óleo (ND 1/2)}.</li>
  <li><strong>Cena 4 — Esteiras e Estilhaços:</strong> Perigo complexo @UUID[Compendium.compendios-para-t20.db-0233-ameacas.Actor.gq8233GalpaoHaza]{Atravessar o Galpão (ND 3)} e tabela @UUID[Compendium.compendios-para-t20.db-0233-tabelas.RollTable.t8233GalpaoFalha]{Falhas em Atravessar o Galpão (1d6)}.</li>
  <li><strong>Cena 5 — Mãos da Obra:</strong> Confronto com 4 @UUID[Compendium.compendios-para-t20.db-0233-ameacas.Actor.gq8233BracoMecan]{Braços Mecânicos (ND 1)} visando imobilizar e desacordar.</li>
</ul>`
        },
        {
          _id: 'p8233CorAcoPg003',
          name: '3. Coração da Máquina & Epílogo (Cena 6)',
          content: `<h2>Cena 6 — Coração da Máquina</h2>
<p>O golem desperto @UUID[Compendium.compendios-para-t20.db-0233-ameacas.Actor.gq8233AxelConstr]{Axel (ND 4)} tenta libertar o elemental de fogo aprisionado na esfera metálica (DEF 8, RD 10, 150 PV; explode por 4d6 metade impacto/fogo Ref CD 20).</p>
<ul>
  <li><strong>Acordo Diplomático:</strong> Teste estendido de Diplomacia ou Enganação (CD 20 +1 por teste anterior, 5 sucessos). Recompensa extra: melhoria gratuita (ou material mitral/adamante) por personagem!</li>
  <li><strong>Apoiar Axel:</strong> Enfrenta @UUID[Compendium.compendios-para-t20.db-0233-ameacas.Actor.gq8233KharadMeca]{Kharad Mecanizado (ND 4)}; recompensa em matéria-prima equivalente a T$ 2.000.</li>
  <li><strong>Apoiar Kharad:</strong> Enfrenta @UUID[Compendium.compendios-para-t20.db-0233-ameacas.Actor.gq8233AxelConstr]{Axel (ND 4)}; pagamento integral de T$ 500 cada.</li>
</ul>
<p>Ao final, todos avançam para o <strong>5º nível</strong>.</p>`
        }
      ]
    },
    {
      _id: 'j8233Gazeta165AA',
      name: 'Gazeta do Reinado — Edição 165 (DB #233)',
      sort: 400000,
      pages: [
        {
          _id: 'p8233Gaz165Pg001',
          name: '1. Crônicas e Ganchos (Páginas 60–61)',
          content: `<h2>Gazeta do Reinado #165</h2>
<ul>
  <li><strong>Destruam a Ânfora da Ganância (Gallien, Supremacia Purista):</strong> A Sumo-Purificadora Izanna ordena a destruição da Ânfora furtada do templo de Arsenal antes que seu conteúdo corrompa ainda mais a cidade.</li>
  <li><strong>Imposto de Sangue em Maramorth (Aslothia):</strong> O grão-duque vampírico Kavomar volta a enviar patrulhas de osteons para o sorteio anual de um jovem do feudo.</li>
  <li><strong>Luto e Silêncio na Ordem da Luz (Norm):</strong> Sir Verräter foi encontrado morto com uma lâmina enferrujada sob a estátua de Khalmyr; caçadores de recompensa buscam o culpado enquanto comerciantes silenciam.</li>
</ul>`
        }
      ]
    }
  ];

  for (const j of journals) {
    await saveJournalToPack(db, j);
    console.log(`✓ Diário "${j.name}" salvo com ${j.pages.length} páginas.`);
  }

  await db.close();
}

if (require.main === module) {
  injectJournals().catch((err) => {
    console.error('❌ Erro ao injetar diários DB #233:', err);
    process.exit(1);
  });
}

module.exports = { injectJournals };
