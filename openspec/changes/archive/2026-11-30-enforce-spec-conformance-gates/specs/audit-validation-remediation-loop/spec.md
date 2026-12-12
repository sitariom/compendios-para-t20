## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Iterative Multi-Pass Auto-Remediation Loop and Lifecycle Hooks

The remediation loop SHALL include a `poder→magia` classification hook driven by `scripts/spell-library.js`: when a `poder` name matches a canonical spell, AVRL rebuilds it as `magia` with the canonical schema, counts one correction and re-enters the loop until convergence. The conformance gate (`npm run validate:conformance`) is mandatory in `ci:quality` and in `validate:all`.

#### Scenario: AVRL converges after reclassifying a spell

- **GIVEN** a publication with four `poder` items named after canonical spells
- **WHEN** `npm run avrl` runs
- **THEN** iteration #1 reclassifies them to `magia` and counts four corrections
- **AND** iteration #2 reports zero anomalies

### Requirement: Spell, Power and Roll Schema Fidelity Gate

Actor-embedded items of a monitored publication SHALL additionally satisfy the magia/poder classification gate. Damage or healing dice cited in a description MUST carry a `rolls[]` entry whose `parts[1][0]` is a canonical skill key for `ataque` rolls and a canonical damage type for `dano` rolls.

#### Scenario: Spell with dice and no roll

- **GIVEN** a newly reclassified `magia` citing `8d6 pontos de dano de fogo`
- **WHEN** the conformance gate runs
- **THEN** the item must expose a `dano` roll with `8d6` / `fogo`
