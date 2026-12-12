## ADDED Requirements

### Requirement: Complete Unified Fulgor dos Deuses Coverage (Editions 21 to 33)
All thirteen editions of *Revista Tormenta20 — Fúlgor dos Deuses* (`RT20-021` through `RT20-033`) SHALL preserve both verified actor/journal/table content and custom items/tokens (including `RT20-033`'s 13 items and 3 roll tables and `assets/tokens/` custom PNGs) under `packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-21/`..`edicao-33/`, passing every edition validator, sheet fidelity gate, spec conformance gate, and blind catalog audit.

#### Scenario: Validating Fulgor dos Deuses editions 21 through 33
- **GIVEN** all 13 PDFs in `C:\Users\simoe\OneDrive\Documentos\t20\T20\Fullgor_dos_Deuses` and their extracted `extracao.json` artifacts
- **WHEN** `validate:fullgor21` through `validate:fullgor33`, `validate:fidelity`, `validate:conformance`, and `catalogo:run --blind-audit` execute
- **THEN** every edition passes with 0 blocking errors, 0 orphaned tokens, and 100% catalog reconciliation
