# Proposal: Integração Canônica de Revista Tormenta 20 — Fúlgor dos Deuses #24 (O Jardim e o Tumor)

## Contexto e Motivação
Quarta edição da campanha **Fúlgor dos Deuses** (`RT20-024`, Fevereiro de 2026): em Flor-de-Luna, os heróis apoiam Madre Soravelle e enfrentam **Emissária Deturpada (ND 4)**, **Zumbis Fullgori (ND 1/2)** e **Criança do Solo Mudo (ND 1/2)**.

## Escopo e Limites
- Packs sob `packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-24/`: `rt20-024-ameacas`, `rt20-024-diarios`, `rt20-024-tabelas`, `rt20-024-macros`.

## Critérios de Sucesso
1. `npx openspec validate integrate-rt20-024-jardim-tumor --strict` passa com 0 falhas.
2. `npm run validate:fullgor24`, `npm run audit`, `npm run avrl` e `catalogo-runner --material RT20-024 --blind-audit` passam com 0 erros.
