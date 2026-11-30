## ADDED Requirements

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
