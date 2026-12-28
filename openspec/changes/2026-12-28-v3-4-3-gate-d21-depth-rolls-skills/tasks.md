# Tasks: `v3.4.3` — Gate D21, Max Folder Depth 3, Maneuvers & Skills

- [x] Flatten all 24 depth-4 folders (244 hidden docs) to `depth <= 3` across `PUB-DEUSES-DE-ARTON`, `PUB-LIVRO-BASICO`, and `PUB-HEROIS-DE-ARTON`.
- [x] Fix all 7 doubled/empty `type: "ataque"` rolls (`Gigante Máximo` `Agarrar 140 → 75`, *Azgher*, *Arsenal*, *Hyninn*, *Yazzu*, *Fado*, *Allihanna* `[Arsenal]` `+54`/`+59`).
- [x] Generate `scripts/deuses-de-arton/verified-extra-skills.json` and restore all 33 corrupted NPCs + exact `treinado` flags.
- [x] Add **Gate D21** (`checkV3FolderMaxDepthAndAttackRolls`), fail-fast guards in `v3-pack-writer.js`, and unit test in `scripts/test-v3-gates.js`.
- [x] Evolve `openspec/config.yaml` (Rule 34) and 4 OpenSpec specs with BDD scenarios.
- [x] Run `openspec validate --specs`, final `npm run ci:v3`, and `qmd update`.
