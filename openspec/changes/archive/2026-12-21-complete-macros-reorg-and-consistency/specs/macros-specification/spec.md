## ADDED Requirements

### Requirement: Hierarchical Publication and Edition Macro Coverage
Hierarchical compendium macro packs (`pub-*-macros`, `rt20-*-macros`, `db-*-macros`) SHALL provide Foundry VTT `script` macros with valid 16-character alphanumeric `_id`s, verified `core` or `local_assets` icons, defensive target/pack guards, and full registration in both `module.json.packs` and `module.json.packFolders`.

#### Scenario: Auditing hierarchical macro pack integrity
- **GIVEN** a publication or edition compendium macro pack registered in `module.json`
- **WHEN** `npm run audit`, `npm run test:packs`, and `npm run validate:conformance` execute
- **THEN** every macro has `type === "script"`, non-empty async-safe `command`, verified `img`, and valid pack registration with 0 errors
