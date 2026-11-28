# publicacoes-t20-valido Specification Delta

## ADDED Requirements

### Requirement: A Voz das Marés (`PUB-VOZ-DAS-MARES`) em Compêndios Hierárquicos
Todos os artefatos de *A Voz das Marés* (Kit Introdutório de Tormenta20) SHALL residir sob `packs/publicacoes/a-voz-das-mares/pub-voz-mares-*`, incluindo os 8 atores legados revalidados (com seus `_id`s preservados e cópias antigas removidas de `Ameacas_T20`), o perigo complexo *Sala de Mangue (ND 1)*, equipamentos/armas/consumíveis/tesouros, diário completo, 3 tabelas de rolagem e macro interativa.

#### Scenario: Auditoria canônica de A Voz das Marés
- **GIVEN** os compêndios `pub-voz-mares-*` e as 20 páginas extraídas de `Tormenta_20_JdA_A_Voz_das_Mares.pdf`
- **WHEN** `npm run validate:pub:voz-mares`, `npm run ci:quality` e `catalogo-runner.js --material PUB-VOZ-DAS-MARES --blind-audit` executam
- **THEN** 100% dos documentos passam nos DataModels Tormenta20 v13 e v14 com 0 erros e 0 cópias remanescentes em `Ameacas_T20`
