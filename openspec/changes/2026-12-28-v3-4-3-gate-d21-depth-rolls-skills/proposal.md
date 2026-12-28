# Change: `v3.4.3` — Gate D21 (Folder Max Depth 3, Doubled Attack Rolls & PDF-Exact Skills)

## Why
User testing of `v3.4.2` uncovered 3 systemic defects affecting all v3 publications:
1. Foundry VTT v12/v13 silently hides compendium folders deeper than `CONST.FOLDER_MAX_DEPTH = 3`, hiding **244 documents** across 24 depth-4 folders (`PUB-DEUSES-DE-ARTON`: 175, `PUB-LIVRO-BASICO`: 60, `PUB-HEROIS-DE-ARTON`: 9).
2. Embedded `poder` / `arma` rolls with `type: "ataque"` and empty `parts[1][0]` default to `@luta` in `tormenta20 1.5.015`, double-adding `parts[2][0]` (*Gigante Máximo* `Agarrar`: `65 + 75 = 140`, plus *Azgher*, *Arsenal*, *Hyninn*, *Yazzu*, *Allihanna*).
3. Legacy secondary skills in `PUB-DEUSES-DE-ARTON` stored only `outros` in `.value`, causing recalculation to produce corrupted negative `outros` (`-5` to `-35`) across **33 NPCs** plus spurious `treinado: true` flags.

## What Changes
- Flattened all 24 depth-4 folders to depth `<= 3` across `PUB-DEUSES-DE-ARTON`, `PUB-LIVRO-BASICO`, and `PUB-HEROIS-DE-ARTON` (and updated `journals.js` index selectors).
- Fixed all 7 doubled/empty attack and maneuver rolls in `scripts/deuses-de-arton/actors-shared.js` (including exact `1d20+59` maneuver formulas for *Avatar de Allihanna*).
- Created `scripts/deuses-de-arton/verified-extra-skills.json` from PDF text and updated `actors-shared.js` to restore exact secondary skills and `treinado` flags on all 76 NPCs.
- Added **Gate D21** (`checkV3FolderMaxDepthAndAttackRolls`), fail-fast guards in `scripts/lib/v3-pack-writer.js`, unit test in `scripts/test-v3-gates.js`, **Rule 34** in `openspec/config.yaml`, and BDD scenarios across 4 specs (`leveldb-packaging`, `actors-specification`, `audit-validation-remediation-loop`, `publicacoes-t20-valido`).
