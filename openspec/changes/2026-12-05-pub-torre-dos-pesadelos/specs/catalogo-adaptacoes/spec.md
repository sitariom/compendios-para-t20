## ADDED Requirements

### Requirement: Legacy Collision Policy — Case-by-Case with Measured Report

When a `T20_valido` material has a counterpart already present as `LEGADO_MANUAL` content, the catalog SHALL NOT decide the adaptation at material level. It SHALL produce a document-by-document comparison report under `catalogo/relatorios/` before any injection, and adaptation SHALL follow that measured report.

#### Scenario: Colliding book with more legacy documents than source candidates

- **GIVEN** a `T20_valido` book whose legacy counterpart holds more documents than the extraction found (e.g. *Ameaças de Arton*: 485 legacy vs 231 candidates)
- **WHEN** the adaptation is planned
- **THEN** no document is injected from that book
- **AND** the report records the counts and names the legacy set as the surviving source

#### Scenario: Colliding book where the source adds real coverage

- **GIVEN** a `T20_valido` book whose extraction covers documents absent from the legacy set (e.g. *Bestiário de Arton*: 99 candidates vs 61 legacy)
- **WHEN** the adaptation is planned
- **THEN** the report enumerates the uncovered documents by name and page
- **AND** only those are adapted, each with `Fonte:` pointing at the source PDF

#### Scenario: Book with no legacy counterpart

- **GIVEN** a `T20_valido` book with no legacy counterpart and full extraction coverage (e.g. *Torre dos Pesadelos*)
- **WHEN** the adaptation runs
- **THEN** the whole playable content is adapted into its own hierarchical packs
- **AND** `legacyPurges` is empty

#### Scenario: Report is the audit trail of a deferred material

- **GIVEN** a material deferred because the legacy already covers it
- **WHEN** its catalog status is inspected
- **THEN** the entry names the report file that justifies the deferral
- **AND** the deferral is never silent
