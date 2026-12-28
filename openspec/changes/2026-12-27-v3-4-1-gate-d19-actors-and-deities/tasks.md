# Tasks: `v3.4.1` — Gate D19, Actor Fidelity & Multi-Option Splits

- [x] Fix all 76 NPCs (`attr.base === attr.value`, PDF `defesa`/`pericias`/`ataques`/`cd`, 76 unique quotes/reports, real PDF descriptions).
- [x] Extract 30 standalone artifacts/weapons from Avatares/Abahddon/Lamashtu (`items-artefatos-atores.js`).
- [x] Split *Exegeta do Akzath* (16 concepts) and 5 remaining multi-option Distinção powers (36 sub-powers via `items-distincoes-subpoderes.js`).
- [x] Add `items-deuses-devocao.js` (120 in *Deuses de Arton* + 60 retroactive in *Livro Básico*), `items-indumentarias.js` (36), and `items-deuses-menores-sistema.js` (19).
- [x] Enrich ActiveEffects across `items-{equipamentos,liturgicos-artefatos,poderes-concedidos,distincoes-2}.js` (`89 → 119`).
- [x] Add **Gate D19** (`checkV3ActorAttrAndCdIntegrity`), fail-fast `v3-pack-writer.js` guards, and unit tests in `scripts/test-v3-gates.js`.
- [x] Evolve `openspec/config.yaml` (Rules 30–32) and 4 OpenSpec specs with BDD scenarios.
- [x] Rebuild `PUB-DEUSES-DE-ARTON` (with 36 new sub-powers), run `openspec validate --specs`, `npm run ci:v3`, and `qmd update`.
