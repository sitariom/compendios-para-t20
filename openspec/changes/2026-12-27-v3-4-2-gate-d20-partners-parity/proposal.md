# Change: `v3.4.2` — Bidirectional Partner, Mount & Familiar Parity & Gate D20

## Why
After `v3.4.1`, audit revealed asymmetric partner/mount/familiar coverage across v3 publications:
1. `PUB-DEUSES-DE-ARTON` had 18 NPCs with embedded `Parceiro`/`Montaria`/`Familiar` traits, but 0 standalone drag-and-drop powers for them.
2. `PUB-LIVRO-BASICO` had standalone `Montaria:`/`Familiar:` powers, but lacked embedded traits on `Lobo`, `Gorlogg`, `Lobo-das-Cavernas`, `Grifo`, and `Cascavel`.
3. `PUB-HEROIS-DE-ARTON` had 5 `Melhor Amigo` NPCs without an embedded `Parceiro Especial (Melhor Amigo)` trait or standalone `Parceiro: Melhor Amigo` general power.

## What Changes
- Added `scripts/deuses-de-arton/items-parceiros.js` (18 standalone powers with tiered `ActiveEffects`, wired in `build.js` and `journals.js`; `Dabbus` excluded per PDF).
- Embedded matching `Montaria`/`Familiar` traits into `Lobo`, `Gorlogg`, `Lobo-das-Cavernas`, `Grifo`, and `Cascavel` in `scripts/livro-basico/actors-part{1,3}.js`.
- Added `Parceiro Especial (Melhor Amigo)` to all 5 `Melhor Amigo` NPCs in `scripts/herois-de-arton/actors.js` and standalone `Parceiro: Melhor Amigo` in `scripts/herois-de-arton/items-poderes-gerais.js` + `journals.js`.
- Added **Rule 33** (`openspec/config.yaml`), **Gate D20** (`checkV3PartnerBidirectionalParity` in `scripts/validate-spec-conformance.js`), unit test in `scripts/test-v3-gates.js`, and BDD scenarios across 3 specs (`actors-specification`, `audit-validation-remediation-loop`, `publicacoes-t20-valido`).
