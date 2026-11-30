## ADDED Requirements

### Requirement: Coleção Arton — Encartes (`PUB-COLECAO-ARTON-ENCARTES`) em Compêndios Hierárquicos
Todos os artefatos de *Coleção Arton — Encartes* (16 páginas) SHALL residir sob `packs/publicacoes/colecao-arton-encartes/pub-col-arton-*`, incluindo os 4 atores legados revalidados de `Ameacas_T20` (*Shatrur*, *Orc do Rosnado*, *Soldado*, *Guardião*), os 11 preparados alquímicos do *Empório Purpúrea* migrados e deduplicados de `Itens_T20`, diário completo em 8 páginas e 3 tabelas de rolagem.

#### Scenario: Auditoria canônica de Coleção Arton — Encartes
- **GIVEN** os compêndios `pub-col-arton-*` e as 16 páginas extraídas de `Tormenta_20_JdA_Colecao_Arton_Encartes.pdf`
- **WHEN** `npm run validate:pub:colecao-arton-encartes`, `npm run ci:quality` e `catalogo-runner.js --material PUB-COLECAO-ARTON-ENCARTES --blind-audit` executam
- **THEN** 100% dos documentos passam nos DataModels Tormenta20 v13+v14 com 0 erros, 0 cópias residuais em `Ameacas_T20` ou `Itens_T20` e rastreabilidade PDF de 100%
