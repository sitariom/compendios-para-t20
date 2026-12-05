## MODIFIED Requirements

### Requirement: Content Fidelity Gates Beyond Classification

The audit loop SHALL verify not only the classification of documents but the fidelity of the textual fields the sheet renders: spell resistance fields, absence of spell DC in item text, actor `attributes.cd` against the PDF, and each biography block bound to its evidentiary role. Each failure SHALL fail the pipeline (`validate:conformance` → `validate:all` → `ci:quality`).

#### Scenario: Full pipeline after a content regression

- **GIVEN** an injector that reintroduces `resistencia.txt = "Fortitude CD 24 reduz à metade"`
- **WHEN** `npm run ci:quality` runs
- **THEN** `validate:conformance` fails on Gate A2
- **AND** `ci:quality` exits non-zero before publish

#### Scenario: Field report is not treated as a transcription

- **GIVEN** a biography whose field report does not occur in the publication PDF but is correctly signed
- **WHEN** `npm run validate:conformance` runs
- **THEN** the report is not reported as lacking verbatim support
- **AND** its signature and prose length are still enforced

### Requirement: Publication Biography Remediator

The repository SHALL provide `scripts/normalize-biographies-from-pdf.js` (`npm run biography:normalize`) that rebuilds biographies from the publication's `extracao.json`, preserving the descriptive paragraph and writing only when the source entry is located. The tool MUST be idempotent and MUST NOT fabricate text when a verbete cannot be found.

#### Scenario: Remediating a legacy publication

- **GIVEN** a publication whose actors carry invented citations
- **WHEN** `node scripts/normalize-biographies-from-pdf.js --material PUB-X --slug pub-x --apply` runs
- **THEN** every located NPC receives a creature line transcribed from the material and a field report signed with the chronicler signature
- **AND** NPCs whose verbete is not found are reported and left untouched
- **AND** re-running the command produces no further changes

#### Scenario: Spell DC remediation on legacy packs

- **GIVEN** an actor with `attributes.cd = 13` while its PDF has no `Magias` line
- **WHEN** the remediator runs with `--apply`
- **THEN** `attributes.cd` becomes `0` and the change is reported

## ADDED Requirements

### Requirement: Remediator Emits the Two-Voice Contract

The remediator SHALL sign the creature line with the actor's own document name and the field report with `Grunk Ferroforja, Goblin Escriba`. It MUST NOT sign an observer block with a documentary attribution such as `Ficha canônica, p. N`, which belongs in the `Fonte:` footer.

#### Scenario: Remediator output survives the conformance gate

- **GIVEN** a legacy publication remediated by `npm run biography:normalize`
- **WHEN** `npm run validate:conformance` runs immediately afterwards
- **THEN** the remediated actors pass Gate B1, because the observer block is signed with the chronicler signature rather than with a page reference

### Requirement: Two-Voice Biography Conformance Gate (B2)

The conformance gate SHALL verify, for every `npc` of every `Actor` pack under `packs/`, that the biography carries both blocks in canonical order with the exact signatures, and SHALL accept a non-verbatim creature line only when the actor `_id` is registered in `scripts/data/biografias-voz-e-reporte.json`. The verbatim check SHALL run wherever an extraction exists and SHALL be reported as skipped where it does not.

#### Scenario: Gate refuses an unregistered non-verbatim line

- **GIVEN** an actor whose creature line does not occur in the PDF and whose `_id` is absent from `scripts/data/biografias-voz-e-reporte.json`
- **WHEN** `npm run validate:conformance` runs
- **THEN** the gate fails with `citação de biografia não é verbatim do PDF`

#### Scenario: Biography regresses in a magazine pack

- **GIVEN** an Actor pack under `packs/revistas/` whose npc biography loses the `#006400` block
- **WHEN** the conformance gate runs
- **THEN** the regression is reported for that pack
- **AND** the run fails, because coverage is no longer limited to the publication directories

#### Scenario: Gate is skipped without extraction

- **GIVEN** a publication whose extraction is unavailable on disk
- **WHEN** the verbatim check runs
- **THEN** the check is skipped and the skip is reported, so an unverified publication is never presented as verified

#### Scenario: Gate reports the scope it swept

- **GIVEN** a repository whose Actor packs live in more than one directory under `packs/`
- **WHEN** the biography gate finishes
- **THEN** its report states how many Actor packs and actors were swept and which directories were out of scope
- **AND** a partial sweep is never printed as an unqualified approval of every publication
