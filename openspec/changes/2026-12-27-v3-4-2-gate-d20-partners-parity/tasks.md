# Tasks: `v3.4.2` — Gate D20 & Bidirectional Partner/Mount/Familiar Parity

- [x] Re-audit all 18 `PUB-DEUSES-DE-ARTON` PDF text files to confirm no creature with `Parceiro`/`Montaria`/`Familiar` was missed (`Dabbus` explicitly non-partner).
- [x] Add 18 standalone powers in `scripts/deuses-de-arton/items-parceiros.js` and wire into `build.js` & `journals.js`.
- [x] Embed `Montaria`/`Familiar` traits in `PUB-LIVRO-BASICO` (`Lobo`, `Gorlogg`, `Lobo-das-Cavernas`, `Grifo`, `Cascavel`).
- [x] Embed `Parceiro Especial (Melhor Amigo)` in all 5 `PUB-HEROIS-DE-ARTON` NPCs and add standalone `Parceiro: Melhor Amigo`.
- [x] Add **Gate D20** (`checkV3PartnerBidirectionalParity`) to `scripts/validate-spec-conformance.js` and unit test in `scripts/test-v3-gates.js`.
- [x] Evolve `openspec/config.yaml` (Rule 33) and 3 specs with BDD scenarios.
- [x] Run `openspec validate --specs`, `npm run ci:v3`, and `qmd update`.
