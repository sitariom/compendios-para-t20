## ADDED Requirements

### Requirement: Actor Sheet Field Audit

Every sampled `Actor` SHALL expose the canonical `system` field set of its type, and its rendered input fields SHALL agree with the stored values. The audit SHALL report total fields, missing fields, empty fields and value divergences per actor.

#### Scenario: Actor renders its stored values

- **GIVEN** an `npc` with attributes, skills, defences, hit points and biography stored
- **WHEN** the deep audit reads the rendered sheet
- **THEN** `atributos`, `attributes`, `pericias`, `tracos` and `detalhes` are present in `system`
- **AND** every critical input agrees with the document
- **AND** the report states how many fields were checked and how many were empty

#### Scenario: Actor with an unpopulated canonical block

- **GIVEN** an `npc` whose `system.dinheiro` is absent
- **WHEN** the deep audit compares against the canonical set
- **THEN** the sample fails naming `dinheiro`
