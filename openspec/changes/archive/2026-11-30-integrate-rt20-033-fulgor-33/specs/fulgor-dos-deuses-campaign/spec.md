## ADDED Requirements

### Requirement: Edition 33 Threat Actors and Hazards

All canonical creatures and challenges of Edition 33 (*Visita à Memória*, `Revista Tormenta 20` #33) SHALL reside in hierarchical pack `rt20-033-ameacas` under `packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-33/rt20-033-ameacas` (`Revista Tormenta 20 → Fúlgor dos Deuses → Edição 33 — Visita à Memória`). The edition publishes exactly two creature statblocks — `Probo` (ND 11, `Construto (inevitável) Médio`, defense 40 with base 38 and Des 2, PV 550, PM 58, CD 31 as an 11th-level cleric, `Espada bastarda sagrada x3 +26 (1d10+23, 19, mais 2d6 frio)`, `cura acelerada 5, imunidade a frio, redução de dano 10, resistência a magia +5`) and `Klunc, o Bárbaro` (ND 13, `Humanoide (humano) Grande`, defense 42 with base 41 and Des 1, PV 410, `Machado de guerra energético x3 +38 (3d6+35 essência, x3)`, `redução de dano 15`, no mana line in the source) — plus five challenges modelled as `hazard` actors: *A Ruína que Lembra* (ND 13, 4 successes × 3 failures), *Selva de Pedra* (ND 13, 5 × 3), *O Cartório da Compreensão* (no ND declared by the source, three declarations), *Tomos Infinitos* (ND 13, 5 × 3) and *Batalhas Históricas* (ND 13, 4 × 3). Every actor MUST carry strictly 16-character alphanumeric primary IDs prefixed `fld33`, exclusive 2-Minute Tabletop token textures, the 34 skills under `system.pericias`, and the dynamic defense base `base + des === value`. Challenge goal, effects and skill tables MUST be transcribed verbatim from the pages listed in `catalogo/materiais/RT20-033/digest.md`.

#### Scenario: Probo statblock fidelity

- **GIVEN** the probo printed on p. 21 with `Defesa 40`, `Pontos de Vida 550`, `Pontos de Mana 58` and `CD 31`
- **WHEN** `npm run validate:fullgor33` runs
- **THEN** the actor has `type: npc`, `nd` 11, `defesa.value` 40 with `base` 38, `pv.value` 550, `pm.value` 58 and `attributes.cd` 31
- **AND** four divine spell items exist for *Disfarce Ilusório*, *Dissipar Magia*, *Imobilizar* and *Silêncio*
- **AND** the `Negar Recurso` description ends with `até o fim da cena`, without the `ND 11` layout badge

#### Scenario: Klunc statblock fidelity

- **GIVEN** the barbarian printed on p. 22 with `Defesa 42`, `Pontos de Vida 410`, `redução de dano 15` and no mana line
- **WHEN** the actor document is validated
- **THEN** `defesa.base` is 41 and `des` is 1, `pv.value` is 410 and `pm.value` is 0
- **AND** the attack roll carries `3d6+35` with damage type `essencia` and critical multiplier `x3`

#### Scenario: Challenge without a declared ND

- **GIVEN** *O Cartório da Compreensão*, whose pages declare no ND and no numeric CD
- **WHEN** the hazard document is built
- **THEN** the three mandatory declarations (Propósito, Responsabilidade, Finalidade) are transcribed verbatim
- **AND** no invented ND or CD is added

### Requirement: Edition 33 Journal, Vision Table and Complex Challenge Macro

`rt20-033-diarios` SHALL contain *Fúlgor dos Deuses — Edição 33: Visita à Memória* with 7 pages under `!journal.pages!`, `ownership.default: -1` and zero broken `@UUID` references, covering Introduction (p. 3–4), O Portal Guardado (p. 5–9), Cidade sem Fim (p. 10–12), A Biblioteca dos Planos (p. 13–15), História Viva (p. 16–18), O Tomo da Memória and Conclusion (p. 19–20), and NPCs e Criaturas (p. 21–22). `rt20-033-tabelas` SHALL contain the single roll table published by the edition, *Visões do Tomo da Memória* (`1d6`, 6 results verbatim, CD 28 for results 1–5 and CD 30 for result 6). `rt20-033-macros` SHALL contain the interactive v12–v14 macro *Rastreador: Perigos Complexos & Visões do Tomo (Edição 33)* tracking the 4×3 and 5×3 counters, the graded failure and success effects, the “two successes” case of Religião CD 30 and the 1d6 vision roll. The edition publishes no item sheets, so no `rt20-033-equipamentos` or `rt20-033-poderes` pack SHALL be declared; equipment cited only inside statblocks is instantiated as embedded actor items.

#### Scenario: Edition 33 journal, table and macro validation

- **GIVEN** the Edition 33 documents across the `rt20-033-*` hierarchical packs
- **WHEN** `npm run validate:fullgor33` executes
- **THEN** the journal has 7 valid 16-character pages with resolved `@UUID` links
- **AND** the table has 6 valid 16-character results with the published CD per result
- **AND** the macro is a valid `script` macro
- **AND** `module.json` declares exactly four `rt20-033-*` packs
