# Proposal: Integração Canônica de Tormenta 20 FAQ 1.2 (`PUB-FAQ-123`)

## Why
`Tormenta_20-faq-1.2-3.pdf` (Dúvidas Frequentes pelo Supremo Tribunal Regreiro, v1.2, 68 páginas) reúne as decisões oficiais e esclarecimentos de erratas por capítulo do Tormenta 20. Incluí-lo no catálogo hierárquico disponibiliza todas as decisões de regras diretamente dentro do Foundry VTT para consulta instantânea.

## What Changes
- Criar os packs `pub-faq-123-diarios` (`JournalEntry` com 10 páginas estruturadas por capítulo do livro básico + Apêndice) e `pub-faq-123-macros` (`Macro` buscador interativo v12–v14) sob `packs/publicacoes/faq-123/`.
- Registrar na hierarquia `Tormenta 20 — Livros & Aventuras` → `Tormenta 20 FAQ 1.2 (v3)` em `module.json` e `validate:pub:faq-123` em `package.json`.
- Validar 100% de rastreabilidade PDF (68 páginas) e DataModels Foundry v13+v14.
