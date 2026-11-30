## MODIFIED Requirements

### Requirement: Canonical Biography Citations Must Be Grounded in the Source

The dual-blockquote biography contract SHALL be grounded in the publication's own text. The body of each blockquote MUST appear verbatim in the extracted PDF of that publication (normalization tolerant to justification hyphenation, accents and punctuation). The attribution MUST reference (a) a character or creature whose name occurs in the source text, (b) the publication itself (`<título>, p. N`) or (c) the canonical statblock (`Ficha canônica, p. N`). Invented personas — including the project's *Grunk Ferroforja* chronicler outside the Dragão Brasil publications where he actually appears — MUST NOT sign a citation.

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
