# Proposal: Integração Canônica de Revista Tormenta 20 — Fúlgor dos Deuses #23 (Glória à Humanidade)

## Contexto e Motivação
Terceira edição da campanha **Fúlgor dos Deuses** (`RT20-023`, Janeiro de 2026): na cidade mestiça de Izmorra, os heróis enfrentam o Templo da Pureza Divina e seus horrores: **Carvarel Enfraquecido (ND 1)**, **Carvarel Fullgori (ND 2)**, **Cultista da Pureza Divina (ND 1/2)**, **Espião Purista (ND 1)**, **Acólito da Pureza Divina (ND 2, 4 magias)** e **Ídolo Fullgori (ND 1)**.

## Escopo e Limites
- Packs sob `packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-23/`: `rt20-023-ameacas`, `rt20-023-diarios`, `rt20-023-tabelas`, `rt20-023-macros`.

## Critérios de Sucesso
1. `npx openspec validate integrate-rt20-023-gloria-humanidade --strict` passa com 0 falhas.
2. `npm run validate:fullgor23`, `npm run audit`, `npm run avrl` e `catalogo-runner --material RT20-023 --blind-audit` passam com 0 erros.
