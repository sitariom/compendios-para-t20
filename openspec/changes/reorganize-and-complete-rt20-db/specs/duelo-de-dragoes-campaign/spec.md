## ADDED Requirements

### Requirement: Authentic PDF-Grounded Duelo de Dragoes Compendia (Editions 1 to 20)
All twenty editions of *Revista Tormenta20 — Duelo de Dragões* (`RT20-001` through `RT20-020`) SHALL be stored under `packs/revistas/revista-tormenta-20/duelo-de-dragoes/edicao-01/`..`edicao-20/` and MUST contain only verified, PDF-grounded actors, items, spells, roll tables, journals, and macros matching `C:\Users\simoe\OneDrive\Documentos\t20\T20\Duelo_de_dragoes`, replacing any synthetic `ND 1`, placeholder `lynel.png` tokens, lowercase stubs, or `preco: 0 / 1d6` item stubs.

#### Scenario: Validating Duelo de Dragoes actors and items against PDF sources
- **GIVEN** the extracted layout/text data from all 20 PDFs (`RT20-001`..`RT20-020`) and reconciled legacy Duelo actors
- **WHEN** `npm run validate:duelo`, `npm run validate:fidelity`, `npm run validate:conformance`, and `npm run avrl` run
- **THEN** every threat statblock preserves real ND, PV, PM, Defesa (`base + des === value`), 34+ skills, atomic powers, valid 2MTT PNG tokens, and verbatim/grounded biographies with `Fonte:` footers
- **AND** every item has valid non-stub T20 fields (`preco`, `peso`, `alcance`, `dano`/`critico`, icons) matching the source PDF
