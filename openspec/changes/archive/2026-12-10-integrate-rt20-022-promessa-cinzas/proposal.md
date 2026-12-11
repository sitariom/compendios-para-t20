# Proposal: Integração Canônica de Revista Tormenta 20 — Fúlgor dos Deuses #22 (Promessa de Cinzas)

## Contexto e Motivação
Segunda edição da campanha **Fúlgor dos Deuses** (`RT20-022`, Dezembro de 2025): nas Minas de Pedrassol, os heróis enfrentam **Slark (ND 1)**, **Slark Fullgori (ND 1)** e **Avatar da Promessa (ND 3)** empunhando a alabarda mágica **Promessa das Cinzas**.

## Escopo e Limites
- Packs sob `packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-22/`: `rt20-022-ameacas`, `rt20-022-armas`, `rt20-022-diarios`, `rt20-022-tabelas`, `rt20-022-macros`.

## Critérios de Sucesso
1. `npx openspec validate integrate-rt20-022-promessa-cinzas --strict` passa com 0 falhas.
2. `npm run validate:fullgor22`, `npm run audit`, `npm run avrl` e `catalogo-runner --material RT20-022 --blind-audit` passam com 0 erros.
