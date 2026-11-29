## ADDED Requirements

### Requirement: Encartes Mundos dos Deuses (`PUB-ENCARTES-MUNDOS-DOS-DEUSES`) em Compêndios Hierárquicos
Todo o compêndio planar das 42 páginas de *Encartes Mundos dos Deuses* SHALL residir sob `packs/publicacoes/encartes-mundos-deuses/pub-enc-deuses-*`, organizado em `pub-enc-deuses-diarios` (21 páginas para Símbolos Sagrados + 20 Mundos Divinos) e `pub-enc-deuses-tabelas` (`1d20` de mundos divinos).

#### Scenario: Auditoria canônica de Encartes Mundos dos Deuses
- **GIVEN** os compêndios `pub-enc-deuses-*` e as 42 páginas extraídas de `Tormenta_20_JdA_Encartes_Mundos_dos_Deuses - Digital.pdf`
- **WHEN** `npm run validate:pub:encartes-mundos-deuses`, `npm run ci:quality` e `catalogo-runner.js --material PUB-ENCARTES-MUNDOS-DOS-DEUSES --blind-audit` executam
- **THEN** 100% dos documentos passam nos DataModels Tormenta20 v13+v14 com 0 erros e rastreabilidade PDF de 100%
