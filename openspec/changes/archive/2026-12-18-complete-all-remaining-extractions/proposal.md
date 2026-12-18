# Change: Complete All Remaining Publication & Magazine Extractions

## Why
Although binary verdict tracking reports 0 pending entries at pack level, deep structural inspection reveals concrete unextracted content across core Tormenta20 books (`PUB-ATLAS-DE-ARTON` Regional Origins, `PUB-GUIA-DE-DEUSES-MENORES` Granted Powers, `PUB-LIVRO-BASICO` Chapter 8 Magic Items & RollTables, `PUB-HEROIS-DE-ARTON` Specific Magic Items and Bases/Rooms/Furniture, `PUB-AMEACAS-DE-ARTON` Quitina/Partners/Special Materials/Powers/Complex Hazards), campaign books (`PUB-*`), misclassified `SEM_CONTEUDO_T20` Dragão Brasil editions (`DB-0158`, `DB-0163`, `DB-0165`, `DB-0167`, `DB-0197`, `DB-0203`), unextracted mechanics across `DB-0156..0226` / `RT20-001..033`, and missing `Actor:hazard` / `Actor:bases` / `Item:comodo` / `Item:mobilia` pipelines.

## What Changes
- **Conformance & Builders**: Extend `scripts/validate-spec-conformance.js` (`PUB_ALIASES`, full pack suffixes including `consumiveis|tesouros|bases|armas|equipamentos`), add `buildBaseActor` and `buildPropertyItem` (`comodo`/`mobilia`) to `scripts/create-entry.js`, and preserve `comodo`/`mobilia` fields in `scripts/avrl-runner.js`.
- **Stage 1 (`PUB-*` High-Value Content)**:
  - Extract Regional Origins from `PUB-ATLAS-DE-ARTON` (`pp. 472–483`) into `pub-atlas-art-poderes`.
  - Extract Minor Deities' Granted Powers from `PUB-GUIA-DE-DEUSES-MENORES` (`pp. 6–54+`) into `pub-deuses-men-poderes`.
  - Extract Chapter 8 of `PUB-LIVRO-BASICO` (`pp. 332–354`: Magic Weapons/Armors/Shields/Potions/Accessories + Tables `8-1`..`8-15`) into `pub-livro-base-{armas,equipamentos,consumiveis,tabelas}`.
  - Extract Magic/Specific Items of `PUB-HEROIS-DE-ARTON` (`pp. 258–265`), missing items/materials/partners/powers of `PUB-AMEACAS-DE-ARTON` (`Armadura de Quitina`, `pp. 377–418`), `PUB-SKYFALL-RPG` (`pp. 47–49`), and missing powers/items/tables across campaign `PUB-*` packs.
- **Stage 2 (`Dragão Brasil` Reclassification & Digest Recovery)**:
  - Improve chapter T20 signature detection in `scripts/digest-runner.js` / `scripts/era-classifier.js` without false positives on TRPG 3.5 / 3D&T, and reprocess `DB-0152`, `DB-0155`, `DB-0158`, `DB-0163`, `DB-0165`, `DB-0167`, `DB-0197`, and `DB-0203` (creating Journals, Actors, Items).
- **Stage 3 (`DB-*` & `RT20-*` Mechanics + Partial RollTables)**:
  - Extract Powers/Distinções/Origins, Classes, Playable Races, Spells, and Equipment/Esoterics across `DB-0156..DB-0226` (and residual gaps in `DB-0227..0233`, `RT20-001..033`) + recover remaining salvageable RollTables.
- **Stage 4 (`Actor:hazard` Complex Hazards)**:
  - Implement `scripts/extrair-perigos.js` (with unit tests) and populate verified Complex Hazards into `*-ameacas` across `PUB-*`, `DB-*`, and `RT20-*`.
- **Stage 5 (`Actor:bases`, `Item:comodo`, `Item:mobilia`)**:
  - Implement `scripts/extrair-bases-comodos.js` (with unit tests) and extract `PUB-HEROIS-DE-ARTON` (`pp. 246–255+`) and `DB-0211` (`pp. 69–75`) bases/rooms/furniture.
- **Stage 6 (Verification & Catalog Sync)**:
  - Pass all unit tests, `npm run avrl`, `npm run validate:all`, `npm run catalogo:init`, `npm run vereditos`, `npm run medir:fila`, and `npm run audit:churn`.
