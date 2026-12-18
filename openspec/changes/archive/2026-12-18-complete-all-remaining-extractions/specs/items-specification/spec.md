# Delta Spec: Complete Remaining Publication & Magazine Extractions

## ADDED Requirements

### Requirement: Complete Publication & Magazine Extraction Coverage
The module SHALL extract and persist all verifiable remaining Tormenta20 structured content across books (`PUB-*`), magazines (`DB-*`, `RT20-*`), including:
- `PUB-ATLAS-DE-ARTON` Regional Origins (`Item:poder` `origem`), `PUB-GUIA-DE-DEUSES-MENORES` Granted Powers (`Item:poder` `concedido`), `PUB-LIVRO-BASICO` Chapter 8 Magic Items & RollTables, `PUB-HEROIS-DE-ARTON` Specific Magic Items and Bases/Cômodos/Mobílias, and `PUB-AMEACAS-DE-ARTON` missing Equipment/Special Materials/Partners/Powers.
- Reclassified Tormenta20 `Dragão Brasil` editions (`DB-0158`, `DB-0163`, `DB-0165`, `DB-0167`, `DB-0197`, `DB-0203`) with full Journals, Items, and Actors.
- Extracted Powers, Distinções, Classes, Races, Spells, Equipment, Complex Hazards (`Actor:hazard`), Bases/Rooms (`Actor:bases`, `Item:comodo`, `Item:mobilia`), and salvageable RollTables across `PUB-*`, `DB-*`, and `RT20-*`.

#### Scenario: Conformance and Catalog Integrity After Full Extraction
- **GIVEN** all newly populated packs registered in `module.json`
- **WHEN** `npm run avrl`, `npm run validate:all`, unit tests, and `openspec validate complete-all-remaining-extractions` run
- **THEN** zero errors occur across schema, icon, spell/power classification, biography, and statblock fidelity gates.
