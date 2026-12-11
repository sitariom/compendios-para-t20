## ADDED Requirements

### Requirement: Canonical Threat Actors of Fúlgor dos Deuses Edition 23
All 6 threats from Edition 23 (*Glória à Humanidade*) SHALL reside in `rt20-023-ameacas` (`fld23*` IDs, 34 skills, dynamic defense base, individual spells for Acólito, embedded equipment `equipado: false`, 2MTT tokens).

#### Scenario: Edition 23 threats schema validation
- **GIVEN** Carvarel Enfraquecido (ND 1), Carvarel Fullgori (ND 2), Cultista da Pureza Divina (ND 1/2), Espião Purista (ND 1), Acólito da Pureza Divina (ND 2), and Ídolo Fullgori (ND 1)
- **WHEN** `npm run validate:fullgor23` executes
- **THEN** all 6 actors pass statblock, skill, spell, equipment, and token assertions with 0 errors

### Requirement: Adventure Journal, Roll Table, and Macro for Edition 23
`rt20-023-diarios` SHALL contain *Fúlgor dos Deuses — Edição 23: Glória à Humanidade* (5+ pages), `rt20-023-tabelas` SHALL contain a campaign table, and `rt20-023-macros` SHALL contain the Edition 23 tracker macro.

#### Scenario: Edition 23 journal, table, and macro validation
- **GIVEN** the Edition 23 documents across `rt20-023-{diarios,tabelas,macros}`
- **WHEN** `npm run validate:fullgor23` executes
- **THEN** all pages, table results, and macro script validate with 0 errors
