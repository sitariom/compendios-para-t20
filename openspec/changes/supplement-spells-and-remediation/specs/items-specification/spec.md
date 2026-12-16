## ADDED Requirements

### Requirement: Supplement Spells Extraction and Verified Visual/Mechanical Parity
Official Tormenta20 supplement compendiums (`PUB-DEUSES-DE-ARTON`, `PUB-HEROIS-DE-ARTON`, `PUB-AMEACAS-DE-ARTON`, `PUB-BESTIARIO-DE-ARTON`, `PUB-GUERRA-ARTONIANA`, and compatible `PUB-GHANOR-RPG` spells) SHALL extract their published spell blocks into hierarchical `-magias` packs under `packs/livros/` when run with `--suplementos`, preserving verbatim PDF prose, wrapped multi-line titles, `aprimoramentos[]`, combat `rolls[]` for damage/healing dice, verified non-placeholder icons (prohibiting `mystery-man.svg`), and canonical `BaseEffect` ActiveEffects harvested from `scripts/data/tormenta20-supplement-spells.json` or deterministic text rules.

#### Scenario: Extracting unpublished supplement spells from Deuses de Arton and Herois de Arton
- **GIVEN** the extracted PDF pages in `catalogo/materiais/PUB-DEUSES-DE-ARTON/extracao.json.gz` and `PUB-HEROIS-DE-ARTON/extracao.json.gz`
- **WHEN** `node scripts/extract-runner.js --all-magias --suplementos --apply` executes
- **THEN** all published supplement spells (including 2-line titles such as *Arsenal de Allihanna* and *Desfazer Engenhoca*) are created cleanly in `pub-deuses-art-magias` and `pub-herois-art-magias`
- **AND** zero placeholders (`mystery-man.svg`) are assigned, damage/healing spells include `rolls[]`, and `validate:conformance` plus `avrl` pass with 0 errors

#### Scenario: Fixing OCR spacing and multi-line field headers in DB-0233 and Ghanor RPG
- **GIVEN** `DB-0233` p. 33 (*Controlar Ar* with `Dura ção:`) and `PUB-GHANOR-RPG` p. 155 (*Dissipar Magia* with 4+ field lines)
- **WHEN** `extrairMagias` parses those pages
- **THEN** `Execução`, `Alcance`, and `Duração` are parsed completely with zero `CAMPOS_INCOMPLETOS` rejections

### Requirement: Editorial Sentence Filtering in Prose Item Extraction
`scripts/varrer-itens.js` SHALL reject non-item editorial sentences containing exclamation/question/colon punctuation (`!?:;`) or leading Portuguese connectives regardless of letter casing in `nomeDeItemValido`.

#### Scenario: Rejecting editorial catchphrase in DB-0226
- **GIVEN** `DB-0226` page 1 containing `"também para a sua mesa de jogo!"`
- **WHEN** `node scripts/extrair-itens-prosa.js` runs
- **THEN** the editorial string is excluded from `catalogo/itens-prosa.json` and `catalogo/itens-prosa.md`

### Requirement: Deterministic ActiveEffect Enrichment for Equipment and Powers
`scripts/avrl-runner.js` SHALL deterministically generate canonical `BaseEffect` subdocuments (`!items.effects!`) for non-legacy items and powers whose verbatim descriptions state explicit static modifiers (Defense, Attack, Attributes, Skills, Resistances, or Damage Reduction) without inventing unstated numbers.

#### Scenario: Enriching equipment and power items with explicit static bonuses
- **GIVEN** items in `pub-deuses-art-equipamentos` or `db-0231-poderes` declaring explicit static modifiers such as `+1 em Sabedoria`, `+1 em Constituição`, or `+5 em testes de Fortitude`
- **WHEN** `npm run avrl` runs across the packs
- **THEN** corresponding canonical `BaseEffect` ActiveEffects targeting `system.atributos.*` / `system.pericias.*` / `system.attributes.defesa.bonus` are persisted in LevelDB subdocuments and pass `validate:conformance`
