# journals-specification Specification

## Purpose
The journals-specification capability defines the authoritative specification and quality contracts for creating and validating all Journal documents (Adventures, Supplements, Official Rules, and Campaign Guides) in `packs/Diarios_T20` for the Tormenta20 system on Foundry VTT.

## Requirements

### Requirement: JournalEntry and JournalEntryPage Architecture
Every Journal document SHALL contain one or more `pages` conforming to the Foundry VTT v10+ `JournalEntryPage` schema. Text pages MUST declare `type: "text"` and contain clean, semantic HTML content within `text.content`.

#### Scenario: Registering a multi-page adventure journal
- **GIVEN** an adventure from Dragão Brasil (e.g. Memórias das Armas in DB #227)
- **WHEN** the journal document is compiled into `Diarios_T20`
- **THEN** it contains ordered pages representing each adventure chapter
- **AND** each page has unique `_id`, valid `title`, and structured HTML text

### Requirement: Canonical Styling and Thematic Typography
Adventure and rule pages SHALL use canonical styling standards matching Tormenta20 visual aesthetics:
- Dual quote blocks: Creature speech and chronicler quotes styled in HTML `<blockquote>`.
- Information callout boxes: Sidebars and special mechanics enclosed in thematic containers.
- Tables: Responsive HTML tables with header rows (`<th>`) and alternating row styling.

#### Scenario: Formatting lore and chronicler observations
- **GIVEN** rule text or flavor text in a journal page
- **WHEN** the page content is rendered
- **THEN** quotations are wrapped in semantic `<blockquote>` tags with author attribution
- **AND** headings follow strict visual hierarchy (`<h1>` through `<h3>`)

### Requirement: Compendium Cross-Referencing via UUID Links
Journal pages referencing creatures, weapons, spells, or roll tables SHALL use Foundry's `@UUID[...]` syntax (e.g. `@UUID[Compendium.compendios-para-t20.Ameacas_T20.Actor.<id>]{<Nome>}`) to provide direct interactive link access for Game Masters during sessions.

#### Scenario: Clicking an encounter link inside an adventure text
- **GIVEN** an encounter description naming a threat like Inumano or Lynel
- **WHEN** the journal page is read in Foundry VTT
- **THEN** the creature name is an active `@UUID` compendium link
- **AND** clicking the link opens the corresponding actor sheet from `Ameacas_T20`

### Requirement: Dragão Brasil #230 Journals Subdocument Architecture
All journals from Dragão Brasil #230 (*O Reino dos Pesadelos*, *Aventura: A Corrida Brutal*) SHALL be stored in `packs/Diarios_T20` inside the canonical *Dragão Brasil* folder. Conforming to Hotfix v1.6.2, `JournalEntry.pages` MUST strictly be an array of string IDs (`[pageId1, pageId2, ...]`), with the full page subdocument stored under `!journal.pages!journalId.pageId`.

#### Scenario: Journal pages resolution
- **GIVEN** a journal from DB #230
- **WHEN** inspected in the LevelDB pack
- **THEN** `pages` contains string IDs only
- **AND** all corresponding page keys exist in LevelDB with formatted HTML content

### Requirement: Dragão Brasil #231 Canonical Journal Storage
All journals from Dragão Brasil #231 (*A Vastidão Dourada de Halak-Tûr*, *Aventura: Circo Sombrio*, *Gazeta do Reinado — Edição 163*) SHALL be stored in `packs/Diarios_T20` inside the canonical folder *Dragão Brasil* (`Wk4e0z6eXGf3uY6c`) with strictly 16-character alphanumeric primary IDs (`/^[a-zA-Z0-9]{16}$/`). Each journal's `pages` field MUST be an array of string IDs (`[pageId1, pageId2, ...]`).

#### Scenario: Journal folder placement and identifier shape
- **GIVEN** the three journals of Dragão Brasil #231
- **WHEN** the pack `Diarios_T20` is audited
- **THEN** each journal sits in the folder `Wk4e0z6eXGf3uY6c` and its `_id` matches `/^[a-zA-Z0-9]{16}$/`
- **AND** each journal's `pages` array contains only 16-character string IDs, never page objects

### Requirement: Dragão Brasil #231 Journal Page Subdocuments
Every page of a Dragão Brasil #231 journal SHALL be stored as a standalone subdocument under `!journal.pages!journalId.pageId`, and that page MUST declare `type: "text"`, `ownership: { default: -1 }`, and rich semantic HTML formatting.

#### Scenario: Halak-Tûr comprehensive setting journal
- **GIVEN** the lore and geography of Halak-Tûr
- **WHEN** the journal entry is validated
- **THEN** it contains at least 7 detailed pages covering introduction, peoples (Ferani, Dai-Kerat, Kuans), religion (Azgher, Sszzaas, Tanna-Toh), interest points (Solário de Cette, Gruta da Perdição), and desert threats

#### Scenario: Circo Sombrio adventure journal
- **GIVEN** the Breves Jornadas: Circo Sombrio adventure
- **WHEN** the journal entry is validated
- **THEN** it contains at least 6 structured pages covering summary, Cenas 1 to 4, attractions, and epilogue

#### Scenario: Gazeta do Reinado Edição 163 journal
- **GIVEN** the chronicles in Gazeta do Reinado #163
- **WHEN** the journal entry is validated
- **THEN** it contains at least 2 pages detailing the fall of Keenn and the Tarvica senatorial contests

### Requirement: Dragão Brasil #232 Canonical Journal Integration
All journals from Dragão Brasil #232 (*Cenário: Licantropos Artonianos*, *Aventura: Monstros e Homens*, *Gazeta do Reinado — Edição 164*) SHALL be stored in `packs/Diarios_T20` inside the canonical folder *Dragão Brasil* (`Wk4e0z6eXGf3uY6c`) with strictly 16-character alphanumeric primary IDs (`/^[a-zA-Z0-9]{16}$/`). Each journal's `pages` field MUST be an array of string IDs, with each page stored under `!journal.pages!journalId.pageId`, having `type: "text"` and `ownership: { default: -1 }`.

#### Scenario: Licantropos Artonianos setting journal
- **GIVEN** the lore and rules of lycanthropy in Arton
- **WHEN** the journal entry is validated
- **THEN** it contains at least 6 detailed pages covering the curse, current lore, hybrid and beast forms, the five lineages, and controlling the transformation

#### Scenario: Monstros e Homens adventure journal
- **GIVEN** the Breves Jornadas: Monstros e Homens adventure
- **WHEN** the journal entry is validated
- **THEN** it contains at least 8 structured pages covering summary, Cenas 1 to 7, and epilogue

### Requirement: Self-Contained Playable Adventure Journals (Zero-PDF Play)
Every v3 adventure journal (`PUB-*`, `RT20-*`, `DB-*`) SHALL be structured so the Game Master can run the entire adventure directly inside Foundry VTT without opening the PDF: read-aloud narration boxes (`<blockquote>`), GM-only notes (`<section class="secret">`), complete NPC Q&A/dialogue trees, skill DCs, environmental hazards, complex hazards, inline Foundry rolls (`[[/r ...]]`), epilogue/hooks, and a dedicated **Índice Completo do Mestre** page listing every artifact of the publication.

#### Scenario: Running an adventure strictly from Foundry VTT
- **GIVEN** a v3 adventure journal (e.g. *A Voz das Marés* or *Fúlgor dos Deuses #25*)
- **WHEN** the journal is opened in Foundry VTT
- **THEN** every scene, test DC, trap, dialogue choice, secret note and reward is accessible directly inside the journal pages
- **AND** an index page provides one-click access to all actors, items, roll tables and macros

### Requirement: Verified 100% @UUID Cross-Reference Coverage
In `scripts/lib/v3-pack-writer.js`, journal placeholder tokens (`{{actor|item|table|macro|journal:Nome|Label}}`) MUST resolve to deterministic `@UUID[Compendium.compendios-para-t20.<pack>.<DocType>.<id>]{Label}` links. `requireFullJournalLinks` SHALL default to `true`, rejecting any unresolved placeholder or unlinked artifact (unless explicitly opted out for non-adventure supplement packs). Furthermore, `npm run validate:conformance` (Gate D5) MUST verify that every `@UUID[Compendium.compendios-para-t20.*]` inside non-legacy journals resolves to a real local document.

#### Scenario: Unresolved or broken @UUID link blocks the build and conformance gate
- **GIVEN** a v3 journal page referencing a missing actor/item/table/macro UUID
- **WHEN** `v3-pack-writer.js` or `npm run validate:conformance` (Gate D5) runs
- **THEN** validation fails listing the exact broken UUID or unlinked document

#### Scenario: Live Foundry VTT resolution via fromUuid()
- **GIVEN** a published v3 module loaded in Foundry VTT
- **WHEN** Playwright executes `await fromUuid(uuid)` on every `@UUID` found in the adventure journals
- **THEN** 100% of links resolve to non-null Foundry documents with 0 errors

### Requirement: Structured Navigation, Grids & Zero Raw PDF Dumps
Non-legacy reference and index journals SHALL present clean, scannable HTML free of raw PDF page dumps (`<h3>Referência — p. N</h3>`) and PDF watermarks (`Felipe Simões de Almeida`). Multi-journal publications (such as `PUB-LIVRO-BASICO`) MUST connect journals via a shared cross-navigation hub bar (`t20-hub-nav`), provide previous/next footers (`t20-journal-nav`) on every page, format dense indexes in responsive multi-column grids (`t20-index-grid`) mirroring compendium `!folders!` hierarchies, and dedicate standalone journals to *Perícias e Usos* and *Condições* when published in the source PDF.

#### Scenario: Gate D11 rejects raw PDF dumps or watermarks in journals
- **GIVEN** a non-legacy journal page containing `<h3>Referência — p. 170</h3>` or a residual PDF watermark
- **WHEN** `checkV3JournalQuality()` runs during `npm run validate:conformance`
- **THEN** validation fails naming the journal pack, page, and offending artifact

#### Scenario: PUB-LIVRO-BASICO journals expose complete navigation
- **GIVEN** the 4 journals (29 pages) in `pub-livro-base-diarios`
- **WHEN** inspected by `npm run test:v3` and `npm run validate:pub:livro-basico`
- **THEN** 29/29 pages contain navigation markup (`t20-hub-nav` or `t20-journal-nav`)
- **AND** 0 pages contain raw PDF dumps or watermarks
- **AND** 100% of `@UUID` links resolve cleanly under Gate D5
