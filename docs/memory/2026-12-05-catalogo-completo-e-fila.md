# Catálogo completo e fila de processamento — 2026-12-05

> Quinto documento da série. Registra o fechamento do catálogo (revistas + `T20_valido`),
> a organização da fila e a decisão de produto que trava a adaptação em massa.

---

## 1. O que foi feito

| Ação | Resultado |
|---|---|
| `catalogo:init` | 229 → **230 materiais**; `sistema_era` preservado (161 → 161, **0 apagados**) |
| Regressões de status | **0** — os 28 `PUBLICADO/APROVADO` intactos |
| `catalogo-intake --material PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS` | extraído, **92% (11/12)**, 23 candidatos |
| `catalogo-intake --remap` | 230 avaliados, 0 alterados; eras `T20=78 · TORMENTA_RPG_3.5=4 · INDEFINIDO=80 · sem era=68` |
| `catalogo-intake --audit` | **133 materiais, 133 ok, 0 falhas**, 28 MB de extrações |
| `catalogo/fila-processamento.md` | fila derivada com 134 pendentes e prontidão por material |

## 2. Completude das duas fontes — verificada

**Revistas Dragão Brasil:** a pasta de origem tem **exatamente 122 PDFs** (`Dragao_Brasil_112.pdf` …
`_233.pdf`) e o catálogo tem **122 edições registradas**, de 112 a 233, **sem lacuna na
numeração**. Edições 1–111 não existem no acervo — não há o que processar.

**Revistas Tormenta 20 (Fúlgor):** 13 edições registradas (21–33), todas `PUBLICADO`.

**`T20_valido`:** **27 PDFs**, e agora **27/27 mapeados** (o único ausente, *Torre dos Pesadelos*,
foi registrado e extraído nesta sessão).

Conclusão: **o catálogo está completo.** Nada das duas fontes ficou fora.

## 3. A fila: 134 pendentes

| Grupo | Pendentes | Adaptáveis direto (era T20) |
|---|---:|---:|
| Revista Dragão Brasil | 112 | — |
| Livros & aventuras T20 | 18 | 13 |
| Cenários compatíveis | 4 | 0 |
| **Total** | **134** | **65** |

`catalogo/fila-processamento.md` traz, por material: cobertura da extração, total de candidatos,
quebra `a/i/d/t` (atores/itens/diários/tabelas), era e prontidão.

## 4. O bloqueio: colisão com o acervo legado

Dez dos treze livros T20 já existem como `LEGADO_MANUAL`, **com mais fichas do que os candidatos
do PDF**:

| Livro | Candidatos (PDF) | Legado (fichas) |
|---|---:|---:|
| Ameaças de Arton | 231 | **485** |
| Duelo de Dragões | 120 | **191** |
| Guia de NPCs | 57 | **99** |
| Deuses de Arton | 50 | **79** |
| A Libertação de Valkária | 39 | **88** |
| Coração de Rubi | 27 | **65** |
| Fim dos Tempos — Arco 1 | 20 | 29 |
| Fim dos Tempos — Arco 2 | 28 | 29 |
| Bestiário de Arton | 99 | 61 (candidatos > legado) |

Adaptar esses livros sem decisão prévia **duplica ~1.300 fichas** dentro de `Ameacas_T20`
(indexSize já em 2.110). Os únicos sem equivalente legado:

| Livro | Candidatos | Observação |
|---|---:|---|
| Tormenta 20 — Livro Básico | 34 atores / 431 total | base de regras; muita sobreposição com packs já existentes |
| Fúlgor dos Deuses (Compilado) | 13 | as edições 21–33 já estão publicadas — o compilado duplicaria |
| **Torre dos Pesadelos** | **2 atores / 23 total** | **sem colisão** |
| Heróis de Arton | 1 ator / 236 total | sem colisão |

## 5. Por que isso não é um trabalho de lote

O pipeline não é reprodutível a partir do PDF: dos 41 injetores, apenas 9 leem
`catalogo/materiais/**`. Cada edição adaptada é conteúdo **autorado** com fidelidade canônica —
atores com statblock conferido, itens com schema estrito, diários verbatim, tabelas sem lacuna —
mais validadores próprios e gate de tela. A Dragão Brasil #233 consumiu uma sessão inteira para
4 atores e 6 packs.

Extrapolando a partir do medido: **134 materiais não são um comando, são um programa** com ordem,
gate editorial de era e decisão de produto.

## 6. Decisão que depende do dono

**O acervo legado (68 materiais, 5.795 fichas em `Ameacas_T20`/`Itens_T20`…) é fonte de verdade
ou dívida técnica a substituir?**

- Se **fonte de verdade**: os livros sem equivalente (Torre dos Pesadelos, Heróis de Arton,
  Livro Básico) são os únicos a adaptar; o resto já está no módulo.
- Se **dívida a substituir**: as ondas migram livro a livro, com deprecação explícita dos packs
  legados equivalentes — o que exige mudança de spec (remoção de documentos publicados).

Sem essa resposta, começar pelos livros colide; começar pelas revistas não colide (são conteúdo
novo), mas são 112 edições e 69 delas exigem gate editorial de era artigo a artigo.
