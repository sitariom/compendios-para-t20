# audit-validation-remediation-loop Specification

## Purpose
The audit-validation-remediation-loop capability defines the authoritative specification, operational protocols, and quality contracts governing the continuous Audit, Validation, and Remediation Loop (AVRL) for all Foundry VTT compendiums, actors, items, journals, tables, and scripts in the compendios-para-t20 repository.

## Requirements

### Requirement: Zero-Tolerance Database Structural Audit Gate
All 6 compendium packs (`Ameacas_T20`, `Itens_T20`, `Macros_T20`, `Tabelas_T20`, `Diarios_T20`, `Playlist_T20`) SHALL pass the automated structural audit suite `npm run audit` (`scripts/audit.js`) with zero errors prior to any branch merge or release generation.

#### Scenario: Running structural database audit
- **GIVEN** compendium databases stored in `packs/`
- **WHEN** `npm run audit` (or `node scripts/audit.js`) executes
- **THEN** all 6 packs report 0 JSON serialization errors
- **AND** 0 documents are missing an `_id`
- **AND** 0 documents reference orphan or nonexistent folders
- **AND** all subdocument keys correspond to valid parent documents
- **AND** the process exits with status code 0

### Requirement: Audit Coverage of Records and Identifiers
The audit MUST verify that every record parses cleanly as JSON, possesses a valid 16-character alphanumeric `_id`, and belongs to an existing non-orphan folder.

#### Scenario: Audit inspects record parsing, identifiers and folders
- **GIVEN** a pack holding a malformed record, a document with a short `_id` and a document pointing at a deleted folder
- **WHEN** `npm run audit` executes
- **THEN** each of the three defects is reported with its document
- **AND** the process exits non-zero until all of them are corrected

### Requirement: Audit Coverage of Namespaces, Subdocument Keys and Images
The audit MUST verify that every record adheres to canonical ClassicLevel root namespaces (`!actors!`, `!items!`, `!macros!`, `!tables!`, `!journal!`, `!playlists!`, `!folders!`) and maintains intact composite keys for embedded subdocuments (`!actors.items!`, `!actors.items.effects!`, `!journal.pages!`, `!tables.results!`). Image sources MUST be inventoried and unbundled local dependencies flagged.

#### Scenario: Audit inspects namespaces, subdocument keys and image sources
- **GIVEN** a pack containing a document under a wrong namespace, an orphan composite key and a local image outside the bundle
- **WHEN** `npm run audit` executes
- **THEN** the namespace violation, the orphan composite key and the unbundled image dependency are each reported
- **AND** the process exits non-zero until all three are corrected

### Requirement: Threat Sheet DataModel Fidelity Suite
All Actor documents in `packs/Ameacas_T20` SHALL pass the automated deep fidelity suite `npm run validate:fidelity` (`scripts/validate-threat-sheet-fidelity.js`) with 100% approval, enforcing strict compatibility with the Tormenta20 Foundry VTT DataModel (`actor-npc.mjs`, `WeaponData`, `SpellData`).

#### Scenario: Validating threat sheet DataModel fidelity
- **GIVEN** threat actors in `packs/Ameacas_T20`
- **WHEN** `npm run validate:fidelity` executes
- **THEN** missile attacks are strictly verified as `proposito: 'disparo'` or `'arremesso'`
- **AND** defense calculations are verified against `defesa.base + @des === defesa.value`
- **AND** skill values and training statuses match official statblocks
- **AND** resistance descriptions are verified as non-empty verbatim text
- **AND** atomic power separation and individual spell items are validated
- **AND** prototype tokens are verified as valid 2-Minute Tabletop PNG paths
- **AND** 0 errors are found across all audited actors

### Requirement: Attack Purpose and Defense Base Fidelity
Attacks with missile or projectile weapons (Besta, Arco, Pistola, Espinhos) MUST define `system.proposito: "disparo"` and `system.tipo: "disparo"`, and thrown attacks MUST define `system.proposito: "arremesso"`, ensuring `i.ranged === true` and correct rendering on the threat combat sheet. Defense base MUST equal `defesa_ficha - destreza` to prevent duplicate Dexterity addition.

#### Scenario: Verifying missile and thrown attack purposes
- **GIVEN** threat actors carrying missile and thrown weapons in `packs/Ameacas_T20`
- **WHEN** `npm run validate:fidelity` executes
- **THEN** missile attacks are strictly verified as `proposito: 'disparo'` or `'arremesso'`
- **AND** defense calculations are verified against `defesa.base + @des === defesa.value`

### Requirement: Skills, Resistances, Atomic Powers and Token Fidelity
All 34 skills MUST be present with `.value` reflecting the official statblock bonus and `.outros` storing the derived difference. Resistances MUST feature verbatim text in `system.detalhes.resistencias` alongside boolean flags in `system.tracos.resistencias`. Special abilities MUST be atomic items, spellcasters MUST have individual `magia` items, and prototype tokens MUST exclusively use 2-Minute Tabletop assets.

#### Scenario: Verifying skills, resistances, powers and tokens
- **GIVEN** threat actors in `packs/Ameacas_T20`
- **WHEN** `npm run validate:fidelity` executes
- **THEN** skill values and training statuses match official statblocks
- **AND** resistance descriptions are verified as non-empty verbatim text
- **AND** atomic power separation and individual spell items are validated
- **AND** prototype tokens are verified as valid 2-Minute Tabletop PNG paths
- **AND** 0 errors are found across all audited actors

### Requirement: Edition-Specific Canonical Compliance Verification
Whenever materials from official Tormenta20 publications or Dragão Brasil editions (e.g. DB #227 through #232) are added or modified, they SHALL pass their respective dedicated compliance validator (`node scripts/validate-db<NUM>-compliance.js`), which MUST cross-check every published actor, item, journal page, and roll table against the primary source material.

#### Scenario: Running the edition compliance suite
- **GIVEN** changes introduced to compendiums or injection scripts
- **WHEN** the edition-specific validation script for the touched edition executes
- **THEN** ND, role, size, attributes, PV, PM, defense, speeds and the full 34 skills are asserted per actor
- **AND** attack roll formulas, damage types, special abilities, spell DC and journal subdocuments are asserted
- **AND** every assertion completes successfully with 0 errors

### Requirement: Regression Execution of Certified Editions
Past compliance suites SHALL be executed as regression tests to prevent schema degradation of editions already certified.

#### Scenario: Running regression and edition compliance suites
- **GIVEN** changes introduced to compendiums or injection scripts
- **WHEN** edition-specific validation scripts (`validate-db227` through `validate-db232`) execute
- **THEN** all published threats, items, powers, journals, and tables are validated against their canonical definitions
- **AND** every assertion completes successfully with 0 errors
- **AND** no regression in previously certified editions is introduced

### Requirement: Automated Remediation and Correction Cycle
When any phase of the audit or validation loop detects an error, anomaly, or schema non-compliance, the developer or agent SHALL execute the structured remediation protocol with the dedicated tooling before repeating the audit. Re-validation MUST be performed after every remediation until 100% compliance is certified.

#### Scenario: Executing the remediation and revalidation cycle
- **GIVEN** an audit or validation finding identifying an invalid property, unmapped icon, or missing subdocument
- **WHEN** the appropriate rebuilder or remediation script is executed (`scripts/create-entry.js` and `scripts/icon-resolver.js` for icon harmonization and entity construction, `inject-db<NUM>-*.js` or `rebuild-*.js` for atomic updates)
- **THEN** the defect is surgically corrected in the LevelDB database or source files
- **AND** `npm run audit` and `npm run validate:fidelity` are re-executed
- **AND** the suite transitions to 100% passing state before any commit or release packaging

### Requirement: Working Tree Hygiene for Ephemeral LevelDB Artifacts
The remediation protocol SHALL include working tree hygiene routines to discard ephemeral LevelDB lock or compaction artifacts (`git checkout -- packs/` and `git clean -fd packs/`) when no substantive data mutation occurred.

#### Scenario: Discarding lock and compaction noise
- **GIVEN** an audit run that leaves only LevelDB lock or compaction artifacts in `packs/`
- **WHEN** the working tree hygiene routines execute
- **THEN** `packs/` returns to its committed state with no substantive data mutation
- **AND** the audit is re-executed to confirm the result

### Requirement: CodeGraph AST Knowledge Graph Synchronization
All scripts involved in the audit, validation, remediation, packing, unpacking, and injection processes SHALL be indexed in the CodeGraph semantic AST knowledge graph (`.codegraph/codegraph.db`). After any addition, refactoring, or modification of JavaScript scripts in `scripts/`, `codegraph sync` SHALL be executed to update file nodes, functions, constants, and dependency call edges.

#### Scenario: Synchronizing CodeGraph after script updates
- **GIVEN** modified or newly created automation or validation scripts in `scripts/`
- **WHEN** `npx codegraph sync` executes
- **THEN** the AST database in `.codegraph/` is updated with fresh nodes and call relationships
- **AND** `npx codegraph status` reports the index as up to date
- **AND** subsequent queries over validation functions return accurate source line references

### Requirement: CodeGraph Query Readiness
The CodeGraph database MUST be maintained clean and ready for semantic exploration (`codegraph explore`, `codegraph query`) by all sub-agents.

#### Scenario: Exploring the graph after a sync
- **GIVEN** a synchronized CodeGraph database
- **WHEN** a sub-agent issues `codegraph explore` or `codegraph query`
- **THEN** validation functions resolve to current source line references
- **AND** no stale node survives from a deleted or renamed script

### Requirement: Iterative Multi-Pass Auto-Remediation Loop

The AVRL pipeline SHALL support multi-pass iterative execution (`scripts/avrl-runner.js`, `npm run avrl`) repeating audit and remediation passes until 100% convergence is attained (0 errors and 0 pending fixes) or maxRetries is reached.

#### Scenario: Running multi-pass auto-remediation loop
- **GIVEN** compendiums with pending entity additions or potential schema discrepancies
- **WHEN** `npm run avrl` executes across multiple iterations
- **THEN** each pass applies automated remediations to detected anomalies
- **AND** re-audits the database until 0 errors remain
- **AND** terminates successfully upon full convergence

### Requirement: Lifecycle Hooks Before Persistence

Entity generation tooling SHALL invoke automated lifecycle hooks upon creation of any Actor, Item, Journal, Table, or Macro prior to persistence. These hooks MUST inspect and enforce valid 2-Minute Tabletop token textures, dynamic defense base (`base = value - des`), 34 skills, ActiveEffects for numeric modifiers, weapon purposes, and LevelDB composite keys.

#### Scenario: Hook blocks a tokenless or miscalculated entity
- **GIVEN** a generated Actor without a 2-Minute Tabletop token or with `defesa.base` unequal to `value - des`
- **WHEN** the creation hook runs before persistence
- **THEN** the entity is corrected or rejected before it reaches LevelDB
- **AND** the 34 skills, ActiveEffects and composite keys are verified in the same pass

### Requirement: Power-to-Spell Reclassification Hook

The remediation loop SHALL include a `poder→magia` classification hook driven by `scripts/spell-library.js`: when a `poder` name matches a canonical spell, AVRL rebuilds it as `magia` with the canonical schema, counts one correction and re-enters the loop until convergence. The conformance gate (`npm run validate:conformance`) is mandatory in `ci:quality` and in `validate:all`.

#### Scenario: AVRL converges after reclassifying a spell

- **GIVEN** a publication with four `poder` items named after canonical spells
- **WHEN** `npm run avrl` runs
- **THEN** iteration #1 reclassifies them to `magia` and counts four corrections
- **AND** iteration #2 reports zero anomalies

### Requirement: Schema Fidelity Scope for Embedded Items

Every Actor-embedded `magia`, `poder`, `arma`, and `consumivel` created or adapted in the repository (`gq8*`, `fld*`, `STRICT_ACTOR_IDS`, and monitored editions) SHALL conform to the Tormenta20 DataModel (`module/dataModel/item/`, `CONFIG.T20`) and the canonical guides in `referencias_criacao_itens_atores_t20/`. Items of a monitored publication SHALL additionally satisfy the magia/poder classification gate.

#### Scenario: Embedded item outside the DataModel is reported
- **GIVEN** an embedded `poder` whose fields do not match `module/dataModel/item/`
- **WHEN** `npm run validate:conformance` runs
- **THEN** the item is reported with the offending field
- **AND** the publication cannot be promoted to `PUBLICADO`

### Requirement: Roll Type and Damage Type Conventions

`RollData.type` MUST be one of `ataque`, `dano` or `formula`, and healing MUST be expressed as `type: "dano"` with damage type `curapv` (never `type: "cura"`). Damage types MUST use `CONFIG.T20` keys without accents (`perfuracao`, `acido`, `essencia`, `psiquico`).

#### Scenario: Legacy roll type and accented damage type
- **GIVEN** an item or embedded sub-item with `type: "cura"` and damage type `perfuração`
- **WHEN** the AVRL hook or `create-entry.js` runs
- **THEN** it rewrites the roll to `type: "dano"` with `curapv` / `perfuracao`

### Requirement: Enum Conventions for Activation, Range and Duration

`duracao.units` MUST be one of `inst`, `scene`, `turn`, `round`, `sust`, `minute`, `hour`, `day`, `month`, `year`, `perm`, `special`; `alcance` and `range.units` MUST be one of `none`, `self`, `touch`, `short`, `medium`, `long`, `spec`, `any`, `m`, `km`; and `ativacao.execucao` MUST be one of `passive`, `action`, `move`, `full`, `reaction`, `free`, `minute`, `hour`, `day`, `special`.

#### Scenario: Portuguese enum values are normalized
- **GIVEN** an item with `execucao: "padrao"`, `alcance: "médio"` or `duracao.units: "rodadas"`
- **WHEN** the AVRL hook or `create-entry.js` runs
- **THEN** it normalizes `execucao: "action"`, `alcance: "medium"` and `duracao.units: "round"`

### Requirement: Power Type and Weapon Equipped Conventions

`poder.system.tipo` MUST be a valid `T20.powerType` key (never `"poder"`), and `arma.system.equipado` MUST be numeric (`0 | 1 | 2`).

#### Scenario: Power type and weapon equipped values are canonical
- **GIVEN** a `poder` whose `system.tipo` is `"poder"` and an `arma` whose `system.equipado` is a string
- **WHEN** the AVRL hook or `create-entry.js` runs
- **THEN** `system.tipo` is rewritten to a valid `T20.powerType` key
- **AND** `system.equipado` is rewritten to a numeric `0`, `1` or `2`

### Requirement: Gates D12–D14 (Pack Prefix Sync, Base Items, RollTable Ranges) and Full-PDF Parity Audit
`scripts/validate-spec-conformance.js` SHALL enforce:
- **Gate D12 (`checkV3PackPrefixSync`)**: every pack under `packs/publicacoes/` resolves cleanly via `materialIdFromPackName()` to a single canonical `PUB-*` ID per directory slug without mixing prefixes.
- **Gate D13 (`checkV3BaseItems`)**: every `Item:comodo` and `Item:mobilia` has `preco >= 0`, boolean `residentes`, and zero `transfer: true` ActiveEffects.
- **Gate D14 (`checkV3RollTableIntegrity`)**: every `RollTable` with a dice formula `NdM` covers the complete integer span `N..N*M` with zero gaps or overlapping ranges.

Additionally, before any `PUB-*` release is approved, an exhaustive **Full-PDF Parity Audit** SHALL cross-check every TOC entry, numbered `Tabela X-Y`, sidebar, enchantment list, complication list (including age complications), optional rule power, and numeric table reproduced in journals against the built packs.

#### Scenario: Gates D12–D14 detect prefix mismatch, transfer=true base effect, and RollTable gap
- **GIVEN** synthetic test inputs with a mixed publication directory prefix, a `comodo` effect with `transfer: true`, and a `1d6` RollTable missing value `4`
- **WHEN** `checkV3PackPrefixSync()`, `checkV3BaseItems()`, and `checkV3RollTableIntegrity()` run
- **THEN** each gate reports the exact defect with non-zero `bad` count

### Requirement: v3.2 Quality Gates D6–D8 (ActiveEffect Origin, Spell onuse & Power Taxonomy)
`scripts/validate-spec-conformance.js` SHALL enforce three additional non-legacy conformance gates executed automatically during `npm run validate:conformance` and `npm run ci:v3`:
- **Gate D6 (`ActiveEffect.origin` UUID):** every `!items.effects!<itemId>.<effId>` subdocument MUST have `origin === "Item.<itemId>"` and every `!actors.items.effects!<actorId>.<itemId>.<effId>` subdocument MUST have `origin === "Actor.<actorId>.Item.<itemId>"`.
- **Gate D7 (Spell `onuse` integrity):** every standalone `magia` MUST have `onuse` count `>= system.aprimoramentos.length`, synchronized `system.onuse === flags.tormenta20.onuse`, non-empty string `flags.tormenta20.custo` on every `onuse: true` effect (`"0"` for Truques), zero typoed/empty/truncated `changes` (`system.attibutes.*`, `resistência`, `duracao: "in"`, `execucao: ""`), and zero `"0"` placeholder bonuses on `system.attributes.defesa.bonus`.
- **Gate D8 (Power taxonomy):** every standalone `poder` MUST declare a valid `system.tipo` (`ability`, `classe`, `concedido`, `geral`, `origem`, `racial`, `distincao`, `complicacao`) and, when `system.tipo === "geral"`, a valid `system.subtipo` (`combate`, `concedido`, `tormenta`, `destino`, `magia`, `distincao`, `origem`, `parceiro`, `geral`).

#### Scenario: Gates D6–D8 pass cleanly across all non-legacy packs
- **GIVEN** all non-legacy packs (`pub-*`, `rt20-*`, `db-*`) built by `v3-pack-writer.js`
- **WHEN** `npm run ci:v3` runs
- **THEN** Gates D6, D7, and D8 report 0 errors
- **AND** unit tests in `scripts/test-v3-gates.js` and `scripts/test-catalogo-init.js` pass under `npm run test:v3`

#### Scenario: Gate D6 fails on stale ActiveEffect origin
- **GIVEN** a non-legacy pack containing an `!items.effects!<itemId>.<effId>` record with `origin: "Item.OLDID00000000000"` or a free-text string
- **WHEN** `checkV3ActiveEffectOrigins()` executes
- **THEN** it reports a Gate D6 error identifying the pack, key, actual origin, and expected origin

#### Scenario: Gate D7 fails on incomplete spell onuse effect
- **GIVEN** a standalone `magia` whose `onuse: true` effect has `custo: ""` or `duracao: "in"` or fewer `onuse` effects than `system.aprimoramentos`
- **WHEN** `checkV3SpellOnUse()` executes
- **THEN** it reports a Gate D7 error naming the spell and specific defect

### Requirement: Unified v3 Test Suite Coverage
`npm run test:v3` in `package.json` SHALL include `scripts/test-catalogo-init.js` alongside `scripts/test-normalize-nd.js`, `scripts/test-weapon-attack.js`, `scripts/test-v3-gates.js`, and `scripts/test-packs-coerencia.js` so OneDrive cloud-only stat guards, folder determinism, and Gates D1–D8 are verified on every CI run.

#### Scenario: Running unified v3 tests
- **GIVEN** a clean or modified repository
- **WHEN** `npm run test:v3` executes
- **THEN** all five test files execute and pass with exit code 0

### Requirement: v3.2.1 Quality Gates D9–D11 (Official Effect Keys, Race Grants & Journal Quality)
`scripts/validate-spec-conformance.js` SHALL enforce three additional non-legacy conformance gates during `npm run validate:conformance` and `npm run ci:v3`:
- **Gate D9 (`checkV3EffectKeys`):** rejects obsolete `tormenta20` `1.5.015` modifier keys (`system.modificadores.pericias.atr.*` and `system.modificadores.atributos.(mentais|fisicos)`) across all non-legacy `ActiveEffects`.
- **Gate D10 (`checkV3RaceGrants`):** verifies every non-legacy `Item:race` defines numeric `system.atributos.{for,des,con,int,sab,car}`, an object `system.atributosDinamicos`, and well-formed `Compendium.<module>.<pack>.Item.<16-char>` UUIDs inside `system.grants[].choices[].uuid`.
- **Gate D11 (`checkV3JournalQuality`):** rejects raw PDF dumps (`<h3>Referência — p. N</h3>`) and residual PDF watermarks (`Felipe Simões de Almeida`) in every non-legacy `!journal.pages!` document.

#### Scenario: Gate D9 rejects obsolete mental/physical modifier keys
- **GIVEN** a non-legacy `ActiveEffect` containing `system.modificadores.pericias.atr.sab` or `system.modificadores.atributos.mentais`
- **WHEN** `checkV3EffectKeys()` executes
- **THEN** it fails identifying the pack, key, and offending change key

#### Scenario: Gate D10 validates race attributes and grants UUIDs
- **GIVEN** a non-legacy `Item:race` missing numeric `system.atributos.for` or containing a malformed `grants[].choices[].uuid`
- **WHEN** `checkV3RaceGrants()` executes
- **THEN** it fails naming the race and offending field

#### Scenario: Playwright screen-audit auto-confirms AbilityUseDialog
- **GIVEN** a live Foundry VTT `13.351` / `tormenta20` `1.5.015` session rolling an `arma` or `magia` item via `scripts/lib/screen-audit.js`
- **WHEN** `AbilityUseDialog` opens inside `.window-app` or `.application`
- **THEN** `confirmarDialogo()` clicks `data-action="use"` (`"Usar Habilidade"` / `"Lançar Magia"`) instead of timing out after 15s
- **AND** disabled computed `atributosDinamicos.description` inputs on `Item:race` are ignored when blank

### Requirement: Descriptive Dice Require Rolls

Any `magia` or `poder` in `STRICT_ACTOR_IDS` whose description cites damage or healing dice MUST carry a non-empty `rolls[]`, and that entry MUST have `parts[1][0]` set to a canonical skill key for `ataque` rolls and to a canonical damage type for `dano` rolls.

#### Scenario: Spell with dice in its description has no rolls
- **GIVEN** an embedded `magia` whose description cites `4d8+4 pontos de dano de trevas` and whose `rolls[]` is empty
- **WHEN** `npm run avrl` runs
- **THEN** the hook generates a `dano` roll `4d8+4` / `trevas` and counts one fix
- **AND** a second pass reports 0 anomalies

#### Scenario: Spell with dice and no roll

- **GIVEN** a newly reclassified `magia` citing `8d6 pontos de dano de fogo`
- **WHEN** the conformance gate runs
- **THEN** the item must expose a `dano` roll with `8d6` / `fogo`

### Requirement: Saving Throw Fields and Actor CD

Abilities with a saving throw MUST fill `resistencia.pericia`, `resistencia.atributo` and `resistencia.txt`, and the Actor `system.attributes.cd` MUST equal the official statblock CD (NPC items inherit it in `prepareFinalAttributes`).

#### Scenario: Ability whose saving throw fields are incomplete
- **GIVEN** an embedded `poder` declaring a saving throw with an empty `resistencia.txt`
- **WHEN** the conformance gate runs
- **THEN** the item is reported before publication
- **AND** the actor CD is compared against the official statblock value

### Requirement: Canonical ActiveEffect Schema and Targets

ActiveEffects MUST conform to `BaseEffect` (`type: "base"`, `img`, `system.identifier`, `targets`, `abilityUse`, `aura`, `upgrade`) and target valid Tormenta20 paths (`system.modificadores.ataque.geral`, `system.modificadores.dano.cac`, `system.modificadores.pericias.geral`, `system.modificadores.pericias.resistencia`, `system.tracos.resistencias.dano.bonus`, `system.attributes.defesa.bonus`).

#### Scenario: ActiveEffect pointing at an unknown key
- **GIVEN** an embedded effect whose `changes` target a path outside the canonical list
- **WHEN** the AVRL hook validates the effect
- **THEN** the effect is reported as non-conforming
- **AND** the path is rewritten to a canonical Tormenta20 key or the effect is rejected

### Requirement: Official Statblock CD Calibration
Each NPC of a monitored edition SHALL declare the official CD in `MONITORED_CDS` (`scripts/avrl-runner.js`) and in the edition validator (`expectedCd`). AVRL MUST overwrite a divergent `system.attributes.cd`, and the validators MUST fail on divergence.

#### Scenario: Actor CD diverges from the official statblock
- **GIVEN** `Urrash das Sombras Frias` stored with `cd: 16` while the official CD is 22
- **WHEN** AVRL or `npm run validate:fullgor27` runs
- **THEN** AVRL corrects it to 22 and the validator fails until it is 22

### Requirement: Strict 16-Char DocumentIdField
All documents, folders, and embedded subdocuments across all 6 compendium packs SHALL possess strictly 16-character IDs (`DocumentIdField`), and all created/adapted entities (`gq8*`, `fld*`, `effAuto*`, folders) MUST match `/^[a-zA-Z0-9]{16}$/`. Injection scripts SHALL delete existing embedded subdocuments before writing, and `scripts/audit.js` MUST fail on any invalid ID length or orphan subdocument.

#### Scenario: Invalid identifier length blocks the audit
- **GIVEN** a document whose `_id` is shorter or longer than 16 characters
- **WHEN** `npm run audit` executes
- **THEN** the document is reported with its ID length
- **AND** the audit exits non-zero until the ID is regenerated

### Requirement: Global Orphan Subdocument Purge
`scripts/avrl-runner.js` MUST purge all orphaned subdocuments under `!actors.items!`, `!actors.items.effects!`, `!actors.effects!`, `!items.effects!`, `!tables.results!` and `!journal.pages!`.

#### Scenario: Re-injecting an actor or cleaning orphaned subdocuments
- **GIVEN** an Actor, Item, Journal, or Table previously injected with different subdocument IDs
- **WHEN** the injector or `npm run avrl` runs
- **THEN** no sub-document remains in LevelDB whose parent is missing or absent from the parent's ID array
- **AND** `npm run audit` confirms 0 invalid ID lengths and 0 orphan subdocuments

### Requirement: Automated Equipment Line Calibration
The AVRL loop (`scripts/avrl-runner.js`) and `buildNpcActor` (`scripts/create-entry.js`) SHALL enforce `MONITORED_EQUIPAMENTOS` on `system.detalhes.equipamento` and invoke `syncActorEquipmentItems` to automatically instantiate any missing embedded `equipamento`, `consumivel`, or `arma` items on the Actor, with `equipado: false` for NPC armors, shields and gear, and exact quantities (`qtd`).

#### Scenario: Actor with missing details.equipamento or missing embedded gear
- **GIVEN** a monitored NPC actor whose `system.detalhes.equipamento` is blank or whose embedded items omit an armor, shield, tool, or ammunition listed in `Equipamento`
- **WHEN** `npm run avrl` executes
- **THEN** `system.detalhes.equipamento` is populated with the verbatim PDF line
- **AND** missing items are created via `buildNpcEquipmentItem` and persisted under `!actors.items!` with `equipado: false`
- **AND** a subsequent AVRL pass converges with 0 pending fixes and `npm run validate:fidelity` exits 0

### Requirement: Equipment Entries Verified as Embedded Items
`npm run validate:fidelity` MUST verify that every equipment entry in `system.detalhes.equipamento` exists as an embedded item on the Actor.

#### Scenario: Equipment line without its embedded item
- **GIVEN** an NPC whose `Equipamento` line lists a shield that has no embedded `equipamento` item
- **WHEN** `npm run validate:fidelity` executes
- **THEN** the missing entry is reported for that actor
- **AND** the suite exits non-zero until `syncActorEquipmentItems` creates it

### Requirement: PDF Statblock Numeric Fidelity Gate

Every monitored publication SHALL compare its actors against the statblock parsed from `catalogo/materiais/<ID>/extracao.json`. For each creature whose block is found, `Defesa`, `Pontos de Vida`, `Pontos de Mana`, the six ability scores, `Iniciativa`, `Percepção`, `Fort`, `Ref`, `Von` and the statblock CD MUST equal the published values; missing fields are skipped, divergent fields are errors.

#### Scenario: Defense divergence between statblock and document

- **GIVEN** a creature published with `Defesa 57` stored as `defesa.value = 55`
- **WHEN** the conformance gate runs with `--material <ID>`
- **THEN** the gate fails naming `Defesa` and both values
- **AND** the fix must come from the PDF, never from a heuristic in AVRL

#### Scenario: Creature absent from the extraction

- **GIVEN** an actor whose statblock paragraph was not extracted
- **WHEN** the gate runs
- **THEN** the check is skipped with a warning, not counted as an error

### Requirement: Content Fidelity Gates Beyond Classification

The audit loop SHALL verify, on every publication, not only the *classification* of documents but the *fidelity of the textual fields* that the sheet renders: spell resistance fields (`atributo`/`pericia`/`txt`), absence of spell DC in item text, actor `attributes.cd` against the PDF, and biography citations verbatim with grounded attribution. Each of these checks SHALL fail the pipeline (`validate:conformance` → `validate:all` → `ci:quality`).

#### Scenario: Full pipeline after a content regression

- **GIVEN** an injector that reintroduces `resistencia.txt = "Fortitude CD 24 reduz à metade"`
- **WHEN** `npm run ci:quality` runs
- **THEN** `validate:conformance` fails on Gate A2
- **AND** `ci:quality` exits non-zero before publish

### Requirement: Publication Biography Remediator

The repository SHALL provide `scripts/normalize-biographies-from-pdf.js` (`npm run biography:normalize`) that rebuilds biographies from the publication's `extracao.json`, preserving the descriptive paragraph and writing only when the source entry is located. The tool MUST be idempotent and MUST NOT fabricate text when a verbete cannot be found.

#### Scenario: Remediating a legacy publication

- **GIVEN** a publication whose actors carry invented citations
- **WHEN** `node scripts/normalize-biographies-from-pdf.js --material PUB-X --slug pub-x --apply` runs
- **THEN** every located NPC receives verbatim citations and grounded attribution
- **AND** NPCs whose verbete is not found are reported and left untouched
- **AND** re-running the command produces no further changes

#### Scenario: Spell DC remediation on legacy packs

- **GIVEN** an actor with `attributes.cd = 13` while its PDF has no `Magias` line
- **WHEN** the remediator runs with `--apply`
- **THEN** `attributes.cd` becomes `0` and the change is reported

### Requirement: Atomic One-by-One Artifact Gate and Append-Only Audit Log
Todo artefato novo ou modificado sob controle do catálogo (`catalogo/artefatos.json`) SHALL ser processado individualmente pelo loop micro (Extração → Montagem → Estrutura → Completude PDF → Regras T20 contra DataModels reais → Auditoria Cega de 2ª Passagem), gravando cada iteração em `catalogo/auditoria.jsonl`. Um artefato com `divergencias_abertas > 0` MUST permanecer em `EM_VALIDAÇÃO` ou `REPROVADO` e bloquear o avanço para o próximo artefato.

#### Scenario: Blocking progression on open artifact divergence
- **GIVEN** an artifact undergoing micro-loop validation with 1 open divergence in `system.tracos.resistencias`
- **WHEN** `scripts/catalogo-runner.js` evaluates the artifact gate
- **THEN** it logs the failure iteration in `catalogo/auditoria.jsonl`
- **AND** refuses to mark the artifact `VALIDADO` or advance to the next queued artifact until remediated and re-validated from structural checks

### Requirement: Root-Cause Escalation and Mandatory Re-Entry Triggers
Quando uma mesma divergência reaparecer **3 vezes** em iterações do loop micro, o fluxo SHALL interromper correções pontuais, abrir investigação de causa raiz em templates/specs/OpenSpec/referências/CodeGraph e marcar outros artefatos potencialmente afetados como `DESATUALIZADO`. Além disso, alterações no hash do PDF, atualização do sistema `Tormenta20` ou alteração em specs/templates MUST marcar os artefatos dependentes como `DESATUALIZADO` para reentrada obrigatória no loop.

#### Scenario: Three consecutive occurrences trigger root-cause escalation
- **GIVEN** an artifact failing the same schema or rule check 3 times in `catalogo/auditoria.jsonl`
- **WHEN** the escalation threshold is reached
- **THEN** `scripts/catalogo-runner.js` flags `ESCALONADO_CAUSA_RAIZ` and records the root-cause action required before resuming

### Requirement: Live Foundry VTT Publication Validation via Playwright
Ao concluir o processamento de uma publicação, `scripts/validate-foundry-playwright.js` SHALL acessar um mundo real do Foundry VTT via Playwright, abrir atores e cada tipo/subtipo de item criado, verificar renderização e ausência de erros, acionar rolagens e alternância de `ActiveEffect`, e gravar evidências em `catalogo/materiais/<ID>/playwright-evidencias/`.

#### Scenario: Validating a completed publication in a live Foundry VTT world
- **GIVEN** a publication whose artifacts passed the Node DataModel micro-loop and blind audit
- **WHEN** `node scripts/validate-foundry-playwright.js --material <ID>` runs against a configured Foundry VTT world
- **THEN** Playwright opens the sampled Actor and Item sheets, triggers weapon/skill/spell/table rolls and effect toggles
- **AND** verifies 0 browser console errors, 0 Foundry `ui.notifications` errors, and valid chat card output before marking the publication `PUBLICADO`

### Requirement: Declarative v3 Quality Gates (D1–D5) and Default Writer Safeguards
For all non-legacy packs (`packs/publicacoes/`, `packs/revistas/`, `packs/livros/`), `scripts/lib/v3-pack-writer.js` (with `requireFullJournalLinks` and `requireImmersiveFlavor` defaulting to `true`), `scripts/audit.js`, and `scripts/validate-spec-conformance.js` SHALL enforce five automated regression gates:
- **Gate D1 (Fractional ND)**: no Actor may persist decimal ND `< 1` (`/^0[.,]\d+$/`).
- **Gate D2 (NPC Attack Skill Training)**: every `arma` embedded on an `npc` MUST reference `luta`/`pont` with `treinado: true` on the parent actor.
- **Gate D3 (NPC ChatFlavor)**: every `arma`, `poder`, and `magia` embedded on an `npc` MUST carry a `<blockquote>` quote/onomatopoeia distinct from the item name, without `"Habilidade especial ativada!"` or `</p>. `.
- **Gate D4 (Immersive NPC Biography)**: every `npc` biography body outside blockquotes and `Fonte:` MUST be `>= 180` characters.
- **Gate D5 (Journal @UUID Integrity)**: every `@UUID[Compendium.compendios-para-t20.<pack>.<DocType>.<id>]` inside non-legacy journals MUST resolve to a real document in the corresponding local pack.

#### Scenario: Running unified v3 regression and CI gate
- **GIVEN** modifications to any v3 script, pilot, or pack
- **WHEN** `npm run ci:v3` runs (`npm run test:v3 && npm run audit && npm run validate:conformance`)
- **THEN** unit tests (`test-normalize-nd`, `test-weapon-attack`, `test-v3-gates`, `test-packs-coerencia`), structural audit and conformance Gates A/A2/B/C/D1–D5 execute and exit 0 with 0 errors

### Requirement: Read-Only LevelDB Temporary Copy Safety
Any audit, inspection, or conformance script performing read-only scans of `packs/` MUST copy the pack directory (excluding `LOCK`) into a temporary directory via `os.tmpdir()` before opening `ClassicLevel`, preventing spurious `CURRENT`/`LOG`/`MANIFEST-*`/`*.log` churn in the working tree.

#### Scenario: Auditing packs leaves working tree clean
- **GIVEN** a clean git working tree
- **WHEN** `npm run audit` or `npm run validate:conformance` executes
- **THEN** all LevelDB reads occur on temporary copies under `os.tmpdir()`
- **AND** zero files under `packs/` are modified by the scan

### Requirement: Declarative v3 Quality Gates (D15–D17) and Attribute .bonus Enforcement
For all publication packs under `packs/publicacoes/`, `scripts/validate-spec-conformance.js` SHALL enforce Gates D15 (`checkV3DistinctionSeparation`), D16 (`checkV3BaseAndDomainCoverage`), and D17 (`checkV3AgesAndIcons`), alongside Gate D9 rejecting `system.atributos.(for|des|con|int|sab|car).value`.

#### Scenario: Detecting regressions via Gates D15–D17
- **GIVEN** a publication pack with an embedded Distinction effect, a `comodo` missing effects, or an item using `icons/svg/*`
- **WHEN** `validate-spec-conformance.js` executes
- **THEN** Gates D15–D17 report errors and exit non-zero

### Requirement: Declarative v3 Quality Gate D18 (Embedded NPC Spell Resistencia & Rule 13 Guard)
For all publication packs under `packs/publicacoes/`, `scripts/validate-spec-conformance.js` SHALL enforce Gate D18 (`checkV3NpcSpellResistencia`), `scripts/lib/v3-pack-writer.js` SHALL fail fast on non-empty `resistencia.pericia`, invalid `resistencia.atributo`, and em-dashes inside the observer field report blockquote, and `scripts/test-v3-gates.js` SHALL statically verify no publication builder opens `new ClassicLevel(` directly against `packs/legado/` instead of `withReadOnlyPack()`.

#### Scenario: Gate D18 catches embedded spell resistencia errors and direct ClassicLevel access
- **GIVEN** a synthetic NPC spell with `resistencia.pericia: "refl"` and `resistencia.atributo: ""`, or an observer blockquote containing an em-dash
- **WHEN** `checkV3NpcSpellResistencia()` and `validateSpec()` run
- **THEN** both reject the offending document with explicit error messages
- **AND** `scripts/test-v3-gates.js` confirms zero direct `new ClassicLevel(` calls in `scripts/deuses-de-arton/` and `scripts/herois-de-arton/`

### Requirement: Declarative v3 Quality Gate D19 (Attribute Sync, Caster CD & Unique Quotes)
For all publication packs under `packs/publicacoes/`, `scripts/validate-spec-conformance.js` SHALL enforce Gate D19 (`checkV3ActorAttrAndCdIntegrity`), and `scripts/lib/v3-pack-writer.js` SHALL fail fast when any NPC has `atributos.<atr>.base !== value`, any spellcasting NPC has `attributes.cd <= 0`, or two NPCs in the same pack share an identical primary blockquote quote.

#### Scenario: Gate D19 enforces actor integrity across all publications
- **GIVEN** all built packs under `packs/publicacoes/`
- **WHEN** `npm run ci:v3` runs
- **THEN** Gate D19 reports 0 errors across `PUB-VOZ-DAS-MARES`, `PUB-DEUSES-DE-ARTON`, `PUB-HEROIS-DE-ARTON`, and `PUB-LIVRO-BASICO`

### Requirement: Declarative v3 Quality Gate D20 (Bidirectional Partner, Mount & Familiar Parity)
For all publication packs under `packs/publicacoes/` containing both `*-ameacas` and `*-poderes`, `scripts/validate-spec-conformance.js` SHALL execute Gate D20 (`checkV3PartnerBidirectionalParity`), enforcing that every embedded `Parceiro`/`Montaria`/`Familiar` trait on an NPC maps to a standalone `geral/geral` power (`Parceiro:`, `Montaria:`, or `Familiar:`).

#### Scenario: Gate D20 verifies partner parity across v3 publications
- **GIVEN** all built publication packs under `packs/publicacoes/`
- **WHEN** `npm run ci:v3` runs
- **THEN** Gate D20 reports 0 errors across `PUB-DEUSES-DE-ARTON`, `PUB-LIVRO-BASICO`, and `PUB-HEROIS-DE-ARTON`

### Requirement: Declarative v3 Quality Gate D21 (Folder Max Depth & Attack Roll Integrity)
For all publication packs under `packs/publicacoes/`, `scripts/validate-spec-conformance.js` SHALL execute Gate D21 (`checkV3FolderMaxDepthAndAttackRolls`), and `scripts/lib/v3-pack-writer.js` SHALL fail fast on any `folderPath.length > 3` (`CONST.FOLDER_MAX_DEPTH = 3`) or any embedded `arma`/`poder` roll with `type: "ataque"`, empty `parts[1][0]`, and non-zero `parts[2][0]`.

#### Scenario: Gate D21 protects all v3 publications from hidden folders and doubled maneuvers
- **GIVEN** all built publication packs under `packs/publicacoes/`
- **WHEN** `npm run ci:v3` runs
- **THEN** Gate D21 reports 0 errors (0 folders > depth 3, 0 doubled `type: "ataque"` rolls)

### Requirement: Declarative v3 Quality Gates D22–D23 (Save Sanity, Race Schema & Semantic Actor Dedup)
For all publication packs under `packs/publicacoes/`, `scripts/validate-spec-conformance.js` SHALL execute:
- **Gate D22 (`checkV3NpcSaveSanity`)**: flags `ND >= 4` NPCs with all three saves (`fort`/`refl`/`vont`) wiped (`!treinado && outros === 0`) AND `ND >= 2` (`pv.max > 1`) NPCs with `>= 2` saves wiped.
- **Gate D23 (`checkV3NoDuplicateActors`)**: flags exact normalized actor-name duplicates AND preposition/plural stem duplicates sharing identical `ND`, `PV`, and `Defesa`.

`scripts/lib/v3-pack-writer.js` SHALL enforce the same actor deduplication check plus `Item:race` `atributosDinamicos.description` and `grants[].choices` validation before writing LevelDB packs.

#### Scenario: Gates D22–D23 block legacy save wipes and duplicate actors before release
- **GIVEN** all built publication packs under `packs/publicacoes/`
- **WHEN** `npm run ci:v3` runs
- **THEN** Gates D22 and D23 report 0 errors across all 5 v3 publications (`PUB-VOZ-DAS-MARES`, `PUB-LIVRO-BASICO`, `PUB-HEROIS-DE-ARTON`, `PUB-DEUSES-DE-ARTON`, `PUB-AMEACAS-DE-ARTON`)

### Requirement: Appendix B/C and Core-Stat PDF Parity Verification
Before approving any bestiary publication (`PUB-*`), the audit loop MUST cross-check every entry of the PDF's alphabetical and ND indices (Apêndices B/C) plus core statblock values (`def`, `pv`, `pm`, `inic`, `perc`, `fort`, `refl`, `vont`) against isolated single-creature PDF excerpts, never relying on legacy packs for defaults.

#### Scenario: Detecting missing creatures, typos, and defense/save corruption
- **GIVEN** a legacy-migrated bestiary pack audited against `extracao.json.gz`
- **WHEN** Appendix B/C parity and isolated statblock checks run
- **THEN** missing entries (*Oxxdon*, *Avatar de Kallyadranoch*), legacy typos (*Sombrero* → *Sombreiro*), semantic duplicates (*Enxame Estirge* × *Enxame de Estirges*), and partial save/defense wipes (*Totens*, *Voracis*, *Homens-Piranhas*, *Pteros*, *Ceratops*) are surfaced and remediated via `verified-pdf-stats.json` and `buildPdfNpcEntry()`

### Requirement: Declarative v3 Quality Gate D24 (Token Hygiene, Single Source of Truth & Category Folders)
Both `scripts/lib/v3-pack-writer.js` (write-time) and `scripts/validate-spec-conformance.js` (post-build) SHALL enforce Gate D24 via the single shared rules module `scripts/lib/d24-token-rules.js`:
- Reject distorted/non-square 2MTT PNGs (`clockworkdragon.png`, `dragonlich.png`, `minotaur2.png`, `orderangel.png`, `seamonster13.png`, `wolf1/2/3.png`) and gross name×token archetype mismatches across all v3 publications.
- Enforce `assets/tokens/2mtt/*.png` strictly and prohibit the generic top-level `Atores` folder on `PUB-AMEACAS-DE-ARTON` and `PUB-LIVRO-BASICO`.
- `buildHazardActor()` MUST honor both `tokenTexture` and `tokenImg` without silently falling back to `resolveToken()`.
- `stripRedundantSpeedText()` removes duplicate numeric speed strings (`9m (6q)`) from `detalhes.movimento` while preserving narrative movement traits.

#### Scenario: Gate D24 blocks defects at both write-time and conformance-time
- **GIVEN** a synthetic `PUB-AMEACAS-DE-ARTON` spec with a dragon assigned `goblinrogue6.png` under `folderPath: ["Atores", "ND 5"]`
- **WHEN** `validateSpec()` or `checkV3ActorTokenHygiene()` executes
- **THEN** both report explicit Gate D24 errors for the archetype mismatch and the generic `Atores` folder
- **AND** `buildHazardActor({ tokenImg })` persists the exact supplied token path

### Requirement: Reusable PDF Completeness & Spell-Sidebar Audit (`npm run audit:pdf`)
Before closing any PDF publication processing, operators SHALL run `node scripts/audit-pdf-completeness.js --material <PUB-ID> [--strict]` to scan `extracao.json.gz` for out-of-chapter `+X PM:` spell enhancement sidebars (such as *Conjurando Kobolds* p. 181 and *Conjurar Mortos-vivos* p. 405), list all `Tabela X-Y`/`A-D` references, and report token/folder/redundant-movement defects without opening LevelDB in write mode.

#### Scenario: Running `audit:pdf` against `PUB-AMEACAS-DE-ARTON`
- **GIVEN** `PUB-AMEACAS-DE-ARTON` built with 492 actors/hazards and expanded `Conjurar` spells
- **WHEN** `node scripts/audit-pdf-completeness.js --material PUB-AMEACAS-DE-ARTON --strict` runs
- **THEN** it reports PDF p. 183 and p. 407 spell enhancement sidebars, lists all `Tabela X-Y` / `A-D` references, reports 0 Gate D24 issues, 0 generic `Atores` folders, and 0 redundant `detalhes.movimento` speed strings

### Requirement: Declarative v3 Quality Gate D25 (Origin & Equipment ActiveEffect Integrity)
Both `scripts/lib/v3-pack-writer.js` (write-time) and `scripts/validate-spec-conformance.js` (post-build) SHALL enforce Gate D25 via the single shared rules module `scripts/lib/d25-origin-rules.js` for `PUB-ATLAS-DE-ARTON` and `PUB-LIVRO-BASICO`:
- Any `Item:poder` (`subtipo: "origem"`) declaring `+1 PV por nível` MUST carry an `ActiveEffect` modifying `system.attributes.pv.bonus.total` (e.g., `@nivel`).
- Any `Item:poder` (`origem`) or `Item:equipamento` declaring `redução de <tipo> N` MUST carry `system.tracos.resistencias.<tipo>.bonus` using only the 13 valid `tormenta20 1.5.015` keys (`dano`, `perda`, `acido`, `corte`, `eletricidade`, `essencia`, `fogo`, `frio`, `impacto`, `luz`, `psiquico`, `perfuracao`, `trevas`).
- Across **ALL** v3 item packs, nonexistent `system.tracos.resistencias.(magia|medo|mental)` keys are **strictly forbidden** (they crash `ActorT20._safePrepareData()` with `TypeError: res.bonus is not iterable`); situational magic/fear/mental save bonuses MUST use `system.modificadores.pericias.resistencia` (`mode: 2`, `disabled: true`).
- Any `Item:poder` (`origem`) with conditional Defense (`Empunhando ... recebe` / `Caso já tenha ... aumenta em`) MUST NOT leave a `system.attributes.defesa.bonus` `ActiveEffect` with `disabled: false`.
- `scripts/audit-pdf-completeness.js` (`v2`) MUST also report non-appendix pages with `Efeitos em Jogo`, `Em termos de jogo`, `Preço: T$`, `teste estendido`, `perigo complexo`, and pages with `< 80` extracted characters.

#### Scenario: Gate D25 catches missing resistance/PV-per-level effects and always-on conditional Defense
- **GIVEN** a synthetic `PUB-ATLAS-DE-ARTON` origin stating `Resistência a magia +2 e +1 PV por nível` with no `ActiveEffects`, and a conditional-Defense origin with `disabled: false`
- **WHEN** `checkV3OriginEffects()` runs
- **THEN** it reports all 3 Gate D25 errors and passes with 0 errors once the canonical effects are attached and conditional Defense stays `disabled: true`

### Requirement: Declarative v3 Quality Gate D26 (Weapon Hygiene, Duplicate-Word Patches, Verified Icons & Multiform NPCs)
`scripts/validate-spec-conformance.js` SHALL enforce Gate D26 via the single shared rules module `scripts/lib/d26-hygiene-rules.js`:
- Weapon names (`!actors.items!` and `!items!` of type `arma`) MUST NOT start with leading conjunctions/punctuation (`"E "`, `"Ou "`, `"Mais "`, `","`, `"."`), contain double spaces, or have length `< 2`.
- In `D26_STRICT_MATERIALS` (`PUB-BESTIARIO-DE-ARTON`), NPC biographies MUST NOT contain duplicated consecutive nouns caused by blind errata regexes (e.g., `"gládio gládio"`).
- In `D26_STRICT_MATERIALS`, `Item`, `RollTable`, and `Macro` documents MUST reference only verified `systems/tormenta20/icons/*` `.webp` assets (no `icons/svg/*`, no broken paths).
- In `D26_STRICT_MATERIALS`, multiform NPCs (`Mudança de Forma` + `Forma Híbrida`) MUST possess embedded `arma` items rather than silently importing 0 attacks.
- `scripts/audit-pdf-completeness.js` (`v3`) MUST additionally scan PDFs for `CD X para extrair` reagents, item definitions combining type + `T$`/`espaço`, parenthetical definitions (`(Poder de ...)`, `(Material Especial)`, `(Veneno)`, `(Catalisador)`, `(Acessório)`), `Corpo a Corpo Conforme`, `Errata:`, `Baú Secreto`, `Personagens <Tipo>`, and single-digit `Tabela N:` headers.

#### Scenario: Gate D26 blocks malformed weapons, duplicate words, broken table icons, and weaponless multiform NPCs
- **GIVEN** synthetic docs with weapon `"E chifres"`, biography `"gládio gládio certeiro"`, a `RollTable` pointing at `concedidos-morte.webp`, and a `Lobisomem` with `Forma Híbrida` and 0 weapons
- **WHEN** `checkPackD26Hygiene(docs, { strict: true })` runs
- **THEN** all 4 defect classes are reported as errors
- **AND** `scanPdfPages()` v3 detects `CD X para extrair`, item spec pages, parenthetical definitions, multiform statblocks, special subsystems, and single-digit `Tabela 1:` headers

### Requirement: Declarative v3 Quality Gate D27 v2 (Deep Actor Fidelity, Atomic Powers, Multi-Attack, Voices & `audit:pdf` v4)
`scripts/validate-spec-conformance.js`, `scripts/audit-pdf-completeness.js` (`v4`), and `scripts/lib/v3-pack-writer.js` SHALL enforce Gate D27 via `scripts/lib/d27-actor-fidelity-rules.js`:
- Weapon items (`!actors.items!` and `!items!` of type `arma`) MUST use canonical `proposito` (`corpo-a-corpo`, `disparo`, `arremesso`), never `"ataque-a-distancia"`, and canonical `empunhadura` (`uma`/`duas`/`leve`, never `"uma-mao"` in strict mode).
- Equipment items (`type: "equipamento"`) MUST NOT use `system.tipo: "arma"` (global) and MUST keep `system.equipado: false` in compendiums (`D27_STRICT_MATERIALS`).
- In `D27_STRICT_MATERIALS` (`PUB-BESTIARIO-DE-ARTON`), `system.attributes.movement.walk` MUST be an object `{ base: number, bonus: [] }`, embedded blob powers `"Habilidades de <Nome>"` and garbage/truncated names (`Corpo a Corpo`, `Deslocamento`, `Médio`, `Até`, `Magias` raw dump, `Ataque`, `Olhar`, `Dano`) are blocked, Mad-Libs template quotes/Grunk notes are blocked, unstructured resistance text is blocked, standalone powers with `custo > 0` and `execucao: "passive"` are blocked, and every `Parceiro:` item MUST carry tiered `ActiveEffects` (`disabled: true, transfer: true`).
- `scripts/audit-pdf-completeness.js` (`v4`) MUST detect two-column swapped PDF pages (`For/Des/Con` before `Defesa`), count `xN` multi-attack weapons before `+atk`, and run `checkPackD27Fidelity()` directly in `--strict` mode.
- `scripts/unify-foundry-folders.js` synchronizes live Foundry `core.compendiumConfiguration` with `module.json` `packFolders` and removes empty orphan Compendium folders after upgrades.

#### Scenario: Gate D27 v2 and `audit:pdf` v4 catch structural defects and PDF column swaps
- **GIVEN** synthetic documents containing flat movement, `uma-mao`, garbage power names, blob powers, invalid ranged purpose, boilerplate voices, unstructured resistances, `Parceiro:` without ActiveEffects, `equipado: true`, and passive PM costs
- **WHEN** `checkPackD27Fidelity(docs, { strict: true })` and `scanPdfPages()` v4 run
- **THEN** every defect is reported explicitly, `swappedColPages` and `multiHitWeapons` are surfaced accurately, and validation exits non-zero until remediated

### Requirement: Declarative v3 Quality Gate D28 (Biography Leak Hygiene & Multi-Option Sub-Powers)
`scripts/lib/d27-actor-fidelity-rules.js` (invoked by `scripts/validate-spec-conformance.js` and `scripts/audit-pdf-completeness.js --strict`) SHALL enforce **Gate D28** in `D27_STRICT_MATERIALS` (`PUB-BESTIARIO-DE-ARTON`):
- Reject any NPC `biography.value` whose narrative text (after the 2nd `</blockquote>` and before `Fonte:`) contains statblock leaks (`Iniciativa`, `Percepção`, `Defesa`, `Pontos de Vida`, `Pontos de Mana`, `Deslocamento`, `Corpo a Corpo`, `À Distância`, `For/Des/Con`, `Perícias`, `Equipamento`, `Tesouro`, `Fort/Ref`, `CD N evita/reduz/para extrair`).
- Reject embedded `Item:poder` documents with corrupted parser titles (`Aspecto de Aspecto*`, `Elfa-do-gelo Elfa-do-gelo*`, `Traço Especial (•*`, `Pesadelo de`).

#### Scenario: Gate D28 catches leaked statblock biographies and corrupted power titles
- **GIVEN** synthetic strict-mode docs with an NPC biography containing `Equipamento Armadura completa.` after the second `</blockquote>` and embedded powers named `Aspecto de Aspecto de Megalokk`, `Elfa-do-gelo Elfa-do-gelo`, `Traço Especial (• Cauda)`, and `Pesadelo de`
- **WHEN** `checkPackD27Fidelity(docs, { strict: true })` executes
- **THEN** Gate D28 reports all 5 defects explicitly and fails validation until remediated

### Requirement: Declarative v3 Quality Gates D29 & D30 and Universal PDF Re-Audit
`scripts/validate-spec-conformance.js`, `scripts/lib/v3-pack-writer.js`, and `scripts/audit-pdf-completeness.js` SHALL enforce Gates **D29** and **D30** in `strict: true` mode across ALL `PUB-*` packs (via `scripts/lib/d29-universal-schema-rules.js`):
- `scripts/audit-pdf-completeness.js` prefers `extracao-universal.json.gz` (falling back to `extracao.json.gz` → `extracao.json`) and surfaces `Nova Magia:` headers alongside statblocks, tables, reagents, parenthetical definitions, and swapped 2-column pages.
- `v3-pack-writer.js` validates `!items.effects!` together with `!items!` and `!actors!`, defaults `system.detalhes.source = spec.titulo`, cleans `detalhes.movimento` with decimal-safe `stripRedundantSpeedText()`, and infers canonical `rolls[]` for consumables and embedded powers via `inferDamageAndHealRolls()`.
- Gate D30 verifies `system.detalhes.source` on NPCs, `system.aprimoramentos[]` and `onuse` `e.description` integrity on standalone spells, absence of nested `flags.tormenta20.tormenta20`, and presence of `rolls[]` on consumables with actionable damage/healing/loss dice.

#### Scenario: Running strict PDF completeness audit with universal extraction
- **GIVEN** any processed `PUB-*` material containing `extracao-universal.json.gz`
- **WHEN** `node scripts/audit-pdf-completeness.js --material <PUB-ID> --strict` runs
- **THEN** it reads the full page count from `extracao-universal.json.gz`, reports any `Nova Magia:` headers, and exits 0 only when D24/D27/D28 invariants pass

### Requirement: Cross-Pack Race-Grant UUID Integrity (Gate D10 v2) & Biography Hygiene (Gate D31)
`scripts/validate-spec-conformance.js` SHALL enforce **Gate D10 v2** inside `checkV3RaceGrants()` by accepting `validItemIdsByPack` and verifying that every `system.grants[].choices[].uuid` (`Compendium.<module>.<pack>.Item.<id>`) resolves to an existing `Item` document inside the target pack, and `scripts/lib/v3-pack-writer.js` SHALL perform the same check at write-time inside `validateSpec()` against `spec.items`, preventing `detId()` seed mismatches such as `:Item:` vs `:item:poder:`. Additionally, `scripts/lib/d29-universal-schema-rules.js` (invoked by both `v3-pack-writer.js` and `validate-spec-conformance.js` in strict mode) SHALL enforce **Gate D31**, rejecting boilerplate fallback biographies, leaked ability/partner/action-tag/adjacent-entry headers, and truncated `system.detalhes.tesouro` strings (`T$ \d{1,3}.` or unclosed parentheses) across all non-legacy NPC actors. `scripts/audit-pdf-completeness.js` (`v5`) SHALL detect `Tesouro Especial / veja ...` references so referenced special treasures and tables are materialized as standalone documents.

#### Scenario: Gate D10 v2 catches a broken cross-pack race-grant UUID
- **GIVEN** a non-legacy `Item:race` whose `system.grants[].choices[].uuid` matches the canonical UUID format but points to an ID absent from the target `*-poderes` pack
- **WHEN** `checkV3RaceGrants(docs, { validItemIdsByPack })` or `validateSpec(spec)` executes
- **THEN** Gate D10 v2 reports the broken cross-pack reference explicitly and exits non-zero

#### Scenario: Gate D31 blocks boilerplate, leaked headers, and truncated treasures
- **GIVEN** a non-legacy NPC actor whose narrative biography contains `catalogada no Bestiário de Arton` or `Pistoleiro mecânico` (on an actor not named `Pistoleiro Mecânico`), or whose `detalhes.tesouro` is truncated at a Portuguese thousands dot (`vale T$ 4.`)
- **WHEN** `checkUniversalPackRules(docs, { strict: true })` executes
- **THEN** Gate D31 reports each defect explicitly and exits non-zero

#### Scenario: `audit:pdf` v5 flags special treasure references
- **GIVEN** a PDF page declaring `Tesouro Especial (veja Ninho de Rocas).`
- **WHEN** `scanPdfPages(pages)` executes
- **THEN** `specialTreasures` records the page and text so the referenced treasure item and RollTables can be verified

### Requirement: Embedded Actor Effect Keys (Gate D25 v2) & Subdocument Hygiene (Gate D31 v2)
`scripts/validate-spec-conformance.js` (`checkV3OriginEffects()`) and `scripts/lib/v3-pack-writer.js` (`validateSpec()`) SHALL enforce **Gate D25 v2** across `!actors.items.effects!` in addition to `!items.effects!`, rejecting any key outside the 13 valid `tormenta20 1.5.015` `system.tracos.resistencias.*` keys (`magia`/`medo`/`mental` crash `ActorT20._safePrepareData()` with `TypeError: res.bonus is not iterable`). `scripts/lib/d29-universal-schema-rules.js` SHALL enforce **Gate D31 v2**, blocking statblock leaks in `system.attributes.sentidos.custom` and PDF page-footer/next-entry leaks (`NN Criaturas`, `e ND X`, `Defesa N, Fort`, `Iniciativa +N, Percep`, `Pontos de Vida N`) inside embedded `!actors.items!` power descriptions.

#### Scenario: Gate D25 v2 catches invalid resistance key in embedded actor effect
- **GIVEN** an actor pack containing `!actors.items.effects!<actor>.<item>.<eff>` with `system.tracos.resistencias.magia.bonus`
- **WHEN** `checkV3OriginEffects()` or `validateSpec()` executes
- **THEN** Gate D25 v2 fails explicitly identifying the offending key

#### Scenario: Gate D31 v2 catches senses and embedded-power footer leaks
- **GIVEN** an NPC actor with `sentidos.custom: "Defesa 53, Fort +30"` and an embedded `Item:poder` containing `"173 Criaturas 174"`
- **WHEN** `checkUniversalPackRules(docs, { strict: true })` executes
- **THEN** Gate D31 v2 reports both defects explicitly and exits non-zero

#### Scenario: Gate D31 v3 blocks bullets, PM, dice, CD, and rule fragments in NPC biographies
- **GIVEN** an actor whose narrative biography contains `(Padrão, 4 PM)`, `•`, `4d6 pontos de dano`, `CD 20`, or `20% de desconto`
- **WHEN** `checkUniversalPackRules(docs, { strict: true })` executes
- **THEN** Gate D31 v3 fails explicitly while preserving narrative prose such as `"Cada ponto de dano"`

### Requirement: Generic Duplicate Shadow Headers, Glyph-Separated Power Splits & Armor Penalty Audit (`audit:pdf` v6)
`scripts/lib/d29-universal-schema-rules.js` SHALL reject any generic repeated 2–3 word shadow header in NPC biographies (Gate D31) and any positive `system.armadura.penalidade > 0` on standalone equipment (Gate D29). `scripts/audit-pdf-completeness.js` (`v6`) SHALL also count stray `. e [A-Z]` PDF icon glyphs and fused `(Padrão|Movimento|Livre|Completa|Reação)` action headers inside embedded `!actors.items!` power descriptions so future publication ingestions surface them immediately.

#### Scenario: `audit:pdf` v6 surfaces stray `. e ` glyphs and fused embedded power actions
- **GIVEN** a built `*-ameacas` pack containing an embedded `Item:poder` with `. e Olhar Letal` or `Sorte dos loucos (Livre, 1 PM)` in its body
- **WHEN** `auditMaterial(materialId, { strict: true })` runs
- **THEN** the audit reports the exact count of `dotEGlyphs` and `fusedPowerActions` alongside D24/D27/D31 checks

### Requirement: Small-Caps Hygiene Gate (**Gate D32**) & `audit:pdf` v7
`scripts/lib/d29-universal-schema-rules.js` (**Gate D32**) SHALL reject running headers (`Lendas de Arton`, `Povo de Arton`) leaked into `system.detalhes.movimento` and unnormalized small-caps tokens (`InIcIatIva`, `PontosDe`, `corPoa`, `À DIstâncIa`, `Von tade`, `Defesa s do`) in actor movement fields and embedded `!actors.items!` power names/descriptions. `scripts/audit-pdf-completeness.js` (`v7`) SHALL include explicit pack resolution for `PUB-GUIA-DE-NPCS` and report `smallCapsLeaks` and `tracoEspecial` counts alongside `dupShadowHeaders`, `dotEGlyphs`, and `fusedPowerActions`.

#### Scenario: `audit:pdf` v7 reports small-caps leaks and `Traço Especial` fallback titles
- **GIVEN** a built `*-ameacas` pack derived from a small-caps PDF
- **WHEN** `auditMaterial(materialId, { strict: true })` runs
- **THEN** it prints `smallCapsLeaks` and `tracoEspecial` counts and exits non-zero if Gate D32 detects errors

