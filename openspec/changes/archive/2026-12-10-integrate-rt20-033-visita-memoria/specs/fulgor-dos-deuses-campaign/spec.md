## ADDED Requirements

### Requirement: Canonical Threat Actors and Hazards of Fúlgor dos Deuses Edition 33
All canonical threats and complex hazards from Edition 33 (*Visita à Memória*) SHALL reside in `rt20-033-ameacas` under `packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-33/rt20-033-ameacas` with 16-char `fld33*` IDs, 34 skills, dynamic defense base (`base + des === value`), atomic abilities, individual spells for Probo, embedded physical equipment (`equipado: false`), and 2-Minute Tabletop transparent tokens (`1x1` Medium, `2x2` Large).

#### Scenario: Probo and Klunc, o Bárbaro schema validation
- **GIVEN** the two Edition 33 threats (`Probo` ND 11 and `Klunc, o Bárbaro` ND 13)
- **WHEN** the actor documents are validated
- **THEN** Probo is Medium (`1x1`), defense 40 (`base 38 + Des 2`), PV 550, PM 58, CD 31, `Espada bastarda sagrada x3 +26 (1d10+23, 19, +2d6 frio)`, atomic abilities (`Analisar Suspeito`, `Ler seus Direitos`, `Negar Recurso`), 4 individual spell items (`Disfarce Ilusório`, `Dissipar Magia`, `Imobilizar`, `Silêncio`), and embedded equipment (`equipado: false`)
- **AND** Klunc, o Bárbaro is Large (`2x2`), defense 42 (`base 41 + Des 1`), PV 410, RD 15, `Machado de guerra energético x3 +38 (3d6+35 essência, x3)`, atomic abilities (`Amigo de Klunc`, `Klunc Mais Klunc`, `Klunc Não Morre`, `Klunc Quebra`, `Klunc Quase Ogro`), and embedded equipment (`equipado: false`)

#### Scenario: Edition 33 complex hazards validation
- **GIVEN** the four Edition 33 complex hazards (`A Ruína que Lembra`, `Selva de Pedra`, `Tomos Infinitos`, `Batalhas Históricas`, all ND 13)
- **WHEN** the hazard documents are inspected
- **THEN** all four use type `hazard`, ND `13`, valid 2-Minute Tabletop tokens, and verbatim rules and DCs from pages 7, 10, 14, and 16

### Requirement: Edition 33 Pantheon Blessings, Tomo da Memória Rewards, Journal, Roll Tables, and Macro
`rt20-033-poderes` SHALL contain the 7 Pantheon blessings and 6 Tomo da Memória historical visions with valid `ActiveEffects`, `rt20-033-diarios` SHALL contain the 7-page adventure journal *Fúlgor dos Deuses — Edição 33: Visita à Memória*, `rt20-033-tabelas` SHALL contain 3 roll tables (`1d6` each), and `rt20-033-macros` SHALL contain the interactive Edition 33 tracker macro.

#### Scenario: Validating Edition 33 compliance suite
- **GIVEN** the Edition 33 documents across `rt20-033-*`
- **WHEN** `npm run validate:fullgor33` executes
- **THEN** all actors, hazards, powers, 7-page journal, 3 tables, and macro pass with 0 errors
