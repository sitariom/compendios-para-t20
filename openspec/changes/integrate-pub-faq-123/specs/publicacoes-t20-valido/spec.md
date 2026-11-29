# publicacoes-t20-valido Specification Delta

## ADDED Requirements

### Requirement: Tormenta 20 FAQ 1.2 (`PUB-FAQ-123`) em Compêndios Hierárquicos
Todas as respostas e esclarecimentos das 68 páginas de *Dúvidas Frequentes de Tormenta20 (v1.2)* SHALL residir em `packs/publicacoes/faq-123/pub-faq-123-diarios` (10 páginas organizadas por capítulo) acompanhadas de macro de busca rápida em `pub-faq-123-macros`.

#### Scenario: Auditoria canônica de PUB-FAQ-123
- **GIVEN** `Tormenta_20-faq-1.2-3.pdf` extraído integralmente (68 páginas)
- **WHEN** `npm run validate:pub:faq-123`, `npm run ci:quality` e `catalogo-runner.js --material PUB-FAQ-123 --blind-audit` executam
- **THEN** todos os documentos passam nos DataModels Tormenta20 v13+v14 com 0 erros e rastreabilidade PDF de 100%
