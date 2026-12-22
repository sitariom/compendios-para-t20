# Design: Root Reorganization, Catalog Reconciliation & Publication Macros

## Architectural Decisions
1. **Idempotent Root Cleanup (`scripts/reorganizar-restos-raiz.js`)**:
   - Uses `abrirDoMaterial` / `module.json` paths and `buildHazardActor` from `scripts/create-entry.js`.
   - Keeps `Ju7GOVk38BMGXdoY` as canonical `_id` for `Expurgo Onírico` (matching `avrl-runner.js` `DB_226_229_ACTOR_IDS`) and writes clean key `!actors!Ju7GOVk38BMGXdoY` (`folder: null`, `img: systems/tormenta20/icons/poderes/tormenta.webp`, `prototypeToken.texture.src: modules/compendios-para-t20/assets/tokens/expurgo-onirico.png`, verbatim bio/actions from `DB #226 pp. 72–73`).
   - Leaves core packs (`Ameacas_T20`, `Diarios_T20`, `Tabelas_T20`) valid in `module.json` while holding 0 stray DB documents; `Itens_T20` and `Ameacas_T20` remain empty schema shells.
2. **Macro Factory (`scripts/criar-macros-publicacoes.js`)**:
   - Every macro strictly complies with `macros-specification/spec.md` (`type: 'script'`, top-level `try/catch` inside `(async () => { ... })()`, `ui.notifications.warn` when no packs/target match, deterministic 16-char alphanumeric `_id`s).
   - Special-purpose interactive macros:
     - `RT20-025`: GM encounter/test tracker (*Rajadas de Vento*, *Encontro com os Rivais*, *Fuga de Mynath*, RollTable launcher).
     - `PUB-HEROIS-DE-ARTON` & `DB-0211`: Interactive Base / Room / Furniture inspector that reads selected `Actor:bases` on canvas (or world/compendium bases), totals rooms/maintenance/security, and opens `comodo`/`mobilia` sheets.
     - Remaining `23 PUB-*`: Publication Compendium Explorer (`Painel & Buscador: <Título>`) indexing the exact `compendios-para-t20.<pack>` slugs of that publication so GMs can search documents by name, roll tables (`roll({ async: true })` / `draw()`), and open sheets in 1 click without closing dialogs unexpectedly.
   - Uses core icon `icons/svg/dice-target.svg` or `icons/svg/book.svg` (verified `core` category in `audit.js`, zero missing local asset risks).
   - Uses `registrarPack` (`scripts/lib/packs.js`) to keep `module.json.packs` sorted and `module.json.packFolders` 100% coherent.
3. **Catalog Init Guard (`scripts/catalogo-init.js`)**:
   - Discovers every `db-(\d{4})-` and `rt20-(\d{3})-` pack declared in `module.json` into `activePublications` even if its digest had `diarios: 0`, and preserves `CRIADO_AGENTE` status when `arts.length > 0`.
