## ADDED Requirements

### Requirement: Canonical Spell Resistance Fields

Every `magia` item SHALL store `system.resistencia` in the canonical Tormenta20 convention: `pericia` MUST be empty, `atributo` MUST be the caster's spellcasting attribute (`int`, `sab` or `car`) — never the saving-throw attribute of the target — `bonus` MUST be `0` unless an enhancement raises the DC, and `txt` MUST be the short canonical phrase from the system spell index (e.g. `Vontade parcial`, `Fortitude reduz à metade`). The numeric spell DC SHALL NOT appear in `resistencia.txt` nor in `system.description.value`; it belongs to `actor.system.attributes.cd`.

#### Scenario: Spell built from a statblock resistance sentence

- **GIVEN** an item built with `resistencia: "Fortitude CD 24 reduz à metade"` for an arcane caster
- **WHEN** the item is written to a pack
- **THEN** `resistencia.pericia` is `""`, `resistencia.atributo` is `"int"`, `resistencia.bonus` is `0`
- **AND** `resistencia.txt` carries the canonical phrase without any `CD <n>`
- **AND** `makeSpell` aborts with an explicit error if the description still cites a DC

#### Scenario: Conformance gate rejects inferred resistance attribute

- **GIVEN** a `magia` whose `resistencia.atributo` is `sab`, `con` or `des` (target saving-throw attribute)
- **WHEN** `npm run validate:conformance` runs
- **THEN** the gate fails naming actor, item and the received attribute
- **AND** the failure message states that the attribute is the caster's DC attribute

### Requirement: Spell DC Belongs to the Actor

The numeric spell DC SHALL NOT be stored in the spell item. On the actor, `system.attributes.cd` SHALL be at least the CD declared in the statblock line `Magias <nome> lança magias ... (CD nn`. For NPCs without that line the gate SHALL NOT assert a value, because the sheet CD also covers statblock abilities (e.g. `Fortitude CD 13`) and is curated by `validate:fidelity`. No CD value SHALL be derived by arithmetic or copied from another creature.

#### Scenario: Caster whose sheet CD is below the declared spell DC

- **GIVEN** *Zort-Wert*, whose PDF declares `(CD 22, 24 para necromancia)`, with `attributes.cd = 18`
- **WHEN** `npm run validate:conformance` runs
- **THEN** the gate fails with `attributes.cd 18 é menor que a CD de conjuração declarada no PDF (22)`

#### Scenario: Non-caster with an ability DC

- **GIVEN** *Lacedon Lacerado*, whose statblock declares `Fortitude CD 13` inside a special ability and has no `Magias` line
- **WHEN** the conformance gate runs
- **THEN** no CD assertion is made on the actor
- **AND** `validate:fidelity` keeps auditing its curated CD
