# DIGESTO ESTRUTURADO — Revista Tormenta 20, Edição 33

**Fonte única:** `c:/Users/simoe/OneDrive/Documentos/t20/compendios-para-t20/catalogo/materiais/RT20-033/extracao.json`
(`file: RT20-33.pdf`, `totalPages: 23`, páginas 1–23; **página 23 está vazia no extraído** — `text: ""`).

---

## Nota de extração (ler antes de usar como fonte de compêndio)

1. **O JSON está codificado em cp1252/latin-1**, não em UTF-8 (`EDI\xc7\xc3O 33`). Decodificado corretamente, **a acentuação está íntegra**: não foi encontrado nenhum caractere `�`/U+FFFD no arquivo. Ou seja: **não houve necessidade de reconstruir palavras acentuadas** nesta edição.
2. **Duas corrupções reais existem, ambas tipográficas e não de acento:**
   - **Versaletes fragmentados.** O PDF usa versaletes nas fichas e nos quadros de perigo; o extrator devolve texto misto com espaços internos: `Objetiv O`, `efeit O`, `COnheCiment O`, `perCepçã O`, `vOnta De`, `tesOurO`, `pOnt Os De viDa`, `COrpO a COrpO`, `mOviment O`, `L ivre`, `reaçã O`, `COmpLeta`. Neste digesto eles foram **recompostos para a forma normal** (`Objetivo`, `Efeito`, `Conhecimento`, `Percepção`, `Vontade`, `Tesouro`, `Pontos de Vida`, `Corpo a Corpo`, `Movimento`, `Livre`, `Reação`, `Completa`). Nenhuma palavra foi trocada, apenas desfeito o versalete.
   - **Quebras de linha com hífen.** O extrator quebra palavras no fim da linha (`imuni-\ndade`, `su -\npérfluo`, `poda-\ndas`). Aqui as palavras foram **reunidas** (`imunidade`, `supérfluo`, `podadas`). Nenhuma letra foi acrescentada ou removida.
3. **Artefatos de layout** (texto de caixa/badge inserido no meio de uma linha) são sinalizados explicitamente com `⚠` onde ocorrem — o caso crítico é o ND do Probo.
4. Todo trecho entre aspas ou em bloco de código é **transcrição literal**. Onde não existe texto no extraído, está escrito **"ausente no PDF extraído"**.
5. Não há persona de autor inventada: as únicas falas assinadas no material são de **Marcelo Cassaro** (p. 3, créditos e texto "Reino de Tanna-Toh").

---

## 1. Ficha da edição

| Campo | Valor (verbatim) | Página |
|---|---|---|
| Identificação de capa | `EDIÇÃO 33` | p. 1 |
| Linha de créditos | `Edição 33 \| Novembro de 2026 \| v.1.0` | p. 2 |
| Título da aventura | **Visita à Memória** | p. 4 (cabeçalho "Resumo da Aventura") e cabeça de todas as páginas 5–22 |
| Subtítulo / arco | `Fulgor dos Deuses` — "A campanha continua em **Mundo de Arsenal**, próxima aventura de Fulgor dos Deuses." | p. 20 |
| Nível | "Visita à Memória é uma aventura para personagens de **13º nível**" / "os personagens acabam de chegar ao 13º nível"; ao final "chegam ao **14º nível**" | p. 4 / p. 6 / p. 20 |
| Nº de páginas | 23 páginas no arquivo; **22 páginas com conteúdo** (p. 23 vazia) | — |
| Tema | O Reino de **Tanna-Toh** (Terápolis) e a **memória** como território hostil; a verdade sobre o Fullgor e o passado de Arsenal/Sillaria | p. 3–4 |

### Créditos (p. 2, verbatim)

```
Criação: Marcelo Cassaro
Desenvolvimento: Daniel Duran
Revisão: Vitória Vozniak e Miguel Souza
Direção de Arte e Projeto Gráfico:  Dan Ramos
Diagramação: Gabi Rocha
Arte:  Czepeku, Janio Garcia
Assistente de Produção: Laura Reginin e Lu Brenner
Cartografia: Diego Martinez,
Gabriel "Gaparaujjo" Araujo e Samuel Walber
Editor-Chefe: Tiago Orib
Diretora Criativa: Karen Soarele
Diretor-Geral: Guilherme Dei Svaldi
```

### Sumário (p. 2, verbatim — página indicada é a do PDF)

```
introdução  ...................................................................................... 3
Visita à memória ........................................................................ 4
PARTE 1: O Portal Guardado ........................................ 5
Cena 1: Ecos do Mundo Morto  .................................... 5
Cena 2: A Ruína que Lembra ....................................... 7
Cena 3: O Guardião do Portal ...................................... 8
PARTE 2: Cidade sem Fim ................................................... 10
Cena 1: A Selva de Pedra ............................................ 10
Cena 2: O Cartório da Compreensão  ......................... 11
Cena 3: A Patrulha da Ordem Registrada .................. 12
PARTE 3:  A Biblioteca dos Planos .................... 13
Cena 1: O Panteão  ...................................................... 13
Cena 2: Tomos Infinitos  ............................................. 13
Cena 3: Encontro Bárbaro  .......................................... 14
PARTE 4: História Viva ......................................................... 16
Cena 1: Batalhas Históricas  ........................................ 16
Cena 2: Deusa do Saber  .............................................. 17
Cena 3: O Tomo da Memória  ..................................... 19
NPCs & Criaturas .................................................................... 21
Patrulha da Ordem Registrada ................................... 21
Klunc, o Bárbaro  ......................................................... 22
```

### Seções / títulos de página efetivamente encontrados no extraído

- p. 1 — `EDIÇÃO 33` (capa)
- p. 2 — `créditos`, `Sumário`, rodapé `Edição 33`
- p. 3 — `Introdução` / `Na Última  Aventura...` / caixa assinada `Reino de Tanna-Toh`
- p. 4 — `Resumo da Aventura` (sem título de Parte)
- p. 5 — `PARTE 1: O Portal Guardado` / `Cena 1 — Ecos do Mundo Morto`
- p. 7 — `Cena 2 — A Ruína que Lembra`
- p. 8 — `Cena 3 — O Guardião do Portal`
- p. 9 — página de epígrafe (`Atravesse o portal. Atravesse o portal.` / `Busque conhecimento.Busque conhecimento.`)
- p. 10 — `PARTE 2: Cidade sem Fim` / `Cena 1 — A Selva de Pedra`
- p. 11 — `Cena 2 — O Cartório da Compreensão`
- p. 12 — `Cena 3 — A Patrulha da  Ordem Registrada`
- p. 13 — `PARTE 3: A Biblioteca dos Planos` / `Cena 1 — O Panteão` / `Cena 2 — Tomos Infinitos`
- p. 14 — `Cena 3 — Encontro Bárbaro`
- p. 16 — `PARTE 4: História Viva` / `Cena 1 — Batalhas Históricas`
- p. 17 — `Cena 2 — Deusa do Saber`
- p. 19 — `Cena 3 — O Tomo da Memória`
- p. 20 — `Conclusão`
- p. 21 — `NPCs e CRIATURAS` / `Patrulha da Ordem Registrada` (ficha `Probo`)

⚠ Observação editorial: o título da Parte 3 no Sumário é `PARTE 3:  A Biblioteca dos Planos` (dois espaços), e no alto da p. 13 aparece como `PARTE 3: A Biblioteca dos Planos`. Idem `A Patrulha da  Ordem Registrada` (dois espaços) — mantido verbatim.

---

## 2. Criaturas / ameaças com statblock

**Total de statblocks completos nesta edição: 2** (Probo, p. 21; Klunc, o Bárbaro, p. 22). Ambas estão na seção final "NPCs e CRIATURAS".

> Sobre "role" (solo/lacaio/padrão): **o material não usa essa taxonomia** — a palavra "solo", "lacaio" ou "padrão" como *role* **está ausente no PDF extraído**. O que o texto informa sobre quantidade/uso está citado em cada ficha abaixo.

### 2.1 Probo — p. 21

**Identificação verbatim:** `Probo` / `Construto (inevitável) Médio` (p. 21)
**ND:** ⚠ **não existe linha própria de ND na ficha do extraído**. O badge `ND 11` aparece **intercalado dentro da habilidade "Negar Recurso"**, na forma `não pode utilizar uma habilidade à escolha do probo até ND 11o fim da cena` — isto é, o texto correto é "até **o** fim da cena" e a etiqueta `ND 11` foi injetada ali pela extração de layout (p. 21). Leitura provável: **ND 11**, mas isso é **reconstrução de artefato, não linha transcrita** — se o compêndio exigir verbatim estrito, tratar como `ND: ausente no PDF extraído` e conferir no PDF.
**Uso em combate (verbatim, p. 12):** `Criaturas. Probo x3 (página 21).`
**Tipo/tamanho:** Construto (inevitável), Médio.
**Role:** ausente no PDF extraído (não há etiqueta de role); o encontro canônico é **3 probos** (p. 12).

Statblock verbatim (p. 21; versaletes e hifenização reconstruídos conforme nota de extração):

```
Probo
Construto (inevitável) Médio

Iniciativa  +7, Percepção +13, visão no escuro
Defesa  40, Fort +16, Ref +9, Von +22, cura acelerada 5, imunidade a frio, redução de dano 10, resistência a magia +5
Pontos de Vida 550
Deslocamento 9m (6q)
Pontos de Mana 58
Corpo a Corpo Espada bastarda sagrada x3 +26 (1d10+23, 19, mais 2d6 frio).

Analisar Suspeito (Completa) O probo analisa uma criatura em alcance médio. Até o fim do dia, ele recebe +3 em testes de perícia contra ela.

Ler seus Direitos (Movimento, 3 PM) Uma criatura em alcance curto fica pasma por 1 rodada, ou atordoada por 1 rodada se for a criatura que o probo deve caçar (Fort CD 31 evita).

Negar Recurso (Movimento, 3 PM) Uma criatura em alcance médio do probo faz um teste de Vontade (CD 31). Se falhar, não pode utilizar uma habilidade à escolha do probo até o fim da cena (para esse efeito, cada magia da criatura conta como uma habilidade). Uma mesma criatura só pode ter uma habilidade negada por vez.

Magias  Como um clérigo de 11º nível (CD 31).
• Disfarce Ilusório (Padrão, 3 PM) Até o fim da cena, o probo muda a própria aparência, incluindo seu equipamento e os odores e as sensações que transmite. Isso afeta altura, peso, tom de pele, cor de cabelo, timbre de voz etc. Ele recebe +20 em testes de Enganação para disfarce (Von desacredita).
• Dissipar Magia (Padrão, 3 PM) O probo escolhe uma criatura, objeto ou esfera de 3m em alcance médio e faz um teste de Misticismo. Todas as magias nesse alvo com CD igual ou menor que o resultado do teste são dissipadas.
•  Imobilizar (Padrão, 7 PM) Uma criatura em alcance curto fica paralisada (Von muda para lenta). A cada rodada, a vítima pode gastar uma ação completa para fazer um novo teste de Vontade. Se passar, liberta-se do efeito.
•  Silêncio (Padrão, 3 PM, sustentada) O probo cria uma esfera de 6m em alcance médio. Criaturas nessa área ficam surdas e não podem lançar magias.

For 5, Des 2, Con 3, Int 0, Sab 3, Car 1
Perícias Conhecimento +9, Diplomacia +10, Intuição +10, Misticismo +9, Nobreza +9, Religião +10.
Equipamento Espada bastarda sagrada, loriga segmentada.
Tesouro  Nenhum.
```

**Resistências/imunidades e CD de magias (verbatim, p. 21):**
`cura acelerada 5, imunidade a frio, redução de dano 10, resistência a magia +5` — `Magias  Como um clérigo de 11º nível (CD 31).`
**Tesouro:** `Tesouro  Nenhum.`
**Ataques (linha completa verbatim):** `Corpo a Corpo Espada bastarda sagrada x3 +26 (1d10+23, 19, mais 2d6 frio).`
**Deslocamentos:** `Deslocamento 9m (6q)` — único deslocamento, sem voo/escalada/natação.
**PV:** 550. **PM:** 58.

**Texto de apresentação (p. 21, verbatim, citação de abertura + descrição):**

```
"A cidade não erra. Quando algo não se encaixa, não é a ordem que falha — é o elemento."
```

> A Patrulha da Ordem Registrada é a face armada da coerência em Terápolis. Cada agente é um golem inevitável probo elevado à lógica urbana: corpos altos e angulosos, feitos de pedra clara e metal polido, com articulações geométricas que movem sem ruído supérfluo. Runas finas percorrem suas armaduras como linhas de um formulário eterno, reacendendo sempre que algo precisa ser avaliado. (p. 21)

**Origem canônica citada (p. 12):** `A Patrulha da Ordem Registrada é formada por construtos celestiais conhecidos como inevitáveis, modelo probo. Guardiões da Ordem estão entre os mecanismos que mantêm a estrutura do reino divino. São descritos em detalhe no acessório Deuses de Arton  (p. 279), mas suas fichas também constam no fim desta aventura.`

---

### 2.2 Klunc, o Bárbaro — p. 22

**Identificação verbatim:** `Klunc, o Bárbaro` / `Humanoide (humano) Grande` (p. 22)
**ND: 13** — o badge aparece colado ao fim da linha de tesouro no extraído: `Tesouro  Nenhum.ND 13` (p. 22). Também confirmado pelo quadro da cena: "Você é livre para substituí-lo por qualquer outro encontro de **ND 12 a 14**" (p. 14).
**Role:** ausente no PDF extraído; usa-se como **oponente único** da cena ("Criatura. Klunc, o Bárbaro (p. 22)", p. 14).

Statblock verbatim (p. 22):

```
Klunc
Humanoide (humano) Grande

Iniciativa  +11, Percepção +13
Defesa  42, Fort +26, Ref +13, Von +20, redução de dano 15
Pontos de Vida 410
Deslocamento 6m (4q)
Corpo a Corpo Machado de guerra energético x3 +38 (3d6+35 essência, x3).

Amigo de Klunc (Livre) Uma vez por dia, o espírito do bardo Kadeen surge e lança uma magia arcana de até 4º círculo para ajudar Klunc (CD para resistir 35).

Klunc mais Klunc (Movimento) Klunc se torna Colossal até o fim da cena (essa mudança afeta seu equipamento também). Ele recebe Força +5 e seus ataques se tornam +43 (4d6+40 essência, x3).

Klunc não morre (Reação) Uma vez por cena, Klunc pode ignorar um dano recém-sofrido.

Klunc quebra  Klunc recebe +5 em testes de ataque para quebrar e causa +2d8 pontos de dano em construtos e objetos.

Klunk quase Ogro Todo dano que Klunc sofre é reduzido à metade.

For 11, Des 1, Con 8, Int -3, Sab 1, Car -1
Perícias  Atletismo +26, Intimidação +14.
Equipamento Armadura completa de adamante defensora, machado de guerra aumentado energético magnífico.
Tesouro  Nenhum.
```

**Resistências/imunidades (verbatim):** `redução de dano 15` e a habilidade `Klunk quase Ogro Todo dano que Klunc sofre é reduzido à metade.`
**CD de magias:** não há linha de magias próprias; a CD aparece só na habilidade concedida por terceiro: `(CD para resistir 35)` (Amigo de Klunc).
**Pontos de Mana:** **ausente no PDF extraído** (a ficha do Klunc não traz linha de PM, ao contrário do Probo).
**Tesouro:** `Tesouro  Nenhum.` — reforçado na p. 15: "Caso seja derrotado em combate, Klunc desaparece (sem deixar tesouro), tornando-se névoa e voltando para o livro Guerra Artoniana, de onde saiu."
**Deslocamentos:** `Deslocamento 6m (4q)` — único.
**PV:** 410.

**Citação de abertura (verbatim, p. 22):** `"Klunc não gosta de livro! Livro sabor ruim!"`

**Perícias Úteis contra Klunc (p. 15, verbatim, com CD):**

```
• Atuação CD 20 — Fingir ser um amigo de Klunc, novo ou antigo.
• Conhecimento CD 25 — Recordar e invocar os nomes dos companheiros de Klunc (Lothar, Nargom, Kadeen, Lady Ayleth...), acalmando sua confusão.
• Diplomacia CD 25 — Convencer Klunc de que os livros não podem machucá-lo.
• Enganação CD 20 — Levar Klunc a acreditar que existe uma missão (ou refeição) épica aguardando em outro lugar.
• Guerra CD 20 — Reconhecer ou recordar a tática favorita de Klunc: quebrar a arma do oponente.
• Intimidação — Qualquer tentativa de usar esta perícia anula um sucesso, e demonstra burrice ainda maior que Klunc.
• Intuição 20 — Perceber quando Klunc está mais confuso que furioso, escolhendo o momento certo para falar.
```

**(Falta de) Táticas de Combate (p. 15, verbatim):**

```
• Com sucesso em pelo menos três testes diferentes vistos em Perícias Úteis (que podem ser tentados com ações livres, apenas uma por turno), Klunc é convencido a parar de lutar. Ele retorna para seu livro resmungando.
• Qualquer oferta de presunto, real ou ilusório, oferece +5 em testes de perícias sociais contra ele.
• Klunc tipicamente inicia o combate tentando quebrar a arma mais perigosa que esteja à vista. Ele não é temido por devotos de Arsenal sem motivo.
• Caso seja derrotado em combate, Klunc desaparece (sem deixar tesouro), tornando-se névoa e voltando para o livro Guerra Artoniana, de onde saiu.
```

> ⚠ Nota: `• Intuição 20` está **sem o "CD"** no extraído (as demais trazem "CD 20"); mantido verbatim.

---

### 2.3 Criaturas citadas SEM statblock nesta edição

| Criatura | Situação no material | Página |
|---|---|---|
| **Tanalomm** (elemental da terra) | Só referência externa: `Criatura. Tanalomm (Ameaças de Arton, p. 99).` — **nenhuma ficha neste PDF**. Grafo de regras próprias abaixo. | p. 8 |
| **Thalgrimm, Espírito Vigilante** | Aparece só como legenda de imagem (`Thalgrimm Espírito Thalgrimm Espírito VigilanteVigilante`) e em diálogo; **sem ficha**. | p. 5 |
| **Tanna-Toh** (Deusa do Conhecimento) | Personagem/NPC divino em cena de diálogo; **sem ficha**. Legenda de imagem: `Tanna-Toh e o Tomo Tanna-Toh e o Tomo da Memóriada Memória`. | p. 17–19 |
| **Liriavel** (a sílfide) | Mencionada como NPC aliada que **não acompanha** o grupo: "A sílfide Liriavel não pode ajudar plenamente desta vez, ela conjura apenas magias até 3º círculo." | p. 6 |

**Regras do Tanalomm como encontro (p. 8, verbatim):**

```
A criatura é um elemental da terra tanaloom, perfeitamente mesclado às ruínas da câmara. Por sua camuflagem extraordinária, percebê-lo antes do ataque exige um teste de Percepção (CD 40).
```

```
Perícias Úteis
• Conhecimento ou Misticismo CD 28  — A criatura é um tanaloom, um dos maiores elementais de terra conhecidos.
• Diplomacia CD 28 — Articular intenções com clareza e respeito, revelar que a missão envolve registro, testemunho e verdade perdida, não saque ou profanação. Devotos de Tanna-Toh recebem +5 neste teste.
• Guerra ou Intuição CD 20 — Elementais são caóticos, instintivos, imprevisíveis. Mas esta criatura parece seguir o propósito claro de proteger o portal.
•  Intuição CD 28  — O tanaloom parece reagir quando vocês falam, avaliando suas palavras. Dizer a coisa certa talvez o detenha.
•  Misticismo CD 28 — Este tanaloom está sob efeito de encantos poderosos, mantendo-o preso e forçado a afastar intrusos. Dissipar Magia pode cancelar esses encantos (mas não necessariamente acalmar o monstro).
• Percepção CD 20  — Existem símbolos sagrados de Tanna-Toh entalhados por toda a superfície da criatura. Devotos de Tanna-Toh recebem +5 neste teste.
• Percepção CD 25 — Notar sinais de hesitação, pausas no ataque ou mudanças no "ritmo" do guardião.
• Religião CD 20 — Esta criatura pode ter sido invocada e aprisionada aqui para proteger o portal contra vândalos ignorantes.
• Religião CD 25 — Entoar ritos, preces ou cânticos de Tanna-Toh, citando o valor do conhecimento preservado acima da força, parece acalmar o guardião. Devotos de Tanna-Toh recebem +5 neste teste.
```

```
Conclusão do Combate
• Com sucesso em três testes de perícias (pelo menos uma sendo Religião), cada um com uma ação padrão, o tanaloom cessa de lutar e retrai sua forma rochosa, novamente se tornando parte das ruínas. O acesso ao portal fica livre.
• Se os personagens conjuram Dissipar Magia, o tanaloom é libertado do encanto imposto. Furioso, ele segue lutando, mas existe uma chance (5-6 em 1d6 por rodada) de que ele simplesmente desapareça entre as frestas das ruínas.
• Caso derrotado, o tanaloom deixa seu tesouro normal: 2d4 doses de éter elemental (ácido), CD 28 para extrair.
```

---

## 3. Perigos / desafios complexos

**Total: 5 desafios com mecânica de contador.** Quatro são perigos complexos com quadro de perícias e selo **ND 13**; um (Cartório) é um desafio social **sem CD numérico** e **sem ND**.

### 3.1 A Ruína que Lembra — **ND 13** (p. 7)

```
Este antigo templo foi erigido por servos especialmente extremistas de Tanna-Toh, devotados a proteger um portal planar sagrado para o reino da deusa. Consideravam-se guardiões de Terápolis contra invasores profanos, talvez até desconhecendo existirem outros meios de alcançar aquele mundo. Em tempos remotos, esses devotos aplicavam testes rígidos sobre quem ousava tentar a travessia — com penas terríveis em caso de falha.
```

```
Objetivo Percorrer as ruínas e alcançar à câmara principal do portal planar, atravessando os setores colapsados do templo e evitando ameaças.
Efeito O grupo deve acumular 4 sucessos antes de 3 falhas. Cada falha resulta em um encontro aleatório: role na tabela Terreno: Subterrâneo em Ameaças de Arton, p. 427 (+70 por patamar Campeão). Após fazer um teste, o personagem faz também um teste de Vontade (CD 28) para resistir à pressão mental do templo (memórias intrusas, distrações, compulsão de "ler tudo"), ficando frustrado se falhar. Mesmo acumulando 3 falhas nos testes do perigo, os personagens chegam ao destino.
```

Tabela de perícias verbatim (p. 7):

| Perícia | CD | Efeito (verbatim) |
|---|---|---|
| Conhecimento | 28 | Reconhecer o traçado do templo, prever quais passagens levam à câmara do portal (o lugar "se repete" para confundir). |
| Investigação | 28 | Identificar marcações mínimas deixadas por antigos devotos, encontrar portas disfarçadas em inscrições. |
| Ladinagem | 30 | Vencer armadilhas, portas trancadas e passagens secretas. |
| Misticismo | 30 | Ler o pulso do portal à distância, seguir sua "assinatura" através de runas apagadas. |
| Ofício (pedreiro) | 28 | Travar colunas instáveis, mover lajes, abrir caminho sem disparar colapsos. |
| Percepção | 28 | Notar armadilhas passivas (pisos que cedem, poeira que denuncia correntes de ar, placas móveis). |
| Religião | 20 | Reconhecer sinais de extremismo, intolerância e penas severas contra profanadores do conhecimento. |
| Religião | 30 | Identificar inscrições em idiomas arcaicos, avisando sobre a presença de um guardião na câmara do portal. Devotos de Tanna-Toh recebem +5 neste teste. **Conta como dois sucessos.** |
| Sobrevivência | 28 | Encontrar sinais de desgaste que denunciam os corredores mais utilizados, apontando o caminho certo. |

*(9 linhas de perícia no quadro, uma delas valendo 2 sucessos.)*

### 3.2 Selva de Pedra — **ND 13** (p. 10–11)

```
Este não é um erro da cidade. É o que acontece quando a civilização é deixada sozinha.
```

```
Objetivo  Atravessar os distritos abandonados de Terápolis e alcançar uma via funcional que conduza de volta à malha ativa da cidade, evitando perder-se, sofrer emboscadas ou provocar uma reação organizada das criaturas locais.
Efeito O grupo deve acumular 5 sucessos antes de 3 falhas.
```

Tabela de perícias verbatim (p. 10):

| Perícia | CD | Efeito (verbatim) |
|---|---|---|
| Acrobacia | 30 | Transpor desníveis, pontes improvisadas e colapsos verticais sem chamar atenção. |
| Atletismo | 28 | Escalar estruturas quebradas, mover entulhos, abrir passagens diretas. |
| Conhecimento | 28 | Compreender a lógica original do distrito, prever onde a cidade deveria "continuar" . |
| Furtividade | 30 | Evitar batedores e feras, cruzar áreas dominadas sem confronto. |
| Investigação | 30 | Reconhecer padrões urbanos repetidos, distinguir caminhos verdadeiros de loops arquitetônicos. |
| Percepção | 28 | Identificar rotas usadas recentemente, pontos de observação e sinais de vigilância animal organizada. |
| Sobrevivência | 28 | Navegar pelo "ecossistema urbano" , evitando becos sem saída, zonas instáveis e territórios marcados. |
| Vontade | 28 | Resistir à pressão mental da repetição e sensação de estar andando em círculos. |

**Efeitos de falhas (p. 10–11, verbatim):**

```
• Primeira falha: o grupo entra em território monitorado: todos sofrem uma penalidade de –2 em testes de Percepção e Furtividade até o fim do perigo complexo.
• Segunda falha: uma emboscada ocorre: cada personagem sofre 10d6+10 pontos de dano de perfuração.
• Terceira falha: falha total. A selva reage como um todo; os heróis são cercados, perseguidos, forçados a lutar, escapando por pouco e acabando em uma rota não pretendida. Siga para outra cena restante, se houver.
```

**Efeitos de sucessos (p. 11, verbatim):**

```
• Primeiro sucesso: o grupo identifica uma rota estável e evita os piores colapsos.
• Segundo sucesso: criaturas locais recuam, reconhecendo o grupo como ameaça significativa.
• Terceiro sucesso: um eixo urbano funcional é encontrado (ponte intacta, avenida elevada, túnel preservado).
• Quarto sucesso: após espantar predadores e examinar seu covil, o grupo encontra um tesouro de ND 12.
• Quinto sucesso: os heróis deixam a Selva de Pedra, alcançando uma rota livre e desimpedida para a Biblioteca dos Planos. Siga para a  parte  3.
```

### 3.3 O Cartório da Compreensão — **ND ausente no PDF extraído** (p. 11)

Desafio social (não é perigo complexo com quadro de perícias): **não há CD numérico nem selo de ND**. Mecânica de 3 declarações por personagens diferentes.

```
Não há teste único. Os personagens devem construir um Registro de Intenção válido.
```

```
Registro de Intenção
O grupo precisa preencher três Campos Obrigatórios. Cada campo exige uma declaração verbal clara, feita por um personagem diferente.

1. Propósito
"O que vocês buscam?"
• Declarações vagas ("respostas", "poder", "verdade") são automaticamente recusadas.
• Declarações específicas ("testemunhar Sillaria", "registrar o ataque do Fullgor", "compreender Arsenal") são aceitas.

2. Responsabilidade
"O que vocês aceitam perder ao saber?"
Aqui o custo é real. Cada personagem escolhe uma opção:
• Revelar um segredo pessoal (narrativo).
• Aceitar uma penalidade temporária (–2 em uma perícia à escolha do mestre até o fim da Parte 2).
• Entregar um item consumível (poção, pergaminho...).

3. Finalidade
"O que será feito com o conhecimento?"
• O Cartório rejeita: promessas de heroísmo, intenções emocionais, "ver o que acontece".
• O Cartório aceita apenas uso prático definido: testemunho, registro, prevenção, advertência futura.
```

```
Resultado
3 sucessos. Registro plenamente aprovado. Os personagens que fizeram declarações recebem +2 nos próximos testes sociais realizados em Terápolis. Os caminhos se alinham, o grupo alcança uma rota livre para a Biblioteca dos Planos. Siga para a Parte 3.
2 sucessos. Registro aprovado. O grupo alcança a Biblioteca dos Planos. Siga para a Parte 3.
0-1 sucesso. Registro recusado. A cidade não impede a passagem — simplesmente não responde. Siga para outra cena restante.

Infração (opcional)
Se os personagens se recusam a responder ou tentam manipular o sistema, o Cartório registra-os como "Intenções Não Confiáveis", ativando a segurança. Um grupo formado por 1d4 inevitáveis surge e ataca (veja a Cena 3). Após o combate, siga outra cena restante, se houver.
```

### 3.4 Tomos Infinitos — **ND 13** (p. 14)

```
Objetivo Atravessar os corredores da Biblioteca dos Planos e alcançar a ala correta sem sucumbir à sedução das narrativas, evitando perder-se em leituras que consomem tempo, identidade ou propósito.
Efeito O grupo deve acumular 5 sucessos antes de 3 falhas. Em caso de falha total, ainda seguem para a cena seguinte, mas com consequências.
```

| Perícia | CD | Efeito (verbatim) |
|---|---|---|
| Conhecimento | 30 | Reconhecer títulos perigosos (profecias, autobiografias futuras, verdades proibidas). |
| Intuição | 28 | Reconhecer quando uma curiosidade é saudável — e quando é armadilha. |
| Investigação | 28 | Identificar padrões de catalogação e distinguir alas temáticas legítimas de desvios sedutores. |
| Misticismo | 28 | Sentir livros ativos, conscientes ou predatórios, desviando antes do contato. |
| Percepção | 30 | Notar leitores que já passaram do ponto de retorno — e evitar seus rastros. |
| Religião | 28 | Manter foco devocional, usando oração ou mantra para ancorar a mente. |
| Vontade | 28 | Resistir ao impulso de abrir um tomo que "chama" diretamente o personagem. |

**Falhas (p. 14, verbatim):**

```
• Primeira falha: o personagem que fez o teste é atraído por uma leitura breve demais para ser inofensiva. Incapaz de afastar os pensamentos do assunto, fica desprevenido durante a próxima cena.
• Segunda falha: todos os outros personagens também ficam desprevenidos na próxima cena.
• Terceira falha: falha total. Todos os personagens acabam perdidos em narrativas profundas. Quando a próxima cena acontece, todos são considerados desprevenidos e esmorecidos.
```

**Sucessos (p. 14, verbatim):**

```
• Primeiro sucesso: o grupo identifica alas "seguras" , onde títulos são mais descritivos, menos tentadores.
• Segundo sucesso: um assistente menor surge e oferece orientação silenciosa.
• Terceiro sucesso: os chamados das estantes enfraquecem; a curiosidade deixa de ser constante.
• Quarto sucesso: um atalho catalogado é encontrado (passarela, elevador de livros, corredor suspenso).
• Quinto sucesso: os personagens atravessam as prateleiras, preservando identidade, tempo e propósito.
```

### 3.5 Batalhas Históricas — **ND 13** (p. 16)

```
Cada falha materializa história. Cada sucesso a encerra. Aqui, não basta vencer conflitos — é preciso impedir que recomecem.
```

```
Objetivo Atravessar a ala de conflitos da Biblioteca dos Planos sem ser arrastado para narrativas bélicas ativas, evitando que personagens históricos escapem de seus tomos e iniciem confrontos.
Efeito O grupo deve acumular 4 sucessos antes de 3 falhas. Cada falha resulta em um encontro de ND 10+1d4. Mesmo em caso de falha total, os personagens seguem para a cena seguinte — isto é, aqueles que sobreviverem.
```

| Perícia | CD | Efeito (verbatim) |
|---|---|---|
| Conhecimento | 30 | Identificar eventos históricos perigosos e contorná-los sem ativação. |
| Guerra | 28 | Reconhecer formações, datas e padrões de conflito para evitar tomos "instáveis" . |
| Iniciativa ou Reflexos | 28 | Agir rápido para fechar um livro antes que este consiga se abrir totalmente, evitando a materialização de adversários. |
| Intuição | 28 | Pressentir quando uma figura histórica pode ser dissuadida sem violência. |
| Investigação | 28 | Seguir a catalogação correta entre campanhas, eras e teatros de guerra. |
| Misticismo | 28 | Conter a energia narrativa que tenta se materializar. |
| Percepção | 30 | Notar livros entreabertos, selos frouxos e ecos de combate iminente. |
| Religião | 28 | Invocar contenções rituais usadas por Tanna-Toh para manter registros fechados. |
| Vontade | 28 | Resistir à atração de feitos heroicos que chamam por participação. |

**Sucessos (p. 16, verbatim):**

```
•  Primeiro sucesso: o grupo identifica alas "frias" , com conflitos já plenamente registrados.
• Segundo sucesso: selos de contenção se reforçam ao redor do caminho escolhido.
• Terceiro sucesso: um corredor silencioso surge, evitando choques narrativos.
• Quarto sucesso: os personagens alcançam a câmara central, onde a presença do Tomo da Memória se faz sentir.
```

### 3.6 Testes de perícia fora dos quadros de perigo (para não perder nada)

| Teste | CD | Contexto | Página |
|---|---|---|---|
| Religião ou Sobrevivência | 20 | "Com as instruções de Thalgrimm, um teste de Religião ou Sobrevivência (CD 20) revela a localização das ruínas" | p. 7 |
| Misticismo | 40 | Teletransporte para local nunca visitado: "o teste de Misticismo tem CD 40 (local nunca visitado, conhecido a partir de descrição)" | p. 7 |
| Sobrevivência | 25 | "Falhar exige um dia extra de viagem pelos ermos, com um teste de Sobrevivência (CD 25)" | p. 7 |
| Percepção | 40 | Notar o tanaloom antes do ataque | p. 8 |
| Religião | 10 | Bênção no Panteão: "Um teste de Religião (CD 10) realizado aqui por um devoto (…) concede a todos os personagens uma bênção" | p. 13 |

---

## 4. Itens

> **Aviso estrutural:** esta edição **não traz nenhuma ficha de item nova** (nem equipamento, nem artefato, nem poder). Todos os itens aparecem **citados dentro de regras de cena ou de fichas de criatura**. Nada aqui tem bloco de regras próprio.

### 4.1 Itens entregues / encontrados na aventura

| Item | Regra verbatim | Página |
|---|---|---|
| Itens alquímicos e poções mágicas (T$ 5000) | `"…Ele estende a mão espectral e frascos surgem. — Usem com critério. Em Terápolis, não haverá reposição… nem desculpa." Os personagens recebem T$ 5000 em itens alquímicos e poções mágicas.` | p. 6 |
| Bastão de estanho (componente material, T$ 1.000) | `Caso um personagem jogador aprenda Viagem Planar, seu componente material para alcançar Terápolis (bastão de estanho no valor de T$ 1.000) será fornecido pela Igreja de Arsenal.` | p. 6 |
| Éter elemental (ácido) — 2d4 doses | `Caso derrotado, o tanaloom deixa seu tesouro normal: 2d4 doses de éter elemental (ácido), CD 28 para extrair.` | p. 8 |
| Tesouro de ND 12 (recompensa de perigo) | `Quarto sucesso: após espantar predadores e examinar seu covil, o grupo encontra um tesouro de ND 12.` | p. 11 |

### 4.2 Equipamento citado nas fichas (verbatim, sem regras próprias)

| Item | Trecho verbatim | Página |
|---|---|---|
| Espada bastarda sagrada | `Equipamento Espada bastarda sagrada, loriga segmentada.` | p. 21 |
| Loriga segmentada | idem acima | p. 21 |
| Armadura completa de adamante defensora | `Equipamento Armadura completa de adamante defensora, machado de guerra aumentado energético magnífico.` | p. 22 |
| Machado de guerra aumentado energético magnífico | idem acima | p. 22 |

**Artefatos citados na narrativa (sem ficha):**
- `grimório-artefato mágico` — p. 3 ("Graças a um grimório-artefato mágico, testemunhou sua última batalha em Sillaria").
- **Tomo da Memória** — p. 17–19 ("O Tomo da Memória brilha e espera." / "O Tomo não distingue morte real de morte lembrada"); artefato narrativo, **sem regras de item**.
- `itens de aço sillariano` — p. 5, apenas menção à forja litúrgica de Valkaria.

### 4.3 Poderes concedidos / bênçãos (o mais próximo de "poderes" nesta edição)

**a) Bênçãos do Panteão — p. 13 (verbatim).** "A bênção recebida depende da divindade. Efeitos iguais se acumulam:" (teste de Religião CD 10 por devoto, diante da estátua do padroeiro; "Cada devoto tem direito a um único teste.")

| Divindades | Efeito verbatim |
|---|---|
| Lena, Thyatis, Valkaria | Todos recuperam PV em quantidade igual ao dobro do resultado do teste. |
| Kallyadranoch, Tenebra, Wynna | Todos recuperam PM em quantidade igual ao resultado do teste. |
| Hyninn, Sszzaas, Tanna-Toh | Todos recebem +2 em testes de perícias (exceto combate) na Biblioteca. |
| Arsenal, Megalokk, Thwor | Todos recebem +2 em testes de ataque na Biblioteca. |
| Allihanna, Lin-Wu, Oceano | Todos recebem +5 em testes de resistência na Biblioteca. |
| Azgher, Khalmyr, Marah | Todos recebem +5 na Defesa na Biblioteca. |
| Aharadak, Nimb | Todos recebem um bônus de +1d4+4 para somar a uma única rolagem por cena na Biblioteca. |

**b) Bênção de Tanna-Toh — p. 19 (verbatim):** `" Assim será, pois são merecedores. Mesmo em missão de armas, você leva a palavra, combate a ignorância, a mentira. Você porta meu símbolo para que eu seja testemunha. Quando desafiar o Fullgor de frente, estarei com você e seus companheiros. Eu os abençoo." Nas próximas aventuras, durante uma cena, cada personagem pode escolher receber a magia Mente Divina com seus aprimoramentos máximos (+4 nos três atributos mentais).`

**c) Restauração por registro — p. 18–19:** `Tanna-Toh ressuscita um personagem que tenha morrido em Terápolis.` (uma única vez, como cortesia a Arsenal).

**d) Vantagens da tabela de visões — p. 19–20:** ver seção 6 (cada resultado concede uma vantagem mecânica na próxima aventura).

### 4.4 Parceiros / parceiras

**Nenhum parceiro ou parceira existe nesta edição** — `parceiro`, `parceira` e blocos de "Parceiro" estão **ausentes no PDF extraído**. O que há é uma aliada NPC que **sai de cena**: Liriavel, "a sílfide" (p. 6), que "deve retornar à Academia Arcana" e "não vai atuar como ajudante em Terápolis".

---

## 5. Diário / texto de aventura

### 5.1 Citação de abertura (epígrafe) — p. 5, verbatim

```
"Depois, não haverá mais ignorância para
protegê-los do verdadeiro conhecimento".
```

> É a única citação/epígrafe destacada na abertura da Parte 1, imediatamente após a fala de Thalgrimm. **Não há autor nomeado** para ela no material (é fala do próprio Thalgrimm no fluxo do texto) — **não atribuir a persona inventada**. A p. 9 traz a segunda epígrafe do caderno: `Atravesse o portal. Atravesse o portal.` / `Busque conhecimento.Busque conhecimento.`

### 5.2 Texto descritivo inicial — p. 5, verbatim

```
O silêncio chega antes dele.

Não há vento, nem presságio visível. Apenas a sensação incômoda de que algo foi decidido longe dali, e agora cobra execução. Então a figura de Thalgrimm se forma, sólida demais para ser lembrança, opaca demais para ser vida. O fantasma do anão não traz cumprimentos.

— Chegamos a esse ponto — diz, sem elevar a voz. — O que falta saber já não pode ser ignorado.
```

### 5.3 Proposta de journal de 7 páginas (blocos de conteúdo, página inicial no PDF)

| # | Journal page | Conteúdo | Página inicial | Fim |
|---|---|---|---|---|
| 1 | Introdução | "Na Última Aventura…" (resumo de *Como um Deus*), caixa assinada "Reino de Tanna-Toh" (Marcelo Cassaro), "Resumo da Aventura" | p. 3 | p. 4 |
| 2 | Parte 1 — O Portal Guardado | Cena 1: Ecos do Mundo Morto (diálogo/Q&A com Thalgrimm) + Cena 2: A Ruína que Lembra (perigo ND 13) + Cena 3: O Guardião do Portal (tanaloom) + epígrafe | p. 5 | p. 9 |
| 3 | Parte 2 — Cidade sem Fim | Cena 1: A Selva de Pedra (perigo ND 13), Cena 2: O Cartório da Compreensão, Cena 3: A Patrulha da Ordem Registrada (probo x3) | p. 10 | p. 12 |
| 4 | Parte 3 — A Biblioteca dos Planos | Cena 1: O Panteão (bênçãos), Cena 2: Tomos Infinitos (perigo ND 13), Cena 3: Encontro Bárbaro (Klunc) | p. 13 | p. 15 |
| 5 | Parte 4 — História Viva | Cena 1: Batalhas Históricas (perigo ND 13), Cena 2: Deusa do Saber (Q&A com Tanna-Toh) | p. 16 | p. 19 |
| 6 | Conclusão e Tomo | Cena 3: O Tomo da Memória (tabela de visões 1d6), Conclusão, gancho para *Mundo de Arsenal* | p. 19 | p. 20 |
| 7 | NPCs e Criaturas | Patrulha da Ordem Registrada (ficha Probo), Klunc, o Bárbaro (ficha) | p. 21 | p. 22 |

*(Alternativa de 7 páginas: 1) Introdução; 2) Parte 1; 3) Parte 2; 4) Parte 3; 5) Parte 4 até "Deusa do Saber"; 6) "Tomo da Memória" + Conclusão; 7) NPCs e Criaturas.)*

### 5.4 Lista ordenada de seções (ordem de leitura, com página inicial)

1. Introdução / Na Última Aventura… — **p. 3**
2. Reino de Tanna-Toh (caixa do autor) — **p. 3**
3. Resumo da Aventura — **p. 4**
4. PARTE 1: O Portal Guardado — **p. 5**
5. Cena 1: Ecos do Mundo Morto — **p. 5**
6. Cena 2: A Ruína que Lembra — **p. 7**
7. Cena 3: O Guardião do Portal — **p. 8**
8. Epígrafe / página de arte — **p. 9**
9. PARTE 2: Cidade sem Fim — **p. 10**
10. Cena 1: A Selva de Pedra — **p. 10**
11. Cena 2: O Cartório da Compreensão — **p. 11**
12. Cena 3: A Patrulha da  Ordem Registrada — **p. 12**
13. PARTE 3: A Biblioteca dos Planos — **p. 13**
14. Cena 1: O Panteão — **p. 13**
15. Cena 2: Tomos Infinitos — **p. 13**
16. Cena 3: Encontro Bárbaro — **p. 14**
17. PARTE 4: História Viva — **p. 16**
18. Cena 1: Batalhas Históricas — **p. 16**
19. Cena 2: Deusa do Saber — **p. 17**
20. Cena 3: O Tomo da Memória — **p. 19**
21. Conclusão — **p. 20**
22. NPCs e CRIATURAS — **p. 21**
23. Patrulha da Ordem Registrada (Probo) — **p. 21**
24. Klunc, o Bárbaro — **p. 22**

---

## 6. Tabelas de rolagem

### 6.1 Tabela de visões do Tomo da Memória — **1d6, 6 resultados** (p. 19–20)

Instrução verbatim (p. 19):

```
Mestre, você pode encerrar a aventura aqui, reservando a descrição do destino para a próxima sessão. Ou, para uma cena mais longa e detalhada, usar a seguinte tabela — com visões fugazes de períodos históricos que os personagens atravessam.

Cada personagem testemunha brevemente uma cena (role 1d6) e faz um teste. Em caso de sucesso, adquire aprendizado valioso e conquista uma vantagem mecânica na próxima aventura.
```

**Resultado 1 — A Primeira Cidade (p. 19)**

```
"A visão passa como um corte na memória. Navios de cristal tocam um litoral verde, mãos divinas se afastam da água, torres élficas sobem com a certeza de quem acredita ser eterno. Então o tempo acelera: aulas dadas aos humanos, olhares altivos, muros fechados. O céu escurece sob um eclipse e, num instante impossível, um bugbear solitário atravessa Lenórienn em chamas. Gritos, alianças monstruosas, estandartes negros. A cidade cai. O mundo segue. Por fim, elfos famintos marcham como sombras rumo ao norte, enquanto uma deusa acorrentada baixa os olhos. A cena se desfaz, mas o gosto de perda permanece — antigo, amargo, incurável."
• Conhecimento ou Religião (CD 28). O personagem compreende como a arrogância precede a ruína. Recebe +5 em testes de Intuição e Vontade.
```

**Resultado 2 — Chamado às Armas (p. 19)**

```
A memória se abre para pedra e silêncio. Uma montanha se ergue, austera, então o olhar atravessa rocha como se fosse ar. Túneis se multiplicam em todas as direções, infinitos, vivos, iluminados por fornalhas e fungos luminescentes. Cidadelas surgem e desaparecem no avanço do tempo: salões de honra, conselhos murmurados, um povo que escolhe o subterrâneo não por medo, mas por previsão. Um juramento ecoa — pesado, inquebrável — e crava nas almas como muralha. Depois, guerra. Trolls em maré interminável, aço contra carne, anos de perda. Ao final, vitória sem júbilo. A pedra permanece. A história segue.
• Guerra ou Nobreza (CD 28). O personagem internaliza o espírito aguerrido do povo anão. Uma vez na próxima aventura, pode repetir um teste de resistência falho.
```

**Resultado 3 — O Labirinto Que Ri (p. 19)**

```
A lembrança surge em corredores que não deveriam existir. Pedra sobre pedra, portas demais, ângulos errados. Um hynne sorri enquanto alguém morre longe dali. Armadilhas se armam sozinhas; enigmas se reescrevem quando parecem resolvidos. A masmorra cresce como cidade viva, respirando ganância e riso contido. Vê-se um nobre cair, um deus aprovar, um labirinto receber bênção — e se tornar infinito. Portais piscam pelo mundo, sugando curiosos. Alguns escapam, carregando histórias; muitos ficam, virando decoração. No centro, Rodleck Leverick passa disfarçado, contando moedas e mentiras, satisfeito.
• Investigação ou Ladinagem (CD 28). O personagem aprende a pensar como uma armadilha. Recebe +5 em testes para evitar armadilhas, ilusões e ser surpreendido.
```

**Resultado 4 — Aliança do Caos (p. 19–20)**

```
A cena irrompe em movimento incessante. Florestas esmagadas por marchas, ruínas humanas reinventadas da noite para o dia, torres tortas cheias de engrenagens que rangem — e funcionam. Um estandarte tremula. O nome de Thwor ecoa como ordem e maldição; vê-se uma queda em fogo e, logo depois, sua ascensão divina, distante, indiferente. Cidades andam. Força decide tudo. Entre chefes rivais, acordos são selados e traídos no mesmo fôlego. O continente não conhece repouso. Lamnor não dorme — se rearranja, esperando o próximo punho forte o bastante para chamá-la de império.
• Sobrevivência ou Intuição (CD 28). O personagem entende a lógica do caos goblinoide organizado. Uma vez na próxima aventura, pode rolar novamente uma falha em um teste, aceitando o novo resultado.
```

**Resultado 5 — Império Renascido (p. 20)**

```
A memória acende em cores e aço. Ilhas serenas curvam sob ventos rituais, espadas katana reluzem em pátios de honra — e então o céu rasga. A Tormenta cai como um deus faminto, devora templos, distorce montanhas, faz do lar um pesadelo vivo. Um imperador ergue o último gesto e desaparece em luz, salvando fragmentos que acordam longe, em Valkaria. Anos passam num piscar: exílio, disciplina, a teimosia de preservar nomes e gestos. Depois, a guerra impossível: dragões, deuses, heróis. A tempestade recua. A ilha respira. Crianças voltam a pisar a terra ferida, cidades renascem, lâminas são erguidas.
• Conhecimento ou Vontade (CD 28). O personagem testemunha a determinação de um povo destruído. Uma vez na próxima aventura, pode ignorar um dano que o levaria a 0 PV ou menos .
```

**Resultado 6 — Horror Aberrante (p. 20)**

```
A visão chega sem bordas. O céu sangra, e o sangue corrói. Demônios-insetos descem como ideias erradas que nunca deveriam ter existido. Uma ilha inteira grita e desaparece. Depois, outras manchas vermelhas brotam pelo mundo, crescendo como feridas que pensam. Pessoas mudam, deuses se maculam, a realidade aprende a doer. Por um instante impossível, vê-se além: um universo que devorou a si mesmo, consciente, faminto, avançando por curiosidade. Um Lorde cai, um Coração se parte — e a chuva cessa, só uma vez. A memória se fecha com um sussurro inevitável, repetido como verdade matemática: no fim, tudo será lefeu.
• Misticismo ou Vontade (CD 30). O personagem encara o horror aberrante sem desviar o olhar. Uma vez na próxima aventura, pode ignorar por completo um efeito que exige teste de Vontade.
```

*(Repare que o resultado 6 tem **CD 30**, os demais CD 28 — dado relevante para a tabela do compêndio.)*

### 6.2 Dados usados fora de tabela (não são tabelas dN)

| Rolagem | Uso verbatim | Página |
|---|---|---|
| `1d20` por semana | "Role 1d20 para cada semana, +1 por rolagem após a primeira: com um resultado 20, um encontro aleatório acontece." | p. 7 |
| `1d6` (5-6) | "existe uma chance (5-6 em 1d6 por rodada) de que ele simplesmente desapareça" | p. 8 |
| `1d100` | "Ignore a rolagem padrão de 1d100 para determinar a distância até o objetivo" | p. 6 |
| `1d4` | "Um grupo formado por 1d4 inevitáveis surge e ataca" | p. 11 |
| `ND 10+1d4` | "Cada falha resulta em um encontro de ND 10+1d4." | p. 16 |
| `+1d4+4` | Bênção de Aharadak, Nimb | p. 13 |
| `10d6+10` | Segunda falha na Selva de Pedra (dano de perfuração) | p. 10 |
| `2d4` | "2d4 doses de éter elemental (ácido)" | p. 8 |
| `1d6` (tabela) | Tabela de visões (item 6.1) | p. 19 |

> **Total real de tabelas de rolagem com resultados: 1.** Não há 3 tabelas de rolagem como nas edições RT20-025..032 (ver Lacunas).

---

## 7. Macro / regras iterativas (mecânicas com estado)

Mecânicas que justificam uma macro interativa (contadores, rodadas, pontos, estados "até o fim da cena"):

| # | Mecânica | Estado a controlar | Página |
|---|---|---|---|
| 1 | **Perigo complexo: A Ruína que Lembra** | contador 4 sucessos / 3 falhas; cada teste gera também teste de Vontade CD 28 (estado "frustrado"); Religião CD 30 vale **2 sucessos**; cada falha → rolagem de encontro aleatório | p. 7 |
| 2 | **Perigo complexo: Selva de Pedra** | contador 5 sucessos / 3 falhas; falha 1 = **–2 em Percepção e Furtividade até o fim do perigo**; falha 2 = 10d6+10 dano; falha 3 = rota não pretendida | p. 10–11 |
| 3 | **Cartório da Compreensão** | 3 campos obrigatórios por personagens diferentes; penalidade **"–2 em uma perícia à escolha do mestre até o fim da Parte 2"**; estado "Intenções Não Confiáveis" dispara 1d4 inevitáveis | p. 11 |
| 4 | **Perigo complexo: Tomos Infinitos** | contador 5 / 3; falha 1 = **um** personagem desprevenido na próxima cena; falha 2 = **todos** desprevenidos; falha 3 = todos "desprevenidos e esmorecidos" | p. 14 |
| 5 | **Perigo complexo: Batalhas Históricas** | contador 4 / 3; cada falha gera encontro de **ND 10+1d4** | p. 16 |
| 6 | **Tanaloom (guardião)** | 3 testes de perícia, **um por ação padrão**, ao menos um de Religião; se *Dissipar Magia*: 5-6 em 1d6 **por rodada** para desaparecer | p. 8 |
| 7 | **Probo (patrulha)** | 3 testes diferentes, **ações livres, uma vez por turno**; `Ler seus Direitos`: pasmo/atordoado por 1 rodada; `Imobilizar`: "A cada rodada, a vítima pode gastar uma ação completa" | p. 12, 21 |
| 8 | **Klunc, o Bárbaro** | 3 testes diferentes (ações livres, 1/turno); `+5` se houver presunto; `Intimidação` **anula um sucesso**; `Klunc mais Klunc` = estado **Colossal até o fim da cena**; `Klunc não morre` = **1 por cena**; `Amigo de Klunc` = **1 por dia** | p. 15, 22 |
| 9 | **Panteão (bênçãos)** | 1 teste de Religião CD 10 **por devoto**; "Cada devoto tem direito a um único teste"; efeitos iguais **acumulam**; bônus valem **somente na Biblioteca** | p. 13 |
| 10 | **Tabela de visões (Tomo)** | 1 rolagem 1d6 **por personagem**; sucesso → vantagem consumível "uma vez na próxima aventura" | p. 19–20 |
| 11 | **Bênção de Tanna-Toh** | uso único por personagem: `Mente Divina` com aprimoramentos máximos (+4 nos três atributos mentais) "durante uma cena" nas próximas aventuras | p. 19 |
| 12 | **Restauração por registro** | uso único, controlado pelo Mestre: "Farei isso como cortesia a Arsenal, e apenas uma vez" | p. 18–19 |

**Sugestão de escopo da macro (derivada das linhas acima, não é texto do PDF):** um contador genérico de sucessos/falhas (0–5 × 0–3) com limites por perigo, aplicação automática dos efeitos escalonados de falha/sucesso, botão "2 sucessos" para o caso Religião CD 30 e um botão "1d6 visões" com as 6 opções e vantagens.

---

## 8. Lacunas — o que NÃO existe no material extraído

1. **Parceiros/parceiras: nenhum.** Sem palavra "parceiro"/"parceira" e sem nenhuma ficha de parceiro. (Liriavel existe como NPC que **sai** da aventura, p. 6.)
2. **Poderes (de classe, de raça, de combate, concedidos): nenhum.** Nenhum bloco de poder; a única coisa parecida são as bênçãos do Panteão (p. 13) e a dádiva de *Mente Divina* (p. 19), que são efeitos de cena.
3. **Fichas de item: nenhuma.** Não há armas, armaduras, artefatos ou consumíveis com bloco de regras próprio — apenas citações (p. 6, 8, 21, 22).
4. **Somente 1 tabela de rolagem (1d6, p. 19–20).** Não existem as 3 tabelas de rolagem do padrão RT20-025..032; as demais rolagens (1d20, 1d4, 1d100, 2d4, 10d6) são instruções soltas, não tabelas com resultados.
5. **Somente 2 statblocks (Probo, p. 21; Klunc, p. 22).** Não há ficha para **Tanalomm** (remete a *Ameaças de Arton*, p. 99), nem para **Thalgrimm**, **Tanna-Toh** ou **Liriavel**.
6. **ND do Probo: não consta como campo transcrito.** O `ND 11` aparece corrompido dentro da habilidade *Negar Recurso* (p. 21) — tratar como reconstrução, não como linha verbatim.
7. **Role (solo/lacaio/padrão): ausente** em ambas as fichas — essa taxonomia não é usada no material.
8. **Pontos de Mana do Klunc: ausente** (a ficha não traz a linha; o Probo traz 58).
9. **Não há quadro de "Tesouro" com tabela** — as duas fichas dizem apenas `Tesouro  Nenhum.`; os únicos tesouros citados são "2d4 doses de éter elemental (ácido)" (p. 8) e "um tesouro de ND 12" (p. 11), ambos sem composição.
10. **Não há mapas, plantas ou descrições táticas de ambiente** no texto extraído (só cartografia nos créditos, p. 2).
11. **Não há seção de introdução ao cenário/regras novas** (nem no texto de abertura, nem nas caixas) — a caixa "Reino de Tanna-Toh" (p. 3) é ensaio de autor, não regra.
12. **Não há fichas de Tanna-Toh como divindade** (domínios, poderes concedidos, obrigações) — a deusa aparece apenas em diálogo (p. 17–18).
13. **Não há nomes para as "visões" fora da tabela** e nenhum personagem histórico recebe ficha (Klunc é a exceção, e é versão "construto divino temporário", p. 14).
14. **Não há indicação de que exista teste para o "Cartório da Compreensão"** — nem CD, nem perícia; só as três declarações.

---

### Direção para o compêndio Foundry (consequência das lacunas)

- **Atores (ameaças/perigos):** 2 atores de criatura (`Probo` ND 11*, `Klunc, o Bárbaro` ND 13). Perigos complexos **não têm ficha própria** — modelar como 5 *items*/journal entries com contadores, ou como hazards improvisados.
- **Itens:** 0 fichas novas; no máximo compêndio de "referência" (bastão de estanho, éter elemental) se o projeto aceitar itens citados.
- **Journal:** 7 páginas conforme item 5.3.
- **Tabelas de rolagem:** 1 (`1d6 — Visões do Tomo da Memória`).
- **Macro:** sim — contador genérico de perigo complexo (4–5 sucessos × 3 falhas) + rolagem 1d6 das visões.

*\* ND 11 sinalizado como reconstrução de artefato de extração — conferir no PDF antes de gravar no pack.*
