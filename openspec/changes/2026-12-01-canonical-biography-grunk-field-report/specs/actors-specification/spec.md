## MODIFIED Requirements

### Requirement: Canonical Biography Enforcement for Every Publication

Every `npc` actor of every publication SHALL carry the dual-blockquote biography contract: the creature quote first, with `border-left: 5px solid #800000`; the field-report quote second, with `border-left: 5px solid #006400`; then an Arial descriptive paragraph with the creature name highlighted `color: #800000; font-weight: bold`; and a `Fonte:` footer citing the publication and page.

#### Scenario: Publication whose actors lack citation blockquotes

- **GIVEN** a publication whose 27 actors store a single `<p>` biography without blockquotes
- **WHEN** `npm run validate:conformance` runs
- **THEN** each non-compliant actor is reported with the missing marker
- **AND** the publication cannot be promoted to `PUBLICADO`

#### Scenario: Biography produced through the shared helper

- **GIVEN** an injector calling `buildCanonicalBiography({ citacao, observador, descricao, fonte })`
- **WHEN** the regenerated pack is validated
- **THEN** both blockquote colors, the Arial paragraph, the bold-red name and the `Fonte:` footer are found

#### Scenario: Blocks emitted out of order

- **GIVEN** a biography whose `#006400` quote precedes the `#800000` quote
- **WHEN** the conformance gate runs
- **THEN** the actor is reported as out of the canonical block order

### Requirement: Biography Verbatim Transcription

The body of the creature blockquote MUST appear verbatim in the extracted PDF of that publication, with normalization tolerant to justification hyphenation, accents and punctuation. The field-report blockquote carries editorial prose and MUST NOT be required to be verbatim. When the source carries no line spoken by the creature, the authored line MUST be registered in `scripts/data/biografias-voz-e-reporte.json` as defined by *Authored Creature Lines Without Verbatim Support*.

#### Scenario: Biography quote paraphrased instead of transcribed

- **GIVEN** an NPC biography whose creature quote reads "Qualquer herói que pise aqui…" while the PDF says "…que pisa aqui…"
- **WHEN** `npm run validate:conformance` runs
- **THEN** the gate fails with `citação de biografia não é verbatim do PDF`
- **AND** the offending excerpt is printed for correction

#### Scenario: Field report is not held to verbatim

- **GIVEN** a correctly signed `#006400` field report whose text does not occur in the publication PDF
- **WHEN** the conformance gate runs
- **THEN** the report passes, because only the creature quote is held to verbatim transcription

### Requirement: Accepted Citation Attributions

The attribution of a biography blockquote MUST reference (a) a character or creature whose name occurs in the source text, (b) the publication itself (`<título>, p. N`), (c) the canonical statblock (`Ficha canônica, p. N`) or (d) the chronicler signature `Grunk Ferroforja, Goblin Escriba`, which SHALL be accepted in every publication as the field-report attribution. Any other persona invented for the material MUST NOT sign a citation.

#### Scenario: Citation signed by a persona absent from the material

- **GIVEN** a biography whose blockquote is attributed to a persona that occurs neither in the publication text nor among the accepted attributions
- **WHEN** the conformance gate runs
- **THEN** the gate fails with `atribuição de citação sem lastro no material`
- **AND** the message lists the accepted attributions (source character, publication, canonical statblock, Grunk Ferroforja)

#### Scenario: Grunk Ferroforja is accepted in every publication

- **GIVEN** a biography whose field-report block is signed `Grunk Ferroforja, Goblin Escriba` in a publication whose PDF does not contain that name
- **WHEN** the conformance gate runs
- **THEN** the attribution is accepted, because the chronicler signature is an editorial role and not a documentary source

#### Scenario: Biography helper refuses to invent an observer

- **GIVEN** a call to `buildCanonicalBiography` without `observadorAutor`
- **WHEN** the injector runs
- **THEN** the helper throws, requiring an explicit attribution

## ADDED Requirements

### Requirement: Canonical Signature of Each Biography Block

The `#800000` block SHALL be signed with the actor's own document name, literally. The `#006400` block SHALL be signed exactly `Grunk Ferroforja, Goblin Escriba`. The `Fonte:` footer SHALL cite the publication and page and MUST NOT be invented.

#### Scenario: Observer block carries a signature variant

- **GIVEN** a biography whose second blockquote is signed `Grunk Ferroforja, Goblin Repórter de Campo da Gazeta do Reinado`
- **WHEN** `npm run validate:conformance` runs
- **THEN** the gate fails naming the expected signature `Grunk Ferroforja, Goblin Escriba`

#### Scenario: Creature block signed by a third party

- **GIVEN** a biography whose `#800000` block is signed with a name other than the actor's own document name
- **WHEN** the conformance gate runs
- **THEN** the gate fails naming the signature the actor itself requires

### Requirement: Evidentiary Roles of the Biography Blocks

The two biography blockquotes SHALL have distinct evidentiary roles: the creature quote carries the creature's voice, the field report carries the chronicler's editorial prose.

#### Scenario: Field report that is not a report

- **GIVEN** an observer block whose body is a statblock line (`Humanoide (minotauro) Médio Iniciativa +6…`) or shorter than 80 characters
- **WHEN** the gate runs
- **THEN** it fails with `reporte de campo de Grunk ausente ou insuficiente`

### Requirement: Field Report Voice of Grunk Ferroforja

The field report MUST be first person, at least 80 characters long, free of internal em dashes, and limited to facts documented in the actor's own description or statblock. It MUST NOT be required to be verbatim.

#### Scenario: Observer block paraphrases the statblock instead of reporting

- **GIVEN** an observer block that restates the statblock prose rather than reporting from the field
- **WHEN** the gate runs
- **THEN** the block is rejected as an insufficient field report

#### Scenario: Field report carries an internal em dash

- **GIVEN** an otherwise valid field report containing an em dash inside its body
- **WHEN** the gate runs
- **THEN** the block is rejected, because internal dashes collide with the signature separator

### Requirement: Authored Creature Lines Without Verbatim Support

When the source only offers descriptive statblock prose, the authored creature line MUST be registered in `scripts/data/biografias-voz-e-reporte.json` under the actor `_id`.

#### Scenario: Authored creature line without verbatim support

- **GIVEN** a publication actor whose PDF only provides statblock description
- **WHEN** the biography carries a first-person line registered in `scripts/data/biografias-voz-e-reporte.json`
- **THEN** the gate accepts the authored line for that `_id`
- **AND** an unregistered non-verbatim line still fails with `citação de biografia não é verbatim do PDF`

### Requirement: Chronicles Signature Normalization

Observer blocks signed with any chronicler variant SHALL be normalized to `Grunk Ferroforja, Goblin Escriba`.

#### Scenario: Normalizer rewrites a signature variant

- **GIVEN** a biography signed `Goblin Repórter de Campo`, `Goblin Escriba da Gazeta do Reinado` or `Goblin Escriba e Historiador`
- **WHEN** `npm run biography:grunk` runs
- **THEN** the signature is rewritten to `Grunk Ferroforja, Goblin Escriba`

#### Scenario: Normalizer executed twice

- **GIVEN** `npm run biography:grunk` already applied to every Actor pack
- **WHEN** the command runs again
- **THEN** it reports zero modified actors

### Requirement: Third-Party Testimony Attribution

Third-party testimony previously stored in the observer block SHALL be folded into Grunk's report with attribution rather than discarded.

#### Scenario: Actor whose first blockquote quotes a third party

- **GIVEN** a biography whose `#800000` block is signed `Sir Galahad, o Humilhado` instead of the actor's name
- **WHEN** `npm run biography:grunk` runs
- **THEN** the `#800000` block is re-signed with the actor's own name
- **AND** the testimony reads `Sir Galahad, o Humilhado me garantiu: '…'` inside Grunk's report
