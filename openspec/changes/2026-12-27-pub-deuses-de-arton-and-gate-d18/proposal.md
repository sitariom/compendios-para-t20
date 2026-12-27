# Change: `PUB-DEUSES-DE-ARTON` Full Processing, PDF Re-Audit & Gate D18

## Why
After processing `Tormenta_20_JdA_Deuses_de_Arton.pdf` (`PUB-DEUSES-DE-ARTON`, 324 PDF pages), the initial conformance run surfaced recurring defects that were not yet blocked fail-fast in `v3-pack-writer.js` or automated via dedicated tests:
1. Legacy embedded NPC spells carried `resistencia.pericia` populated (`refl`/`vont`/`fort`), empty `resistencia.atributo`, and drifted `resistencia.txt`.
2. Observer field reports (2nd blockquote `#006400`) contained em-dashes (`—`), violating the canonical signature rule.
3. Direct `new ClassicLevel(LEGACY_PACK, { readOnly: true })` calls bypassed `withReadOnlyPack()` (Rule 13), rotating LevelDB metadata under `packs/legado/`.
4. Re-auditing the PDF identified 2 Frade abilities (`Proteção Sagrada`, `Cólera Divina`) worth exposing as standalone powers and 36 `Fundamentalista:` dogmas (21 Sacerdotes, 6 Druidas, 9 Paladinos).

## What Changes
- Added standalone `Proteção Sagrada` & `Cólera Divina` powers in `scripts/deuses-de-arton/items-classe-frade.js`.
- Added `scripts/deuses-de-arton/items-fundamentalistas.js` covering all 36 Fundamentalista dogmas (pp. 11–32), wired into `build.js` and `journals.js`.
- Migrated `scripts/deuses-de-arton/actors-shared.js` from direct `ClassicLevel` to `withReadOnlyPack()` (Rule 13) and restored `packs/legado/legado-deuses-de-arton/`.
- Hardened `scripts/lib/v3-pack-writer.js` with fail-fast checks for embedded NPC spell `resistencia.{pericia,atributo}` and observer blockquote em-dashes.
- Added **Gate D18 (`checkV3NpcSpellResistencia`)** in `scripts/validate-spec-conformance.js`.
- Added unit tests for Gate D18, Rule 13 static guard, observer em-dash guard, and full `PUB-DEUSES-DE-ARTON` structural integrity in `scripts/test-v3-gates.js`.
- Updated `openspec/config.yaml` (Rules 29–30) and specs (`publicacoes-t20-valido`, `items-specification`, `audit-validation-remediation-loop`) with BDD `Given-When-Then` scenarios.
