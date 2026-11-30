## ADDED Requirements

### Requirement: Canonical Biography Enforcement for Every Publication

Every `npc` actor of every publication SHALL carry the dual-blockquote biography contract defined by `actors-specification`: a creature quote with `border-left: 5px solid #800000`, a field-observer quote with `border-left: 5px solid #006400`, an Arial descriptive paragraph and the creature name highlighted with `color: #800000; font-weight: bold`, followed by a `Fonte:` footer citing the publication and page.

#### Scenario: Publication whose actors lack citation blockquotes

- **GIVEN** a publication whose 27 actors store a single `<p>` biography without blockquotes
- **WHEN** `npm run validate:conformance` runs
- **THEN** each non-compliant actor is reported with the missing marker
- **AND** the publication cannot be promoted to `PUBLICADO`

#### Scenario: Biography produced through the shared helper

- **GIVEN** an injector calling `buildCanonicalBiography({ citacao, observador, descricao, fonte })`
- **WHEN** the regenerated pack is validated
- **THEN** both blockquote colors, the Arial paragraph, the bold-red name and the `Fonte:` footer are found

## MODIFIED Requirements

### Requirement: Canonical Threat and NPC Data Schema

Every Actor of type `npc` SHALL conform strictly to the Tormenta20 Foundry VTT system data model and canonical Threat Creator Macro v6 specifications. Each threat MUST include structured details (`nd`, `role`, `tipo`, `tamanho`), complete ability scores (`for`, `des`, `con`, `int`, `sab`, `car`) with `value`, `base`, `racial: 0`, and `bonus: 0`, core attributes (`pv`, `pm`, `defesa`, `cd`), full movement speeds object (`walk`, `burrow`, `climb`, `fly`, `swim`, `hover: false`, `unit: "m"`), and a biography produced exclusively by `buildCanonicalBiography()` in `scripts/create-entry.js`, which emits the primary atmospheric/creature quote (`border-left: 5px solid #800000`), the in-world field observer quote canonically featuring goblin chronicler Grunk Ferroforja (`border-left: 5px solid #006400`), the descriptive presentation paragraph (`font-family:Arial, sans-serif`) with the creature name highlighted in bold red (`color: #800000; font-weight: bold`) and a `Fonte: <publicação>, p. N` footer.

#### Scenario: Creating a canonical threat actor

- **GIVEN** a threat defined in an official Tormenta20 publication or Dragão Brasil
- **WHEN** the actor document is constructed
- **THEN** details contain valid `nd`, `papel` (solo, lacaio, padrao), `tipo`, and `tamanho`
- **AND** biography contains both blockquotes with the canonical border colors
- **AND** the second blockquote attributes field observations to Grunk Ferroforja
- **AND** the descriptive paragraph reproduces the publication's own text with a page citation

#### Scenario: Biography without source citation

- **GIVEN** an actor whose biography omits the `Fonte:` footer
- **WHEN** the conformance gate runs
- **THEN** the actor is reported as non-compliant and the source page must be supplied from `extracao.json`
