# Tasks: `PUB-ATLAS-DE-ARTON`

- [x] Extrair PDF oficial via `scripts/catalogo-intake.js --material PUB-ATLAS-DE-ARTON` (484 págs., 91%).
- [x] Auditar PDF integralmente (0 NPCs, 0 magias, 66 origens, 6 páginas com mecânicas ocultas, Apêndice Origens Regionais pp. 470–479).
- [x] Criar scripts modulares em `scripts/atlas-de-arton/` (`helpers.js`, `items-origens.js`, `items-parceiros-regras.js`, `items-equipamentos.js`, `actors-hazards.js`, `tables.js`, `journal-theme.js`, `journals.js`, `macros.js`, `build.js`).
- [x] Corrigir typo `"rarely deixam" → "raramente deixam"` em `scripts/atlas-de-arton/journals.js`.
- [x] Verificar paridade 1-a-1 das 66 origens contra `Tabela: Origens Regionais` (p. 473) e dry-run do `build.js`.
- [x] Executar `node scripts/atlas-de-arton/build.js --apply` e registrar 9 packs em `module.json`.
- [x] Incluir `PUB-ATLAS-DE-ARTON` em `D24_STRICT_MATERIALS`, adicionar teste em `scripts/test-v3-gates.js` e atualizar OpenSpec (`config.yaml` Regra 40, `spec.md`).
- [x] Validar com `audit:pdf --strict`, `npm run ci:v3` (128 packs), `openspec validate --specs`, `codegraph sync`, `qmd update` e salvar memória.
