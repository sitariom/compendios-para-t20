# Change: `v3.4.1` — Actor Fidelity Fixes, Gate D19, Deity/Minor-God Taxonomy & Multi-Option Splits

## Why
Post-release validation of `v3.4.0` uncovered critical actor and completeness issues that could recur on future PDFs unless prevented structurally:
1. 8 legacy NPCs (incl. *Lamashtu*) had `attr.base !== 0` with `attr.value === 0`, causing `tormenta20 1.5.015` to double-count attributes/training in Defense, Skills, Saves, and Attacks.
2. 30/76 NPCs had `cd: 0` (incl. casters *Lamashtu*, *Gizzehi*, *Aspecto de Lin-Wu*).
3. Repeated quotes (`20×` Avatares, `6×` Aspectos, `50×` template) and placeholder descriptions replaced authentic PDF lore.
4. Signature Avatar/NPC artifacts (*Armadura de Arsenal*, *Martelo dos Trovões*, *Kazidhaan*, etc.) lived only inside actor sheets.
5. Multi-option Distinction powers (*Exegeta do Akzath*, *Cabriolas de Bobo*, *Forma Monstruosa*, *Informantes*, *Pose de Combate*, *Barganha Planar*) needed standalone drag-and-drop powers.
6. Deity devotion/beliefs/obligations/clergy, liturgical attire, and the Minor Gods subsystem needed full standalone item coverage (including retroactive Greater God devotion powers in `PUB-LIVRO-BASICO`).

## What Changes
- Fixed all 76 NPCs in `scripts/deuses-de-arton/actors-shared.js` + `scripts/data/biografias-voz-e-reporte.json` (76 unique quotes/reports, real PDF descriptions, exact `defesa`/`pericias`/`ataques`/`cd`).
- Added `items-deuses-devocao.js` (120 powers in *Deuses de Arton*, 60 retroactive in *Livro Básico*), `items-indumentarias.js` (36 `vestuario`), `items-deuses-menores-sistema.js` (19 powers), `items-artefatos-atores.js` (30 standalone items), and `items-distincoes-subpoderes.js` (36 independent sub-powers) plus 16 *Exegeta do Akzath* concepts.
- Audited & enriched ActiveEffects across 4 modules (`89 → 119`, +30 effects).
- Added **Gate D19** (`checkV3ActorAttrAndCdIntegrity`) + fail-fast guards in `v3-pack-writer.js` + unit tests in `scripts/test-v3-gates.js`.
- Evolved `openspec/config.yaml` (Rules 30–32) and 4 OpenSpec specs with BDD scenarios.
