# publicacoes-t20-valido Delta

## ADDED Requirements

### Requirement: Full Publication Coverage Beyond Single-Document Existence
Every `PUB-*` publication with extracted statblocks, equipment tables, prose magic items, broken roll tables, or bullet-formatted powers SHALL persist those documents into its segregated `pub-*` LevelDB packs and register any newly created packs in `module.json`.

#### Scenario: Processing all pending publication extractions
- **GIVEN** `PUB-*` publications with unextracted actors, 2-column equipment items, prose magic items, broken roll tables, or powers
- **WHEN** the publication runners execute with `--apply`
- **THEN** missing documents are created in `pub-*` packs without duplicating existing entries
- **AND** `npm run avrl` and `npm run validate:all` pass with 0 errors
