# dragao-brasil-t20 Specification

## Purpose

Define os requisitos normativos para auditoria, extração e publicação completa de todas as edições *Dragão Brasil* compatíveis com Tormenta20 (`DB-0112` a `DB-0233`) em compêndios hierárquicos sob `packs/revistas/dragao-brasil/`.

## Requirements

### Requirement: Complete Dragao Brasil T20 Auditing, Extraction, and Publication
All 122 *Dragão Brasil* editions (`DB-0112` through `DB-0233`) SHALL be audited for T20 content without false-negative exclusions, and every T20-compatible edition MUST publish its verified compendia under `packs/revistas/dragao-brasil/edicao-NNN/` with zero pending verdicts.

#### Scenario: Verifying Dragao Brasil T20 editions have zero pending verdicts
- **GIVEN** the extracted text/layout of all Dragão Brasil PDFs classified as T20-compatible
- **WHEN** `npm run vereditos -- --check`, `npm run validate:fidelity`, `npm run validate:conformance`, and `npm run catalogo:run -- --blind-audit` execute
- **THEN** every T20 Dragão Brasil edition has `pendentes === 0` across actors, items, journals, tables, and macros, and all `validate:db*` suites pass with 0 errors
