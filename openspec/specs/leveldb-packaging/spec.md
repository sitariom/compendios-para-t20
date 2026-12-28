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

### Requirement: Embedded Subdocument Keys for Actors and Items
Subdocuments of actors and items SHALL be stored under dedicated composite keys reflecting their document parentage: `!actors.items!${actorId}.${itemId}`, `!actors.items.effects!${actorId}.${itemId}.${effectId}`, `!actors.effects!${actorId}.${effectId}`, and `!items.effects!${itemId}.${effectId}`.

#### Scenario: Loading embedded weapon and active effect from threat
- **GIVEN** a threat actor with a natural weapon and aura effect
- **WHEN** the actor is retrieved from `Ameacas_T20`
- **THEN** the weapon is addressable at `!actors.items!${actorId}.${itemId}`
- **AND** the effect is addressable at `!actors.items.effects!${actorId}.${itemId}.${effectId}`
- **AND** deleting or updating the actor synchronizes all associated subdocuments

### Requirement: Embedded Subdocument Keys for Journals and Tables
Journal pages and roll table results SHALL be stored under dedicated composite keys reflecting their document parentage: `!journal.pages!${journalId}.${pageId}` for pages and `!tables.results!${tableId}.${resultId}` for results.

#### Scenario: Addressing a journal page and a table result by parent key
- **GIVEN** a journal with three pages and a roll table with ten results
- **WHEN** their keys are enumerated in the ClassicLevel database
- **THEN** each page key is `!journal.pages!${journalId}.${pageId}` and each result key is `!tables.results!${tableId}.${resultId}`
- **AND** no page or result is stored inline in its parent document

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

### Requirement: Mandatory Validation Loop Before Release Packaging
Before compiling release packages or committing database changes, the complete multi-tier Audit, Validation, and Remediation Loop (AVRL) defined in `audit-validation-remediation-loop` SHALL be executed. A release MUST require 100% success across structural audit (`npm run audit`), menace sheet DataModel fidelity (`npm run validate:fidelity`), and all applicable edition compliance suites (`npm run validate:db*`).

#### Scenario: Full multi-tier release validation gate
- **GIVEN** compendiums prepared for release packaging
- **WHEN** the validation pipeline runs `npm run audit`, `npm run validate:fidelity`, and edition validators
- **THEN** all suites exit with code 0 and zero detected defects
- **AND** only then is `npm run zip` or release distribution authorized

### Requirement: Canonical Remediation Before Re-Validation
Any defect surfaced by the AVRL MUST be corrected through the canonical remediation tooling and re-validated, so no release artefact is published while a known defect remains open.

#### Scenario: Defect blocks packaging until re-validated
- **GIVEN** a defect detected by an AVRL layer during release preparation
- **WHEN** the remediation tooling applies the canonical fix
- **THEN** the affected validation layer is re-executed and reports zero defects
- **AND** packaging proceeds only after that re-validation passes

### Requirement: Lean Release Packaging Excluding Catalog Metadata
The `npm run zip` script and `.github/workflows/main.yml` release packaging SHALL exclude `catalogo/`, `openspec/`, `.pi/`, `src/`, `.codegraph/`, `.engram/`, and `referencias_criacao_itens_atores_t20/` from `module.zip` so Foundry VTT module downloads contain only runtime assets, packs, and `module.json`.

#### Scenario: Building release zip archive
- **GIVEN** the repository contains `catalogo/` tracking artifacts and `openspec/` documentation
- **WHEN** the release zip command executes
- **THEN** `module.zip` contains `module.json`, `packs/`, `assets/`, and runtime scripts/README
- **AND** excludes `catalogo/`, `openspec/`, `.pi/`, and `src/`

### Requirement: Zero-Padded Campaign Directories and Complete packFolders Coverage
Every Revista Tormenta 20 edition directory under `packs/revistas/revista-tormenta-20/<campanha>/` SHALL use two-digit zero-padded edition folders (`edicao-01` through `edicao-33`), every pack MUST reside under its true campaign (`RT20-001..020` under `duelo-de-dragoes/`, `RT20-021..033` under `fulgor-dos-deuses/`), and 100% of packs declared in `module.json.packs` MUST have both a non-empty LevelDB directory on disk and an explicit entry in `module.json.packFolders`.

#### Scenario: Auditing module.json and disk directories for coherence
- **GIVEN** the compacted LevelDB directories under `packs/` and the manifest `module.json`
- **WHEN** `npm run test:packs` and the hierarchy audit execute
- **THEN** 0 packs exist on disk without declaration in `module.json`, 0 empty pack directories exist, and 100% of declared packs are organized inside `module.json.packFolders`
- **AND** all Duelo de Dragões editions use `edicao-01`..`edicao-20` and Fúlgor dos Deuses editions use `edicao-21`..`edicao-33`

### Requirement: Non-Mutating Read-Only Pack Validation
All read-only audit, fidelity, conformance, utility (`stats`, `search`, `diff-pack-content`, `audit-pack-churn`, `unpack`), and test scripts SHALL inspect LevelDB packs via isolated temporary copies using `withReadOnlyPack()` from `scripts/pack-discovery.js` rather than opening `packs/` directly in write/compact mode, preventing spurious `CURRENT`/`MANIFEST`/`LOG` churn during validation.

#### Scenario: Running validation suite without git churn in packs/
- **GIVEN** a clean git state under `packs/`
- **WHEN** `npm run audit`, `npm run validate:fidelity`, `npm run validate:conformance`, and `npm run test:packs` run
- **THEN** zero LevelDB files under `packs/` are modified or created

### Requirement: Hierarchical Compendium Folders (!folders!)
`scripts/lib/v3-pack-writer.js` SHALL support deterministic `!folders!` creation via `entry.folderPath` or `spec.folderResolver`. Folder IDs MUST be 16-character alphanumeric identifiers derived from `detId("${materialId}:folder:${packName}:${cacheKey}")`. Actors compendiums with multiple actor classes SHALL organize entries into `Atores`, `Perigos`, and `Perigos Complexos` with `ND <x>` subfolders (`Sem ND` when unranked). Powers compendiums with multiple subtypes SHALL organize items by `tipo → subtipo → (raça|classe|subgrupo)`, and Spells compendiums SHALL organize spells by `Círculo → Escola` (`1º Círculo`..`5º Círculo` × 8 schools).

#### Scenario: Rebuilding a pack with folderPath produces deterministic folder hierarchy
- **GIVEN** a material spec defining `folderPath` arrays or `folderResolver`
- **WHEN** `buildAndWriteMaterial()` runs twice
- **THEN** every `!folders!` document keeps an identical 16-character `_id`
- **AND** `scripts/audit.js` reports 0 orphan folders and 0 invalid folder IDs

### Requirement: Maximum Compendium Folder Depth (`CONST.FOLDER_MAX_DEPTH = 3`, Gate D21)
Foundry VTT v12/v13 silently hides compendium folders deeper than **3 levels** from the Compendium directory tree (items remain findable only in global sidebar search). `scripts/lib/v3-pack-writer.js` SHALL throw on any `folderPath.length > 3`, and Gate D21 (`checkV3FolderMaxDepthAndAttackRolls`) SHALL fail on any `!folders!` node with depth > 3 across all v3 publication packs.

#### Scenario: Rejecting depth-4 folders across all packs
- **GIVEN** a synthetic pack with `Geral → Geral → Devoções → Deuses Maiores` (depth 4)
- **WHEN** `checkV3FolderMaxDepthAndAttackRolls()` or `ensureFolderPath()` executes
- **THEN** the build/gate fails with an explicit `CONST.FOLDER_MAX_DEPTH=3` error
- **AND** flattening to `Geral → Devoções → Deuses Maiores` (depth 3) passes with 0 errors
