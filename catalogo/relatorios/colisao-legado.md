# Relatório de colisão — acervo legado × fontes de `T20_valido`

> Gerado por `scripts/relatorio-colisao-legado.js` em 2026-12-05.

## Por que este relatório existe

Decisão do dono (2026-12-05): o legado é avaliado **caso a caso, com relatório**. Adaptar um livro cujo conteúdo o legado já cobre **duplica fichas** dentro de `Ameacas_T20`. A regra passou a ser normativa em `catalogo-adaptacoes` (change `2026-12-05-pub-torre-dos-pesadelos`): o relatório é produzido **antes** de qualquer injeção; só se adaptam os documentos que o legado **não** cobre; material inteiramente coberto permanece `EM_DIGESTAO` **com o relatório como justificativa**, nunca adaptado "por completude".

## Método

- **Legado medido**: 2082 atores de `packs/Ameacas_T20` + 2672 itens de `packs/Itens_T20`, comparados por nome normalizado (sem acentos, parênteses e pontuação).
- **Fonte medida**: candidatos de `Actor` e `Item` em `catalogo/materiais/<ID>/mapa_pdf_artefatos.json`, deduplicados por nome.
- **Filtro de qualidade**: a heurística de intake também devolve pedaços de frase ("Pontos de Vida 196", "Deslocamento 9m (6q)"). Esses candidatos são contados como **ruído** e excluídos da comparação — antes do filtro, o material com extração ruim aparecia com centenas de "lacunas" fictícias.
- **Contraparte legada**: similaridade de Jaccard entre títulos, corte em 0,50, com penalidade quando os números de arco divergem.
- **Limite honesto**: casamento por nome é conservador. Nome renomeado na fonte aparece como lacuna; a lacuna é ponto de partida para leitura, não veredito final.

## Resumo

- Materiais de `T20_valido`: **27** (**6** já publicados)
- Candidatos plausíveis (não publicados): **136**
- Já cobertos pelo legado por nome idêntico: **82**
- Lacunas medidas: **54**

| Material | Contraparte legada | Sim. | Candidatos | Plausíveis | Ruído | Cobertos | Lacunas | Decisão |
|---|---|---:|---:|---:|---:|---:|---:|---|
| `PUB-A-LIBERTACAO-DE-VALKARIA` | A Libertação de Valkária (88) | 1.00 | 36 | 0 | 36 | 0 | 0 | **extração não confiável** — exige leitura dirigida do PDF, não lote |
| `PUB-AMEACAS-DE-ARTON` | Ameaças de Arton (485) | 1.00 | 223 | 8 | 215 | 5 | 3 | **adaptar apenas 3 documento(s)** que o legado não cobre |
| `PUB-ATLAS-DE-ARTON` | — | — | 0 | 0 | 0 | 0 | 0 | **sem colisão** — adaptar todo o conteúdo jogável |
| `PUB-BESTIARIO-DE-ARTON` | — | — | 97 | 7 | 90 | 0 | 7 | **sem colisão** — adaptar todo o conteúdo jogável |
| `PUB-BESTIARIO-FOLCLORE` | Bestiário do Folclore Brasileiro (68) | 1.00 | 56 | 8 | 48 | 6 | 2 | **adaptar apenas 2 documento(s)** que o legado não cobre |
| `PUB-COLECAO-ARTON-ENCARTES` | — | — | 13 | 13 | 0 | 0 | 13 | **já publicado** — nada a fazer |
| `PUB-CORACAO-DE-RUBI` | Coração de Rubi (65) | 1.00 | 27 | 0 | 27 | 0 | 0 | **extração não confiável** — exige leitura dirigida do PDF, não lote |
| `PUB-DEUSES-DE-ARTON` | Deuses de Arton (79) | 1.00 | 49 | 1 | 48 | 1 | 0 | **legado cobre tudo** — não adaptar (evita duplicar) |
| `PUB-DUELO-DE-DRAGOES` | Duelo de Dragões (191) | 1.00 | 117 | 2 | 115 | 0 | 2 | **adaptar apenas 2 documento(s)** que o legado não cobre |
| `PUB-ENCARTES-MUNDOS-DOS-DEUSES` | — | — | 0 | 0 | 0 | 0 | 0 | **já publicado** — nada a fazer |
| `PUB-FAQ-123` | — | — | 0 | 0 | 0 | 0 | 0 | **já publicado** — nada a fazer |
| `PUB-FIM-DOS-TEMPOS-1` | Fim dos Tempos Arco 1 (29) | 1.00 | 20 | 15 | 5 | 8 | 7 | **adaptar apenas 7 documento(s)** que o legado não cobre |
| `PUB-FIM-DOS-TEMPOS-2` | Fim dos Tempos Arco 2 (56) | 1.00 | 28 | 22 | 6 | 19 | 3 | **adaptar apenas 3 documento(s)** que o legado não cobre |
| `PUB-FULLGOR-DOS-DEUSES` | — | — | 13 | 0 | 13 | 0 | 0 | **sem colisão** — adaptar todo o conteúdo jogável |
| `PUB-GHANOR-LIVRO-DAS-BUSCAS` | O Livro das Buscas Ghanor (50) | 0.80 | 19 | 14 | 5 | 12 | 2 | **adaptar apenas 2 documento(s)** que o legado não cobre |
| `PUB-GHANOR-RPG` | — | — | 30 | 5 | 25 | 5 | 0 | **sem colisão** — adaptar todo o conteúdo jogável |
| `PUB-GHANOR-SO-AVENTURAS` | — | — | 43 | 32 | 11 | 2 | 30 | **já publicado** — nada a fazer |
| `PUB-GUERRA-ARTONIANA` | Guerra Artoniana (117) | 1.00 | 58 | 1 | 57 | 0 | 1 | **adaptar apenas 1 documento(s)** que o legado não cobre |
| `PUB-GUIA-DE-DEUSES-MENORES` | — | — | 0 | 0 | 0 | 0 | 0 | **sem colisão** — adaptar todo o conteúdo jogável |
| `PUB-GUIA-DE-NPCS` | Guia de NPCS (99) | 1.00 | 55 | 1 | 54 | 0 | 1 | **adaptar apenas 1 documento(s)** que o legado não cobre |
| `PUB-HEROIS-DE-ARTON` | — | — | 1 | 1 | 0 | 0 | 1 | **sem colisão** — adaptar todo o conteúdo jogável |
| `PUB-LIVRO-BASICO` | — | — | 34 | 25 | 9 | 13 | 12 | **sem colisão** — adaptar todo o conteúdo jogável |
| `PUB-SKYFALL-RPG` | — | — | 0 | 0 | 0 | 0 | 0 | **sem colisão** — adaptar todo o conteúdo jogável |
| `PUB-SO-AVENTURAS-T20` | Só Aventuras T20 (80) | 1.00 | 36 | 26 | 10 | 13 | 13 | **adaptar apenas 13 documento(s)** que o legado não cobre |
| `PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS` | — | — | 4 | 4 | 0 | 0 | 4 | **já publicado** — nada a fazer |
| `PUB-UMA-VISITA-A-VECTORA` | — | — | 5 | 0 | 5 | 0 | 0 | **sem colisão** — adaptar todo o conteúdo jogável |
| `PUB-VOZ-DAS-MARES` | — | — | 24 | 18 | 6 | 3 | 15 | **já publicado** — nada a fazer |

## Lacunas medidas por material

Documentos plausíveis que o legado **não** cobre — a lista de trabalho real da fila.

### Ameaças de Arton (`PUB-AMEACAS-DE-ARTON`)

Legado comparado: *Ameaças de Arton*.
3 documento(s) sem correspondência por nome. Outros 215 candidatos foram descartados como ruído de extração.

- 👹 Dragões Filhotes (p. 67)
- 👹 Monstro (kobold) Médio (p. 183)
- 👹 Monstro Grande (p. 312)

### Bestiário de Arton (`PUB-BESTIARIO-DE-ARTON`)

7 documento(s) sem correspondência por nome. Outros 90 candidatos foram descartados como ruído de extração.

- 👹 Espírito (abissal) Enorme (p. 39)
- 👹 Morto-vivo Médio (p. 61)
- 👹 Monstro Enorme (p. 64)
- 👹 Humanoide (elfo-do-gelo) Médio (p. 67)
- 👹 Monstro Colossal (p. 123)
- 👹 Animal Enorme (p. 154)
- 👹 Morto-vivo Grande (p. 177)

### Bestiário do Folclore Brasileiro (`PUB-BESTIARIO-FOLCLORE`)

Legado comparado: *Bestiário do Folclore Brasileiro*.
2 documento(s) sem correspondência por nome. Outros 48 candidatos foram descartados como ruído de extração.

- 👹 Dotes do Mimo (p. 82)
- 👹 Animal (p. 118)

### Coleção Arton — Encartes (`PUB-COLECAO-ARTON-ENCARTES`)

13 documento(s) sem correspondência por nome.

- 👹 Shatrur (p. 11, 12)
- 👹 Orc do Rosnado (p. 11, 12)
- 👹 Soldado (p. 3, 4)
- 👹 Guardião (p. 3)
- 🎒 Desengripante Ósseo (p. 14)
- 🎒 Lubrificante de Ouvido (p. 14)
- 🎒 Panaceia para Todos os Males (p. 14)
- 🎒 Primer Defesa Blindada (p. 3, 12, 14, 16)
- 🎒 Essência de Mana (Concentrada) (p. 2, 14)
- 🎒 Poção da Coragem (p. 14)
- 🎒 Cosmético Feérico (p. 14)
- 🎒 Perfume Purpúrea (p. 14)
- 🎒 Desescamidificador (p. 14)

### Duelo de Dragões (`PUB-DUELO-DE-DRAGOES`)

Legado comparado: *Duelo de Dragões*.
2 documento(s) sem correspondência por nome. Outros 115 candidatos foram descartados como ruído de extração.

- 👹 Animal médio (p. 48)
- 👹 Monstro Grande (p. 182)

### Fim dos Tempos — Arco 1 (`PUB-FIM-DOS-TEMPOS-1`)

Legado comparado: *Fim dos Tempos Arco 1*.
7 documento(s) sem correspondência por nome. Outros 5 candidatos foram descartados como ruído de extração.

- 👹 Orcs Canibais (p. 70)
- 👹 Aharadak e bando (p. 74)
- 👹 X’illirienn (p. 92)
- 👹 Bhuluk (p. 93)
- 👹 Gronko (p. 94)
- 👹 Zardu (p. 96)
- 👹 Armadilha: Sala Alagada Investigação/ (p. 197)

### Fim dos Tempos — Arco 2 (`PUB-FIM-DOS-TEMPOS-2`)

Legado comparado: *Fim dos Tempos Arco 2*.
3 documento(s) sem correspondência por nome. Outros 6 candidatos foram descartados como ruído de extração.

- 👹 Dragões do Esgoto Alfa (p. 203)
- 👹 Duquesa Alfraye (p. 230)
- 👹 Dragão Adulto (p. 312)

### A Lenda de Ghanor — O Livro das Buscas (`PUB-GHANOR-LIVRO-DAS-BUSCAS`)

Legado comparado: *O Livro das Buscas Ghanor*.
2 documento(s) sem correspondência por nome. Outros 5 candidatos foram descartados como ruído de extração.

- 👹 DE UTTERIA, A (p. 35)
- 👹 OSSOS DE SAMMELEN (p. 95)

### A Lenda de Ghanor — Só Aventuras (`PUB-GHANOR-SO-AVENTURAS`)

30 documento(s) sem correspondência por nome — 25 primeiros abaixo. Outros 11 candidatos foram descartados como ruído de extração.

- 👹 Alceu, o Alce Furioso (p. 8, 22, 24, 46, 85, 101)
- 👹 Cubo de Gelo (p. 16, 17, 18, 37, 46, 47)
- 👹 Isved, a Escalda (p. 14, 15, 35, 40, 47)
- 👹 Lagann, o Troll Glacial (p. 7, 8, 10, 11, 14, 17, 19, 22, 32, 33, 34, 37, 38, 39, 40, 41, 42, 45, 47)
- 👹 Makrônanos, o Dissonante (p. 25, 26, 27, 30, 36, 48, 49, 64)
- 👹 Sir Massimilliann de Sammelen (p. 7, 8, 9, 10, 14, 16, 17, 18, 25, 34, 38, 39, 40, 41, 42, 44, 45, 47, 49, 75, 85, 95, 98, 99, 102, 104, 106)
- 👹 Morsa-das-Mortes (p. 24, 47, 48, 59, 77, 98, 103)
- 👹 Paradoxo (Construto) (p. 26, 29, 45, 48, 49, 55, 56, 72, 110)
- 👹 Os Pássaros (p. 16, 24, 26, 48)
- 👹 Elegast (p. 58, 59, 72, 73)
- 👹 Gárgula Infernal (p. 5, 8, 40, 42, 50, 51, 53, 55, 57, 58, 59, 61, 62, 63, 64, 65, 67, 68, 69, 71, 72, 73)
- 👹 Zort-Wert (p. 51, 63, 64, 67, 68, 69, 73)
- 👹 Besouro de Fogo (p. 78, 79, 94, 95, 96, 109)
- 👹 Dom Úmbrio Medius IV (p. 83, 84, 85, 101, 109)
- 👹 Falange Espectral (p. 39, 51, 58, 59, 69, 82, 88, 110)
- 👹 Harpia (Só Aventuras) (p. 4, 75, 87, 98, 105, 110)
- 👹 Linho Carnívoro (p. 79, 110)
- 👹 Pelotão (Só Aventuras) (p. 4, 54, 55, 58, 59, 61, 62, 78, 79, 80, 83, 85, 86, 94, 98, 112, 113)
- 👹 Serpe Anciã de Duas Cabeças (p. 22, 31, 44, 53, 92, 111)
- 👹 Turba (Só Aventuras) (p. 4, 5, 25, 39, 41, 58, 69, 73, 90, 104, 112, 113)
- 🎒 Harmonia Marcial (p. 49, 96, 101, 104, 108, 112)
- 🎒 A Misericórdia de São Bernardo (p. 7, 15, 24, 27, 28, 29, 30, 31, 45, 46, 49)
- 🎒 Pactífice (p. 109)
- 🎒 Paradoxo (Adaga-Montante) (p. 26, 30, 48, 49)
- 🎒 Farsetto Mediusano (p. 101, 109)

### Guerra Artoniana (`PUB-GUERRA-ARTONIANA`)

Legado comparado: *Guerra Artoniana*.
1 documento(s) sem correspondência por nome. Outros 57 candidatos foram descartados como ruído de extração.

- 👹 Humanoide (sahuagin) Médio (p. 143)

### Guia de NPCs (`PUB-GUIA-DE-NPCS`)

Legado comparado: *Guia de NPCS*.
1 documento(s) sem correspondência por nome. Outros 54 candidatos foram descartados como ruído de extração.

- 👹 Humanoide (humano) Médio (p. 69)

### Heróis de Arton (`PUB-HEROIS-DE-ARTON`)

1 documento(s) sem correspondência por nome.

- 👹 Oportunidade/Rodada (p. 299)

### Tormenta 20 — Livro Básico (JdA) (`PUB-LIVRO-BASICO`)

12 documento(s) sem correspondência por nome. Outros 9 candidatos foram descartados como ruído de extração.

- 👹 Ameaças (p. 301)
- 👹 Vampiro (p. 305)
- 👹 Salteador (p. 306)
- 👹 Arauto de Thwor (p. 307)
- 👹 Cascavel (p. 310)
- 👹 Nagah Guardião (p. 311)
- 👹 Capítulo Sete (p. 312)
- 👹 Ganchador (p. 314)
- 👹 Enxame Kobold (p. 316)
- 👹 Dragão Adulto (p. 317)
- 👹 Dragão-Rei (p. 318)
- 👹 Maníaco Lefou (p. 320)

### Só Aventuras T20 (`PUB-SO-AVENTURAS-T20`)

Legado comparado: *Só Aventuras T20*.
13 documento(s) sem correspondência por nome. Outros 10 candidatos foram descartados como ruído de extração.

- 👹 Enxame de Salamandras (p. 69)
- 👹 Aventura Três (p. 70)
- 👹 Bando de Kobolds (p. 71)
- 👹 Recompensas da Parte 1 (p. 83)
- 👹 Batalha de Malpetrim (p. 89)
- 👹 Tormenta Alfa (p. 90)
- 👹 Névoa Viva (p. 91)
- 👹 Capangas (p. 112)
- 👹 Briga em Família (p. 121)
- 👹 Escalar o Vulcão (p. 144)
- 👹 Filha do Oceano (p. 150)
- 👹 NPC & Criaturas (p. 157)
- 👹 NPCs & Criaturas (p. 161)

### Tormenta_20_JdA_Torre-dos-Pesadelos (`PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS`)

4 documento(s) sem correspondência por nome.

- 👹 Cativo (p. 9)
- 👹 Centro Nervoso de Arquean (p. 11)
- 🎒 Tomo do Pesadelo (p. 12)
- 🎒 Centelha Onírica Menor (p. 11)

### A Voz das Marés (`PUB-VOZ-DAS-MARES`)

15 documento(s) sem correspondência por nome. Outros 6 candidatos foram descartados como ruído de extração.

- 👹 Minotauro Agiota (p. 6, 7, 19)
- 👹 Lacedon Lacerado (p. 13, 19)
- 👹 Canceronte Filhote (p. 12, 13, 17)
- 👹 Seguidor de Nerites (p. 12, 15, 16, 17, 18)
- 👹 Nerites (p. 12, 15, 16, 17, 18)
- 👹 Capanga de Deenar (p. 7, 8, 10, 16, 17, 18)
- 🎒 Espada Longa Certeira (p. 3, 9, 10, 13)
- 🎒 Espada Longa (p. 3, 9, 13)
- 🎒 Lança Certeira (p. 10, 13)
- 🎒 Lança (A Voz das Marés) (p. 3, 6, 9, 10, 11, 15, 16, 17, 18, 19)
- 🎒 Bálsamo Restaurador (p. 9, 10, 13)
- 🎒 Cota de Malha (p. 9, 13)
- 🎒 Couraça (p. 9, 13)
- 🎒 Couraça Reforçada (p. 9, 13, 14)
- 🎒 Pérola Negra (Nerites) (p. 8, 12, 15, 16, 17, 18)

## Consequência para a fila

O material **sem colisão** segue o caminho completo (injetor → validador → gate de tela). O material **com lacunas** só recebe os documentos listados acima, cada um com `Fonte:` apontando a página do PDF. O material **inteiramente coberto** fica registrado como dívida resolvida pelo legado, sem injeção. O material com **extração não confiável** não entra em lote: exige leitura dirigida do PDF, porque a lista de candidatos não descreve o conteúdo.
