## ADDED Requirements

### Requirement: Canonical Threat Actors of Fúlgor dos Deuses Edition 21
All 5 threats from Edition 21 (*A Cripta de Keenn*) SHALL reside in `rt20-021-ameacas` under `packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-21/rt20-021-ameacas` with 16-char `fld21*` IDs, 34 skills, dynamic defense base (`base + des === value`), atomic abilities, embedded equipment (`equipado: false`), and 2-Minute Tabletop tokens.

#### Scenario: Edition 21 threats schema validation
- **GIVEN** Gorlogg do Rancor (ND 1), Cicatriz de Keenn (ND 1/2), Guardião das Cinzas (ND 1/2), Protetor de Keenn (ND 1), and Protetor Fullgori (ND 2)
- **WHEN** `npm run validate:fullgor21` executes
- **THEN** all 5 actors pass statblock, skill, equipment, token, and Fullgor trait assertions with 0 errors

### Requirement: Adventure Journal, Roll Table, and Narrative Macro for Edition 21
`rt20-021-diarios` SHALL contain *Fúlgor dos Deuses — Edição 21: A Cripta de Keenn* (5+ pages), `rt20-021-tabelas` SHALL contain the *Armas da Ira (1d4)* roll table, and `rt20-021-macros` SHALL contain the Edition 21 tracker macro.

#### Scenario: Edition 21 journal, table, and macro validation
- **GIVEN** the Edition 21 documents across `rt20-021-{diarios,tabelas,macros}`
- **WHEN** `npm run validate:fullgor21` executes
- **THEN** all pages, table results, and macro script validate with 0 errors
