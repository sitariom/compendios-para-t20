## MODIFIED Requirements

### Requirement: Canonical Biography Enforcement for Every Publication

Every `npc` actor of every publication SHALL carry the dual-blockquote biography contract defined by `actors-specification`: a creature quote with `border-left: 5px solid #800000`, a field-observer quote with `border-left: 5px solid #006400`, an Arial descriptive paragraph and the creature name highlighted with `color: #800000; font-weight: bold`, followed by a `Fonte:` footer citing the publication and page. The dual-blockquote biography contract SHALL be grounded in the publication's own text: the body of each blockquote MUST appear verbatim in the extracted PDF of that publication (normalization tolerant to justification hyphenation, accents and punctuation), and the attribution MUST reference (a) a character or creature whose name occurs in the source text, (b) the publication itself (`<título>, p. N`) or (c) the canonical statblock (`Ficha canônica, p. N`). Invented personas — including the project's *Grunk Ferroforja* chronicler outside the Dragão Brasil publications where he actually appears — MUST NOT sign a citation.

#### Scenario: Publication whose actors lack citation blockquotes

- **GIVEN** a publication whose 27 actors store a single `<p>` biography without blockquotes
- **WHEN** `npm run validate:conformance` runs
- **THEN** each non-compliant actor is reported with the missing marker
- **AND** the publication cannot be promoted to `PUBLICADO`

#### Scenario: Biography produced through the shared helper

- **GIVEN** an injector calling `buildCanonicalBiography({ citacao, observador, descricao, fonte })`
- **WHEN** the regenerated pack is validated
- **THEN** both blockquote colors, the Arial paragraph, the bold-red name and the `Fonte:` footer are found

#### Scenario: Biography quote paraphrased instead of transcribed

- **GIVEN** an NPC biography whose creature quote reads "Qualquer herói que pise aqui…" while the PDF says "…que pisa aqui…"
- **WHEN** `npm run validate:conformance` runs
- **THEN** the gate fails with `citação de biografia não é verbatim do PDF`
- **AND** the offending excerpt is printed for correction

#### Scenario: Citation signed by a persona absent from the material

- **GIVEN** a biography whose observer quote is attributed to `Grunk Ferroforja, Goblin Escriba` in a publication whose PDF does not contain that name
- **WHEN** the conformance gate runs
- **THEN** the gate fails with `atribuição de citação sem lastro no material`
- **AND** the message lists the accepted attributions (source character, publication, canonical statblock)

#### Scenario: Biography helper refuses to invent an observer

- **GIVEN** a call to `buildCanonicalBiography` without `observadorAutor`
- **WHEN** the injector runs
- **THEN** the helper throws, requiring an explicit attribution
