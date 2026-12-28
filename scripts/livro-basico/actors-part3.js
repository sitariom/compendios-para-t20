#!/usr/bin/env node
/**
 * Atores — Parte 3 de PUB-LIVRO-BASICO (Tormenta 20 — Livro Básico JdA)
 * Capítulo 7: Os Sszzaazitas, Os Trolls Nobres, Os Dragões, A Tormenta e Perigos Complexos
 * PDF pp. 310–329 (páginas impressas pp. 304–321).
 *
 * Contém 28 ameaças (NPCs) e 4 perigos complexos (hazards) = 32 atores.
 */

const {
  FONTE_LABEL,
  ICONS,
  T,
  safeIcon,
  npcEquip,
  buildNpcActor,
  buildHazardActor,
  buildWeaponAttack,
  buildSpecialPower,
  buildSpellItem,
  buildCanonicalBiography
} = require('./helpers');

const fonte = (p) => `${FONTE_LABEL}, p. ${p}`;

const AI = (file) => safeIcon(`systems/tormenta20/icons/ameacas/${file}`, ICONS.svgSkills);
const PA = (file) => safeIcon(`systems/tormenta20/icons/poderes/ameacas/${file}`, ICONS.combate);
const SP = (file) => safeIcon(`systems/tormenta20/icons/magias/${file}`, ICONS.svgPotion);

function bio(nome, citacao, observador, descricao, page, citacaoAutor = nome) {
  return buildCanonicalBiography({
    nome,
    citacao,
    citacaoAutor,
    observador: String(observador || '').replace(/\s*—\s*/g, ', '),
    observadorAutor: 'Grunk Ferroforja',
    observadorCargo: 'Goblin Escriba',
    descricao,
    fonte: fonte(page)
  });
}

function spell(opts) {
  return buildSpellItem({
    ...opts,
    description: String(opts.description || '').replace(/\bCD\s*\d+\b/gi, 'CD da magia'),
    resistencia: String(opts.resistencia || '').replace(/\bCD\s*\d+\b/gi, 'CD da magia'),
    source: fonte(opts.page)
  });
}

const LEFEU_IMUNIDADES = {
  imunidadesDano: ['acido', 'eletricidade', 'fogo', 'frio', 'luz', 'trevas'],
  icValue: ['paralisia', 'cansaco', 'metabolismo', 'metamorfose'],
  icCustom: 'acertos críticos, veneno'
};

const DRAGON_IMUNIDADES = {
  imunidadesDano: ['fogo'],
  vulnerabilidadesDano: ['frio'],
  icValue: ['atordoamento', 'cansaco', 'metamorfose', 'paralisia']
};

function lefeuTraits(insanidadeTxt, cd) {
  return [
    buildSpecialPower({
      name: 'Imunidades Lefeu',
      img: PA('imunidade-aberrante.webp'),
      execucao: 'passive',
      description: '<p>Lefeu são imunes a acertos críticos, ácido, cansaço, eletricidade, fogo, frio, luz, paralisia, metabolismo, metamorfose, trevas e veneno.</p>',
      flavorPhrase: 'A lâmina desliza sobre uma geometria que não pertence a este mundo.',
      flavorAction: 'A biologia aberrante da criatura rejeita venenos, extremos elementais e ferimentos vitais comuns.'
    }),
    buildSpecialPower({
      name: 'Insanidade da Tormenta',
      img: PA('insanidade-tormenta.webp'),
      execucao: 'passive',
      cd,
      resistencia: 'Vontade evita',
      description: `<p>Uma criatura que veja um ou mais lefeu deve fazer um teste de Vontade contra o lefeu de maior ND. Se falhar, perde <strong>${insanidadeTxt}</strong> (+1 PM para cada lefeu além do primeiro). Se for reduzida a 0 PM, fica confusa. Uma criatura só é afetada por esta habilidade uma vez por dia.</p>`,
      flavorPhrase: 'As arestas impossíveis da criatura arranham a memória de quem ousa encará-la.',
      flavorAction: 'Quem contempla o demônio da Tormenta tem sua sanidade drenada em pontos de mana.'
    }),
    buildSpecialPower({
      name: 'Percepção Temporal',
      img: PA('percepcao-temporal.webp'),
      execucao: 'passive',
      description: '<p>Um lefeu soma sua Sabedoria em testes de ataque, Defesa e Reflexos (já contabilizado na ficha).</p>',
      flavorPhrase: 'Ele desviou antes mesmo que a corda do arco vibrasse.',
      flavorAction: 'O demônio percebe frações de segundo adiante, reagindo com precisão perturbadora.'
    }),
    buildSpecialPower({
      name: 'Visão Ampla',
      img: PA('visao-ampla.webp'),
      execucao: 'passive',
      description: '<p>Um lefeu recebe +5 em Percepção e não pode ser flanqueado (já contabilizado na ficha).</p>',
      flavorPhrase: 'Não existe ponto cego em um corpo feito para espreitar de todos os ângulos.',
      flavorAction: 'A criatura enxerga simultaneamente todas as direções ao seu redor.'
    })
  ];
}

function dragonCommonTraits({ hasMetamorfose = false, hasMagiaDraconica = false, resMagia = 1 } = {}) {
  const list = [
    buildSpecialPower({
      name: 'Imunidades Dracônicas',
      img: PA('imunidade-draconica.webp'),
      execucao: 'passive',
      description: '<p>Dragões são imunes a efeitos de atordoamento, cansaço, dano do tipo de seu sopro (fogo), metamorfose e paralisia.</p>',
      flavorPhrase: 'O fogo que consome reinos apenas aquece minhas escamas.',
      flavorAction: 'A natureza primordial de Kallyadranoch torna o dragão imune a diversos efeitos debilitantes e ao fogo.'
    }),
    buildSpecialPower({
      name: `Resistência a Magia +${resMagia}`,
      img: PA('resistencia-magia.webp'),
      execucao: 'passive',
      description: `<p>O dragão recebe +${resMagia} em testes de resistência contra magias.</p>`,
      flavorPhrase: 'Truques mortais se desfazem antes de tocar sangue dracônico.',
      flavorAction: 'A aura mágica inata do dragão dificulta qualquer feitiço direcionado contra ele.'
    })
  ];
  if (hasMetamorfose) {
    list.push(buildSpecialPower({
      name: 'Metamorfose Dracônica',
      img: PA('metamorfose-draconica.webp'),
      execucao: 'full',
      description: '<p>O dragão pode se transformar em outras criaturas, como a magia Metamorfose (mas sem limitação para tamanhos menores que o seu). Costuma usar esta habilidade para se infiltrar em sociedades humanoides. Um dragão morto reverte à sua forma original.</p>',
      flavorPhrase: 'Nem todo senhor de olhos dourados é o nobre que afirma ser.',
      flavorAction: 'O dragão remodela sua forma colossal para assumir aparências menores ou humanoides.'
    }));
  }
  if (hasMagiaDraconica) {
    list.push(buildSpecialPower({
      name: 'Magia Dracônica',
      img: PA('magia-draconica.webp'),
      execucao: 'passive',
      description: '<p>O dragão pode lançar magias sem palavras mágicas, gestos ou concentração.</p>',
      flavorPhrase: 'Minha vontade é o bastante para dobrar a trama da realidade.',
      flavorAction: 'O dragão conjura feitiços apenas com a força do pensamento, mesmo em pleno combate.'
    }));
  }
  return list;
}

function buildActorsPart3() {
  return [
    // =========================================================================
    // OS SSZZAAZITAS (PDF pp. 310–312 | impressas pp. 304–306)
    // =========================================================================
    buildNpcActor({
      name: 'Cascavel',
      nd: '1/4',
      cd: 16,
      tipoMonstro: 'ani',
      raca: 'Animal',
      tamanho: 'min',
      deslocamento: '6m (4q), escalar 6m (4q), natação 9m (6q)',
      sentidos: 'faro, visão na penumbra',
      tesouro: '1 dose de peçonha comum (CD 15 para extrair)',
      img: AI('cascavel.png'),
      tokenTexture: T('2mtt/snake.png'),
      atributos: { for: -2, des: 3, con: 0, int: -5, sab: 0, car: -4 },
      attributes: { pv: { value: 2, max: 2 }, pm: { value: 0, max: 0 }, defesa: { value: 13 } },
      pericias: { inic: 5, perc: 3, fort: 2, refl: 5, vont: -1, luta: 7, furt: 12 },
      ataquescac: 'Mordida +7 (1d4 mais veneno)',
      biography: bio(
        'Cascavel',
        'O chocalho anuncia a traição um instante tarde demais.',
        'Os sszzaazitas escondem essas viborinhas em jarros de vinho, baús de tesouro e até sob o travesseiro de diplomatas incautos. Um descuido e o banquete vira velório.',
        'peçonhenta e silenciosa até o instante final, é um animal sagrado para os cultistas de Sszzaas. Em esconderijos e templos do Deus da Traição, cascavéis servem como familiares, sentinelas camufladas e armadilhas vivas capazes de abater alvos desavisados com uma única picada carregada de peçonha comum.',
        304
      ),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PA('mordida.webp'),
          dano: '1d4',
          tipoDano: 'perfuracao',
          periciaAtaque: 'luta',
          description: '<p>Se acertar, inocula o veneno da cascavel (perde 1d12 PV; Fortitude CD 16 evita).</p>',
          flavorPhrase: 'Chhh-tsssk!',
          flavorAction: 'A víbora salta como uma mola e crava as presas cheias de peçonha.'
        }),
        buildSpecialPower({
          name: 'Veneno',
          img: PA('veneno.webp'),
          execucao: 'passive',
          cd: 16,
          resistencia: 'Fortitude evita',
          description: '<p>Perde 1d12 pontos de vida (Fort CD 16 evita).</p>',
          flavorPhrase: 'Um ardor gélido sobe pelas veias em poucos batimentos.',
          flavorAction: 'A peçonha inoculada pela mordida exige resistência imediata de Fortitude.'
        }),
        buildSpecialPower({
          name: 'Familiar (Cobra)',
          img: PA('veneno.webp'),
          execucao: 'passive',
          description: '<p>A cascavel pode atuar como familiar arcano (veja poder independente <em>Familiar: Cobra</em>, p. 38): a CD dos testes de <strong>Fortitude</strong> para resistir às suas magias aumenta em <strong>+1</strong>. Você pode se comunicar telepaticamente com ela em alcance longo.</p>',
          flavorPhrase: 'O guizo cala e os olhos verticais sintonizam com a mente do mestre.',
          flavorAction: 'Enroscada ao redor do antebraço, a serpente fortalece as magias de resistência corporal do conjurador.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Jiboia',
      nd: '1/2',
      tipoMonstro: 'ani',
      raca: 'Animal',
      tamanho: 'med',
      deslocamento: '6m (4q), escalar 6m (4q), natação 9m (6q)',
      sentidos: 'faro, visão na penumbra',
      tesouro: 'Nenhum',
      img: AI('jiboia.png'),
      tokenTexture: T('2mtt/constrictorsnake.png'),
      atributos: { for: 2, des: 3, con: 1, int: -5, sab: 1, car: -4 },
      attributes: { pv: { value: 14, max: 14 }, pm: { value: 0, max: 0 }, defesa: { value: 14 } },
      pericias: { inic: 5, perc: 3, fort: 3, refl: 5, vont: 0, luta: 9, furt: 7 },
      ataquescac: 'Mordida +9 (1d6+4)',
      biography: bio(
        'Jiboia',
        'Cada expiração sua cede espaço para o meu abraço.',
        'Não subestime uma serpente sem veneno. Vi um guarda forte de Valkaria desmaiar em silêncio enquanto o réptil se desenrolava devagar ao redor das costelas dele.',
        'é uma serpente constritora encontrada tanto em matas fechadas quanto nos fossos e alçapões de templos sszzaazitas. Sem depender de peçonha, ela embosca a presa em silêncio, crava os dentes para firmar a investida e envolve o corpo da vítima com força implacável até esmagar sua resistência.',
        304
      ),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PA('mordida.webp'),
          dano: '1d6+4',
          tipoDano: 'perfuracao',
          periciaAtaque: 'luta',
          description: '<p>Mordida que permite acionar Agarrar Aprimorado (teste +9) como ação livre.</p>',
          flavorPhrase: 'Um bote mudo irrompe das sombras da folhagem.',
          flavorAction: 'As mandíbulas se fecham para prender a presa antes dos anéis musculosos avançarem.'
        }),
        buildSpecialPower({
          name: 'Agarrar Aprimorado',
          img: PA('agarrar.webp'),
          execucao: 'free',
          description: '<p>Se a jiboia acerta um ataque de mordida, pode fazer a manobra agarrar (teste +9).</p>',
          flavorPhrase: 'Escamas musculosas se fecham como uma corda viva.',
          flavorAction: 'Aproveitando a mordida, a jiboia tenta enlaçar e imobilizar o alvo.'
        }),
        buildSpecialPower({
          name: 'Constrição',
          img: PA('agarrar.webp'),
          execucao: 'free',
          description: '<p>No início de cada um de seus turnos, a jiboia causa 2d6+4 pontos de dano de impacto na criatura que estiver agarrando.</p>',
          flavorPhrase: 'O ar foge dos pulmões sob a pressão implacável.',
          flavorAction: 'A serpente aperta seus anéis, esmagando a criatura agarrada.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Naja',
      nd: '1',
      cd: 18,
      tipoMonstro: 'ani',
      raca: 'Animal',
      tamanho: 'peq',
      deslocamento: '6m (4q), escalar 6m (4q), natação 6m (4q)',
      sentidos: 'faro, visão na penumbra',
      tesouro: '1 dose de peçonha concentrada (CD 16 para extrair)',
      img: AI('naja.png'),
      tokenTexture: T('2mtt/giantcoralsnake.png'),
      atributos: { for: -1, des: 4, con: 1, int: -5, sab: 0, car: -4 },
      attributes: { pv: { value: 13, max: 13 }, pm: { value: 0, max: 0 }, defesa: { value: 17 } },
      pericias: { inic: 8, perc: 3, fort: 5, refl: 10, vont: 1, luta: 12, furt: 10 },
      ataquescac: 'Mordida +12 (1d4 mais veneno)',
      biography: bio(
        'Naja',
        'Quando o capelo se abre, já não há espaço para recuar.',
        'Os cultistas da Serpente guardam antídotos no bolso interno exatamente por causa delas. Um capricho de peçonha concentrada não perdoa nem o próprio dono.',
        'é uma serpente ágil e letal, erguendo o capelo ameaçador antes de desferir ataques fulminantes. Reverenciada pelos devotos de Sszzaas como o próprio emblema do deus traidor, guarda covis, cofres e passagens secretas, injetando peçonha concentrada capaz de derrubar guerreiros veteranos em poucas rodadas.',
        304
      ),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PA('mordida.webp'),
          dano: '1d4',
          tipoDano: 'perfuracao',
          periciaAtaque: 'luta',
          description: '<p>Se acertar, inocula o veneno da naja (1d12 PV por 3 rodadas; Fort CD 18 reduz para 1 rodada).</p>',
          flavorPhrase: 'O capelo se abre e a cabeça mergulha como um dardo.',
          flavorAction: 'As presas da naja atravessam a defesa e despejam peçonha concentrada.'
        }),
        buildSpecialPower({
          name: 'Veneno',
          img: PA('veneno.webp'),
          execucao: 'passive',
          cd: 18,
          resistencia: 'Fortitude reduz para uma rodada',
          description: '<p>Perde 1d12 pontos de vida durante 3 rodadas (Fort CD 18 reduz para uma rodada).</p>',
          flavorPhrase: 'A peçonha queima como brasa líquida sob a pele.',
          flavorAction: 'Mesmo quem resiste parcialmente ainda sofre o efeito tóxico inicial.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Sucuri',
      nd: '3',
      tipoMonstro: 'ani',
      raca: 'Animal',
      tamanho: 'gra',
      deslocamento: '6m (4q), escalar 9m (6q), natação 9m (6q)',
      sentidos: 'faro, visão na penumbra',
      tesouro: 'Nenhum',
      img: AI('sucuri.png'),
      tokenTexture: T('2mtt/bigsnake1.png'),
      atributos: { for: 6, des: 2, con: 4, int: -5, sab: 1, car: -4 },
      attributes: { pv: { value: 88, max: 88 }, pm: { value: 0, max: 0 }, defesa: { value: 19 } },
      pericias: { inic: 5, perc: 4, fort: 9, refl: 15, vont: 3, luta: 18, furt: 8 },
      ataquescac: 'Mordida +18 (2d6+14)',
      biography: bio(
        'Sucuri',
        'A água turva não esconde troncos... esconde a minha fome.',
        'Eu vi uma sucuri arrastar um cavalo selado para o fundo de um igarapé em Galrasia. Não sobrou nem o som da ferradura batendo na lama.',
        'é uma serpente colossal capaz de deslizar pelas águas e galhos altos sem erguer uma única ondulação denunciadora. Emprega força brutal em vez de veneno, agarrando presas grandes com mandíbulas gigantescas e triturando ossos e armaduras com constrição implacável, sendo favorita para emboscadas em santuários alagados dos sszzaazitas.',
        304
      ),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PA('mordida.webp'),
          dano: '2d6+14',
          tipoDano: 'perfuracao',
          periciaAtaque: 'luta',
          description: '<p>Ao acertar, permite acionar Agarrar Aprimorado (teste +20) como ação livre.</p>',
          flavorPhrase: 'A superfície explode em espuma e presas curvas.',
          flavorAction: 'A bocarra descomunal prende a vítima para puxá-la aos anéis constritores.'
        }),
        buildSpecialPower({
          name: 'Agarrar Aprimorado',
          img: PA('agarrar.webp'),
          execucao: 'free',
          description: '<p>Se a sucuri acerta um ataque de mordida, pode fazer a manobra agarrar (teste +20).</p>',
          flavorPhrase: 'Anéis grossos como toras se fecham num piscar de olhos.',
          flavorAction: 'A serpente aproveita o impacto da mordida para imobilizar a presa.'
        }),
        buildSpecialPower({
          name: 'Constrição',
          img: PA('agarrar.webp'),
          execucao: 'free',
          description: '<p>No início de cada um de seus turnos, a sucuri causa 4d6+14 pontos de dano de impacto na criatura que estiver agarrando.</p>',
          flavorPhrase: 'Aço e costelas rangem em uníssono sob o aperto.',
          flavorAction: 'O corpo gigantesco comprime continuamente a vítima agarrada.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Nagah Guardião',
      nd: '3',
      tipoMonstro: 'hum',
      raca: 'Nagah',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'visão na penumbra',
      tesouro: 'Padrão',
      equipamento: 'Cimitarras x2',
      resistenciasTexto: 'resistência a veneno +5',
      img: AI('nagah-guardiao.png'),
      tokenTexture: T('2mtt/serpentfolkfighter1.png'),
      atributos: { for: 4, des: 3, con: 2, int: 0, sab: 0, car: 0 },
      attributes: { pv: { value: 45, max: 45 }, pm: { value: 0, max: 0 }, defesa: { value: 21 } },
      pericias: { inic: 6, perc: 3, fort: 6, refl: 11, vont: 9, luta: 14, enga: 4, furt: 6 },
      ataquescac: 'Duas cimitarras +14 (1d6+6, 18) e cauda +14 (1d6+6)',
      biography: bio(
        'Nagah Guardião',
        'Por séculos fingimos amar a floresta. Agora nossa lâmina serve ao verdadeiro mestre.',
        'Os machos nagah lutam como dançarinos frios: duas cimitarras em arco na frente e a cauda serpentina derrubando seus calcanhares quando você olha para cima.',
        'é um guerreiro de torso humanoide e corpo ofídio, membro da raça que enganou todo o Reinado fingindo devoção a Allihanna enquanto tramava o retorno de Sszzaas. Presente em quase todos os covis sszzaazitas, protege sacerdotisas e segredos proibidos com golpes velozes de cimitarra e chicotadas precisas de sua cauda muscular.',
        305
      ),
      items: [
        buildWeaponAttack({
          name: 'Cimitarra',
          img: ICONS.cimitarra,
          dano: '1d6+6',
          tipoDano: 'corte',
          criticoMargem: 18,
          ataques: 2,
          qtd: 2,
          proficiencia: 'marcial',
          periciaAtaque: 'luta',
          description: '<p>Dois ataques de cimitarra por ação agredir.</p>',
          flavorPhrase: 'Aço curvo e silvo ofídio cortam o ar em compasso duplo.',
          flavorAction: 'O guardião desfere dois cortes velozes com suas cimitarras.'
        }),
        buildWeaponAttack({
          name: 'Cauda',
          img: PA('cauda.webp'),
          dano: '1d6+6',
          tipoDano: 'impacto',
          periciaAtaque: 'luta',
          description: '<p>Ataque adicional com a cauda serpentina.</p>',
          flavorPhrase: 'A cauda escamosa varre o solo em golpe seco.',
          flavorAction: 'O corpo ofídio açoita o inimigo para completar a ofensiva.'
        }),
        buildSpecialPower({
          name: 'Fraquezas Ofídias',
          img: PA('vulnerabilidade.webp'),
          execucao: 'passive',
          description: '<p>O nagah guardião sofre 1 ponto de dano adicional para cada dado de dano de frio e –5 em testes de resistência contra Músicas de Bardo.</p>',
          flavorPhrase: 'O gelo entorpece o sangue frio; melodias capturam o olhar fixo.',
          flavorAction: 'Vulnerabilidade característica da anatomia serpentina dos nagahs.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Nagah Mística',
      nd: '6',
      cd: 24,
      tipoMonstro: 'hum',
      raca: 'Nagah',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'visão na penumbra',
      tesouro: 'Padrão',
      equipamento: 'Adaga, essência de mana',
      resistenciasTexto: 'resistência a veneno +5',
      img: AI('nagah-mistica.png'),
      tokenTexture: T('2mtt/serpentfolkwizard1.png'),
      atributos: { for: 1, des: 3, con: 2, int: 4, sab: 2, car: 2 },
      attributes: { pv: { value: 160, max: 160 }, pm: { value: 35, max: 35 }, defesa: { value: 20 } },
      pericias: { inic: 8, perc: 6, fort: 6, refl: 12, vont: 18, luta: 18, conh: 10, enga: 9, furt: 10, intu: 9, mist: 10 },
      ataquescac: 'Adaga +18 (1d6+6, 19) e cauda +18 (1d6+6)',
      biography: bio(
        'Nagah Mística',
        'Apenas uma de nós é real — adivinhe qual enquanto o relâmpago nasce.',
        'Quando uma nagah fêmea entra em cena, os guardiões não são o problema. Ela dobra o tempo, multiplica sua imagem e frita a linha inteira antes de você piscar.',
        'é uma conjuradora e líder nata entre os nagahs, comandando machos guerreiros e células sszzaazitas com intelecto afiado e devoção calculista ao Deus da Traição. Combinando ilusões defensivas, aceleração arcana e descargas fulminantes de eletricidade, transforma qualquer corredor estreito em uma armadilha mortal para heróis imprudentes.',
        305
      ),
      items: [
        buildWeaponAttack({
          name: 'Adaga',
          img: ICONS.adaga,
          dano: '1d6+6',
          tipoDano: 'perfuracao',
          criticoMargem: 19,
          proficiencia: 'simples',
          periciaAtaque: 'luta',
          description: '<p>Ataque ágil de adaga usado em conjunto com a cauda.</p>',
          flavorPhrase: 'Uma lâmina curta para silenciar quem chega perto demais.',
          flavorAction: 'A nagah mística investe com a adaga em movimento preciso.'
        }),
        buildWeaponAttack({
          name: 'Cauda',
          img: PA('cauda.webp'),
          dano: '1d6+6',
          tipoDano: 'impacto',
          periciaAtaque: 'luta',
          description: '<p>Ataque de impacto com a cauda serpentina.</p>',
          flavorPhrase: 'A cauda serpenteia e estala contra a armadura.',
          flavorAction: 'Um chicote muscular mantém o adversário à distância.'
        }),
        npcEquip('Essência de mana', 'consumivel', { qtd: 1, esp: 0.5, preco: 50, img: ICONS.essencia, desc: '<p>Recupera 1d4 PM quando ingerida.</p>' }),
        buildSpecialPower({
          name: 'Magia Acelerada',
          img: ICONS.magiaPoder,
          execucao: 'free',
          custo: 4,
          description: '<p>Uma vez por rodada, quando lança uma magia com execução de ação completa ou menor, a nagah mística muda a execução dela para livre.</p>',
          flavorPhrase: 'O encantamento escorre entre duas respirações.',
          flavorAction: 'Gasta 4 PM para acelerar a conjuração de uma magia para ação livre.'
        }),
        buildSpecialPower({
          name: 'Fraquezas Ofídias',
          img: PA('vulnerabilidade.webp'),
          execucao: 'passive',
          description: '<p>A nagah mística sofre 1 ponto de dano adicional para cada dado de dano de frio e –5 em testes de resistência contra Músicas de Bardo.</p>',
          flavorPhrase: 'Até a feitiçaria ofídia teme o inverno e a canção do bardo.',
          flavorAction: 'Vulnerabilidade biológica herdada por todos os nagahs.'
        }),
        spell({
          name: 'Imagem Espelhada',
          img: SP('imagem-espelhada.webp'),
          circulo: 1,
          tipo: 'arc',
          escola: 'ilu',
          execucao: 'action',
          custoPM: 5,
          alcance: 'pessoal',
          alvo: 'você',
          duracao: 'scene',
          page: 305,
          description: '<p>Cinco cópias ilusórias da nagah surgem ao seu redor, concedendo a ela +10 na Defesa. Cada vez que um ataque erra a nagah, uma das cópias desaparece e o bônus na Defesa diminui em 2.</p>',
          flavorPhrase: 'Qual das serpentes você pretende ferir hoje?',
          flavorAction: 'Cinco reflexos idênticos ondulam ao redor da conjuradora.'
        }),
        spell({
          name: 'Relâmpago',
          img: SP('relampago.webp'),
          circulo: 2,
          tipo: 'arc',
          escola: 'evo',
          execucao: 'action',
          custoPM: 5,
          alcance: 'medio',
          area: 'linha',
          duracao: 'inst',
          resistencia: 'Reflexos reduz à metade',
          formulaDano: '8d6',
          tipoDano: 'eletricidade',
          page: 305,
          description: '<p>A nagah causa 8d6 pontos de dano de eletricidade em todas as criaturas em uma linha com alcance médio (Reflexos reduz à metade).</p>',
          flavorPhrase: 'Sszzaas sorri no trovão!',
          flavorAction: 'Um arco elétrico atravessa a linha de oponentes com estrondo ensurdecedor.'
        }),
        spell({
          name: 'Velocidade',
          img: SP('velocidade.webp'),
          circulo: 2,
          tipo: 'arc',
          escola: 'tra',
          execucao: 'action',
          custoPM: 3,
          alcance: 'pessoal',
          alvo: 'você',
          duracao: 'sust',
          page: 305,
          description: '<p>A nagah pode executar uma ação padrão adicional por turno, que não pode ser usada para lançar magias.</p>',
          flavorPhrase: 'Mais rápida que o bote da mais velha víbora.',
          flavorAction: 'O tempo parece desacelerar ao redor do corpo ofídio da maga.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Cultista de Sszzaas',
      nd: '7',
      cd: 26,
      tipoMonstro: 'mon',
      raca: 'Medusa',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Padrão',
      equipamento: 'Adaga certeira, couraça, escudo leve, símbolo sagrado de Sszzaas',
      resistenciasTexto: 'resistência a veneno +5',
      img: AI('cultista-da-traicao.png'),
      tokenTexture: T('2mtt/aztecmedusa.png'),
      atributos: { for: 0, des: 2, con: 0, int: 4, sab: 4, car: 5 },
      attributes: { pv: { value: 160, max: 160 }, pm: { value: 40, max: 40 }, defesa: { value: 29 } },
      pericias: { inic: 11, perc: 12, fort: 7, refl: 14, vont: 20, luta: 22, enga: 20, intu: 20, reli: 17 },
      ataquescac: 'Adaga +22 (1d4+4, 19, mais veneno)',
      biography: bio(
        'Cultista de Sszzaas',
        'Ajoelhe-se e beije a serpente; ela prometeu poupar quem traísse primeiro.',
        'Quando a máscara cai em uma mansão do Reinado, quase sempre há uma medusa sorrindo atrás do altar. Não olhe nos olhos dela e nunca aceite o cálice.',
        'é uma devota do Grande Corruptor que opera à frente de cabalas ocultas nas sombras de mansões sinistras e tavernas discretas. Prometendo poder e riquezas aos seus asseclas enquanto tece planos dentro de planos, combina magia divina sombria, ataques furtivos venenosos e um olhar paralisante terrível para eliminar traidores e investigadores.',
        306
      ),
      items: [
        buildWeaponAttack({
          name: 'Adaga certeira',
          img: ICONS.adaga,
          dano: '1d4+4',
          tipoDano: 'perfuracao',
          criticoMargem: 19,
          proficiencia: 'simples',
          periciaAtaque: 'luta',
          description: '<p>Adaga certeira embebida em veneno (perde 2d12 PV durante 3 rodadas; Fort CD 26 reduz para uma rodada).</p>',
          flavorPhrase: 'Uma carícia fria entre as costelas vale mais que mil discursos.',
          flavorAction: 'A lâmina certeira busca o ponto fraco carregada de peçonha.'
        }),
        npcEquip('Couraça', 'pesada', { qtd: 1, esp: 5, preco: 500, def: 5, pen: -4, img: ICONS.couraca }),
        npcEquip('Escudo leve', 'escudo', { qtd: 1, esp: 1, preco: 5, def: 1, pen: -1, img: ICONS.escudoLeve, slotType: 'hand' }),
        npcEquip('Símbolo sagrado de Sszzaas', 'acessorio', { qtd: 1, esp: 1, preco: 5, img: ICONS.simbolo }),
        buildSpecialPower({
          name: 'Ataque Furtivo',
          img: PA('ataque-furtivo.webp'),
          execucao: 'passive',
          description: '<p>Uma vez por rodada, a cultista de Sszzaas causa +5d6 pontos de dano com ataques corpo a corpo, ou à distância em alcance curto, contra alvos desprevenidos ou que ela esteja flanqueando.</p>',
          flavorPhrase: 'É mais fácil apunhalar quem confia na sua palavra.',
          flavorAction: 'Adiciona 5d6 de dano preciso em alvos desprevenidos ou flanqueados.'
        }),
        buildSpecialPower({
          name: 'Olhar Atordoante',
          img: PA('olhar-petrificante.webp'),
          execucao: 'move',
          cd: 26,
          alcance: 'curto',
          resistencia: 'Fortitude evita',
          description: '<p>Uma criatura em alcance curto fica atordoada por uma rodada (apenas uma vez por cena; Fort CD 26 evita).</p>',
          flavorPhrase: 'As serpentes nos cabelos sibilam enquanto os olhos dourados travam a presa.',
          flavorAction: 'Um relance petrificante paralisa a vítima por uma rodada inteira.'
        }),
        buildSpecialPower({
          name: 'Veneno',
          img: PA('veneno.webp'),
          execucao: 'passive',
          cd: 26,
          resistencia: 'Fortitude reduz para uma rodada',
          description: '<p>Perde 2d12 pontos de vida durante 3 rodadas (Fort CD 26 reduz para uma rodada).</p>',
          flavorPhrase: 'O veneno de Sszzaas não mata depressa — ele ensina.',
          flavorAction: 'Peçonha virulenta inoculada pela adaga da cultista.'
        }),
        spell({
          name: 'Arma Mágica',
          img: SP('arma-magica.webp'),
          circulo: 1,
          tipo: 'div',
          escola: 'tra',
          execucao: 'action',
          alcance: 'toque',
          alvo: '1 arma',
          duracao: 'scene',
          page: 306,
          description: '<p>A arma afetada fornece +1 em testes de ataque e rolagens de dano (melhorável com PM).</p>',
          flavorPhrase: 'Que o fio desta lâmina saboreie a traição.',
          flavorAction: 'Energia divina sombria percorre a arma tocada.'
        }),
        spell({
          name: 'Comando',
          img: SP('comando.webp'),
          circulo: 1,
          tipo: 'div',
          escola: 'enc',
          execucao: 'action',
          alcance: 'curto',
          alvo: '1 humanoide',
          duracao: 'round',
          resistencia: 'Vontade anula',
          page: 306,
          description: '<p>Você dá uma ordem irresistível ao alvo (como fugir, largar, sentar ou parar).</p>',
          flavorPhrase: 'Ajoelhe-se diante do Grande Corruptor.',
          flavorAction: 'Uma sílaba carregada de autoridade profana tenta dobrar a vontade do alvo.'
        }),
        spell({
          name: 'Curar Ferimentos',
          img: SP('curar-ferimentos.webp'),
          circulo: 1,
          tipo: 'div',
          escola: 'evo',
          execucao: 'action',
          alcance: 'toque',
          alvo: '1 criatura',
          duracao: 'inst',
          formulaCura: '2d8+2',
          page: 306,
          description: '<p>Você canaliza energia positiva que cura 2d8+2 pontos de vida (melhorável com PM).</p>',
          flavorPhrase: 'Ainda não terminou de me servir.',
          flavorAction: 'Uma luz esverdeada sela cortes e ferimentos.'
        }),
        spell({
          name: 'Escuridão',
          img: SP('escuridao.webp'),
          circulo: 1,
          tipo: 'div',
          escola: 'nec',
          execucao: 'action',
          alcance: 'curto',
          alvo: '1 objeto',
          duracao: 'scene',
          resistencia: 'Vontade anula (veja texto)',
          page: 306,
          description: '<p>O alvo emana sombras em uma área com 6m de raio, fornecendo camuflagem leve.</p>',
          flavorPhrase: 'As sombras são o manto verdadeiro de todo sszzaazita.',
          flavorAction: 'Trevas espessas engolem a luz ao redor do objeto.'
        }),
        spell({
          name: 'Enxame de Pestes',
          img: SP('enxame-de-pestes.webp'),
          circulo: 2,
          tipo: 'div',
          escola: 'con',
          execucao: 'full',
          custoPM: 3,
          alcance: 'medio',
          efeito: '1 enxame Médio',
          duracao: 'sust',
          resistencia: 'Fortitude reduz à metade',
          page: 306,
          description: '<p>Você conjura um enxame de criaturas minúsculas (como insetos ou cobras) que ocupa um quadrado de 1,5m e causa dano contínuo.</p>',
          flavorPhrase: 'Saiam das frestas, minhas pequenas irmãs!',
          flavorAction: 'Uma massa fervilhante de pestes irrompe sobre o campo de batalha.'
        }),
        spell({
          name: 'Miasma Mefítico',
          img: SP('miasma-mefitico.webp'),
          circulo: 2,
          tipo: 'div',
          escola: 'nec',
          execucao: 'action',
          custoPM: 3,
          alcance: 'medio',
          area: 'nuvem com 6m de raio',
          duracao: 'inst',
          resistencia: 'Fortitude (veja texto)',
          formulaDano: '6d6',
          tipoDano: 'acido',
          page: 306,
          description: '<p>Uma nuvem tóxica causa dano de ácido e deixa criaturas enjoadas (Fortitude reduz o dano à metade e evita a condição).</p>',
          flavorPhrase: 'Respire fundo a bênção da víbora.',
          flavorAction: 'Vapores pútridos e corrosivos envolvem os inimigos.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Hidra',
      nd: '11',
      tipoMonstro: 'mon',
      raca: 'Hidra',
      tamanho: 'eno',
      deslocamento: '9m (6q), natação 9m (6q)',
      sentidos: 'faro, visão no escuro',
      tesouro: 'Padrão',
      resistenciasTexto: 'cura acelerada 100',
      img: AI('hidra.png'),
      tokenTexture: T('2mtt/snakemama.png'),
      atributos: { for: 10, des: 0, con: 10, int: -4, sab: 0, car: -1 },
      attributes: { pv: { value: 550, max: 550 }, pm: { value: 0, max: 0 }, defesa: { value: 35 } },
      pericias: { inic: 9, perc: 9, fort: 24, refl: 18, vont: 9, luta: 34, furt: 4 },
      ataquescac: 'Cinco mordidas +34 (3d6+16)',
      biography: bio(
        'Hidra',
        'Corte uma garganta e ouça duas novas urrando na lama.',
        'Leve tochas, óleo e ácido se entrar no pântano atrás de uma hidra. Sem cauterizar cada coto de pescoço, o seu melhor machado só multiplica o problema.',
        'é uma monstruosidade reptiliana enorme, semelhante a um lagarto obeso de escamas verdes ou marrons encimado por cinco pescoços sinuosos. Embora solitária em pântanos e lodaçais, é frequentemente capturada por cultistas sszzaazitas como guardiã brutal ou arma de guerra. Sua regeneração espantosa faz nascer duas novas cabeças para cada uma que for decepada sem cauterização.',
        306
      ),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PA('mordida.webp'),
          dano: '3d6+16',
          tipoDano: 'perfuracao',
          ataques: 5,
          periciaAtaque: 'luta',
          description: '<p>A hidra começa com cinco ataques de mordida (podendo chegar a dez se cabeças decepadas não forem cauterizadas).</p>',
          flavorPhrase: 'Cinco gargantas avançam de ângulos impossíveis ao mesmo tempo.',
          flavorAction: 'As cabeças serpentinas desferem botes simultâneos com ferocidade voraz.'
        }),
        buildSpecialPower({
          name: 'Cortar Cabeças',
          img: PA('forma.webp'),
          execucao: 'passive',
          description: '<p>As cabeças da hidra são seu ponto fraco e é possível atacá-las diretamente (–2 no teste de ataque). Se o ataque acertar e causar pelo menos 25 pontos de dano de corte, a cabeça é decepada e a hidra perde um ataque de mordida. Entretanto, 1d4 rodadas após a cabeça ser decepada, duas novas nascem em seu lugar (até dez cabeças). Cauterizar o pescoço exige causar 25 pontos de dano de ácido ou fogo na hidra. Se todas as cabeças forem decepadas e cauterizadas, ela morre.</p>',
          flavorPhrase: 'Onde tombou uma bocarra, o sangue ferve e brotam duas.',
          flavorAction: 'Exige cortes precisos seguidos de fogo ou ácido para impedir a regeneração múltipla.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Lagash',
      nd: '13',
      cd: 35,
      tipoMonstro: 'mon',
      raca: 'Lagash',
      tamanho: 'eno',
      deslocamento: '12m (8q), escalar 12m (8q), natação 12m (8q)',
      sentidos: 'faro, visão no escuro',
      tesouro: 'Padrão',
      resistenciasTexto: 'imunidade a efeitos de movimento e veneno',
      resistencias: { imunidadesDano: [], icCustom: 'efeitos de movimento, veneno' },
      img: AI('lagash.png'),
      tokenTexture: T('2mtt/legendarysnake.png'),
      atributos: { for: 11, des: 4, con: 9, int: -3, sab: 2, car: -2 },
      attributes: { pv: { value: 660, max: 660 }, pm: { value: 0, max: 0 }, defesa: { value: 41 } },
      pericias: { inic: 19, perc: 11, fort: 26, refl: 20, vont: 13, luta: 37, furt: 17 },
      ataquescac: 'Mordida +37 (4d12+28 mais veneno)',
      biography: bio(
        'Lagash',
        'Do fundo da selva eu regurgito os filhos da Serpente sobre seus ossos.',
        'Poucos no Reinado acreditam em cobras negras gigantes que cospem outras cobras. Os que tiveram a infelicidade de encontrar uma em subterrâneos profundos não voltaram para convencer ninguém.',
        'é uma serpente colossal de escamas negras e olhos amarelos reluzentes, tida como sagrada pelos devotos de Sszzaas e usada para guardar relíquias valiosíssimas. Habitando selvas fechadas e abismos subterrâneos, esmaga vítimas em anéis titânicos, lança cones de veneno cegante e regurgita ninhadas vivas de serpentes para sufocar o campo de batalha.',
        306
      ),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PA('mordida.webp'),
          dano: '4d12+28',
          tipoDano: 'perfuracao',
          periciaAtaque: 'luta',
          description: '<p>Ao acertar, inocula veneno letal (4d12 PV/rodada por 5 rodadas; Fort CD 35 reduz para uma rodada) e permite Agarrar Aprimorado (teste +42).</p>',
          flavorPhrase: 'A mandíbula negra abre-se como o portal de uma tumba.',
          flavorAction: 'As presas colossais despedaçam armaduras e vertem veneno fumegante.'
        }),
        buildSpecialPower({
          name: 'Agarrar Aprimorado',
          img: PA('agarrar.webp'),
          execucao: 'free',
          description: '<p>Se o lagash acerta um ataque de mordida, pode fazer a manobra agarrar (teste +42).</p>',
          flavorPhrase: 'O peso de uma montanha viva enrola-se sobre o alvo.',
          flavorAction: 'Após morder, o lagash tenta imobilizar a vítima em seus anéis.'
        }),
        buildSpecialPower({
          name: 'Constrição',
          img: PA('agarrar.webp'),
          execucao: 'free',
          description: '<p>No início de cada um de seus turnos, o lagash causa 6d12+28 pontos de dano de impacto na criatura que estiver agarrando.</p>',
          flavorPhrase: 'Escudos dobram e pulmões cedem sob a espiral negra.',
          flavorAction: 'A pressão brutal esmaga qualquer criatura agarrada pelo lagash.'
        }),
        buildSpecialPower({
          name: 'Crias de Sszzaas',
          img: PA('engolir.webp'),
          execucao: 'move',
          alcance: 'curto',
          description: '<p>O lagash cospe 2d6 serpentes em espaços desocupados em alcance curto. Elas agem a partir da próxima rodada, têm deslocamento 9m (normal, escalada e natação) e causam 1d6 pontos de dano de perfuração com uma ação padrão em criatura adjacente. Têm For –1, Des 2, Defesa nula, 1 PV e falham automaticamente em testes opostos. Recarga (movimento).</p>',
          flavorPhrase: 'A bocarra vomita um rio vivo de escamas e presas.',
          flavorAction: 'Dezenas de serpentes menores espalham-se pelo terreno para atormentar o grupo.'
        }),
        buildSpecialPower({
          name: 'Cuspe Venenoso',
          img: PA('sopro-gas.webp'),
          execucao: 'action',
          cd: 35,
          area: 'cone de 9m',
          resistencia: 'Fortitude reduz à metade e evita cegueira',
          description: '<p>O lagash cospe veneno em um cone de 9m. Criaturas na área perdem 6d12 pontos de vida e ficam cegas por 1d4 rodadas (Fort CD 35 reduz à metade e evita a cegueira).</p>',
          flavorPhrase: 'Um jato negro e fervente varre o corredor.',
          flavorAction: 'O veneno corrosivo queima a carne e ofusca a visão de todos no cone.'
        }),
        buildSpecialPower({
          name: 'Veneno',
          img: PA('veneno.webp'),
          execucao: 'passive',
          cd: 35,
          resistencia: 'Fortitude reduz para uma rodada',
          description: '<p>Perde 4d12 pontos de vida por rodada durante 5 rodadas (Fort CD 35 reduz para uma rodada).</p>',
          flavorPhrase: 'O veneno sagrado do Deus da Traição consome carne e coragem.',
          flavorAction: 'Toxina de extrema letalidade transmitida pela mordida.'
        })
      ]
    }),

    // =========================================================================
    // OS TROLLS NOBRES (PDF pp. 313–315 | impressas pp. 307–309)
    // =========================================================================
    buildNpcActor({
      name: 'Finntroll Caçador',
      nd: '2',
      tipoMonstro: 'mon',
      raca: 'Finntroll',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Padrão',
      equipamento: 'Besta pesada, cimitarra x2, rede, virotes x20',
      resistenciasTexto: 'imunidade a atordoamento e metamorfose, resistência a magia +2',
      resistencias: { icValue: ['atordoamento', 'metamorfose'] },
      img: AI('finntroll-cacador.png'),
      tokenTexture: T('2mtt/trollranger1.png'),
      atributos: { for: 2, des: 3, con: 3, int: 2, sab: 2, car: -1 },
      attributes: { pv: { value: 65, max: 65 }, pm: { value: 0, max: 0 }, defesa: { value: 19 } },
      pericias: { inic: 7, perc: 7, fort: 6, refl: 12, vont: 4, luta: 12, pont: 12, furt: 8, sobr: 7 },
      ataquescac: 'Duas cimitarras +12 (1d6+5, 18)',
      ataquesad: 'Besta pesada +12 (1d12+4, 19) ou rede +12 (agarrar)',
      biography: bio(
        'Finntroll Caçador',
        'Rastejem depressa, vermes da superfície; os grilhões esfriam na masmorra.',
        'Aldeias inteiras somem numa única noite sem deixar sinal de batalha. Se você encontrar uma rede estendida perto da mina abandonada, corra para a luz do dia.',
        'é um membro da antiga e tirânica raça dos trolls nobres, especializado em incursões noturnas na superfície para capturar escravos. Pálido, magro e feito de matéria vegetal sob vestes escuras e elaboradas, abate alvos marcados com precisão cruel usando cimitarras, bestas pesadas e redes, regenerando ferimentos enquanto estiver longe da luz solar.',
        307
      ),
      items: [
        buildWeaponAttack({
          name: 'Cimitarra',
          img: ICONS.cimitarra,
          dano: '1d6+5',
          tipoDano: 'corte',
          criticoMargem: 18,
          ataques: 2,
          qtd: 2,
          proficiencia: 'marcial',
          periciaAtaque: 'luta',
          description: '<p>Dois ataques de cimitarra em combate corpo a corpo.</p>',
          flavorPhrase: 'Aço escuro lambe a carne pálida dos escravos rebeldes.',
          flavorAction: 'O caçador gira duas lâminas curvas com frieza calculada.'
        }),
        buildWeaponAttack({
          name: 'Besta pesada',
          img: ICONS.bestaPesada,
          dano: '1d12+4',
          tipoDano: 'perfuracao',
          criticoMargem: 19,
          alcance: 'medio',
          proposito: 'disparo',
          proficiencia: 'marcial',
          periciaAtaque: 'pont',
          description: '<p>Disparo preciso de longa distância.</p>',
          flavorPhrase: 'A corda estala uma vez no breu da madrugada.',
          flavorAction: 'Um virote pesado cruza a escuridão mirando o alvo marcado.'
        }),
        buildWeaponAttack({
          name: 'Rede',
          img: safeIcon('systems/tormenta20/icons/itens/equipamentos/rede.webp', ICONS.lanca),
          dano: '0',
          tipoDano: 'impacto',
          alcance: 'curto',
          proposito: 'arremesso',
          proficiencia: 'exotica',
          periciaAtaque: 'pont',
          description: '<p>Arremesso para agarrar e capturar a presa viva.</p>',
          flavorPhrase: 'Mais um lote intacto para as galerias do império.',
          flavorAction: 'A rede pesada abre-se sobre a vítima para imobilizá-la.'
        }),
        npcEquip('Virotes', 'consumivel', { qtd: 20, esp: 1, preco: 2, img: ICONS.virotes, desc: '<p>Munição para besta pesada.</p>' }),
        buildSpecialPower({
          name: 'Marca da Presa',
          img: safeIcon('systems/tormenta20/icons/poderes/classes/especialistas/marca-presa.webp', ICONS.combate),
          execucao: 'move',
          alcance: 'curto',
          description: '<p>O finntroll analisa uma criatura em alcance curto. Até o final da cena, recebe +1d8 em rolagens de dano contra essa criatura (ou +2d8, se a criatura for um anão, elfo ou humano).</p>',
          flavorPhrase: 'Olhos fundos decoram cada falha na sua guarda.',
          flavorAction: 'Estuda o alvo para causar dano extra devastador pelo resto do combate.'
        }),
        buildSpecialPower({
          name: 'Natureza Vegetal',
          img: PA('forma.webp'),
          execucao: 'passive',
          description: '<p>O finntroll é afetado por habilidades e magias que afetam plantas.</p>',
          flavorPhrase: 'Sob a pele pálida corre seiva fria e antiga.',
          flavorAction: 'Fisiologia vegetal comum a finntrolls e trolls.'
        }),
        buildSpecialPower({
          name: 'Regeneração Vegetal',
          img: PA('forma.webp'),
          execucao: 'move',
          description: '<p>O finntroll recupera 5 PV. Esta habilidade não cura dano de ácido e fogo e não pode ser usada quando o finntroll está exposto à luz do sol ou similar.</p>',
          flavorPhrase: 'Fibras escuras se entrelaçam e fecham o ferimento.',
          flavorAction: 'Recupera pontos de vida na escuridão quando não ferido por fogo ou ácido.'
        }),
        buildSpecialPower({
          name: 'Sensibilidade a Luz',
          img: PA('sensibilidade-luz.webp'),
          execucao: 'passive',
          description: '<p>Quando exposto à luz do sol ou similar, o finntroll fica ofuscado.</p>',
          flavorPhrase: 'O sol da superfície queima os olhos habituados à pedra eterna.',
          flavorAction: 'A luz intensa ofusca a criatura e impede sua regeneração.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Finntroll Feitor',
      nd: '6',
      cd: 26,
      tipoMonstro: 'mon',
      raca: 'Finntroll',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Dobro',
      equipamento: 'Chicote cruel',
      resistenciasTexto: 'imunidade a atordoamento e metamorfose, resistência a magia +2',
      resistencias: { icValue: ['atordoamento', 'metamorfose'] },
      img: AI('finntroll-feitor.png'),
      tokenTexture: T('2mtt/trollwarlock1.png'),
      atributos: { for: 0, des: 3, con: 3, int: 4, sab: 0, car: 2 },
      attributes: { pv: { value: 155, max: 155 }, pm: { value: 35, max: 35 }, defesa: { value: 20 } },
      pericias: { inic: 9, perc: 5, fort: 8, refl: 12, vont: 16, luta: 18, inti: 9, mist: 11 },
      ataquescac: 'Chicote +18 (1d3+10, 19)',
      biography: bio(
        'Finntroll Feitor',
        'A dor é o único idioma que criaturas inferiores conseguem soletrar.',
        'Um feitor nunca anda sozinho. Se ouvir o estalo de um chicote nos túneis profundos, prepare-se para os trolls e escravos enfeitiçados que vêm logo atrás.',
        'é um aristocrata sádico de casta elevada na sociedade subterrânea dos trolls nobres. Vestido em trajes sombrios adornados de joias, lidera bandos de escravos, trolls e monstros ainda piores usando coerção implacável e magia de encantamento. Seu chicote cruel arranca movimento e fúria dos subalternos enquanto esmaga a vontade dos invasores.',
        307
      ),
      items: [
        buildWeaponAttack({
          name: 'Chicote cruel',
          img: safeIcon('systems/tormenta20/icons/itens/equipamentos/chicote.webp', ICONS.espadaLonga),
          dano: '1d3+10',
          tipoDano: 'corte',
          criticoMargem: 19,
          proficiencia: 'exotica',
          periciaAtaque: 'luta',
          description: '<p>Chicote cruel usado tanto para ferir inimigos quanto para açoitar subalternos.</p>',
          flavorPhrase: 'Clack! A ponta estala deixando um risco rubi na carne.',
          flavorAction: 'O feitor maneja o chicote cruel com precisão arrogante.'
        }),
        buildSpecialPower({
          name: 'Açoitar',
          img: PA('comandar.webp'),
          execucao: 'action',
          alcance: 'medio',
          description: '<p>O finntroll usa de coerção e dor para motivar seus subalternos. No próximo turno de cada aliado em alcance médio, esse aliado recebe uma ação de movimento extra e +2 em testes de ataque e rolagens de dano.</p>',
          flavorPhrase: 'Mexam-se, peças descartáveis, ou o próximo castigo será eterno!',
          flavorAction: 'Impulsiona todos os aliados em alcance médio com ação de movimento e bônus ofensivo.'
        }),
        buildSpecialPower({
          name: 'Natureza Vegetal',
          img: PA('forma.webp'),
          execucao: 'passive',
          description: '<p>O finntroll é afetado por habilidades e magias que afetam plantas.</p>',
          flavorPhrase: 'Nobres ou não, ainda trazem raízes sob a pele.',
          flavorAction: 'Afetado por efeitos direcionados a plantas.'
        }),
        buildSpecialPower({
          name: 'Regeneração Vegetal',
          img: PA('forma.webp'),
          execucao: 'move',
          description: '<p>O finntroll recupera 5 PV. Não cura dano de ácido e fogo e não pode ser usada sob luz do sol ou similar.</p>',
          flavorPhrase: 'A nobreza exige que o sangue nunca manche a seda por muito tempo.',
          flavorAction: 'Recupera pontos de vida enquanto protegido da luz solar.'
        }),
        buildSpecialPower({
          name: 'Sensibilidade a Luz',
          img: PA('sensibilidade-luz.webp'),
          execucao: 'passive',
          description: '<p>Quando exposto à luz do sol ou similar, o finntroll fica ofuscado.</p>',
          flavorPhrase: 'Apaguem essa abominação luminosa!',
          flavorAction: 'Fica ofuscado sob luz intensa.'
        }),
        spell({
          name: 'Adaga Mental',
          img: SP('adaga-mental.webp'),
          circulo: 1,
          tipo: 'arc',
          escola: 'enc',
          execucao: 'action',
          alcance: 'curto',
          alvo: '1 criatura',
          duracao: 'inst',
          resistencia: 'Vontade parcial',
          formulaDano: '2d6',
          tipoDano: 'psiquico',
          page: 307,
          description: '<p>Dispara uma lâmina psíquica invisível contra a mente do alvo (bônus de +2 na CD para encantamento).</p>',
          flavorPhrase: 'Sinta a agulha fria da minha superioridade.',
          flavorAction: 'Um golpe mental silencioso rasga os pensamentos do oponente.'
        }),
        spell({
          name: 'Armadura Arcana',
          img: SP('armadura-arcana.webp'),
          circulo: 1,
          tipo: 'arc',
          escola: 'abj',
          execucao: 'action',
          alcance: 'pessoal',
          alvo: 'você',
          duracao: 'scene',
          page: 307,
          description: '<p>Cria uma película protetora invisível concedendo +5 na Defesa até o fim da cena.</p>',
          flavorPhrase: 'Mãos imundas não tocarão minhas vestes.',
          flavorAction: 'Uma barreira mística envolve o feitor finntroll.'
        }),
        spell({
          name: 'Enfeitiçar',
          img: SP('enfeiticar.webp'),
          circulo: 1,
          tipo: 'arc',
          escola: 'enc',
          execucao: 'action',
          alcance: 'curto',
          alvo: '1 humanoide',
          duracao: 'scene',
          resistencia: 'Vontade anula',
          page: 307,
          description: '<p>Torna um humanoide prestativo (bônus de +2 na CD para encantamento).</p>',
          flavorPhrase: 'Você sempre desejou me servir, só precisava lembrar.',
          flavorAction: 'Um olhar frio dobra a vontade de um humanoide próximo.'
        }),
        spell({
          name: 'Desespero Esmagador',
          img: SP('desespero-esmagador.webp'),
          circulo: 2,
          tipo: 'arc',
          escola: 'enc',
          execucao: 'action',
          custoPM: 3,
          alcance: 'curto',
          area: 'cone de 6m',
          duracao: 'scene',
          resistencia: 'Vontade parcial',
          page: 307,
          description: '<p>Ondas de tristeza profunda deixam criaturas fracas e frustradas (bônus de +2 na CD para encantamento).</p>',
          flavorPhrase: 'Olhem para o abismo e aceitem sua insignificância.',
          flavorAction: 'Um peso opressivo desaba sobre os corações na área.'
        }),
        spell({
          name: 'Marca da Obediência',
          img: SP('marca-da-obediencia.webp'),
          circulo: 2,
          tipo: 'arc',
          escola: 'enc',
          execucao: 'action',
          custoPM: 3,
          alcance: 'toque',
          alvo: '1 criatura',
          duracao: 'scene',
          resistencia: 'Vontade anula',
          page: 307,
          description: '<p>Grava uma runa arcana que obriga a criatura a obedecer a uma ordem simples ou sofrer dano psíquico (bônus de +2 na CD para encantamento).</p>',
          flavorPhrase: 'Seu corpo agora pertence ao selo dos trolls nobres.',
          flavorAction: 'Um glifo rubi brilha sobre a pele do subalterno forçado.'
        }),
        spell({
          name: 'Relâmpago',
          img: SP('relampago.webp'),
          circulo: 2,
          tipo: 'arc',
          escola: 'evo',
          execucao: 'action',
          custoPM: 3,
          alcance: 'medio',
          area: 'linha',
          duracao: 'inst',
          resistencia: 'Reflexos reduz à metade',
          formulaDano: '6d6',
          tipoDano: 'eletricidade',
          page: 307,
          description: '<p>Dispara um raio elétrico em linha até o alcance médio (Reflexos reduz à metade).</p>',
          flavorPhrase: 'Se não servem vivos, servirão como cinza!',
          flavorAction: 'Energia azulada salta do bastão do feitor através da galeria.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Ganchador',
      nd: '5',
      tipoMonstro: 'mon',
      raca: 'Ganchador',
      tamanho: 'gra',
      deslocamento: '9m (6q), escalar 9m (6q)',
      sentidos: 'percepção às cegas',
      tesouro: 'Metade mais duas garras (CD 20 para extrair; cada garra conta como T$ 500 em matéria-prima para armas de corte superiores)',
      img: AI('ganchador.png'),
      tokenTexture: T('2mtt/chagbeetle1.png'),
      atributos: { for: 6, des: 3, con: 5, int: -2, sab: 1, car: -2 },
      attributes: { pv: { value: 210, max: 210 }, pm: { value: 0, max: 0 }, defesa: { value: 26 } },
      pericias: { inic: 7, perc: 5, fort: 15, refl: 11, vont: 7, luta: 17 },
      ataquescac: 'Mordida +17 (2d6+8) e duas garras +17 (1d8+8, 19/x3)',
      biography: bio(
        'Ganchador',
        'Clack-clack-clack... o teto também pertence às minhas garras.',
        'Os finntrolls adoram soltar ganchadores em acampamentos armados. As armas de ferro viram lascas primeiro; os escudos logo depois.',
        'é uma criatura subterrânea de quase três metros de altura, com corpo de besouro humanoide couraçado em espinhos e cabeça de urubu equipada com bico enorme. Escravizado com frequência pelos finntrolls, escala paredes e tetos no escuro total para descer sobre os intrusos, dilacerando armaduras e destruindo equipamentos com seus braços em forma de gancho.',
        308
      ),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PA('mordida.webp'),
          dano: '2d6+8',
          tipoDano: 'perfuracao',
          periciaAtaque: 'luta',
          description: '<p>Golpe de bico robusto capaz de perfurar placas de metal.</p>',
          flavorPhrase: 'O bico curvo estala como uma tesoura de aço.',
          flavorAction: 'A cabeça de urubu mergulha com violência sobre o oponente.'
        }),
        buildWeaponAttack({
          name: 'Garra',
          img: PA('garras.webp'),
          dano: '1d8+8',
          tipoDano: 'corte',
          criticoMargem: 19,
          criticoMultiplicador: 3,
          ataques: 2,
          periciaAtaque: 'luta',
          description: '<p>Dois ataques de gancho afiado; acertar ambos no mesmo alvo ativa Dilacerar.</p>',
          flavorPhrase: 'Dois ganchos cruzam o ar em rasgo letal.',
          flavorAction: 'As lâminas quitinosas rasgam carne e couraça em dobro.'
        }),
        buildSpecialPower({
          name: 'Dilacerar',
          img: PA('dilacerar.webp'),
          execucao: 'passive',
          description: '<p>Se o ganchador acerta os dois ataques de garra em uma mesma criatura na mesma rodada, causa mais 2d8+8 pontos de dano.</p>',
          flavorPhrase: 'Quando ambos os ganchos prendem, ninguém sai inteiro.',
          flavorAction: 'Rasga a vítima ao meio com 2d8+8 de dano adicional.'
        }),
        buildSpecialPower({
          name: 'Quebrar Tudo!',
          img: PA('quebrar-tudo.webp'),
          execucao: 'passive',
          description: '<p>O ganchador recebe +2 em testes de ataque para quebrar (teste total +21) e causa +1d8 pontos de dano contra objetos.</p>',
          flavorPhrase: 'Escudos partem como galhos secos.',
          flavorAction: 'Especialista em estilhaçar armas, armaduras e barricadas.'
        }),
        buildSpecialPower({
          name: 'Sensibilidade a Luz',
          img: PA('sensibilidade-luz.webp'),
          execucao: 'passive',
          description: '<p>Quando exposto à luz do sol ou similar, o ganchador fica ofuscado.</p>',
          flavorPhrase: 'Ele recua sibilando diante da claridade brusca.',
          flavorAction: 'Fica ofuscado sob luz solar ou equivalente.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Troll',
      nd: '5',
      tipoMonstro: 'mon',
      raca: 'Troll',
      tamanho: 'gra',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Padrão',
      resistenciasTexto: 'cura acelerada 15/ácido ou fogo',
      img: AI('troll.png'),
      tokenTexture: T('2mtt/troll.png'),
      atributos: { for: 6, des: 2, con: 6, int: -2, sab: -1, car: -2 },
      attributes: { pv: { value: 165, max: 165 }, pm: { value: 0, max: 0 }, defesa: { value: 23 } },
      pericias: { inic: 4, perc: 3, fort: 14, refl: 10, vont: 6, luta: 17 },
      ataquescac: 'Mordida +17 (1d8+6) e duas garras +17 (1d6+6)',
      biography: bio(
        'Troll',
        'Carne anda, carne grita, carne vai para o caldeirão!',
        'Nunca deixe um troll caído sem passar fogo nos ferimentos. Espécies variantes como os ghillanin das rochas, glacioll do gelo e vrakoll das águas seguem a mesma regra — mate com fogo ou fuja.',
        'é um monstro alto e esguio feito de matéria vegetal, com pele verde verruguenta e braços compridos como galhos retorcidos. Guardas frequentes dos finntrolls e praga constante em pântanos e estradas abandonadas, possuem regeneração voraz que só cede a ácido ou fogo — e uma fome eterna que os leva a colecionar viajantes para macabras receitas.',
        308
      ),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PA('mordida.webp'),
          dano: '1d8+6',
          tipoDano: 'perfuracao',
          periciaAtaque: 'luta',
          description: '<p>Dentes irregulares e sujos de seiva verde.</p>',
          flavorPhrase: 'Hoje tem ensopado de aventureiro!',
          flavorAction: 'O troll avança com a bocarra aberta tentando arrancar um pedaço.'
        }),
        buildWeaponAttack({
          name: 'Garra',
          img: PA('garras.webp'),
          dano: '1d6+6',
          tipoDano: 'corte',
          ataques: 2,
          periciaAtaque: 'luta',
          description: '<p>Dois ataques de garra; acertar ambos no mesmo alvo ativa Dilacerar.</p>',
          flavorPhrase: 'Unhas grossas como raízes afiadas rasgam o couro.',
          flavorAction: 'Os braços longos varrem o alvo em dupla investida.'
        }),
        buildSpecialPower({
          name: 'Dilacerar',
          img: PA('dilacerar.webp'),
          execucao: 'passive',
          description: '<p>Se o troll acerta os dois ataques de garra em uma mesma criatura na mesma rodada, causa mais 2d6+6 pontos de dano.</p>',
          flavorPhrase: 'As garras prendem nos ombros e puxam em sentidos opostos.',
          flavorAction: 'Causa 2d6+6 de dano extra ao acertar ambas as garras.'
        }),
        buildSpecialPower({
          name: 'Cura Acelerada 15/ácido ou fogo',
          img: PA('forma.webp'),
          execucao: 'passive',
          description: '<p>O troll recupera 15 PV por rodada. Apenas dano causado por fogo ou ácido impede sua regeneração.</p>',
          flavorPhrase: 'Membros cortados estalam e voltam a brotar em segundos.',
          flavorAction: 'Regeneração vegetal implacável que exige fogo ou ácido para ser detida.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Troll das Cavernas',
      nd: '9',
      cd: 28,
      tipoMonstro: 'mon',
      raca: 'Troll',
      tamanho: 'eno',
      deslocamento: '12m (8q), escalar 9m (6q)',
      sentidos: 'faro, visão no escuro',
      tesouro: 'Metade',
      equipamento: 'Tacape gigante',
      resistenciasTexto: 'cura acelerada 20/ácido ou fogo',
      img: AI('troll-das-cavernas.png'),
      tokenTexture: T('2mtt/trollelder.png'),
      atributos: { for: 9, des: 0, con: 11, int: -2, sab: -1, car: -2 },
      attributes: { pv: { value: 345, max: 345 }, pm: { value: 0, max: 0 }, defesa: { value: 29 } },
      pericias: { inic: 7, perc: 14, fort: 21, refl: 15, vont: 9, luta: 26 },
      ataquescac: 'Tacape +26 (3d6+27) e mordida +26 (2d6+27)',
      biography: bio(
        'Troll das Cavernas',
        'SAI DO CAMINHO OU VIRA MANCHA NA PAREDE!',
        'Um único golpe do tacape dele lançou o nosso cavaleiro seis metros contra uma estalagmite. E o bicho ainda riu quando a espada quebrou no peito dele.',
        'é uma variante titânica dos trolls comuns, usada pelos finntrolls como arma viva de cerco. Com ombros colossais, braços da espessura de troncos centenários e pele cinzenta dura como granito, avança pelos corredores subterrâneos arremessando heróis contra as paredes com seu tacape gigantesco e devorando tudo que ainda se move.',
        309
      ),
      items: [
        buildWeaponAttack({
          name: 'Tacape gigante',
          img: safeIcon('systems/tormenta20/icons/itens/equipamentos/tacape.webp', ICONS.clava),
          dano: '3d6+27',
          tipoDano: 'impacto',
          proficiencia: 'simples',
          periciaAtaque: 'luta',
          description: '<p>Ao acertar, aciona Golpe Avassalador (arremessa 1d6 x 1,5m; Fort CD 28 evita).</p>',
          flavorPhrase: 'BOOOOOM! O chão treme antes mesmo da madeira atingir o escudo.',
          flavorAction: 'O gigante balança um tronco inteiro com força sísmica.'
        }),
        buildWeaponAttack({
          name: 'Mordida',
          img: PA('mordida.webp'),
          dano: '2d6+27',
          tipoDano: 'perfuracao',
          periciaAtaque: 'luta',
          description: '<p>Mordida brutal para finalizar presas caídas.</p>',
          flavorPhrase: 'Croc-crunch!',
          flavorAction: 'As mandíbulas cavernosas fecham-se sobre qualquer alvo ao alcance.'
        }),
        buildSpecialPower({
          name: 'Golpe Avassalador',
          img: PA('derrubar.webp'),
          execucao: 'free',
          cd: 28,
          resistencia: 'Fortitude evita',
          description: '<p>Quando acerta um ataque de tacape, o troll das cavernas arremessa a vítima 1d6 x 1,5m em uma direção à escolha dele (Fort CD 28 evita). A vítima fica caída e, se atingir algum obstáculo, sofre 1d6 pontos de dano de impacto para cada 1,5m que foi arremessada.</p>',
          flavorPhrase: 'Você voa como um boneco de palha até a parede mais próxima.',
          flavorAction: 'Arremessa violentamente o alvo atingido pelo tacape gigante.'
        }),
        buildSpecialPower({
          name: 'Varrer',
          img: PA('varrer.webp'),
          execucao: 'free',
          description: '<p>Uma vez por rodada, quando reduz os PV de um alvo para 0 ou menos com um ataque corpo a corpo, pode realizar um ataque adicional contra outra criatura dentro do seu alcance.</p>',
          flavorPhrase: 'Um inimigo a menos, mais embalo para o próximo!',
          flavorAction: 'Encadeia um segundo golpe imediato ao derrubar uma vítima.'
        }),
        buildSpecialPower({
          name: 'Cura Acelerada 20/ácido ou fogo',
          img: PA('forma.webp'),
          execucao: 'passive',
          description: '<p>Recupera 20 PV por rodada; apenas fogo ou ácido interrompe a regeneração.</p>',
          flavorPhrase: 'As pedras do corpo cinzento se fecham como musgo em rocha úmida.',
          flavorAction: 'Regeneração colossal vulnerável apenas a ácido ou fogo.'
        })
      ]
    }),

    // =========================================================================
    // OS DRAGÕES (PDF pp. 316–319 | impressas pp. 310–313)
    // =========================================================================
    buildNpcActor({
      name: 'Enxame Kobold',
      nd: '2',
      cd: 16,
      tipoMonstro: 'mon',
      raca: 'Kobold',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Metade',
      img: AI('kobolds.png'),
      tokenTexture: T('2mtt/koboldrogue1.png'),
      atributos: { for: 0, des: 3, con: 0, int: -1, sab: 0, car: -1 },
      attributes: { pv: { value: 60, max: 60 }, pm: { value: 0, max: 0 }, defesa: { value: 17 } },
      pericias: { inic: 6, perc: 1, fort: 7, refl: 13, vont: 2 },
      biography: bio(
        'Enxame Kobold',
        'Um kobold foge! Dez mordem! Cem derrubam o rei!',
        'Parece piada até uma caixa cheia de pregos acertar sua nuca e vinte criaturas minúsculas subirem pelas suas botas ao mesmo tempo.',
        'é uma praga incessante de pequenos humanoides reptilianos de 75 cm que parecem caricaturas grotescas de dragões. Diz-se que seus ovos brotam espontaneamente onde quer que a energia dracônica se acumule. Sozinho um kobold é ridículo, mas reunidos em enxames crescem sem parar, lançando armadilhas improvisadas e sufocando aventureiros sob dezenas de garras.',
        310
      ),
      items: [
        buildSpecialPower({
          name: 'Caixa com Pregos',
          img: PA('espinhos.webp'),
          execucao: 'action',
          cd: 16,
          alcance: 'curto',
          resistencia: 'Reflexos reduz à metade e evita atordoamento',
          description: '<p>Os kobolds arremessam uma caixa com pregos (ou insetos peçonhentos) em uma criatura em alcance curto. A vítima sofre 2d6 pontos de dano de perfuração e fica atordoada por uma rodada (Ref CD 16 reduz o dano à metade e evita a condição atordoado).</p>',
          flavorPhrase: 'Pega presente! Pega caixa! Corre!',
          flavorAction: 'Uma engenhoca cheia de pontas enferrujadas explode sobre o alvo.'
        }),
        buildSpecialPower({
          name: 'Enxame',
          img: PA('taticas-alcateia.webp'),
          execucao: 'passive',
          description: '<p>O enxame pode entrar no espaço de um personagem e, no fim de seu turno, causa 2d6 pontos de dano de perfuração automaticamente a quem estiver nele. Imune a manobras de combate e efeitos de alvo único que não causam dano; sofre +50% de dano de efeitos de área e metade do dano de ataques com armas. Estar dentro do enxame conta como condição ruim para lançar magias.</p>',
          flavorPhrase: 'São tantos que não dá nem para girar a espada!',
          flavorAction: 'Dano automático em criaturas no mesmo espaço e resistências de enxame.'
        }),
        buildSpecialPower({
          name: 'Unidos Venceremos',
          img: PA('ergam-se.webp'),
          execucao: 'passive',
          description: '<p>No início de cada rodada, novos kobolds se juntam ao enxame. O enxame ganha +10 PV (até um limite máximo de 100 PV) e recebe +1 em rolagens de dano para cada 10 PV que possui.</p>',
          flavorPhrase: 'Lá vêm mais três dúzias saindo do buraco!',
          flavorAction: 'A horda cresce a cada rodada e fica cada vez mais perigosa.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Dragão Filhote',
      nd: '3',
      cd: 18,
      tipoMonstro: 'mon',
      raca: 'Dragão',
      tamanho: 'med',
      deslocamento: '12m (8q), voo 18m (12q)',
      sentidos: 'percepção às cegas, visão no escuro',
      tesouro: 'Padrão',
      resistenciasTexto: 'imunidade a fogo, resistência a magia +1, vulnerabilidade a frio',
      resistencias: DRAGON_IMUNIDADES,
      img: AI('dragao-filhote.png'),
      tokenTexture: T('2mtt/wyvernwyrmling1.png'),
      atributos: { for: 4, des: 3, con: 3, int: 0, sab: 0, car: 0 },
      attributes: { pv: { value: 140, max: 140 }, pm: { value: 0, max: 0 }, defesa: { value: 22 } },
      pericias: { inic: 8, perc: 5, fort: 15, refl: 3, vont: 9, luta: 15 },
      ataquescac: 'Mordida +15 (2d6+5) e duas garras +15 (1d6+5)',
      biography: bio(
        'Dragão Filhote',
        'Até pequeno já sou maior que qualquer um de vocês!',
        'Não ria do tamanho das asas. Um filhote cuspindo fogo ainda transforma uma taverna inteira em carvão antes de aprender a contar ouro.',
        'é uma cria recém-nascida dos mais orgulhosos e temidos predadores de Arton, forjada pelo legado de Kallyadranoch. Mesmo ainda do tamanho de um ser humano, já exibe voo veloz, mandíbulas afiadas, escamas resistentes a chamas e um sopro escaldante capaz de incendiar companhias inteiras de soldados despreparados.',
        310
      ),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PA('mordida.webp'),
          dano: '2d6+5',
          tipoDano: 'perfuracao',
          periciaAtaque: 'luta',
          description: '<p>Presas juvenis, mas já letais.</p>',
          flavorPhrase: 'Uma mordida rápida acompanhada de faíscas na garganta.',
          flavorAction: 'O filhote ataca com fúria territorial.'
        }),
        buildWeaponAttack({
          name: 'Garra',
          img: PA('garras.webp'),
          dano: '1d6+5',
          tipoDano: 'corte',
          ataques: 2,
          periciaAtaque: 'luta',
          description: '<p>Dois ataques de garra.</p>',
          flavorPhrase: 'Garras afiadas rasgam o ar com energia juvenil.',
          flavorAction: 'Golpeia duas vezes em rasante rápido.'
        }),
        buildSpecialPower({
          name: 'Sopro',
          img: PA('sopro.webp'),
          execucao: 'action',
          cd: 18,
          area: 'cone de 6m',
          resistencia: 'Reflexos reduz à metade e evita em chamas',
          description: '<p>Todas as criaturas em um cone de 6m sofrem 2d12 pontos de dano de fogo e ficam em chamas (Ref CD 18 reduz o dano à metade e evita a condição). Recarga (movimento).</p>',
          flavorPhrase: 'A primeira baforada nunca se esquece — especialmente quem estava na frente.',
          flavorAction: 'Um cone de chamas de 6m incendeia todos os alvos na área.'
        }),
        ...dragonCommonTraits({ resMagia: 1 })
      ]
    }),

    buildNpcActor({
      name: 'Dragão Jovem',
      nd: '7',
      cd: 25,
      tipoMonstro: 'mon',
      raca: 'Dragão',
      tamanho: 'gra',
      deslocamento: '12m (8q), voo 18m (12q)',
      sentidos: 'percepção às cegas, visão no escuro',
      tesouro: 'Dobro e 2 peças de couro de dragão (CD 22 para extrair)',
      resistenciasTexto: 'imunidade a fogo, redução de dano 5, resistência a magia +2, vulnerabilidade a frio',
      resistencias: { ...DRAGON_IMUNIDADES, rdGeral: 5 },
      img: AI('dragao-jovem.png'),
      tokenTexture: T('2mtt/teendragon1.png'),
      atributos: { for: 7, des: 2, con: 6, int: 2, sab: 2, car: 2 },
      attributes: { pv: { value: 320, max: 320 }, pm: { value: 15, max: 15 }, defesa: { value: 32 } },
      pericias: { inic: 11, perc: 11, fort: 20, refl: 9, vont: 12, luta: 25, inti: 11 },
      ataquescac: 'Mordida +25 (2d6+14, 19) e duas garras +25 (1d8+14, 19)',
      biography: bio(
        'Dragão Jovem',
        'Tragam seus tributos e talvez eu permita que o vale respire até a próxima lua.',
        'É nessa idade que os dragões descobrem o gosto por coroas, rebanhos e disfarces humanoides. Se um novo barão parecer arrogante demais, talvez o problema tenha asas escondidas.',
        'é uma fera já impetuosa e poderosa, capaz de reivindicar sozinha um vale ou fortaleza inteira como território de caça. Além de escamas espessas e sopro incandescente mais amplo, já domina a Metamorfose Dracônica para caminhar entre mortais, avaliando quais tesouros — e quais tolos — merecem atenção.',
        310
      ),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PA('mordida.webp'),
          dano: '2d6+14',
          tipoDano: 'perfuracao',
          criticoMargem: 19,
          periciaAtaque: 'luta',
          description: '<p>Mordida poderosa com margem de ameaça ampliada.</p>',
          flavorPhrase: 'Um estalo seco de aço cedendo entre presas incandescentes.',
          flavorAction: 'As mandíbulas do dragão jovem descem em arco devastador.'
        }),
        buildWeaponAttack({
          name: 'Garra',
          img: PA('garras.webp'),
          dano: '1d8+14',
          tipoDano: 'corte',
          criticoMargem: 19,
          ataques: 2,
          periciaAtaque: 'luta',
          description: '<p>Dois ataques de garra.</p>',
          flavorPhrase: 'Escudos partem sob a investida das garras curvas.',
          flavorAction: 'Desfere dois golpes amplos com as patas dianteiras.'
        }),
        buildSpecialPower({
          name: 'Sopro',
          img: PA('sopro.webp'),
          execucao: 'action',
          cd: 25,
          area: 'cone de 9m',
          resistencia: 'Reflexos reduz à metade e evita em chamas',
          description: '<p>Todas as criaturas em um cone de 9m sofrem 6d12 pontos de dano de fogo e ficam em chamas (Ref CD 25 reduz o dano à metade e evita a condição). Recarga (movimento).</p>',
          flavorPhrase: 'Fogo verdadeiro varre o campo de ponta a ponta.',
          flavorAction: 'Um cone de chamas de 9m consome tudo à frente do dragão.'
        }),
        buildSpecialPower({
          name: 'Varrer',
          img: PA('varrer.webp'),
          execucao: 'free',
          description: '<p>Uma vez por rodada, quando reduz os PV de um alvo para 0 ou menos em um ataque corpo a corpo, pode fazer um ataque adicional contra outra criatura ao alcance.</p>',
          flavorPhrase: 'Quem será o próximo a tentar parar o voo?',
          flavorAction: 'Aproveita o embalo para atingir um segundo adversário.'
        }),
        ...dragonCommonTraits({ hasMetamorfose: true, resMagia: 2 })
      ]
    }),

    buildNpcActor({
      name: 'Dragão Adulto',
      nd: '11',
      cd: 32,
      tipoMonstro: 'mon',
      raca: 'Dragão',
      tamanho: 'eno',
      deslocamento: '12m (8q), voo 24m (16q)',
      sentidos: 'percepção às cegas, visão no escuro',
      tesouro: 'Dobro e 4 peças de couro de dragão (CD 26 para extrair)',
      resistenciasTexto: 'imunidade a fogo, redução de dano 10, resistência a magia +3, vulnerabilidade a frio',
      resistencias: { ...DRAGON_IMUNIDADES, rdGeral: 10 },
      img: AI('dragao-adulto.png'),
      tokenTexture: T('2mtt/reddragon.png'),
      atributos: { for: 11, des: 1, con: 8, int: 4, sab: 4, car: 4 },
      attributes: { pv: { value: 600, max: 600 }, pm: { value: 70, max: 70 }, defesa: { value: 42 } },
      pericias: { inic: 12, perc: 15, fort: 24, refl: 11, vont: 18, luta: 35, enga: 15, inti: 15, mist: 15 },
      ataquescac: 'Mordida +35 (4d10+25, 18) e duas garras +35 (3d10+25, 18)',
      biography: bio(
        'Dragão Adulto',
        'Apenas a minha sombra sobre a muralha já cobrou metade do preço da rendição.',
        'Só o bater de asas de um dragão adulto apaga fogueiras a meia légua. Adicione feitiços silenciosos e um sopro de doze metros e entende por que reinos inteiros preferem pagar tributo.',
        'é uma calamidade alada no auge de sua força, capaz de alterar o equilíbrio de poder de uma região inteira simplesmente ao fixar covil em suas montanhas. Sua Aura Aterradora dobra o coração até de veteranos, enquanto sua mente afiada conjura magia arcana sem palavras ou gestos em meio ao furor do combate físico e das chamas.',
        311
      ),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PA('mordida.webp'),
          dano: '4d10+25',
          tipoDano: 'perfuracao',
          criticoMargem: 18,
          periciaAtaque: 'luta',
          description: '<p>Mordida descomunal capaz de partir uma carroça ao meio.</p>',
          flavorPhrase: 'Uma cratera rubra se abre onde os dentes fecham.',
          flavorAction: 'O dragão adulto abocanha com força demolidora.'
        }),
        buildWeaponAttack({
          name: 'Garra',
          img: PA('garras.webp'),
          dano: '3d10+25',
          tipoDano: 'corte',
          criticoMargem: 18,
          ataques: 2,
          periciaAtaque: 'luta',
          description: '<p>Dois ataques de garra devastadores.</p>',
          flavorPhrase: 'As garras riscam a rocha em faíscas prateadas.',
          flavorAction: 'Dois golpes colossais varrem a linha de frente.'
        }),
        buildSpecialPower({
          name: 'Aura Aterradora',
          img: PA('aura-aterradora.webp'),
          execucao: 'passive',
          cd: 31,
          resistencia: 'Vontade anula',
          description: '<p>Uma criatura que comece seu turno em um raio de 90m do dragão fica apavorada (se tiver 4 níveis ou menos) ou abalada (se tiver 5 níveis ou mais) até o fim da cena (Vontade CD 31 evita). Quem passar fica imune por um dia.</p>',
          flavorPhrase: 'Até os mais bravos ouvem o coração congelar sob o rugido.',
          flavorAction: 'Irradia terror primordial em um raio de 90 metros.'
        }),
        buildSpecialPower({
          name: 'Sopro',
          img: PA('sopro.webp'),
          execucao: 'action',
          cd: 32,
          area: 'cone de 12m',
          resistencia: 'Reflexos reduz à metade e evita em chamas',
          description: '<p>Todas as criaturas em um cone de 12m sofrem 12d12 pontos de dano de fogo e ficam em chamas (Ref CD 32 reduz o dano à metade e evita a condição). Recarga (movimento).</p>',
          flavorPhrase: 'A montanha inteira se ilumina como um forno aberto.',
          flavorAction: 'Incendeia uma vasta área em cone de 12m com chamas infernais.'
        }),
        buildSpecialPower({
          name: 'Varrer',
          img: PA('varrer.webp'),
          execucao: 'free',
          description: '<p>Uma vez por rodada, quando reduz os PV de um alvo para 0 ou menos com ataque corpo a corpo, desfere ataque adicional contra outra criatura ao alcance.</p>',
          flavorPhrase: 'Não pare no primeiro — limpe a encosta!',
          flavorAction: 'Continua o movimento letal contra outro alvo próximo.'
        }),
        ...dragonCommonTraits({ hasMetamorfose: true, hasMagiaDraconica: true, resMagia: 3 }),
        spell({
          name: 'Campo de Força',
          img: SP('campo-de-forca.webp'),
          circulo: 2,
          tipo: 'arc',
          escola: 'abj',
          execucao: 'reaction',
          custoPM: 4,
          alcance: 'pessoal',
          alvo: 'você',
          duracao: 'inst',
          page: 311,
          description: '<p>Quando sofre dano, o dragão recebe redução de dano 30 contra este dano.</p>',
          flavorPhrase: 'O golpe morre antes mesmo de tocar minhas escamas.',
          flavorAction: 'Uma película cintilante absorve grande parte do impacto.'
        }),
        spell({
          name: 'Curar Ferimentos',
          img: SP('curar-ferimentos.webp'),
          circulo: 1,
          tipo: 'arc',
          escola: 'evo',
          execucao: 'action',
          custoPM: 11,
          alcance: 'toque',
          alvo: '1 criatura',
          duracao: 'inst',
          formulaCura: '12d8+12',
          page: 311,
          description: '<p>Uma criatura adjacente cura 12d8+12 PV.</p>',
          flavorPhrase: 'O sangue dracônico fecha suas próprias brechas.',
          flavorAction: 'Energia restauradora fecha ferimentos graves instantaneamente.'
        }),
        spell({
          name: 'Dissipar Magia',
          img: SP('dissipar-magia.webp'),
          circulo: 2,
          tipo: 'arc',
          escola: 'abj',
          execucao: 'action',
          custoPM: 3,
          alcance: 'medio',
          area: 'criatura, objeto ou esfera de 3m',
          duracao: 'inst',
          page: 311,
          description: '<p>O dragão faz um teste de Misticismo; todas as magias no alvo escolhido com CD menor que o resultado são dissipadas.</p>',
          flavorPhrase: 'Seus brinquedos arcanos me entediam.',
          flavorAction: 'Um sopro de vontade desfaz encantamentos alheios.'
        }),
        spell({
          name: 'Enfeitiçar',
          img: SP('enfeiticar.webp'),
          circulo: 1,
          tipo: 'arc',
          escola: 'enc',
          execucao: 'action',
          custoPM: 1,
          alcance: 'curto',
          alvo: '1 humanoide',
          duracao: 'scene',
          resistencia: 'Vontade anula',
          page: 311,
          description: '<p>Um humanoide em alcance curto fica enfeitiçado até o final da cena (Vontade evita).</p>',
          flavorPhrase: 'Por que lutar por eles quando pode ajoelhar-se para mim?',
          flavorAction: 'A presença hipnótica tenta converter um herói em servo.'
        }),
        spell({
          name: 'Globo de Invulnerabilidade',
          img: SP('globo-de-invulnerabilidade.webp'),
          circulo: 3,
          tipo: 'arc',
          escola: 'abj',
          execucao: 'action',
          custoPM: 6,
          alcance: 'pessoal',
          area: 'esfera de 3m de raio',
          duracao: 'sust',
          page: 311,
          description: '<p>O dragão é envolto por uma esfera mágica com 3m de raio que detém qualquer magia de 2º círculo ou menor.</p>',
          flavorPhrase: 'Truques menores não ultrapassam meu santuário.',
          flavorAction: 'Uma cúpula translúcida anula feitiços de baixo círculo.'
        }),
        spell({
          name: 'Velocidade',
          img: SP('velocidade.webp'),
          circulo: 2,
          tipo: 'arc',
          escola: 'tra',
          execucao: 'action',
          custoPM: 3,
          alcance: 'pessoal',
          alvo: 'você',
          duracao: 'sust',
          page: 311,
          description: '<p>O dragão pode executar uma ação padrão adicional por turno, que não pode ser usada para lançar magias.</p>',
          flavorPhrase: 'Asas enormes podem se mover mais rápido que o piscar de olhos.',
          flavorAction: 'Acelera magicamente os ataques do dragão.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Dragão Venerável',
      nd: '15',
      cd: 40,
      tipoMonstro: 'mon',
      raca: 'Dragão',
      tamanho: 'eno',
      deslocamento: '12m (8q), voo 24m (16q)',
      sentidos: 'percepção às cegas, visão no escuro',
      tesouro: 'Dobro e 4 peças de couro de dragão (CD 30 para extrair)',
      resistenciasTexto: 'imunidade a fogo, redução de dano 15, resistência a magia +4, vulnerabilidade a frio',
      resistencias: { ...DRAGON_IMUNIDADES, rdGeral: 15 },
      img: AI('dragao-veneravel.png'),
      tokenTexture: T('2mtt/chardalyndragon.png'),
      atributos: { for: 13, des: 1, con: 10, int: 6, sab: 6, car: 6 },
      attributes: { pv: { value: 800, max: 800 }, pm: { value: 97, max: 97 }, defesa: { value: 52 } },
      pericias: { inic: 16, perc: 22, fort: 28, refl: 15, vont: 22, luta: 44, enga: 22, inti: 22, intu: 22, mist: 22 },
      ataquescac: 'Mordida +44 (4d12+40, 17) e duas garras +44 (3d12+40, 17)',
      biography: bio(
        'Dragão Venerável',
        'Eu vi impérios surgirem do pó e voltarem a ele antes da troca de uma escama.',
        'Enfrentar um dragão venerável não é caçar um monstro — é desafiar um desastre natural que conjura feitiços mais rápido do que um arquimago respira.',
        'é uma lenda viva que atravessou séculos acumulados em sabedoria, malícia e ouro incontável. Com escamas endurecidas pelo tempo, capacidade de sustentar múltiplas magias simultaneamente e manipular até a própria gravidade, transforma qualquer batalha em um teste supremo para heróis de patamar campeão ou lenda.',
        311
      ),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PA('mordida.webp'),
          dano: '4d12+40',
          tipoDano: 'perfuracao',
          criticoMargem: 17,
          periciaAtaque: 'luta',
          description: '<p>Mordida ancestral de poder devastador.</p>',
          flavorPhrase: 'Um estalo que ecoa por todo o desfiladeiro.',
          flavorAction: 'As mandíbulas se fecham com força suficiente para esmagar muralhas.'
        }),
        buildWeaponAttack({
          name: 'Garra',
          img: PA('garras.webp'),
          dano: '3d12+40',
          tipoDano: 'corte',
          criticoMargem: 17,
          ataques: 2,
          periciaAtaque: 'luta',
          description: '<p>Dois ataques de garra de alcance imenso.</p>',
          flavorPhrase: 'Lâminas antigas como a própria montanha.',
          flavorAction: 'Corta em arcos largos que destroçam formações inteiras.'
        }),
        buildSpecialPower({
          name: 'Aura Aterradora',
          img: PA('aura-aterradora.webp'),
          execucao: 'passive',
          cd: 40,
          resistencia: 'Vontade anula',
          description: '<p>Uma criatura que comece seu turno em um raio de 90m fica apavorada (4 níveis ou menos) ou abalada (5 níveis ou mais) até o fim da cena (Vontade CD 40 evita).</p>',
          flavorPhrase: 'Séculos de conquista pesam sobre a alma de cada mortal.',
          flavorAction: 'Irradia terror quase insuperável em um raio de 90 metros.'
        }),
        buildSpecialPower({
          name: 'Fluxo de Mana',
          img: ICONS.magiaPoder,
          execucao: 'passive',
          description: '<p>O dragão venerável pode manter duas magias sustentadas simultaneamente com apenas uma ação livre (mas pagando o custo de cada uma).</p>',
          flavorPhrase: 'A trama arcana dobra-se sem esforço à minha vontade.',
          flavorAction: 'Sustenta duas magias ao mesmo tempo como ação livre.'
        }),
        buildSpecialPower({
          name: 'Magia Acelerada',
          img: ICONS.magiaPoder,
          execucao: 'free',
          custo: 4,
          description: '<p>Uma vez por rodada, quando lança uma magia com execução de ação completa ou menor, muda a execução dela para livre.</p>',
          flavorPhrase: 'Nenhuma mente mortal acompanha meu ritmo.',
          flavorAction: 'Conjura uma magia adicional como ação livre pagando 4 PM.'
        }),
        buildSpecialPower({
          name: 'Sopro',
          img: PA('sopro.webp'),
          execucao: 'action',
          cd: 40,
          area: 'cone de 15m',
          resistencia: 'Reflexos reduz à metade e evita em chamas',
          description: '<p>Todas as criaturas em um cone de 15m sofrem 16d12 pontos de dano de fogo e ficam em chamas (Ref CD 40 reduz o dano à metade e evita a condição). Recarga (movimento).</p>',
          flavorPhrase: 'O céu inteiro se transforma em brasa!',
          flavorAction: 'Um cone de chamas de 15m varre o campo com fúria solar.'
        }),
        buildSpecialPower({
          name: 'Varrer',
          img: PA('varrer.webp'),
          execucao: 'free',
          description: '<p>Uma vez por rodada, ao reduzir um alvo a 0 PV em combate corpo a corpo, faz um ataque adicional contra outra criatura ao alcance.</p>',
          flavorPhrase: 'O aço mortal cai; a garra segue adiante.',
          flavorAction: 'Encadeia mais um golpe após abater um adversário.'
        }),
        ...dragonCommonTraits({ hasMetamorfose: true, hasMagiaDraconica: true, resMagia: 4 }),
        spell({
          name: 'Campo de Força',
          img: SP('campo-de-forca.webp'),
          circulo: 2,
          tipo: 'arc',
          escola: 'abj',
          execucao: 'reaction',
          custoPM: 7,
          alcance: 'pessoal',
          alvo: 'você',
          duracao: 'inst',
          page: 312,
          description: '<p>Quando sofre dano, o dragão recebe redução de dano 50 contra este dano.</p>',
          flavorPhrase: 'Nem o aço rubi atravessa minha barreira sem pedir licença.',
          flavorAction: 'Ergue proteção de RD 50 contra um impacto recebido.'
        }),
        spell({
          name: 'Controlar a Gravidade',
          img: SP('controlar-gravidade.webp'),
          circulo: 4,
          tipo: 'arc',
          escola: 'tra',
          execucao: 'action',
          custoPM: 10,
          alcance: 'medio',
          area: 'cubo de 12m de lado',
          duracao: 'sust',
          page: 312,
          description: '<p>O dragão controla os efeitos da gravidade em um cubo de 12m de lado em alcance médio.</p>',
          flavorPhrase: 'Decidi que o chão hoje fica para o alto.',
          flavorAction: 'Inverte ou anula a gravidade em um grande cubo no campo.'
        }),
        spell({
          name: 'Curar Ferimentos',
          img: SP('curar-ferimentos.webp'),
          circulo: 1,
          tipo: 'arc',
          escola: 'evo',
          execucao: 'action',
          custoPM: 15,
          alcance: 'toque',
          alvo: '1 criatura',
          duracao: 'inst',
          formulaCura: '16d8+16',
          page: 312,
          description: '<p>Uma criatura adjacente cura 16d8+16 PV.</p>',
          flavorPhrase: 'Cinco séculos não terminam por causa de um arranhão.',
          flavorAction: 'Canaliza cura poderosa sobre si mesmo ou um aliado adjacente.'
        }),
        spell({
          name: 'Dissipar Magia',
          img: SP('dissipar-magia.webp'),
          circulo: 2,
          tipo: 'arc',
          escola: 'abj',
          execucao: 'action',
          custoPM: 3,
          alcance: 'medio',
          area: 'criatura, objeto ou esfera de 3m',
          duracao: 'inst',
          page: 312,
          description: '<p>Faz um teste de Misticismo; magias no alvo com CD menor que o resultado são dissipadas.</p>',
          flavorPhrase: 'Desfaço em um suspiro o que levou uma vida para aprenderem.',
          flavorAction: 'Anula encantamentos ativos com poder de Misticismo.'
        }),
        spell({
          name: 'Enfeitiçar',
          img: SP('enfeiticar.webp'),
          circulo: 1,
          tipo: 'arc',
          escola: 'enc',
          execucao: 'action',
          custoPM: 1,
          alcance: 'curto',
          alvo: '1 humanoide',
          duracao: 'scene',
          resistencia: 'Vontade anula',
          page: 312,
          description: '<p>Um humanoide em alcance curto fica enfeitiçado até o final da cena (Vontade evita).</p>',
          flavorPhrase: 'Obedeça e talvez sobreviva para ver seu lar.',
          flavorAction: 'Sedução dracônica que dobra a lealdade de um humanoide.'
        }),
        spell({
          name: 'Globo de Invulnerabilidade',
          img: SP('globo-de-invulnerabilidade.webp'),
          circulo: 3,
          tipo: 'arc',
          escola: 'abj',
          execucao: 'action',
          custoPM: 10,
          alcance: 'pessoal',
          area: 'esfera de 3m de raio',
          duracao: 'sust',
          page: 312,
          description: '<p>Esfera mágica com 3m de raio que detém qualquer magia de 3º círculo ou menor.</p>',
          flavorPhrase: 'Apenas alta magia tem o direito de me dirigir a palavra.',
          flavorAction: 'Bloqueia automaticamente feitiços de até 3º círculo.'
        }),
        spell({
          name: 'Velocidade',
          img: SP('velocidade.webp'),
          circulo: 2,
          tipo: 'arc',
          escola: 'tra',
          execucao: 'action',
          custoPM: 3,
          alcance: 'pessoal',
          alvo: 'você',
          duracao: 'sust',
          page: 312,
          description: '<p>Executa uma ação padrão adicional por turno (não pode ser usada para lançar magias).</p>',
          flavorPhrase: 'Mais veloz que o próprio estrondo do meu rugido.',
          flavorAction: 'Concede uma ação física extra por turno.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Dragão-Rei',
      nd: '20',
      cd: 50,
      tipoMonstro: 'mon',
      raca: 'Dragão',
      tamanho: 'col',
      deslocamento: '12m (8q), voo 36m (24q)',
      sentidos: 'percepção às cegas, visão no escuro',
      tesouro: 'Dobro e 6 peças de couro de dragão (CD 35 para extrair)',
      resistenciasTexto: 'imunidade a fogo, redução de dano 20, resistência a magia +5, vulnerabilidade a frio',
      resistencias: { ...DRAGON_IMUNIDADES, rdGeral: 20 },
      img: AI('dragao-rei.png'),
      tokenTexture: T('2mtt/solardragon2.png'),
      atributos: { for: 17, des: 0, con: 12, int: 7, sab: 7, car: 7 },
      attributes: { pv: { value: 1400, max: 1400 }, pm: { value: 128, max: 128 }, defesa: { value: 62 } },
      pericias: { inic: 19, perc: 27, fort: 34, refl: 20, vont: 28, luta: 55, enga: 26, inti: 26, intu: 26, mist: 26 },
      ataquescac: 'Mordida +55 (6d20+50, 16) e duas garras +50 (6d20+50, 16)',
      biography: bio(
        'Dragão-Rei',
        'Ajoelhem-se, mortais. Até os deuses medem as palavras quando eu desperto.',
        'Os Dragões-Reis são os senhores absolutos das Montanhas Sanguinárias. Lutar contra um é o tipo de história que só existe porque os bardos costumam exagerar — e aqui nem precisam.',
        'é o ápice supremo da criação de Kallyadranoch, uma divindade terrena colossal cuja simples presença paralisa exércitos inteiros. Revestido de Escamas Supremas que reduzem pela metade todo dano mundano, comanda magia de 5º círculo, dobra o tempo e a gravidade e varre horizontes inteiros com um sopro de dezoito metros de pura incineração.',
        312
      ),
      items: [
        buildWeaponAttack({
          name: 'Mordida',
          img: PA('mordida.webp'),
          dano: '6d20+50',
          tipoDano: 'perfuracao',
          criticoMargem: 16,
          periciaAtaque: 'luta',
          description: '<p>Mordida colossal de força mítica.</p>',
          flavorPhrase: 'Uma fortaleza inteira cabe entre estas presas.',
          flavorAction: 'As mandíbulas abrem-se e fecham com impacto apocalíptico.'
        }),
        buildWeaponAttack({
          name: 'Garra',
          img: PA('garras.webp'),
          dano: '6d20+50',
          tipoDano: 'corte',
          criticoMargem: 16,
          ataques: 2,
          periciaAtaque: 'luta',
          ataqueBonusDiff: -5,
          description: '<p>Dois ataques de garra colossais (+50).</p>',
          flavorPhrase: 'A terra se parte sob cada passada.',
          flavorAction: 'Desfere dois golpes titânicos com suas garras supremas.'
        }),
        buildSpecialPower({
          name: 'Aura Aterradora',
          img: PA('aura-aterradora.webp'),
          execucao: 'passive',
          cd: 50,
          resistencia: 'Vontade anula',
          description: '<p>Criaturas que comecem o turno em 90m ficam apavoradas (4 níveis ou menos) ou abaladas (5 níveis ou mais) até o fim da cena (Vontade CD 50 evita).</p>',
          flavorPhrase: 'O ar se ajoelha diante do soberano das escamas.',
          flavorAction: 'O terror absoluto irradia em um raio de 90 metros.'
        }),
        buildSpecialPower({
          name: 'Escamas Supremas',
          img: PA('imunidade-draconica.webp'),
          execucao: 'passive',
          description: '<p>O Dragão-Rei sofre apenas metade do dano de fontes mundanas.</p>',
          flavorPhrase: 'Ferro comum é apenas poeira contra minha couraça.',
          flavorAction: 'Corta pela metade todo dano que não provenha de fontes mágicas.'
        }),
        buildSpecialPower({
          name: 'Fluxo de Mana',
          img: ICONS.magiaPoder,
          execucao: 'passive',
          description: '<p>Mantém duas magias sustentadas simultaneamente com uma única ação livre (pagando o custo de cada uma).</p>',
          flavorPhrase: 'As correntes arcanas obedecem como rios domados.',
          flavorAction: 'Sustenta duas magias com uma única ação livre.'
        }),
        buildSpecialPower({
          name: 'Magia Acelerada',
          img: ICONS.magiaPoder,
          execucao: 'free',
          custo: 4,
          description: '<p>Uma vez por rodada, muda a execução de uma magia de ação completa ou menor para livre.</p>',
          flavorPhrase: 'O tempo existe apenas para que eu decida quando encerrá-lo.',
          flavorAction: 'Conjura uma magia adicional como ação livre.'
        }),
        buildSpecialPower({
          name: 'Sopro',
          img: PA('sopro.webp'),
          execucao: 'action',
          cd: 50,
          area: 'cone de 18m',
          resistencia: 'Reflexos reduz à metade e evita em chamas',
          description: '<p>Todas as criaturas em um cone de 18m sofrem 20d12 pontos de dano de fogo e ficam em chamas (Ref CD 50 reduz o dano à metade e evita a condição). Recarga (movimento).</p>',
          flavorPhrase: 'O mundo inteiro aprende a cor da verdadeira chama.',
          flavorAction: 'Um cataclismo de fogo varre tudo em um cone de 18 metros.'
        }),
        buildSpecialPower({
          name: 'Varrer',
          img: PA('varrer.webp'),
          execucao: 'free',
          description: '<p>Uma vez por rodada, ao reduzir um alvo a 0 PV em ataque corpo a corpo, faz um ataque adicional contra outra criatura ao alcance.</p>',
          flavorPhrase: 'Quem mais deseja entrar na lenda como cinza?',
          flavorAction: 'Continua sua devastação sobre outro adversário ao alcance.'
        }),
        ...dragonCommonTraits({ hasMetamorfose: true, hasMagiaDraconica: true, resMagia: 5 }),
        spell({
          name: 'Campo de Força',
          img: SP('campo-de-forca.webp'),
          circulo: 2,
          tipo: 'arc',
          escola: 'abj',
          execucao: 'reaction',
          custoPM: 7,
          alcance: 'pessoal',
          alvo: 'você',
          duracao: 'inst',
          page: 312,
          description: '<p>Recebe redução de dano 50 contra o dano recebido.</p>',
          flavorPhrase: 'Inútil.',
          flavorAction: 'Ergue uma barreira instantânea de RD 50.'
        }),
        spell({
          name: 'Controlar a Gravidade',
          img: SP('controlar-gravidade.webp'),
          circulo: 4,
          tipo: 'arc',
          escola: 'tra',
          execucao: 'action',
          custoPM: 10,
          alcance: 'medio',
          area: 'cubo de 12m de lado',
          duracao: 'sust',
          page: 312,
          description: '<p>Controla a gravidade em um cubo de 12m de lado em alcance médio.</p>',
          flavorPhrase: 'A montanha obedece à minha respiração.',
          flavorAction: 'Altera ou inverte a gravidade na área.'
        }),
        spell({
          name: 'Controlar o Tempo',
          img: SP('controlar-tempo.webp'),
          circulo: 5,
          tipo: 'arc',
          escola: 'tra',
          execucao: 'action',
          custoPM: 15,
          alcance: 'pessoal',
          alvo: 'você',
          duracao: 'inst',
          page: 312,
          description: '<p>O Dragão-Rei controla o tempo ao seu redor, agindo enquanto o restante do mundo permanece congelado.</p>',
          flavorPhrase: 'Vocês se movem como moscas presas em âmbar.',
          flavorAction: 'Suspende o fluxo temporal ao seu redor.'
        }),
        spell({
          name: 'Dissipar Magia',
          img: SP('dissipar-magia.webp'),
          circulo: 2,
          tipo: 'arc',
          escola: 'abj',
          execucao: 'action',
          custoPM: 3,
          alcance: 'medio',
          area: 'criatura, objeto ou esfera de 3m',
          duracao: 'inst',
          page: 312,
          description: '<p>Faz teste de Misticismo; dissipa todas as magias com CD menor que o resultado.</p>',
          flavorPhrase: 'Silêncio, aprendiz.',
          flavorAction: 'Desfaz encantamentos inferiores com um gesto mental.'
        }),
        spell({
          name: 'Enfeitiçar',
          img: SP('enfeiticar.webp'),
          circulo: 1,
          tipo: 'arc',
          escola: 'enc',
          execucao: 'action',
          custoPM: 1,
          alcance: 'curto',
          alvo: '1 humanoide',
          duracao: 'scene',
          resistencia: 'Vontade anula',
          page: 312,
          description: '<p>Um humanoide em alcance curto fica enfeitiçado até o final da cena (Vontade evita).</p>',
          flavorPhrase: 'Sirva à grandeza e receba sua graça.',
          flavorAction: 'Comanda a mente de um humanoide próximo.'
        }),
        spell({
          name: 'Globo de Invulnerabilidade',
          img: SP('globo-de-invulnerabilidade.webp'),
          circulo: 3,
          tipo: 'arc',
          escola: 'abj',
          execucao: 'action',
          custoPM: 15,
          alcance: 'pessoal',
          area: 'esfera de 3m de raio',
          duracao: 'sust',
          page: 312,
          description: '<p>Esfera mágica de 3m de raio que detém qualquer magia de 4º círculo ou menor.</p>',
          flavorPhrase: 'Apenas o ápice da magia me alcança.',
          flavorAction: 'Repele automaticamente feitiços de até 4º círculo.'
        }),
        spell({
          name: 'Segunda Chance',
          img: SP('segunda-chance.webp'),
          circulo: 5,
          tipo: 'arc',
          escola: 'evo',
          execucao: 'action',
          custoPM: 20,
          alcance: 'toque',
          alvo: '1 criatura adjacente',
          duracao: 'inst',
          formulaCura: '300',
          page: 312,
          description: '<p>Uma criatura adjacente cura 300 PV e diversas condições debilitantes.</p>',
          flavorPhrase: 'Não concedo permissão para morrer ainda.',
          flavorAction: 'Restaura uma quantidade assombrosa de vida e purifica condições.'
        }),
        spell({
          name: 'Velocidade',
          img: SP('velocidade.webp'),
          circulo: 2,
          tipo: 'arc',
          escola: 'tra',
          execucao: 'action',
          custoPM: 10,
          alcance: 'pessoal',
          alvo: 'você',
          duracao: 'sust',
          page: 312,
          description: '<p>Executa uma ação padrão adicional por turno.</p>',
          flavorPhrase: 'Um instante basta para decidir séculos.',
          flavorAction: 'Concede uma ação padrão adicional por turno.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Tirano do Terceiro',
      nd: '10',
      cd: 30,
      tipoMonstro: 'hum',
      raca: 'Humano',
      tamanho: 'med',
      deslocamento: '6m (4q)',
      sentidos: 'visão no escuro',
      tesouro: 'Dobro',
      equipamento: 'Armadura completa de adamante, machado de batalha de adamante atroz',
      resistenciasTexto: 'imunidade a atordoamento e medo, redução de dano 5, resistência a magia +2',
      resistencias: { rdGeral: 5, icValue: ['atordoamento', 'medo'] },
      img: AI('tirano-do-terceiro.png'),
      tokenTexture: T('2mtt/dragonborndeathknight.png'),
      atributos: { for: 6, des: 0, con: 6, int: 2, sab: 1, car: 4 },
      attributes: { pv: { value: 370, max: 370 }, pm: { value: 62, max: 62 }, defesa: { value: 37 } },
      pericias: { inic: 9, perc: 10, fort: 22, refl: 10, vont: 16, luta: 29, cava: 9, inti: 13, mist: 11 },
      ataquescac: 'Machado de batalha x2 +29 (2d8+14, x3) e garra +29 (1d8+14)',
      biography: bio(
        'Tirano do Terceiro',
        'Meu senhor voltou do esquecimento. Seu reino será a próxima pira.',
        'Armadura completa de adamante, machado atroz e magia de fogo disparada da sela de um dragão. Se um Tirano do Terceiro entrar na batalha, o cerco acabou de virar massacre.',
        'é um devoto de elite de Kallyadranoch, temido como um exército de um homem só. Cavalgando dragões ferozes ou avançando a pé revestido em adamante, une força física esmagadora e garras dracônicas à Dádiva Dracônica que lhe permite conjurar bolas de fogo e magia de combate mesmo dentro da mais pesada armadura.',
        313
      ),
      items: [
        buildWeaponAttack({
          name: 'Machado de batalha de adamante atroz',
          img: ICONS.machado,
          dano: '2d8+14',
          tipoDano: 'corte',
          criticoMultiplicador: 3,
          ataques: 2,
          proficiencia: 'marcial',
          periciaAtaque: 'luta',
          description: '<p>Dois ataques devastadores com machado de batalha de adamante atroz.</p>',
          flavorPhrase: 'Em nome do Terceiro, partam-se ao meio!',
          flavorAction: 'O tirano desfere dois golpes brutais com seu machado pesado.'
        }),
        buildWeaponAttack({
          name: 'Garra',
          img: PA('garras.webp'),
          dano: '1d8+14',
          tipoDano: 'corte',
          periciaAtaque: 'luta',
          description: '<p>Ataque adicional com a garra concedida por Kallyadranoch.</p>',
          flavorPhrase: 'A bênção escamosa rasga o que sobrar do escudo.',
          flavorAction: 'Um golpe rápido de garra dracônica completa a série.'
        }),
        npcEquip('Armadura completa de adamante', 'pesada', { qtd: 1, esp: 5, preco: 6000, def: 10, pen: -5, img: ICONS.armaduraCompleta }),
        buildSpecialPower({
          name: 'Dádiva Dracônica',
          img: PA('magia-draconica.webp'),
          execucao: 'passive',
          description: '<p>O tirano do terceiro pode lançar magias arcanas cavalgando e/ou de armadura sem precisar de testes de Misticismo.</p>',
          flavorPhrase: 'O aço de adamante não silencia a chama do Terceiro.',
          flavorAction: 'Conjura normalmente em armadura pesada ou montado em combate.'
        }),
        spell({
          name: 'Bola de Fogo',
          img: SP('bola-de-fogo.webp'),
          circulo: 2,
          tipo: 'arc',
          escola: 'evo',
          execucao: 'action',
          custoPM: 9,
          alcance: 'medio',
          area: 'esfera de 6m de raio',
          duracao: 'inst',
          resistencia: 'Reflexos reduz à metade',
          formulaDano: '12d6+5',
          tipoDano: 'fogo',
          page: 313,
          description: '<p>Cria uma poderosa explosão em alcance médio que causa 12d6+5 pontos de dano de fogo em todas as criaturas em um raio de 6m (Reflexos reduz à metade).</p>',
          flavorPhrase: 'Queimem até virarem tributo!',
          flavorAction: 'Uma explosão flamejante consome uma ampla área no campo.'
        }),
        spell({
          name: 'Concentração de Combate',
          img: SP('concentracao-de-combate.webp'),
          circulo: 1,
          tipo: 'arc',
          escola: 'adv',
          execucao: 'action',
          custoPM: 8,
          alcance: 'pessoal',
          alvo: 'você',
          duracao: 'scene',
          page: 313,
          description: '<p>Até o fim da cena, rola dois dados e usa o melhor resultado em seus ataques; oponentes rolam dois dados e usam o pior ao atacá-lo.</p>',
          flavorPhrase: 'Cada movimento seu já foi calculado antes da lâmina subir.',
          flavorAction: 'Amplia drasticamente sua precisão e defesa em combate.'
        }),
        spell({
          name: 'Velocidade',
          img: SP('velocidade.webp'),
          circulo: 2,
          tipo: 'arc',
          escola: 'tra',
          execucao: 'action',
          custoPM: 3,
          alcance: 'pessoal',
          alvo: 'você',
          duracao: 'sust',
          page: 313,
          description: '<p>Executa uma ação padrão adicional por turno, que não pode ser usada para lançar magias.</p>',
          flavorPhrase: 'A fúria de Kallyadranoch não conhece pausa.',
          flavorAction: 'Recebe uma ação padrão física extra por turno.'
        })
      ]
    }),

    // =========================================================================
    // A TORMENTA (PDF pp. 320–322 | impressas pp. 314–316)
    // =========================================================================
    buildNpcActor({
      name: 'Maníaco Lefou',
      nd: '2',
      tipoMonstro: 'hum',
      raca: 'Lefou',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'normal',
      tesouro: 'Metade',
      equipamento: 'Machado de guerra',
      img: AI('maniaco-lefou.png'),
      tokenTexture: T('2mtt/demonchurl.png'),
      atributos: { for: 5, des: 1, con: 1, int: -1, sab: -1, car: -2 },
      attributes: { pv: { value: 25, max: 25 }, pm: { value: 0, max: 0 }, defesa: { value: 18 } },
      pericias: { inic: 4, perc: 2, fort: 12, refl: 7, vont: 3, luta: 16 },
      ataquescac: 'Machado de guerra +16 (1d12+15, x3)',
      biography: bio(
        'Maníaco Lefou',
        'Sangue lava os olhos... gritem mais alto que eu ainda consigo ouvir a tempestade!',
        'Não dê tempo para ele trocar golpes. A cada arranhão recebido ou desferido, esse pobre diabo fica mais forte e mais rápido — derrube no primeiro impacto.',
        'é um meio-demônio da Tormenta que, empurrado pelo medo e hostilidade das outras raças, entregou-se completamente à violência e à loucura. Atacando sozinho ou em pequenos bandos ensandecidos, chacinou aldeias inteiras em busca de um fim sangrento para a própria agonia, crescendo em fúria letal a cada golpe dado ou sofrido.',
        314
      ),
      items: [
        buildWeaponAttack({
          name: 'Machado de guerra',
          img: ICONS.machadoGuerra,
          dano: '1d12+15',
          tipoDano: 'corte',
          criticoMultiplicador: 3,
          empunhadura: 'duas',
          proficiencia: 'marcial',
          periciaAtaque: 'luta',
          description: '<p>Machado pesado empunhado com violência insana.</p>',
          flavorPhrase: 'RAAAAAGH! Acabem com o barulho na minha cabeça!',
          flavorAction: 'O lefou gira o machado de guerra em arco desesperado.'
        }),
        buildSpecialPower({
          name: 'Frenesi Insano',
          img: PA('odio-puro.webp'),
          execucao: 'passive',
          description: '<p>Sempre que causa ou sofre dano, o maníaco lefou recebe um bônus cumulativo de +2 em testes de ataque e rolagens de dano até o fim da cena.</p>',
          flavorPhrase: 'Quanto mais sangra, mais alto ele gargalha.',
          flavorAction: 'Acumula +2 em ataque e dano cada vez que fere ou é ferido.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Uktril',
      nd: '3',
      cd: 17,
      tipoMonstro: 'mon',
      raca: 'Lefeu',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Nenhum',
      resistenciasTexto: 'redução de dano 10, imunidades lefeu',
      resistencias: { ...LEFEU_IMUNIDADES, rdGeral: 10 },
      img: AI('formiga-aberrante.png'),
      tokenTexture: T('2mtt/insectilesoldier1.png'),
      atributos: { for: 5, des: 4, con: 2, int: -1, sab: 2, car: -4 },
      attributes: { pv: { value: 45, max: 45 }, pm: { value: 0, max: 0 }, defesa: { value: 22 } },
      pericias: { inic: 9, perc: 10, fort: 12, refl: 11, vont: 6, luta: 16 },
      ataquescac: 'Pinça +16 (2d6+6, 19) e garra +16 (1d6+6)',
      biography: bio(
        'Uktril',
        'Kriik-kssst... carne fora da forma... corrigir.',
        'É o lefeu mais fraco que existe e já basta para mandar uma milícia inteira para casa em pedaços. Lembre-se: armas de aço rubi ou nada feito contra aquela casca.',
        'é a forma mais comum entre os demônios da Tormenta, uma abominação bizarra que lembra o cruzamento impossível entre humano e formiga, gotejando muco ácido de suas garras quitinosas. Roda as fronteiras das áreas de Tormenta e masmorras maculadas em pequenos grupos, podendo também ser conjurado por cultistas profanos de Aharadak.',
        314
      ),
      items: [
        buildWeaponAttack({
          name: 'Pinça',
          img: PA('pincas.webp'),
          dano: '2d6+6',
          tipoDano: 'corte',
          criticoMargem: 19,
          periciaAtaque: 'luta',
          description: '<p>Pinça quitinosa serrilhada e escorrendo muco.</p>',
          flavorPhrase: 'Clac! A mandíbula insetoide fecha-se com ruído molhado.',
          flavorAction: 'O uktril investe tentando partir o alvo com sua pinça.'
        }),
        buildWeaponAttack({
          name: 'Garra',
          img: PA('garras.webp'),
          dano: '1d6+6',
          tipoDano: 'corte',
          periciaAtaque: 'luta',
          description: '<p>Ataque adicional com garra quitinosa.</p>',
          flavorPhrase: 'Lâminas rubras riscam o ar deixando trilha viscosa.',
          flavorAction: 'Completa a ofensiva com um rasgo rápido de garra.'
        }),
        ...lefeuTraits('1d6 PM', 17)
      ]
    }),

    buildNpcActor({
      name: 'Geraktril',
      nd: '6',
      cd: 22,
      tipoMonstro: 'mon',
      raca: 'Lefeu',
      tamanho: 'med',
      deslocamento: '9m (6q)',
      sentidos: 'visão no escuro',
      tesouro: 'Nenhum',
      resistenciasTexto: 'redução de dano 10, imunidades lefeu',
      resistencias: { ...LEFEU_IMUNIDADES, rdGeral: 10 },
      img: AI('formiga-aberrante-maior.png'),
      tokenTexture: T('2mtt/barbeddevil.png'),
      atributos: { for: 7, des: 5, con: 3, int: 1, sab: 3, car: -1 },
      attributes: { pv: { value: 240, max: 240 }, pm: { value: 0, max: 0 }, defesa: { value: 30 } },
      pericias: { inic: 13, perc: 16, fort: 18, refl: 15, vont: 6, luta: 23 },
      ataquescac: 'Duas pinças +23 (3d6+10, 19) e garra +23 (1d8+10)',
      biography: bio(
        'Geraktril',
        'Três braços para oferecer à tempestade o que estava inteiro.',
        'Quando um geraktril aparece em um ritual de Aharadak, o sacrifício já começou. Eles comandam bandos de uktrils como um sargento comanda lâminas.',
        'é uma evolução maior e muito mais mortal dos uktrils, possuindo três braços aberrantes equipados com pinças capazes de partir um homem ao meio. Atua como líder de patrulhas lefeu perto de áreas corrompidas e frequentemente manifesta-se como emissário sagrado em cerimônias profanas de Aharadak para abater vítimas diante dos cultistas.',
        314
      ),
      items: [
        buildWeaponAttack({
          name: 'Pinça',
          img: PA('pincas.webp'),
          dano: '3d6+10',
          tipoDano: 'corte',
          criticoMargem: 19,
          ataques: 2,
          periciaAtaque: 'luta',
          description: '<p>Dois ataques devastadores de pinça aberrante.</p>',
          flavorPhrase: 'Dois estalos simultâneos rasgam ferro e osso.',
          flavorAction: 'As pinças duplas fecham-se em cruz mortal.'
        }),
        buildWeaponAttack({
          name: 'Garra',
          img: PA('garras.webp'),
          dano: '1d8+10',
          tipoDano: 'corte',
          periciaAtaque: 'luta',
          description: '<p>Terceiro golpe vindo do braço extra da criatura.</p>',
          flavorPhrase: 'O terceiro braço surge por cima da guarda quando ninguém espera.',
          flavorAction: 'Desfere um golpe oportunista com a garra adicional.'
        }),
        ...lefeuTraits('2d4 PM', 22)
      ]
    }),

    buildNpcActor({
      name: 'Reishid',
      nd: '8',
      cd: 26,
      tipoMonstro: 'mon',
      raca: 'Lefeu',
      tamanho: 'med',
      deslocamento: '9m (6q), escalar 9m (6q), voo 15m (10q)',
      sentidos: 'visão no escuro',
      tesouro: 'Padrão mais adaga da Tormenta',
      equipamento: 'Adaga da Tormenta',
      resistenciasTexto: 'redução de dano 10, imunidades lefeu',
      resistencias: { ...LEFEU_IMUNIDADES, rdGeral: 10 },
      img: AI('assassino-aberrante.png'),
      tokenTexture: T('2mtt/spiderdemon.png'),
      atributos: { for: 4, des: 7, con: 4, int: 4, sab: 4, car: 1 },
      attributes: { pv: { value: 295, max: 295 }, pm: { value: 0, max: 0 }, defesa: { value: 37 } },
      pericias: { inic: 17, perc: 19, fort: 19, refl: 21, vont: 10, luta: 30, furt: 20 },
      ataquescac: 'Adaga da Tormenta +30 (1d4+18 mais 1d8 de trevas, 19), garra +30 (1d6+18) e mordida +30 (1d6+18 mais veneno)',
      biography: bio(
        'Reishid',
        'Aquele encapuzado no canto da taverna nunca piscou. Repare nas asas sob a capa.',
        'Dobrando asas de barata como um manto de viajante, um reishid atravessa portões guardados e transforma o conselho de uma cidade inteira em culto a Aharadak.',
        'é um mestre lefeu da espionagem e do assassinato, temido longe das áreas de Tormenta por sua capacidade de passar despercebido em grandes metrópoles. Empunhando uma adaga da Tormenta que adere à mão com muco vivo, ataca em movimento constante, paralisa presas com mordida venenosa e muitas vezes conduz rituais profanos como mestre de cerimônia.',
        314
      ),
      items: [
        buildWeaponAttack({
          name: 'Adaga da Tormenta',
          img: PA('adaga-aberrante.webp'),
          dano: '1d4+18',
          tipoDano: 'perfuracao',
          danoExtra: '1d8',
          tipoDanoExtra: 'trevas',
          criticoMargem: 19,
          proficiencia: 'simples',
          periciaAtaque: 'luta',
          description: '<p>Arma mágica específica (adaga formidável tumular). Sua lâmina ondulada e cabo de carapaça secretam muco adesivo (+5 contra desarmar; soltá-la gasta uma ação de movimento).</p>',
          flavorPhrase: 'A lâmina ondulada bebe a sombra antes de morder a carne.',
          flavorAction: 'Um golpe cirúrgico de adaga da Tormenta causa dano de perfuração e trevas.'
        }),
        buildWeaponAttack({
          name: 'Garra',
          img: PA('garras.webp'),
          dano: '1d6+18',
          tipoDano: 'corte',
          periciaAtaque: 'luta',
          description: '<p>Ataque adicional com garra quitinosa.</p>',
          flavorPhrase: 'O manto se abre em lâminas negras.',
          flavorAction: 'Rasga o alvo com uma garra veloz.'
        }),
        buildWeaponAttack({
          name: 'Mordida',
          img: PA('mordida.webp'),
          dano: '1d6+18',
          tipoDano: 'perfuracao',
          periciaAtaque: 'luta',
          description: '<p>Se acertar, inocula veneno paralisante (Fort CD 26 reduz para lento por 1d6 rodadas).</p>',
          flavorPhrase: 'Um silvo quente e o corpo recusa obedecer.',
          flavorAction: 'Crava as presas injetando toxina paralisante.'
        }),
        buildSpecialPower({
          name: 'Ataque em Movimento',
          img: PA('bote.webp'),
          execucao: 'passive',
          description: '<p>O reishid pode se mover antes e depois de executar a ação agredir, desde que a distância total percorrida não seja maior que seu deslocamento.</p>',
          flavorPhrase: 'Um vulto atravessa a sala e já está atrás da próxima coluna.',
          flavorAction: 'Divide seu deslocamento antes e depois da ação agredir.'
        }),
        buildSpecialPower({
          name: 'Ataque Reflexo',
          img: PA('ataque-furtivo.webp'),
          execucao: 'reaction',
          description: '<p>Uma vez por rodada, pode fazer um ataque corpo a corpo contra um alvo adjacente que esteja desprevenido ou que se mova para fora de seu alcance.</p>',
          flavorPhrase: 'Ninguém vira as costas a uma sombra da Tormenta.',
          flavorAction: 'Golpeia imediatamente inimigos desprevenidos ou em fuga.'
        }),
        buildSpecialPower({
          name: 'Sombra Rubra',
          img: PA('sombra-rubra.webp'),
          execucao: 'passive',
          description: '<p>Quando faz um teste de Iniciativa ou Furtividade, o reishid rola dois dados e usa o melhor resultado.</p>',
          flavorPhrase: 'As luzes parecem hesitar onde seus passos tocam o chão.',
          flavorAction: 'Vantagem permanente em testes de Iniciativa e Furtividade.'
        }),
        buildSpecialPower({
          name: 'Veneno',
          img: PA('veneno.webp'),
          execucao: 'passive',
          cd: 26,
          resistencia: 'Fortitude reduz para lento por 1d6 rodadas',
          description: '<p>Condição paralisado por 1d6 horas (Fort CD 26 reduz para lento por 1d6 rodadas).</p>',
          flavorPhrase: 'Os músculos congelam enquanto a mente assiste a tudo.',
          flavorAction: 'Toxina paralisante aplicada pela mordida.'
        }),
        ...lefeuTraits('2d6 PM', 26)
      ]
    }),

    buildNpcActor({
      name: 'Otyugh',
      nd: '5',
      tipoMonstro: 'mon',
      raca: 'Otyugh',
      tamanho: 'gra',
      deslocamento: '6m (4q)',
      sentidos: 'visão no escuro',
      tesouro: 'Padrão',
      resistenciasTexto: 'imunidade a doenças e venenos, redução de dano 5',
      resistencias: { rdGeral: 5, icCustom: 'doenças, venenos' },
      img: AI('otyugh.png'),
      tokenTexture: T('2mtt/mawdemon.png'),
      atributos: { for: 5, des: -1, con: 4, int: -2, sab: 1, car: -2 },
      attributes: { pv: { value: 213, max: 213 }, pm: { value: 0, max: 0 }, defesa: { value: 24 } },
      pericias: { inic: 3, perc: 10, fort: 17, refl: 11, vont: 5, luta: 17, furt: 3 },
      ataquescac: 'Dois tentáculos +17 (1d8+9, alcance 4,5m) e mordida +17 (1d6+9 mais doença)',
      biography: bio(
        'Otyugh',
        'Glrrrk-slush... tudo que cai no esgoto acaba na boca.',
        'Se a água dos esgotos de Valkaria cheirar pior do que o normal e uma pilha de lixo mexer três pernas, segure o nariz e fique longe dos tentáculos.',
        'é uma monstruosidade disforme e repugnante nascida da corrupção aberrante em pântanos, esgotos e masmorras maculadas pela Tormenta. Apoiado sobre três patas atarracadas, arrasta uma bocarra descomunal e tentáculos espinhosos com o único propósito de devorar tudo que cruze seu caminho, transmitindo infecção do esgoto a cada mordida.',
        315
      ),
      items: [
        buildWeaponAttack({
          name: 'Tentáculo',
          img: PA('agarrar.webp'),
          dano: '1d8+9',
          tipoDano: 'impacto',
          ataques: 2,
          periciaAtaque: 'luta',
          description: '<p>Alcance de 4,5m. Acertar permite acionar Agarrar Aprimorado (teste +19) como ação livre.</p>',
          flavorPhrase: 'Chicotes espinhosos e fétidos disparam da pilha de imundície.',
          flavorAction: 'Dois tentáculos alcançam até 4,5m para agarrar a presa.'
        }),
        buildWeaponAttack({
          name: 'Mordida',
          img: PA('mordida.webp'),
          dano: '1d6+9',
          tipoDano: 'perfuracao',
          periciaAtaque: 'luta',
          description: '<p>Se acertar, expõe a vítima à doença infecção do esgoto (Contato, Fort CD 15, fraca/debilitada).</p>',
          flavorPhrase: 'O hálito apodrecido precede o estalar dos dentes irregulares.',
          flavorAction: 'A bocarra descomunal morde e contamina o ferimento.'
        }),
        buildSpecialPower({
          name: 'Agarrar Aprimorado',
          img: PA('agarrar.webp'),
          execucao: 'free',
          description: '<p>Se o otyugh acerta um ataque de tentáculo, pode fazer a manobra agarrar (teste +19).</p>',
          flavorPhrase: 'Espinhos engancham na armadura e puxam para o lodo.',
          flavorAction: 'Enlaça a vítima atingida por um tentáculo.'
        }),
        buildSpecialPower({
          name: 'Constrição',
          img: PA('agarrar.webp'),
          execucao: 'free',
          description: '<p>No início de cada um de seus turnos, o otyugh causa 1d8+9 pontos de dano de impacto em qualquer criatura que esteja agarrando.</p>',
          flavorPhrase: 'Aperto úmido e espinhoso tritura costelas e fôlego.',
          flavorAction: 'Esmaga continuamente a criatura presa nos tentáculos.'
        }),
        buildSpecialPower({
          name: 'Doença (Infecção do Esgoto)',
          img: PA('doenca.webp'),
          execucao: 'passive',
          cd: 15,
          resistencia: 'Fortitude evita',
          description: '<p>Uma criatura mordida por um otyugh é exposta à doença infecção do esgoto (Contato, CD 15, vítima fica fraca/debilitada).</p>',
          flavorPhrase: 'Mesmo se sobreviver à boca, a febre dos esgotos cobra sua parte.',
          flavorAction: 'Exposição à infecção do esgoto pela mordida.'
        })
      ]
    }),

    buildNpcActor({
      name: 'Thuwarokk',
      nd: '16',
      cd: 42,
      tipoMonstro: 'mon',
      raca: 'Lefeu',
      tamanho: 'col',
      deslocamento: '12m (8q)',
      sentidos: 'visão no escuro',
      tesouro: 'Nenhum',
      resistenciasTexto: 'redução de dano 10, carapaça refletora, imunidades lefeu',
      resistencias: { ...LEFEU_IMUNIDADES, rdGeral: 10 },
      img: AI('besouro-aberrante.png'),
      tokenTexture: T('2mtt/flashbeetle1.png'),
      atributos: { for: 17, des: -1, con: 10, int: -3, sab: 0, car: -4 },
      attributes: { pv: { value: 900, max: 900 }, pm: { value: 0, max: 0 }, defesa: { value: 50 } },
      pericias: { inic: 11, perc: 12, fort: 30, refl: 24, vont: 16, luta: 48 },
      ataquescac: 'Quatro pancadas +48 (4d12+24)',
      biography: bio(
        'Thuwarokk',
        'Thoom... thoom... muralhas se desfazem antes da carapaça passar.',
        'Chamá-lo de besouro é ofensa à imaginação. É um castelo ambulante da Tormenta que vomita ácido a trinta metros e devolve feitiços direto para a cara do mago.',
        'é um dos colossos da Tormenta, um lefeu colossal de oito patas principais e três pares de membros menores revestido por uma carapaça espessa como uma muralha de fortaleza. Mais próximo de uma máquina de guerra viva do que de um animal, atravessa batalhões inteiros atropelando inimigos, repelindo magia arcana e derretendo terrenos com jatos ácidos de longo alcance.',
        315
      ),
      items: [
        buildWeaponAttack({
          name: 'Pancada',
          img: PA('pancada.webp'),
          dano: '4d12+24',
          tipoDano: 'impacto',
          ataques: 4,
          periciaAtaque: 'luta',
          description: '<p>Quatro pancadas devastadoras por rodada.</p>',
          flavorPhrase: 'Cada impacto parece o desabamento de uma torre.',
          flavorAction: 'Quatro membros colossais golpeiam o campo simultaneamente.'
        }),
        buildSpecialPower({
          name: 'Carapaça',
          img: PA('imunidade-magia.webp'),
          execucao: 'passive',
          description: '<p>Reduz todo dano de corte, impacto e perfuração pela metade. Se o thuwarokk passar num teste de resistência contra magia que o tem como alvo, ela é revertida contra o conjurador. Pontos fracos podem ser encontrados com ação de movimento e teste de Percepção (CD 25), permitindo atacar com –5 para ignorar as proteções da carapaça.</p>',
          flavorPhrase: 'A espada ricocheteia e o feitiço volta para casa.',
          flavorAction: 'Redução pela metade de dano físico e reflexão de magias resistidas.'
        }),
        buildSpecialPower({
          name: 'Jato de Ácido',
          img: PA('sopro-gas.webp'),
          execucao: 'move',
          cd: 42,
          area: 'cone de 30m',
          resistencia: 'Reflexos reduz à metade',
          description: '<p>O thuwarokk dispara um jato corrosivo que atinge um cone de 30m. Criaturas na área sofrem 10d8+20 pontos de dano de ácido (Ref CD 42 reduz à metade). Recarga (movimento).</p>',
          flavorPhrase: 'Um rio verde fumegante varre o horizonte inteiro.',
          flavorAction: 'Bate com um jato corrosivo de 30m em cone.'
        }),
        buildSpecialPower({
          name: 'Passar por Cima',
          img: PA('investida.webp'),
          execucao: 'full',
          cd: 42,
          resistencia: 'Reflexos reduz à metade',
          description: '<p>Percorre até o dobro do seu deslocamento, passando por qualquer criatura Enorme ou menor. Criaturas atropeladas sofrem 10d12+50 pontos de dano (Ref CD 42 reduz à metade).</p>',
          flavorPhrase: 'O chão vira poeira sob oito pilares de quitina.',
          flavorAction: 'Atropela formações inteiras com dano catastrófico.'
        }),
        ...lefeuTraits('2d12 PM', 42)
      ]
    }),

    buildNpcActor({
      name: 'Sacerdote de Aharadak',
      nd: '10',
      cd: 30,
      tipoMonstro: 'hum',
      raca: 'Humano',
      tamanho: 'med',
      deslocamento: '9m (6q), voo 15m (10q)',
      sentidos: 'normal',
      tesouro: 'Padrão',
      equipamento: 'Símbolo sagrado de Aharadak',
      resistenciasTexto: 'imunidade a confusão, redução de ácido, eletricidade, fogo, frio, luz e trevas 10, resistência a magia divina +5',
      resistencias: {
        resistencias: { acido: 10, eletricidade: 10, fogo: 10, frio: 10, luz: 10, trevas: 10 },
        icValue: ['confusao']
      },
      img: AI('sacerdote-da-tormenta.png'),
      tokenTexture: T('2mtt/devilmage.png'),
      atributos: { for: 4, des: 2, con: 4, int: 2, sab: 5, car: -1 },
      attributes: { pv: { value: 315, max: 315 }, pm: { value: 56, max: 56 }, defesa: { value: 38 } },
      pericias: { inic: 17, perc: 15, fort: 16, refl: 10, vont: 22, luta: 30, inti: 9, reli: 16 },
      ataquescac: 'Duas correntes de espinhos aberrantes +30 (4d6+12 mais 1d6 ácido) e mordida +30 (1d6+12)',
      biography: bio(
        'Sacerdote de Aharadak',
        'A dor abre o espírito; aceitem o sangue rubro e esqueçam quem vocês eram.',
        'O pior de cortar um sacerdote de Aharadak é que o sangue dele devolve a mordida em ácido puro. De longe ele reza, de perto ele arrasta tudo com correntes de espinhos.',
        'é um devoto fanático do Deus da Tormenta que renunciou à própria humanidade em troca de mutações e bênçãos abomináveis. Flutuando sobre o campo de batalha com asas rubras e sangue cáustico, brande correntes de espinhos aberrantes enquanto acelera milagres de perdição, silêncio e potência divina para converter cada luta em um altar de loucura.',
        316
      ),
      items: [
        buildWeaponAttack({
          name: 'Corrente de espinhos aberrantes',
          img: safeIcon('systems/tormenta20/icons/itens/equipamentos/corrente-de-espinhos.webp', ICONS.espadaLonga),
          dano: '4d6+12',
          tipoDano: 'corte',
          danoExtra: '1d6',
          tipoDanoExtra: 'acido',
          ataques: 2,
          proficiencia: 'exotica',
          periciaAtaque: 'luta',
          description: '<p>Dois ataques com correntes de espinhos mutantes que vertem ácido.</p>',
          flavorPhrase: 'Elo por elo, a loucura enlaça a sua garganta.',
          flavorAction: 'As correntes vivas açoitam com espinhos e ácido corrosivo.'
        }),
        buildWeaponAttack({
          name: 'Mordida',
          img: PA('mordida.webp'),
          dano: '1d6+12',
          tipoDano: 'perfuracao',
          periciaAtaque: 'luta',
          description: '<p>Ataque adicional com presas deformadas.</p>',
          flavorPhrase: 'Saboreio a hesitação da sua fé!',
          flavorAction: 'Completa a ofensiva com uma mordida selvagem.'
        }),
        npcEquip('Símbolo sagrado de Aharadak', 'acessorio', { qtd: 1, esp: 1, preco: 5, img: ICONS.simbolo }),
        buildSpecialPower({
          name: 'Magia Acelerada',
          img: ICONS.magiaPoder,
          execucao: 'free',
          custo: 4,
          description: '<p>Uma vez por rodada, quando lança uma magia com execução de ação completa ou menor, muda a execução dela para livre.</p>',
          flavorPhrase: 'A vontade da Tormenta chega antes da prece acabar.',
          flavorAction: 'Acelera uma magia divina para ação livre por 4 PM.'
        }),
        buildSpecialPower({
          name: 'Sangue Ácido',
          img: PA('fumos-toxicos.webp'),
          execucao: 'passive',
          description: '<p>Quando o sacerdote sofre dano por um ataque corpo a corpo, o atacante sofre 10 pontos de dano de ácido.</p>',
          flavorPhrase: 'Cada ferida aberta vomita fogo rubro contra sua lâmina.',
          flavorAction: 'Causa 10 de dano de ácido automaticamente a atacantes corpo a corpo.'
        }),
        spell({
          name: 'Curar Ferimentos',
          img: SP('curar-ferimentos.webp'),
          circulo: 1,
          tipo: 'div',
          escola: 'evo',
          execucao: 'action',
          custoPM: 10,
          alcance: 'toque',
          alvo: '1 criatura adjacente',
          duracao: 'inst',
          formulaCura: '11d8+11',
          page: 316,
          description: '<p>Uma criatura adjacente cura 11d8+11 PV.</p>',
          flavorPhrase: 'Erga-se, carne retorcida!',
          flavorAction: 'Fecha ferimentos graves com energia profana.'
        }),
        spell({
          name: 'Perdição',
          img: SP('perdicao.webp'),
          circulo: 1,
          tipo: 'div',
          escola: 'nec',
          execucao: 'action',
          custoPM: 5,
          alcance: 'curto',
          alvo: 'criaturas escolhidas',
          duracao: 'scene',
          resistencia: 'nenhuma',
          page: 316,
          description: '<p>Criaturas escolhidas em alcance curto sofrem –3 em testes de ataque e rolagens de dano até o fim da cena.</p>',
          flavorPhrase: 'Sua força murcha sob o olhar do Olho Rubro.',
          flavorAction: 'Aplica –3 em ataque e dano aos alvos escolhidos.'
        }),
        spell({
          name: 'Potência Divina',
          img: SP('potencia-divina.webp'),
          circulo: 3,
          tipo: 'div',
          escola: 'tra',
          execucao: 'action',
          custoPM: 10,
          alcance: 'pessoal',
          alvo: 'você',
          duracao: 'sust',
          page: 316,
          description: '<p>O sacerdote se transforma em uma criatura Grande. Recebe Força +5, redução de dano 10 e os dados de dano de seus ataques se tornam d8, mas não pode lançar magias.</p>',
          flavorPhrase: 'A carne se rasga e cresce em glória aberrante!',
          flavorAction: 'Assume porte Grande e poder físico brutal enquanto sustentada.'
        }),
        spell({
          name: 'Silêncio',
          img: SP('silencio.webp'),
          circulo: 2,
          tipo: 'div',
          escola: 'ilu',
          execucao: 'action',
          custoPM: 4,
          alcance: 'pessoal',
          area: 'esfera de 3m de raio',
          duracao: 'sust',
          page: 316,
          description: '<p>Cria uma esfera com 3m de raio ao seu redor. Criaturas nessa área ficam surdas e não podem lançar magias.</p>',
          flavorPhrase: 'Nem seus deuses ouvirão suas súplicas aqui.',
          flavorAction: 'Abafa completamente o som e impede conjuração no raio de 3m.'
        })
      ]
    }),

    // =========================================================================
    // PERIGOS COMPLEXOS (PDF pp. 326–327 | impressas pp. 320–321)
    // =========================================================================
    buildHazardActor({
      name: 'Avalanche',
      nd: '4',
      img: safeIcon('systems/tormenta20/icons/itens/itens-magicos/avalanche.webp', ICONS.svgSkills),
      tokenTexture: T('2mtt/rockslidegolem1.png'),
      goal: '<p>Escapar da avalanche. <em>(Fonte: Tormenta 20 — Livro Básico (JdA), p. 320)</em></p>',
      effects: '<p>O grupo tem cinco rodadas para se afastar dos escombros. No fim da quinta rodada, a posição de cada personagem é definida pelo número de sucessos acumulados nas ações <strong>Correr</strong> ou <strong>Carregar Outro</strong>: <strong>2 ou menos</strong> fica na zona de soterramento (16d6 de dano de impacto e soterrado); <strong>3 ou 4</strong> fica na zona de deslizamento (8d6 de dano de impacto); <strong>5 ou mais</strong> escapa ileso. Um teste de Sobrevivência (CD 20) percebe a avalanche iniciando e concede uma ação adicional na primeira rodada. Personagens soterrados ficam imóveis e sofrem 1d6 de dano de impacto no início de cada turno; soltar-se (ou soltar aliado) exige Força (CD 25).</p>',
      actions: '<ul><li><strong>Correr (Atletismo CD 20):</strong> afasta-se dos escombros. Sucesso por 10 ou mais (ou 20 natural) conta como dois sucessos. Pode ser substituído por Cavalgar ou Pilotagem com montaria/veículo.</li><li><strong>Carregar Outro (Atletismo CD 25):</strong> carrega aliado próximo (até 1 sucesso de diferença). Sucesso acumula 1 sucesso para si e para o aliado.</li><li><strong>Procurar Caminho (Percepção CD 20):</strong> se passar, recebe +5 em todos os testes de Correr e Carregar Outro durante o perigo.</li></ul>'
    }),

    buildHazardActor({
      name: 'Jornada pelos Ermos',
      nd: '2',
      img: safeIcon('systems/tormenta20/icons/itens/gerais/equipamento-de-viagem.webp', ICONS.mochila),
      tokenTexture: T('2mtt/forestguardian.png'),
      goal: '<p>Chegar ao destino através de território selvagem. <em>(Fonte: Tormenta 20 — Livro Básico (JdA), p. 320)</em></p>',
      effects: '<p>A jornada exige testes conforme a duração: <strong>curta</strong> (3 testes), <strong>média</strong> (5 testes) ou <strong>longa</strong> (7 testes). Para cada falha, os personagens perdem 2d6 PV (cansaço e desgaste; curáveis apenas a partir de um dia após o fim da jornada). Acumular três falhas reduz os PM máximos em 1 por nível na próxima aventura. Utiliza testes estendidos abertos em conjunto com a regra de jornadas em montagem.</p>',
      actions: '<ul><li><strong>Avançar (Sobrevivência ou Outras, CD varia):</strong> os personagens se alternam fazendo testes até atingir os sucessos exigidos (ou três falhas). Outras perícias justificadas podem ser usadas apenas uma vez por jornada. CD: <strong>15</strong> (planícies e colinas), <strong>20</strong> (florestas e pântanos), <strong>25</strong> (desertos ou montanhas), <strong>30</strong> (regiões planares perigosas ou áreas de Tormenta).</li></ul>'
    }),

    buildHazardActor({
      name: 'Sala Esmagadora',
      nd: '9',
      img: safeIcon('systems/tormenta20/icons/itens/gerais/ferramenta-pesada.webp', ICONS.combate),
      tokenTexture: T('2mtt/stonegolem.png'),
      goal: '<p>Abrir a porta e sair da sala ou desabilitar o mecanismo que move as paredes. <em>(Fonte: Tormenta 20 — Livro Básico (JdA), p. 321)</em></p>',
      effects: '<p>Quando o grupo entra, a porta se fecha e as paredes começam a se mover para esmagá-los. Os personagens têm três rodadas para agir; na quarta sofrem 10d6 pontos de dano de impacto; na quinta a sala se fecha completamente e qualquer criatura dentro é morta. A sala é protegida por uma <em>Âncora Dimensional</em> que impede qualquer movimento planar.</p>',
      actions: '<ul><li><strong>Derrubar Porta (Força CD 30):</strong> a porta de aço maciço não tem fechadura por dentro. Exige acumular três sucessos em Força (máximo de dois personagens por rodada).</li><li><strong>Desabilitar Mecanismo (Ladinagem CD 30):</strong> exige três sucessos em Ladinagem para emperrar as paredes; depois, a porta pode ser derrubada sem testes.</li><li><strong>Segurar Paredes (Força CD 25):</strong> cada dois sucessos aumenta em mais uma rodada o tempo até a sala se fechar completamente.</li></ul>'
    }),

    buildHazardActor({
      name: 'Tempestade em Alto Mar',
      nd: '6',
      img: safeIcon('systems/tormenta20/icons/itens/itens-magicos/orbe-da-tempestade.webp', ICONS.svgSkills),
      tokenTexture: T('2mtt/stormelemental.png'),
      goal: '<p>Sobreviver à fúria do mar durante 1d6+6 rodadas. <em>(Fonte: Tormenta 20 — Livro Básico (JdA), p. 321)</em></p>',
      effects: '<p>No início de seu turno, cada personagem faz um teste de Reflexos (CD 20+1d6, rolada uma vez por rodada) para evitar ondas gigantes. Falha causa 4d6 de dano de impacto; falha por 10 ou mais também derruba o personagem no mar (onde falha automaticamente contra as ondas). Um teste de Sobrevivência (CD 20) percebe a tempestade iniciando e concede uma ação adicional na primeira rodada.</p>',
      actions: '<ul><li><strong>Navegar (Pilotagem CD 25):</strong> um personagem por rodada conduz a embarcação; cada sucesso reduz a duração da tempestade em uma rodada.</li><li><strong>Ajudar o Piloto (varia):</strong> teste para ajudar Pilotagem usando qualquer perícia justificável (Atletismo, Percepção etc.).</li><li><strong>Esconder-se (nenhum teste):</strong> desce ao convés inferior; a CD de Reflexos cai para 20 (sem d6) e não há chance de cair no mar, mas impede navegar ou ajudar o piloto.</li><li><strong>Voltar para o Navio (Atletismo CD 25):</strong> exige dois sucessos (alcançar o navio e subir pelo costado). Falha por 5 ou mais faz o personagem afundar.</li></ul>'
    })
  ];
}

module.exports = buildActorsPart3;
