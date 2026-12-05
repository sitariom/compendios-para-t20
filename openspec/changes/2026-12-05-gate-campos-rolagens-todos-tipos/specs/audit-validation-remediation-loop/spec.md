## ADDED Requirements

### Requirement: Every Creation Type Sampled on Screen

The screen gate SHALL sample at least one document of every `tipo:subtipo` present in the material, including `Playlist`, and SHALL reach `--por-tipo` documents per type (default 3). A type present in the catalog but absent from the sample plan SHALL fail the run.

#### Scenario: Material with mixed creation types

- **GIVEN** a material whose artifacts include `Actor` (`npc`, `hazard`, `character`), `Item` (`arma`, `magia`, `consumivel`), `JournalEntry`, `RollTable`, `Macro` and `Playlist`
- **WHEN** the screen gate builds its sample plan
- **THEN** every one of those `tipo:subtipo` pairs has at least one sampled document
- **AND** the report lists the covered pairs and the count per pair

#### Scenario: Type present in the catalog but missing from the plan

- **GIVEN** a material with a `Playlist` document in `catalogo/artefatos.json`
- **WHEN** the sample plan is built and the playlist is absent
- **THEN** the run fails naming the uncovered type

### Requirement: Canonical Field Completeness and Rendered Value Agreement

Every sampled document SHALL be compared against the canonical field set of its type from `scripts/data/campos-canonicos.json`. A missing canonical field SHALL fail the sample; a present-but-empty field SHALL be reported by name. Critical input fields SHALL also be compared between the rendered sheet and the stored document.

#### Scenario: Document missing a canonical field

- **GIVEN** an `Item` document without `system.equipado2`
- **WHEN** the deep audit runs
- **THEN** the sample fails naming `equipado2`
- **AND** the report records the full canonical set and the missing keys

#### Scenario: Sheet renders a field that does not match the document

- **GIVEN** an `npc` whose stored `system.attributes.pv.value` is `500`
- **WHEN** the rendered sheet shows `50` in `[name="system.attributes.pv.value"]`
- **THEN** the sample fails naming the field, the stored value and the rendered value

### Requirement: Executable Behaviours Exercised on Screen

The gate SHALL execute the behaviours a document offers: every weapon attack and every rollable power or spell of a sampled `Actor`, the `roll()` of rollable `Item` subtypes, a draw that reaches every result of a `RollTable`, every `ActiveEffect` toggle-and-restore, every page of a `JournalEntry`, the command of a `Macro`, and the opening of a `Playlist`. Each execution SHALL record success or the exact error.

#### Scenario: Actor with attacks, powers and spells

- **GIVEN** an `npc` carrying two weapons, a power with `system.rolls` and a spell
- **WHEN** the deep audit runs
- **THEN** initiative, both attacks, the power roll and the spell roll each produce a chat card with a numeric total
- **AND** any exception fails the sample with its message

#### Scenario: Macro that opens a dialog

- **GIVEN** a `Macro` whose command opens a `DialogV2` panel
- **WHEN** the gate executes it
- **THEN** the dialog text is captured, the dialog is closed and the sample passes only if no exception was thrown

#### Scenario: Table whose results are not all reachable

- **GIVEN** a `RollTable` with a result range no draw can reach
- **WHEN** the gate draws up to four times the number of results
- **THEN** the sample fails listing the unreached results

#### Scenario: Journal with multiple pages

- **GIVEN** a `JournalEntry` with nine pages
- **WHEN** the deep audit runs
- **THEN** all nine pages are rendered, each screenshot is written and any page with empty content fails

### Requirement: Deep Mode Gate for Publication

A material SHALL only be promoted to `PUBLICADO` when the report was produced in deep mode. The legacy shallow path SHALL remain available for debugging via `--no-deep` and SHALL be recorded as `modo: "legacy"`, never as sufficient evidence for publication.

#### Scenario: Report produced without deep mode

- **GIVEN** a report whose `modo` is `legacy`
- **WHEN** the catalog promotion is evaluated
- **THEN** the material is not promoted to `PUBLICADO`
