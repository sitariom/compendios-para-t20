# Proposal: Onda 1 de Adaptação — Edições Tormenta20 Selecionadas por Evidência

## Why

O intake colocou as 136 fontes em `EM_DIGESTAO` com digesto, extração por página e candidatos. O passo seguinte é **adaptar** — mas a varredura mostrou que o acervo não é homogêneo: das 136, **67 são Tormenta20** (marcadores `Defesa`+`fort/ref/von`, `Pontos de Vida`), **4 são Tormenta RPG/D20 3.5** (`CA`, `LB`, `For/Des`) e **65 são INDEFINIDO** (revistas de resenha/coluna, sem ficha). Converter uma ficha 3.5 para T20 seria invenção; converter resenha é impossível.

Até hoje a adaptação foi feita por scripts bespoke (38 `inject-db*`/`inject-fullgor*`), cada um reescrevendo do zero o mesmo encanamento. Isso não escala para as 52 edições Dragão Brasil T20 restantes.

## What Changes

- **Classificador de era** `scripts/era-classifier.js`: decide `T20` / `TORMENTA_RPG_3.5` / `INDEFINIDO` por marcadores textuais, com evidências contadas e páginas registradas; o intake grava `sistema_era` no catálogo e no `digest.md`. Só material `T20` entra na fila de adaptação.
- **Piloto completo DB-0210** (artigo *NPCs & Criaturas*, p. 68, Tormenta20): `Capanga` (ND ½) e `Lursh-Lyin Predador` (ND 1) como atores de `packs/revistas/dragao-brasil/edicao-210/db-0210-ameacas`, mais diário com a página verbatim em `db-0210-diarios`. Serve de molde para as demais edições T20.
- **Validador de edição** `scripts/validate-db210-compliance.js`: confere `_id` de 16 caracteres, `attributes.nd`, Defesa (`base + des = value`), PV, linhas de ataque verbatim do PDF, contrato de biografia de duas vozes, diário verbatim e registro dos packs no `module.json`.
- **Registro no catálogo**: `catalogo:init` reconhece os packs novos pelo prefixo e `catalogo-runner --material DB-0210` valida contra os DataModels v13/v14.

## Impact

- `module.json`: 126 → 128 packs (2 novos).
- `DB-0210` sai de `EM_DIGESTAO` para `VALIDADO` (Playwright pendente, pois o render ao vivo exige release).
- Nenhum pack existente é alterado; nenhum artefato legado é movido.
- As outras 51 edições T20 ficam na fila com a mesma receita (uma por vez, com auditoria).
