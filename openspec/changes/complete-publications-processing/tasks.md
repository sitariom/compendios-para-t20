# Tasks: Complete Publications Processing

## 1. Statblock & Actor Pipeline (`PUB-*`)
- [x] 1.1 Upgrade `scripts/extract-statblocks.py` to support `Nome\nND\n<lore>` headers (`PUB-GHANOR-RPG`), `(ND x)` + multi-page/column continuation (`PUB-BESTIARIO-FOLCLORE`), and add regression tests.
- [x] 1.2 Upgrade `scripts/rodar-atores.js` with 2-Minute Tabletop `.png` tokens (`resolveToken`), verified icons, full statblock fields/skills/CD/embedded powers, verbatim two-voice canonical biographies, and normalized-name deduplication; add unit tests.
- [x] 1.3 Run `rodar-atores.js --apply` across all `PUB-*` publications containing statblocks.

## 2. 2-Column Equipment Tables & Prose Items
- [x] 2.1 Extend `scripts/extrair-itens.js`, `scripts/rodar-itens.js`, and `scripts/autorar-itens.js` for coordinate-isolated 2-column `Item | Preço | Espaços` tables (`PUB-LIVRO-BASICO`, `PUB-DEUSES-DE-ARTON`, `PUB-AMEACAS-DE-ARTON`, `PUB-GHANOR-RPG`, `PUB-HEROIS-DE-ARTON`, `PUB-CORACAO-DE-RUBI`) with unit tests.
- [x] 2.2 Fix `scripts/extrair-itens-prosa.js` / `scripts/varrer-itens.js` (clean *Presuntador* in `PUB-GUIA-DE-NPCS`, reject prose noise in `PUB-GUERRA-ARTONIANA`), regenerate `itens-prosa.{json,md}`, and author clean missing items (`PUB-GUIA-DE-NPCS`, `PUB-DUELO-DE-DRAGOES`, `RT20-020`, `PUB-DEUSES-DE-ARTON`, `PUB-AMEACAS-DE-ARTON`, `PUB-LIVRO-BASICO`).

## 3. Broken Tables & Powers
- [x] 3.1 Consolidate `PUB-HEROIS-DE-ARTON` broken roll tables (`pp. 11–12` and `p. 188`) into `pub-herois-art-tabelas`.
- [x] 3.2 Implement `scripts/extrair-poderes.js` (with unit tests) and generate `pub-*-poderes` for `PUB-LIVRO-BASICO`, `PUB-HEROIS-DE-ARTON`, `PUB-DEUSES-DE-ARTON`, and `PUB-GHANOR-RPG` without spell collisions or invented quotes.

## 4. Verification, Remediation, and Catalog Sync
- [x] 4.1 Run all unit tests, `npm run avrl`, `npm run validate:all`, and `openspec validate` with 0 errors.
- [x] 4.2 Run `npm run catalogo:init`, `npm run vereditos`, `npm run medir:fila`, and `npm run audit:churn` to verify clean pack states.
