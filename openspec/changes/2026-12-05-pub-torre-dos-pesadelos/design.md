# Design: Torre dos Pesadelos em Compêndios Hierárquicos

## Contexto

Fonte: `T20_valido/Tormenta_20_JdA_Torre-dos-Pesadelos.pdf` — 12 páginas, 11 com texto útil
(92%). Aventura para 4 personagens de 10º nível, remaster de *Dragão Brasil* #71 para Tormenta20.
Ambientada em Sambúrdia, entre 1398 e 1400.

A extração já existe (`catalogo/materiais/PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS/extracao.json.gz`,
12 páginas) e a heurística de intake produziu 23 candidatos, dos quais 15 são falsos positivos do
tipo `Magia` (o detector casa nomes de magias citadas no corpo do texto).

O repositório já tem a infraestrutura de escrita: `scripts/create-entry.js` (builders canônicos) e
`scripts/legacy-revalidator.js` (`commitHierarchicalAndPurgeLegacy`), usados por
`scripts/inject-pub-faq-123.js`, `inject-pub-voz-mares.js` e `inject-db233.js`.

## Decisões

### 1. Cinco packs, um por tipo de documento

```
packs/publicacoes/torre-dos-pesadelos/
  pub-torre-pesadelos-ameacas    Actor        2 documentos
  pub-torre-pesadelos-itens      Item         2 documentos
  pub-torre-pesadelos-diarios    JournalEntry 1 documento (9 páginas)
  pub-torre-pesadelos-tabelas    RollTable    1 documento
  pub-torre-pesadelos-macros     Macro        1 documento
```

Segue `Hierarchical Publication Taxonomy` (`catalogo-adaptacoes`): `packs/publicacoes/<slug>/pub-<slug>-<tipo>`.
Packs separados por tipo permitem ao mestre carregar só o que interessa e mantêm o Gate B2
(conformidade de ator) restrito a packs `Actor`.

### 2. Magias citadas não são recriadas

O PDF usa magias do sistema como referência de leitura (*Sonho*, *Adaga Mental*, *Desejo*,
*Intervenção Divina*, *Área Escorregadia*). Criar `Item` de magia duplicaria `Magias_T20` e violaria
a proibição de conteúdo duplicado entre packs. A decisão está registrada na tabela de escopo do
`proposal.md` e é verificada pelo validador: nenhum documento de tipo `spell` nos packs desta
publicação.

### 3. Onde o sistema não comporta a regra, a fidelidade vai para o texto

Duas regras do PDF não têm campo no DataModel Tormenta20:

| Regra publicada | Campo | Tratamento |
|---|---|---|
| *Regeneração Biomecânica*: 40 PV por estrutura não destruída, funciona a 0 PV | não existe | texto da habilidade + `Macro` que calcula |
| *Natureza Onírica*: 25% de ignorar dano não mágico | não existe | texto da habilidade |
| *Partilhar Pesadelo*: aura 30 m que empresta habilidade | não existe | texto da habilidade |
| 5 estruturas com Def 5 / RD 20 / PV 240 | não são atores | página do diário + rastreador na macro |

Isso preserva a regra jogável sem inventar campo. O validador confere que o número publicado
(40 PV/estrutura, 25%, 30 m) aparece no texto do ator.

### 4. Um diário com nove páginas, uma por cena

A heurística sugeriu 6 seções; a estrutura real da aventura é:

1. Visão geral e resumo (p. 3)
2. Introdução — a fronteira de Sambúrdia (p. 4)
3. Conhecimento é poder — a queda de Judara (p. 4–5)
4. Prólogo — Fantasmagória (p. 6)
5. Cena 1 — Paliçada (p. 6)
6. Cena 2 — Vila Pride (p. 7–8)
7. Cena 3 — Torre Central (p. 8–9: topo, 2º andar, 1º andar, térreo)
8. Cena 4 — Subsolo (p. 10–11)
9. Epílogo, Tomo do Pesadelo e Equilíbrio (p. 7, 11–12)

Cada página cita a(s) página(s) do PDF no título, para rastreabilidade direta na tela.

### 5. Tabela `1d4` unificada

O PDF pede duas rolagens de `1d4` em momentos distintos (fantasma de Judara no início do combate;
zangão emergindo dos casulos). Duas tabelas de um único resultado seriam ruído; uma tabela
`Eventos do Pesadelo (1d4)` com os dois modos descritos na descrição resolve sem distorcer.

### 6. Macro é ferramenta de mesa, não enfeite

`Painel do Mestre: Torre dos Pesadelos` lista as 5 estruturas com estado alternável, calcula a
regeneração corrente do *Centro Nervoso* (`40 × ativas`) e do *Ovário* (`20 × ativas`), e oferece
`1d4` de evento. Tudo o que ela faz existe no PDF; nada é inventado.

### 7. Biografia canônica com fonte real

`buildCanonicalBiography` exige duas vozes, e o gate B1/B2 fixa a assinatura do observador em
`Grunk Ferroforja, Goblin Escriba` (constante `SIGN_OBSERVADOR` em
`scripts/validate-spec-conformance.js:234`). Atribuir o reporte a um personagem da própria aventura
(**Ekkmet Gigger**, como este design cogitou primeiro) **reprovaria o gate** — descartado após
leitura do código.

O PDF não publica fala em primeira pessoa para nenhum dos dois construtos, e o gate B2 exige citação
**verbatim do PDF ou verbete autoral registrado**. Para não fabricar lastro, as duas falas entram
como verbete autoral em `scripts/data/biografias-voz-e-reporte.json` (chave = `_id` do ator), o
ponto de extensão criado pela change `2026-12-01-canonical-biography-grunk-field-report`
(317 → 319 verbetes).

Rodapé: `Fonte: Tormenta 20 — JdA: Torre dos Pesadelos, p. 9` (Cativo) e `p. 11` (Centro Nervoso).

## Riscos

| Risco | Mitigação |
|---|---|
| Promover material sem olhar a tela | gate Playwright com amostragem dos 2 atores |
| Duplicar conteúdo do Bestiário de Arton | os 5 tipos citados (zangão, ceifador, pesadelo polivalente) **não** são criados; o diário aponta `Bestiário de Arton, p. 141–144` |
| Escrever ficha sem statblock | validador compara Def/PV/RD/atributos com o texto extraído |
| Churn de LevelDB sujar a árvore | limpeza `git restore packs/` + remoção de untracked ao final, com verificação `CURRENT`→`MANIFEST` |
