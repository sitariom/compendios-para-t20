## ADDED Requirements

### Requirement: Spell versus Power Classification Gate

Every `poder` document in the repository SHALL be cross-checked against the canonical Tormenta20 spell index (`packs/_source/magias` of the reference system). A `poder` whose normalized name equals a canonical spell name is a **violation**; spells MUST be `type: "magia"` with the `SpellData` schema. Conversely, every `magia` SHALL declare `circulo` between 1 and 5, `tipo` in `{arc, div, uni}`, `escola` in `{abj, adv, con, enc, evo, ilu, nec, tra}`, a valid `ativacao.execucao` and a non-empty `description.value`.

#### Scenario: Creature power whose name is a canonical spell

- **GIVEN** an actor-embedded item `type: "poder"` named *Bola de Fogo* created from a statblock line `Magias — ... lança magias como um mago`
- **WHEN** `npm run validate:conformance` runs
- **THEN** the gate reports `Divergência de classificação` naming actor, item and the expected `magia` type
- **AND** `npm run ci:quality` fails until the item is rebuilt as `magia`

#### Scenario: Spell item with incomplete schema

- **GIVEN** a `magia` item with `circulo` outside 1..5 or `escola` not in the canonical keys
- **WHEN** the conformance gate runs
- **THEN** the gate fails with the offending field and value

### Requirement: Canonical Biography Enforcement for Every Publication

Every `npc` actor of every publication SHALL carry the dual-blockquote biography contract defined in `actors-specification`: a creature quote with `border-left: 5px solid #800000`, a field-observer quote with `border-left: 5px solid #006400`, an Arial descriptive paragraph and the creature name highlighted with `color: #800000; font-weight: bold`.

#### Scenario: Publication whose actors lack citation blockquotes

- **GIVEN** a publication whose 27 actors store a single `<p>` biography without blockquotes
- **WHEN** the conformance gate runs
- **THEN** each non-compliant actor is reported
- **AND** the publication validator fails until `buildCanonicalBiography()` output is stored

#### Scenario: Complaint biography produced through the shared helper

- **GIVEN** an injector calling `buildCanonicalBiography({ citacao, observador, descricao })`
- **WHEN** the gate runs over the regenerated pack
- **THEN** both blockquote colors, the Arial paragraph and the bold-red name are found
- **AND** no manual HTML editing is required in the injector

## MODIFIED Requirements

### Requirement: Canonical Spell Item Schema & Classification

All spells created in `packs/Itens_T20` or embedded in actors SHALL comply with the Tormenta20 `SpellData` specification and SHALL be produced exclusively by `buildSpellItem()` in `scripts/create-entry.js`. The conformance gate SHALL verify every actor-embedded `magia` against that canonical schema: `system.resistencia.txt` drawn from the system spell index, `system.rolls[]` for any dice cited in the description, and no `CD <n>` inside the spell description.

#### Scenario: Spell attributes schema compliance
- **GIVEN** a spell item of type `magia`
- **WHEN** the item document is validated
- **THEN** `system.circulo` is an integer between 1 and 5
- **AND** `system.tipo` is one of `arc`, `div`, or `uni`
- **AND** `system.escola` is one of `abj`, `adv`, `con`, `enc`, `evo`, `ilu`, `nec`, `tra`
- **AND** `system.ativacao.execucao` is one of `action`, `reaction`, `move`, `full`, `free`, `passive`
- **AND** `system.ativacao.custo` matches the circle or published PM cost
- **AND** `system.description.value` contains the full formatted spell text

#### Scenario: Spell description cites a CD

- **GIVEN** a spell item whose description or resistance text cites `CD 24`
- **WHEN** the conformance gate runs
- **THEN** the spell is reported as non-compliant, because the CD belongs to the casting actor and not to the spell
- **AND** the description must be transcribed verbatim from the publication

