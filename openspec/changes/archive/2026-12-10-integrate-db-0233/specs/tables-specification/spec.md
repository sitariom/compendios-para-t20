## ADDED Requirements

### Requirement: DB 233 Roll Tables
`db-0233-tabelas` SHALL store 3 roll tables (*Nomes Ubaneri 1d100* with 34 ranges, *Os Seis Elementos do Místico 1d6*, and *Atravessar o Galpão — Tabela de Falhas 1d6*) using `!tables.results!` ClassicLevel subdocuments with numeric ranges and non-empty `name` fields.

#### Scenario: Validating DB 233 tables
- **GIVEN** the 3 roll tables in `db-0233-tabelas`
- **WHEN** `npm run validate:db233` runs
- **THEN** all 34 + 6 + 4 result subdocuments are valid and cover full die ranges
