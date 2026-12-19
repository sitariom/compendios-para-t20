# Change: Complete Remaining Macros, Root Pack Reorganization & Catalog Consistency

## Why
Deep repository and source audits revealed four concrete remaining gaps and inconsistencies across hierarchical compendiums, catalog reconciliation, and Foundry automation macros:
1. **Orphaned DB documents inside legacy root packs (`Ameacas_T20`, `Diarios_T20`, `Tabelas_T20`)**:
   - `Expurgo Onírico` (`DB-0226` `ND 4` Complex Hazard) is stranded inside `packs/Ameacas_T20` with mismatched key/ID (`!actors!M651AaJZPfJ4EQEz` vs `_id: Ju7GOVk38BMGXdoY`) and empty rules text, instead of living in `db-0226-ameacas` with verbatim `Dragão Brasil #226` pp. 72–73 rules.
   - Three curated DB journals (`Aventura: Memórias das Armas (DB #227)`, `Cenário: Divinas Organizações (DB #228)`, `Aventura: Emergir Monstruoso (DB #228)`) remain inside `packs/Diarios_T20` rather than `db-0227-diarios` / `db-0228-diarios`.
   - Duplicate table `Encontros da Corrida Brutal (DB #230)` (`TbCorridaBrut230`) remains in `packs/Tabelas_T20` alongside canonical `tCorridaBrut230A` in `db-0230-tabelas`.
2. **`DB-0141` & Status Reconciliation (`scripts/catalogo-init.js`)**:
   - `db-0141-tabelas` (`2` RollTables) falls into `LEGADO-RAIZ` while `DB-0141` stays `SEM_CONTEUDO_T20` (`contagem.tabelas: 0`). Any existing hierarchical `db-*` / `rt20-*` pack in `module.json` must resolve to its material ID and never revert to `SEM_CONTEUDO_T20` when `arts.length > 0`.
   - `DB-0197` and `DB-0203` already passed Playwright (`APROVADO`) yet remain `PROCESSADO_VALIDACAO_PENDENTE`; `DB-0141` and `DB-0150..0167` still need formal Playwright validation (`validate-foundry-playwright.js`) and promotion to `PUBLICADO`.
3. **Missing Macros (`RT20-025`, `PUB-*` `24` publications, `DB-0211`)**:
   - `RT20-025` is the only *Fúlgor dos Deuses* edition (`21–33`) lacking `rt20-025-macros`.
   - `24` of `27` `PUB-*` books/campaigns and `DB-0211` (*Torre dos Libertadores* / Bases) lack Foundry helper macros (`pub-*-macros`, `db-0211-macros`) providing interactive compendium search, table rolling, and base/adventure trackers compliant with `macros-specification`.
4. **Playwright Remote Robustness**:
   - `validate-foundry-playwright.js` / `screen-audit.js` use short `10000ms` `fromUuid` timeouts over HTTPS; bumping to `25000ms` + awaiting `sheet._render(true)` prevents false remote timeouts on AppV1 sheets.

## What Changes
- **Root Pack Cleanup & Migration (`scripts/reorganizar-restos-raiz.js` + unit test)**:
  - Reconstruct `Expurgo Onírico` (`_id: Ju7GOVk38BMGXdoY`, key `!actors!Ju7GOVk38BMGXdoY`, verbatim `Dragão Brasil #226` pp. 72–73 rules) into `db-0226-ameacas` and remove the broken entry from `Ameacas_T20`.
  - Migrate the `3` curated DB #227/#228 journals (and all `!journal.pages!` subdocs) from `Diarios_T20` to `db-0227-diarios` and `db-0228-diarios`, rewriting any stale root compendium UUIDs inside their pages.
  - Remove duplicate `TbCorridaBrut230` from `Tabelas_T20`.
- **Catalog Reconciliation Fix (`scripts/catalogo-init.js` + unit test)**:
  - Discover all existing `db-*` / `rt20-*` pack prefixes from `module.json` into `activePublications`, prevent `SEM_CONTEUDO_T20` override when `arts.length > 0`, and reconcile `catalogo/catalogo.json`.
- **Macro Generation (`scripts/criar-macros-publicacoes.js` + unit test)**:
  - Author `rt20-025-macros` (*Campeões e Condenados — Rastreador & Testes (Edição 25)*), `db-0211-macros` & `pub-herois-art-macros` (*Painel de Base, Cômodos & Mobílias*), and interactive compendium lookup/tracker macros for the remaining `23` `PUB-*` publications, registering all `26` new `*-macros` packs into `module.json` (`packs` + `packFolders`).
- **Playwright Robustness, Full Offline Validation & Promotion**:
  - Harden `fromUuid` / `_render` timeouts in `validate-foundry-playwright.js` & `screen-audit.js`.
  - Run `node --test`, `npm run avrl`, `npm run validate:all`, release `v2.10.0`, update remote Foundry, execute Playwright validation for `DB-0141`, `DB-0150..0167`, `RT20-025`, `DB-0211`, `DB-0226..0228`, and new `*-macros` packs, and promote all remaining `PROCESSADO_VALIDACAO_PENDENTE` editions to `PUBLICADO`.
