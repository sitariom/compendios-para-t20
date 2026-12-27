# Tasks: `PUB-DEUSES-DE-ARTON` & Gate D18

- [x] Process `Tormenta_20_JdA_Deuses_de_Arton.pdf` into 10 `pub-deuses-art-*` packs (`scripts/deuses-de-arton/`).
- [x] Re-audit PDF (`extracao.json.gz`, 324p) × built packs: 0 missing across Tabela 4-1, Tabela 1-2, 23 Distinções, 22 Suraggel, 6 Artefatos, Tabela 1-3, Tabela 1-4, 35 Litúrgicos, 29 Magias.
- [x] Add standalone `Proteção Sagrada` & `Cólera Divina` powers to `items-classe-frade.js` and 36 `Fundamentalista:` entries in `items-fundamentalistas.js`.
- [x] Replace direct `ClassicLevel` in `actors-shared.js` with `withReadOnlyPack()` (Rule 13) and restore `packs/legado/legado-deuses-de-arton/`.
- [x] Add fail-fast guards to `scripts/lib/v3-pack-writer.js` and Gate D18 (`checkV3NpcSpellResistencia`) to `scripts/validate-spec-conformance.js`.
- [x] Add unit tests in `scripts/test-v3-gates.js` (Gate D18, Rule 13 static check, observer em-dash guard, `PUB-DEUSES-DE-ARTON` structural integrity).
- [x] Update `openspec/config.yaml` (Rules 29–30) and OpenSpec specs with BDD scenarios.
- [x] Rebuild `PUB-DEUSES-DE-ARTON`, run `openspec validate --specs`, `npm run ci:v3`, and `qmd update`.
