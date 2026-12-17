# Proposal: Complete Publications Processing (Actors, Equipment Tables, Prose Items, Broken Tables, and Powers)

## Why
Although all 27 `PUB-*` PDFs are registered and pass the `vereditos` existence gate (`count >= 1`), direct source inspection reveals major gaps between published content and hierarchical compendiums:
1. **Actors (`pub-*-ameacas`)**: `extract-statblocks.py` and `rodar-atores.js` missed hundreds of published statblocks (`PUB-AMEACAS-DE-ARTON` 42 vs. 369+ parsed, `PUB-BESTIARIO-DE-ARTON` 35 vs. 151+, `PUB-LIVRO-BASICO` 4 vs. 67+, `PUB-GHANOR-RPG` 0 vs. 27 statblock pages, `PUB-BESTIARIO-FOLCLORE` 3 vs. 59 statblock pages, plus 11 other books), and `rodar-atores.js` previously injected `mystery-man.svg` and lacked full two-voice canonical biographies and embedded skills/abilities.
2. **Equipment & Prose Items (`pub-*-equipamentos`)**: 2-column `Item | Preço | Espaços` tables (`PUB-DEUSES-DE-ARTON` p. 52, `PUB-AMEACAS-DE-ARTON` p. 400, `PUB-LIVRO-BASICO` pp. 157/162–163, `PUB-GHANOR-RPG`, `PUB-HEROIS-DE-ARTON`) were skipped by `rodar-itens.js` and scrambled by `extrair-itens-prosa.js`; meanwhile `PUB-GUIA-DE-NPCS` (*Presuntador*, *Armadura de Khalmyr*, *Báculo da Fé*, *Batina Consagrada*) and `PUB-DUELO-DE-DRAGOES`/`RT20-020` (*Saragi*) were missed or polluted by `. tesouro Nenhum`.
3. **Broken Tables (`PUB-HEROIS-DE-ARTON`)**: `varrer-tabelas.json` flags 2 `LISTA_QUEBRADA` roll tables (`p. 11–12` and `p. 188`) not yet consolidated into `pub-herois-art-tabelas`.
4. **Powers (`pub-*-poderes`)**: Bullet-formatted powers (`• Nome. Descrição...`) in major sourcebooks (`PUB-LIVRO-BASICO`, `PUB-HEROIS-DE-ARTON`, `PUB-DEUSES-DE-ARTON`, `PUB-GHANOR-RPG`) have no hierarchical `pub-*-poderes` packs yet.

## What Changes
- **Statblock & Actor Pipeline (`scripts/extract-statblocks.py`, `scripts/rodar-atores.js`)**:
  - Support `Nome\nND\n<lore>` layout (`PUB-GHANOR-RPG`), `(ND x)` + multi-page/column statblocks (`PUB-BESTIARIO-FOLCLORE`), and non-`mystery-man.svg` 2-Minute Tabletop tokens (`resolveToken`) and verified icons (`resolveIcon`).
  - Populate all 34 skills, `defesa.base = defesa - des`, `cd` from PDF, embedded attacks & abilities (`buildSpecialPower`), and verbatim two-voice canonical biographies (`#800000` verbatim prose + `#006400` Grunk field report + `Fonte:`).
  - Run `rodar-atores.js --apply` across all `PUB-*` publications with statblocks, deduplicating by normalized name.
- **2-Column Equipment Tables & Prose Items (`scripts/extrair-itens.js`, `scripts/rodar-itens.js`, `scripts/extrair-itens-prosa.js`, `scripts/autorar-itens.js`)**:
  - Add coordinate-based 2-column `Item | Preço | Espaços` extraction in `extrair-itens.js`/`rodar-itens.js` with strict column isolation and `buildItem` authoring.
  - Fix `extrair-itens-prosa.js` to capture *Presuntador* cleanly and reject `. tesouro Nenhum` / prose fragments (`Interlúdio`, `ventre de suas mães!”`), then author missing clean items across `PUB-*` (and `RT20-020`).
- **Tables & Powers (`scripts/extrair-herois-tabelas.js`, `scripts/extrair-poderes.js`)**:
  - Consolidate `PUB-HEROIS-DE-ARTON` broken tables into `pub-herois-art-tabelas`.
  - Extract verified bullet-formatted powers from `PUB-LIVRO-BASICO`, `PUB-HEROIS-DE-ARTON`, `PUB-DEUSES-DE-ARTON`, and `PUB-GHANOR-RPG` into `pub-*-poderes` without colliding with canonical spells or inventing quotes.
- **Verification**:
  - Add unit tests, run `npm run avrl`, `npm run validate:all`, `openspec validate`, and regenerate `catalogo/CATALOGO.md`, `vereditos`, and `fila-medida`.
