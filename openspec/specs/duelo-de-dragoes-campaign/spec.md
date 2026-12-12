# duelo-de-dragoes-campaign Specification

## Purpose

The duelo-de-dragoes-campaign capability defines the authoritative specification and quality contracts governing all compendium documents (Actors, Items, Journals, Roll Tables, and Macros) adapted from the official Tormenta20 campaign *Duelo de Dragões* (Editions 01 to 20 of *Revista Tormenta20* by Jambô Editora).

## Requirements

### Requirement: Canonical Hierarchical Packs for Duelo de Dragoes Editions 01 to 20
All 20 editions of *Duelo de Dragões* (`RT20-001` through `RT20-020`) SHALL reside in hierarchical packs under `packs/revistas/revista-tormenta-20/duelo-de-dragoes/edicao-01/` through `edicao-20/` (`rt20-0XX-ameacas`, `rt20-0XX-diarios`, `rt20-0XX-tabelas`, `rt20-0XX-macros`) with 16-char alphanumeric IDs, 34+ skills, dynamic defense base (`base + des === value`), atomic abilities, and verified icons/tokens.

#### Scenario: Validating all 20 Duelo de Dragoes editions
- **GIVEN** the 20 hierarchical edition pack sets (`rt20-001-*` to `rt20-020-*`)
- **WHEN** `npm run validate:duelo`, `npm run audit`, and `npm run avrl` execute
- **THEN** all actors, hazards, journals, roll tables, and macros validate with 0 errors
