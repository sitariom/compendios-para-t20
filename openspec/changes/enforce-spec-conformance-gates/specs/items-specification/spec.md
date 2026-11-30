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

### Requirement: Canonical Threat and NPC Data Schema

The biography of every Threat and NPC SHALL be produced by `buildCanonicalBiography()` in `scripts/create-entry.js`, which emits the primary creature quote (`#800000`), the in-world observer quote (`#006400`), the Arial descriptive paragraph with the name in bold red and a `Fonte: <publicação>, p. N` footer citing the source page.

#### Scenario: Biography without source citation

- **GIVEN** an actor whose biography omits the `Fonte:` footer
- **WHEN** the conformance gate runs
- **THEN** the actor is reported as non-compliant and the source page must be supplied from `extracao.json`
