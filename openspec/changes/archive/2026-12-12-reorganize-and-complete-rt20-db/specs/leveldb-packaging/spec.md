## ADDED Requirements

### Requirement: Zero-Padded Campaign Directories and Complete packFolders Coverage
Every Revista Tormenta 20 edition directory under `packs/revistas/revista-tormenta-20/<campanha>/` SHALL use two-digit zero-padded edition folders (`edicao-01` through `edicao-33`), every pack MUST reside under its true campaign (`RT20-001..020` under `duelo-de-dragoes/`, `RT20-021..033` under `fulgor-dos-deuses/`), and 100% of packs declared in `module.json.packs` MUST have both a non-empty LevelDB directory on disk and an explicit entry in `module.json.packFolders`.

#### Scenario: Auditing module.json and disk directories for coherence
- **GIVEN** the compacted LevelDB directories under `packs/` and the manifest `module.json`
- **WHEN** `npm run test:packs` and the hierarchy audit execute
- **THEN** 0 packs exist on disk without declaration in `module.json`, 0 empty pack directories exist, and 100% of declared packs are organized inside `module.json.packFolders`
- **AND** all Duelo de Dragões editions use `edicao-01`..`edicao-20` and Fúlgor dos Deuses editions use `edicao-21`..`edicao-33`

### Requirement: Non-Mutating Read-Only Pack Validation
All read-only audit, fidelity, conformance, and test scripts SHALL inspect LevelDB packs via isolated temporary copies rather than opening `packs/` directly in write/compact mode, preventing spurious `CURRENT`/`MANIFEST`/`LOG` churn during validation.

#### Scenario: Running validation suite without git churn in packs/
- **GIVEN** a clean git state under `packs/`
- **WHEN** `npm run audit`, `npm run validate:fidelity`, `npm run validate:conformance`, and `npm run test:packs` run
- **THEN** zero LevelDB files under `packs/` are modified or created
