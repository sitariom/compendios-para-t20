# Tasks: Extract Remaining Publication Content

## 1. Typographic Extraction & Multi-Column Cache
- [x] 1.1 Create `scripts/extract-pub-blocks.py` using PyMuPDF to extract font/size/color/bbox spans + true N-column (2-col and 3-col) reading order for `PUB-LIVRO-BASICO`, `PUB-HEROIS-DE-ARTON`, `PUB-DEUSES-DE-ARTON`, `PUB-AMEACAS-DE-ARTON`, `PUB-GHANOR-RPG`, and `PUB-SKYFALL-RPG` into `catalogo/materiais/<ID>/tipografia.json.gz`.

## 2. Ghanor RPG Spells (`Item:magia`)
- [x] 2.1 Add 3-column reading-order extraction for `PUB-GHANOR-RPG` (`pp. 137–176`) and extend `scripts/lib/spell-parser.js` (with unit tests in `scripts/test-spell-parser.js`) for Ghanor traditions (`Erudita`, `Rústica`, `Clérigo`, `Druida`, `S. ...`).
- [x] 2.2 Inject all extracted `PUB-GHANOR-RPG` spells into `pub-ghanor-rpg-magias` with valid `rolls[]`, `resistencia.atributo`, icons, and verbatim source text.

## 3. Non-Bullet Powers, Origins, Distinções & Complicações (`Item:poder`)
- [x] 3.1 Extend `scripts/extrair-poderes.js` (and `scripts/test-extrair-poderes.js`) to extract heading-block Poderes Gerais, Concedidos, Tormenta, de Raça, de Grupo, Distinções, Complicações (`complicacao`), Origens (`origem`), and Skyfall Trilhas/Concedidos from typographic blocks without spell collisions or invented quotes.
- [x] 3.2 Run `--apply` across `PUB-LIVRO-BASICO`, `PUB-HEROIS-DE-ARTON`, `PUB-DEUSES-DE-ARTON`, `PUB-GHANOR-RPG`, `PUB-SKYFALL-RPG`, and `PUB-AMEACAS-DE-ARTON`.

## 4. Playable Races (`Item:race`) & Classes (`Item:classe`)
- [x] 4.1 Implement `scripts/extrair-racas-classes.js` (with unit tests) producing `Item:race` and `Item:classe` conforming to `db-0233-{racas,classes}` and `validate-spec-conformance.js`, plus update `scripts/validate-spec-conformance.js` to recognize `-(classes|racas)$` pack suffixes.
- [x] 4.2 Author `pub-*-racas` and `pub-*-classes` across `PUB-LIVRO-BASICO`, `PUB-HEROIS-DE-ARTON`, `PUB-DEUSES-DE-ARTON`, `PUB-AMEACAS-DE-ARTON`, `PUB-GHANOR-RPG`, and `PUB-SKYFALL-RPG`, registering packs and `packFolders` in `module.json`.

## 5. Remaining RollTables & Final Verification
- [x] 5.1 Recover salvageable `LISTA_QUEBRADA` / `LISTA_PARCIAL` roll tables across `PUB-*` and `DB-*` in `scripts/extrair-tabelas.js` (with tests).
- [x] 5.2 Run all unit tests, `npm run avrl`, `npm run validate:all`, `npm run catalogo:init`, `npm run vereditos`, `npm run medir:fila`, and `openspec validate extract-remaining-pub-content`.
