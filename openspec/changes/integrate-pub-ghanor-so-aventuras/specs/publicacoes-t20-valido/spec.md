## ADDED Requirements

### Requirement: A Lenda de Ghanor — Só Aventuras (`PUB-GHANOR-SO-AVENTURAS`) em Compêndios Hierárquicos
Todo o conteúdo jogável de *A Lenda de Ghanor — Só Aventuras* (115 páginas) SHALL residir sob `packs/publicacoes/ghanor-so-aventuras/pub-gha-av-*`, cobrindo 22 criaturas/NPCs e 5 perigos complexos em `pub-gha-av-ameacas`, armas/equipamentos/poderes em packs segregados por subtipo, diário completo de 6 capítulos e 3 tabelas de rolagem.

#### Scenario: Auditoria canônica de PUB-GHANOR-SO-AVENTURAS
- **GIVEN** os compêndios `pub-gha-av-*` e as 115 páginas extraídas de `Tormenta_20_JdA_compativel_A-Lenda-de-Ghanor-So-aventuras.pdf`
- **WHEN** `npm run validate:pub:ghanor-so-aventuras`, `npm run ci:quality` e `catalogo-runner.js --material PUB-GHANOR-SO-AVENTURAS --blind-audit` executam
- **THEN** 100% dos documentos passam nos DataModels Tormenta20 v13+v14 com 0 erros e rastreabilidade PDF de 100%
