# leveldb-packaging Specification

## Purpose
The leveldb-packaging capability defines the authoritative specification and quality contracts governing data persistence, ClassicLevel (LevelDB) database architectures, embedded subdocument hierarchies, audit gates, and CI/CD release compilation in the compendios-para-t20 repository.

## Requirements

### Requirement: ClassicLevel Key Hierarchy and Namespace Segregation
All compendium packs declared in `module.json` — both the 6 legacy root packs and hierarchical packs under `packFolders` — SHALL store documents in ClassicLevel databases adhering strictly to Foundry VTT LevelDB namespaces (`!actors!`, `!items!`, `!macros!`, `!tables!`, `!journal!`, `!playlists!`, `!folders!`).

#### Scenario: Inspecting root document keys in LevelDB
- **GIVEN** any compendium pack declared in `module.json` opened with ClassicLevel
- **WHEN** keys are enumerated via iterator
- **THEN** every root document key starts with the pack's designated namespace
- **AND** contains exactly one unique 16-character alphanumeric identifier

### Requirement: Embedded Subdocument Storage Hierarchy
Subdocuments belonging to actors, items, journals, and tables SHALL be stored under dedicated composite keys reflecting their document parentage:
- Items in Actors: `!actors.items!${actorId}.${itemId}`
- Effects in Embedded Items: `!actors.items.effects!${actorId}.${itemId}.${effectId}`
- Effects on Actors: `!actors.effects!${actorId}.${effectId}`
- Effects on Items: `!items.effects!${itemId}.${effectId}`
- Pages in Journals: `!journal.pages!${journalId}.${pageId}`
- Results in Tables: `!tables.results!${tableId}.${resultId}`

#### Scenario: Loading embedded weapon and active effect from threat
- **GIVEN** a threat actor with a natural weapon and aura effect
- **WHEN** the actor is retrieved from `Ameacas_T20`
- **THEN** the weapon is addressable at `!actors.items!${actorId}.${itemId}`
- **AND** the effect is addressable at `!actors.items.effects!${actorId}.${itemId}.${effectId}`
- **AND** deleting or updating the actor synchronizes all associated subdocuments

### Requirement: Zero-Tolerance Integrity Audit Gate
Before any release or merge to `main`, all compendium packs declared in `module.json` SHALL pass `npm run audit` (`scripts/audit.js`) with zero errors: 0 JSON errors, 0 missing `_id`, 0 orphan folders, 0 broken subdocuments, and 0 v13/v14 DataModel violations.

#### Scenario: Running compendium audit before release
- **GIVEN** modified LevelDB packs declared in `module.json`
- **WHEN** `node scripts/audit.js` executes
- **THEN** every pack reports 0 JSON errors, 0 missing IDs, 0 orphan folders, and 0 schema violations
- **AND** the script exits with code 0

### Requirement: Safe Source Tree Unpacking and Packaging
Developers and agents SHALL use `scripts/unpack.js` to deconstruct LevelDB packs into human-readable JSON files in `src/packs/` (preserving `_embedded` subdocument arrays and `_folders.json`), and `scripts/pack.js` to compile JSON source trees back into pristine LevelDB binary databases.

#### Scenario: Round-trip unpacking and packing of a compendium
- **GIVEN** a compendium pack in `packs/`
- **WHEN** `node scripts/unpack.js <PackName>` and then `node scripts/pack.js <PackName>` are executed
- **THEN** all documents, folders, and embedded subdocuments are preserved without data loss
- **AND** the resulting LevelDB database passes `scripts/audit.js`

### Requirement: Continuous Multi-Tier Validation and Remediation Loop
Prior to compiling release packages or committing database changes, the complete multi-tier Audit, Validation, and Remediation Loop (AVRL) defined in `audit-validation-remediation-loop` SHALL be executed. Releases SHALL require 100% success across structural audit (`npm run audit`), menace sheet DataModel fidelity (`npm run validate:fidelity`), and all applicable edition compliance suites (`npm run validate:db*`). Any discovered defects MUST be corrected through canonical remediation tooling followed by mandatory re-validation.

#### Scenario: Full multi-tier release validation gate
- **GIVEN** compendiums prepared for release packaging
- **WHEN** the validation pipeline runs `npm run audit`, `npm run validate:fidelity`, and edition validators
- **THEN** all suites exit with code 0 and zero detected defects
- **AND** only then is `npm run zip` or release distribution authorized

### Requirement: Lean Release Packaging Excluding Catalog Metadata
The `npm run zip` script and `.github/workflows/main.yml` release packaging SHALL exclude `catalogo/`, `openspec/`, `.pi/`, `src/`, `.codegraph/`, `.engram/`, and `referencias_criacao_itens_atores_t20/` from `module.zip` so Foundry VTT module downloads contain only runtime assets, packs, and `module.json`.

#### Scenario: Building release zip archive
- **GIVEN** the repository contains `catalogo/` tracking artifacts and `openspec/` documentation
- **WHEN** the release zip command executes
- **THEN** `module.zip` contains `module.json`, `packs/`, `assets/`, and runtime scripts/README
- **AND** excludes `catalogo/`, `openspec/`, `.pi/`, and `src/`
