# Proposal: Integração Canônica de Duelo de Dragões (RT20-001 a RT20-020)

## Contexto e Motivação
**Duelo de Dragões** é a primeira grande campanha oficial da *Revista Tormenta 20* (`RT20-001` a `RT20-020`, 20 edições). Este trabalho integra todas as 20 edições em compêndios hierárquicos sob `packs/revistas/revista-tormenta-20/duelo-de-dragoes/edicao-01/` a `edicao-20/`, com extração verbatim dos PDFs, fichas completas de ameaças e perigos, diários de aventura, tabelas de rolagem e macros interativas.

## Escopo e Limites
- **Inclui**: 20 edições (`RT20-001` a `RT20-020`), cada uma com `rt20-0XX-ameacas`, `rt20-0XX-diarios`, `rt20-0XX-tabelas` e `rt20-0XX-macros` registrados em `module.json` e catalogados em `catalogo/catalogo.json`.
- **Não Inclui**: Placeholders visuais (`mystery-man.svg`) ou alteração destrutiva de documentos legados em `Ameacas_T20`.

## Critérios de Sucesso
1. `npx openspec validate integrate-duelo-de-dragoes-rt20-001-020 --strict` passa com 0 falhas.
2. `npm run audit`, `npm run avrl` e `npm run validate:duelo` concluem com 0 erros.
3. `catalogo-extract` e `catalogo-runner --blind-audit` para `RT20-001`..`RT20-020` concluem com 0 bloqueios.
