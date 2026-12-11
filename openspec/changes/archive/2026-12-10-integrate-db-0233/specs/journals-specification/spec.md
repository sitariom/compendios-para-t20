## ADDED Requirements

### Requirement: DB 233 Journals (Ubani, STR 11/2026, Coracao de Aco, Gazeta 165)
`db-0233-diarios` SHALL store 4 journals (`Ancestral: Ubani (DB #233)`, `Supremo Tribunal Regreiro — Súmula de 11/2026 (DB #233)`, `Aventura: Coração de Aço (DB #233)`, and `Gazeta do Reinado — Edição 165 (DB #233)`) with ClassicLevel `!journal.pages!` subdocuments (`ownership.default: -1`) and resolved `@UUID` links.

#### Scenario: Validating DB 233 journals
- **GIVEN** the 4 journals in `db-0233-diarios`
- **WHEN** `npm run validate:db233` runs
- **THEN** every journal resolves its page IDs cleanly with 0 missing subdocuments or broken `@UUID`s
