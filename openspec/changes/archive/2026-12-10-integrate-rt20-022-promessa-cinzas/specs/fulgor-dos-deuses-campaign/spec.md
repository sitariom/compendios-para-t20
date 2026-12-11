## ADDED Requirements

### Requirement: Canonical Threat Actors and Relic Weapon of Fúlgor dos Deuses Edition 22
All 3 threats from Edition 22 (*Promessa de Cinzas*) SHALL reside in `rt20-022-ameacas` (`fld22*` IDs, 34 skills, dynamic defense base, 2MTT tokens), and the magic halberd *Promessa das Cinzas* SHALL reside in `rt20-022-armas`.

#### Scenario: Edition 22 threats and weapon validation
- **GIVEN** Slark (ND 1), Slark Fullgori (ND 1), Avatar da Promessa (ND 3), and Promessa das Cinzas
- **WHEN** `npm run validate:fullgor22` executes
- **THEN** all actors and the weapon pass schema, skill, equipment, and token assertions with 0 errors

### Requirement: Adventure Journal, Roll Table, and Macro for Edition 22
`rt20-022-diarios` SHALL contain *Fúlgor dos Deuses — Edição 22: Promessa de Cinzas* (5+ pages), `rt20-022-tabelas` SHALL contain a campaign table, and `rt20-022-macros` SHALL contain the Edition 22 tracker macro.

#### Scenario: Edition 22 journal, table, and macro validation
- **GIVEN** the Edition 22 documents across `rt20-022-{diarios,tabelas,macros}`
- **WHEN** `npm run validate:fullgor22` executes
- **THEN** all pages, table results, and macro script validate with 0 errors
