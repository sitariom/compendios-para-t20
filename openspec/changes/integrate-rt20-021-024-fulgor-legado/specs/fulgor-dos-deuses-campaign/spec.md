## ADDED Requirements

### Requirement: Legacy Editions 21–24 Migration to Canonical Packs

Editions 21 to 24 of *Fúlgor dos Deuses* (`Revista Tormenta 20`) SHALL be migrated from the manual legacy folder `Fullgor dos Deuses` of pack `Ameacas_T20` into hierarchical packs under `packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-NN/` with pack names `rt20-0NN-*`. Each migrated edition MUST be built from its own extracted PDF (`catalogo/materiais/RT20-0NN/extracao.json`), carry a digest with page-level traceability, use `create-entry.js` helpers instead of hand-written documents, and register its actors under strictly 16-character alphanumeric IDs prefixed `fldNN`. Editions that publish journals, roll tables or macros MUST receive the corresponding `rt20-0NN-diarios`, `rt20-0NN-tabelas` and `rt20-0NN-macros` packs; no empty pack SHALL be declared. After migration the material `LEGADO-RT20-FULLGOR-PRE25` MUST no longer exist in `catalogo/catalogo.json`, and each of the 16 legacy actors MUST either live in its canonical edition pack or be recorded in `pendencias.md` as text-only content that became a journal entry.

#### Scenario: Legacy actor migrated to its canonical edition

- **GIVEN** the legacy actor `Slark Fullgori` (`_id 3U3BCdQtTdLiWZeQ`) stored in `Ameacas_T20` under the folder `Fullgor dos Deuses`
- **WHEN** the edition that publishes its statblock is migrated
- **THEN** the creature is rebuilt by `create-entry.js` in `rt20-0NN-ameacas` with an `fldNN` identifier, 34 skills, `base + des = defesa` and the official statblock CD
- **AND** the legacy document is removed from `Ameacas_T20` after `npm run diff:pack` proves that only the migrated documents left the pack

#### Scenario: Edition without published tables

- **GIVEN** an edition whose PDF publishes no roll table and no macro
- **WHEN** the edition is integrated
- **THEN** only the packs supported by the source are declared in `module.json`
- **AND** no empty `rt20-0NN-tabelas` or `rt20-0NN-macros` pack is created

#### Scenario: Actor cited but not statted in the source

- **GIVEN** a legacy actor whose name appears in the PDF narrative but has no statblock
- **WHEN** the edition is validated
- **THEN** the creature is published as journal content instead of a threat actor
- **AND** the divergence is recorded in `catalogo/materiais/RT20-0NN/pendencias.md`
