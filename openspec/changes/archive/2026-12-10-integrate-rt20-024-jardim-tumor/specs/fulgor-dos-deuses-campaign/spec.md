## ADDED Requirements

### Requirement: Canonical Threat Actors of Fúlgor dos Deuses Edition 24
All 3 threats from Edition 24 (*O Jardim e o Tumor*) SHALL reside in `rt20-024-ameacas` (`fld24*` IDs, 34 skills, dynamic defense base, atomic abilities, Fullgor traits, and 2MTT tokens).

#### Scenario: Edition 24 threats schema validation
- **GIVEN** Emissária Deturpada (ND 4), Zumbis Fullgori (ND 1/2), and Criança do Solo Mudo (ND 1/2)
- **WHEN** `npm run validate:fullgor24` executes
- **THEN** all 3 actors pass statblock, skill, Fullgor trait, and token assertions with 0 errors

### Requirement: Adventure Journal, Roll Table, and Macro for Edition 24
`rt20-024-diarios` SHALL contain *Fúlgor dos Deuses — Edição 24: O Jardim e o Tumor* (5+ pages), `rt20-024-tabelas` SHALL contain the *Cura Agressiva (1d4)* roll table, and `rt20-024-macros` SHALL contain the Edition 24 tracker macro.

#### Scenario: Edition 24 journal, table, and macro validation
- **GIVEN** the Edition 24 documents across `rt20-024-{diarios,tabelas,macros}`
- **WHEN** `npm run validate:fullgor24` executes
- **THEN** all pages, table results, and macro script validate with 0 errors
