## MODIFIED Requirements

### Requirement: Canonical Biography Enforcement for Every Publication

Every `npc` actor of every publication SHALL carry the two-voice biography contract: a `blockquote` with `border-left: 5px solid #800000` holding the creature's own words in first person, signed exactly with the actor's own document name, followed by a `blockquote` with `border-left: 5px solid #006400` holding the *Gazeta do Reinado* field report written by the goblin chronicler Grunk Ferroforja, signed exactly `Grunk Ferroforja, Goblin Escriba`. After the two blocks SHALL come an Arial descriptive paragraph with the creature name highlighted in `color: #800000; font-weight: bold`, and a `Fonte: <publicação>, p. N` footer whenever the publication and page are known; the footer MUST NOT be invented.

#### Scenario: Publication whose actors lack citation blockquotes

- **GIVEN** a publication whose 27 actors store a single `<p>` biography without blockquotes
- **WHEN** `npm run validate:conformance` runs
- **THEN** each non-compliant actor is reported with the missing marker
- **AND** the publication cannot be promoted to `PUBLICADO`

#### Scenario: Biography produced through the shared helper

- **GIVEN** an injector calling `buildCanonicalBiography({ citacao, observador, descricao, fonte })`
- **WHEN** the regenerated pack is validated
- **THEN** both blockquote colors, the Arial paragraph, the bold-red name and the `Fonte:` footer are found
- **AND** the observer signature normalizes to `Grunk Ferroforja, Goblin Escriba`

#### Scenario: Biography quote paraphrased instead of transcribed

- **GIVEN** an NPC biography whose creature quote reads "Qualquer herói que pise aqui…" while the PDF says "…que pisa aqui…" and the actor is not registered as authored
- **WHEN** `npm run validate:conformance` runs
- **THEN** the gate fails with `citação de biografia não é verbatim do PDF`
- **AND** the offending excerpt is printed for correction

#### Scenario: Citation signed by a persona absent from the material

- **GIVEN** a biography whose observer block is signed by a persona that is neither Grunk Ferroforja nor a witness folded into his report, such as `Sir Galahad, o Humilhado`
- **WHEN** the conformance gate runs
- **THEN** the gate fails with `reporte de campo assinado por … — a assinatura canônica é "Grunk Ferroforja, Goblin Escriba"`
- **AND** the same witness text is accepted once Grunk signs the report and attributes the testimony inside it

#### Scenario: Biography helper refuses to invent an observer

- **GIVEN** a call to `buildCanonicalBiography` without `observadorAutor`
- **WHEN** the injector runs
- **THEN** the helper throws, requiring an explicit attribution

## ADDED Requirements

### Requirement: Evidentiary Roles of the Biography Blocks

The two biography blockquotes SHALL have distinct evidentiary roles. The creature quote MUST be verbatim from the publication's extracted PDF whenever the source contains speech by that creature; when the source only offers descriptive statblock prose, the authored creature line MUST be registered in `scripts/data/biografias-voz-e-reporte.json` under the actor `_id`. The field report is editorial prose by Grunk Ferroforja and MUST NOT be required to be verbatim; it MUST be first person, at least 80 characters long, free of internal em dashes, and limited to facts documented in the actor's own description or statblock. Signature variants of the chronicler (`Goblin Repórter de Campo`, `Goblin Escriba da Gazeta do Reinado`, `Goblin Escriba e Historiador`) MUST be rejected. Third-party testimony previously stored in the observer block SHALL be folded into Grunk's report with attribution rather than discarded.

#### Scenario: Actor whose observer block carries a signature variant

- **GIVEN** a biography whose second blockquote is signed `Grunk Ferroforja, Goblin Repórter de Campo da Gazeta do Reinado`
- **WHEN** `npm run validate:conformance` runs
- **THEN** the gate fails naming the expected signature `Grunk Ferroforja, Goblin Escriba`

#### Scenario: Actor whose first blockquote quotes a third party

- **GIVEN** a biography whose `#800000` block is signed `Sir Galahad, o Humilhado` instead of the actor's name
- **WHEN** `npm run biography:grunk` runs
- **THEN** the `#800000` block is re-signed with the actor's own name
- **AND** the testimony reads `Sir Galahad, o Humilhado me garantiu: ‘…’` inside Grunk's report

#### Scenario: Authored creature line without verbatim support

- **GIVEN** a publication actor whose PDF only provides statblock description
- **WHEN** the biography carries a first-person line registered in `scripts/data/biografias-voz-e-reporte.json`
- **THEN** the gate accepts the authored line for that `_id`
- **AND** an unregistered non-verbatim line still fails with `citação de biografia não é verbatim do PDF`

#### Scenario: Field report that is not a report

- **GIVEN** an observer block whose body is a statblock line (`Humanoide (minotauro) Médio Iniciativa +6…`) or shorter than 80 characters
- **WHEN** the gate runs
- **THEN** it fails with `reporte de campo de Grunk ausente ou insuficiente`

#### Scenario: Normalizer executed twice

- **GIVEN** `npm run biography:grunk` already applied to every Actor pack
- **WHEN** the command runs again
- **THEN** it reports zero modified actors
