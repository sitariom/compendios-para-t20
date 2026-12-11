# Proposal: Integração Canônica de Revista Tormenta 20 — Fúlgor dos Deuses #21 (A Cripta de Keenn)

## Contexto e Motivação
Primeira edição da campanha **Fúlgor dos Deuses** (`RT20-021`, Novembro de 2025): os heróis são contratados por **Thalgrimm Sangue de Ferro** para investigar uma antiga cripta de Keenn e enfrentar **Gorlogg do Rancor (ND 1)**, **Cicatriz de Keenn (ND 1/2)**, **Guardião das Cinzas (ND 1/2)**, **Protetor de Keenn (ND 1)** e **Protetor Fullgori (ND 2)**.

## Escopo e Limites
- Packs sob `packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-21/`: `rt20-021-ameacas`, `rt20-021-diarios`, `rt20-021-tabelas`, `rt20-021-macros`.

## Critérios de Sucesso
1. `npx openspec validate integrate-rt20-021-cripta-keenn --strict` passa com 0 falhas.
2. `npm run validate:fullgor21`, `npm run audit`, `npm run avrl` e `catalogo-runner --material RT20-021 --blind-audit` passam com 0 erros.
