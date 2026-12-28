# Tasks: `v3.5.0` — `PUB-AMEACAS-DE-ARTON` & Gates D22–D23

- [x] Extrair PDF oficial completo (436 páginas / `extracao.json.gz`) e auditar `legado-ameacas-de-arton-ameacas` via `withReadOnlyPack()`
- [x] Criar pipeline modular `scripts/ameacas-de-arton/` (`helpers.js`, `journal-theme.js`, `build.js`, Bazar, Raças, Parceiros, Perigos/Regras, Tabelas, Macros, Diários, Atores)
- [x] Re-auditoria #1 PDF × packs: adicionar 14 overrides finais (`Arquilich Ferren Asloth` 31/27/39 etc.), mover `Vagalhão Kobold` para `Actor:hazard`, criar `Enxame de Estirges` (ND 5) e `Górgona Matriarca` (ND 14)
- [x] Re-auditoria #2 Apêndices B/C & statblocks isolados: criar `Oxxdon` (ND 2, p. 308) e `Avatar de Kallyadranoch` (ND S, p. 153), deduplicar `Enxame Estirge` (`YRSLqOq97tx5P30Y`), renomear `Sombrero` → `Sombreiro` com tokens 2MTT goblin, religar `pdfFix.{def,pv,pm}` em `actors-shared.js`, elevar `verified-pdf-stats.json` de 121 → 159 entradas (4 Totens, Voracis, Homens-Piranhas, Pteros, Ceratops, Governador Corrupto, Meio-Orcs, Mercenário de Aslothia, Chacal-Zumbi, Aquin'ne, Pakk, Terrier, Mímico, Harpia Saqueadora, Tigre-de-Hyninn Primordial, Dragão Jovem do Ocaso etc.)
- [x] Endurecer **Gate D22** (`checkV3NpcSaveSanity`: all-3 em `ND >= 4` + `>= 2` em `ND >= 2, PV > 1`), criar **Gate D23** (`checkV3NoDuplicateActors`), travas `Item:race` e dedup em `scripts/lib/v3-pack-writer.js` e correção de `parseStatblock()`
- [x] Adicionar testes unitários e de integração em `scripts/test-v3-gates.js` (44/44)
- [x] Atualizar OpenSpec (`config.yaml` Regras 35–37, `publicacoes-t20-valido/spec.md`, `actors-specification/spec.md`, `audit-validation-remediation-loop/spec.md`)
- [x] Reconstruir `PUB-AMEACAS-DE-ARTON`, validar `openspec validate --specs`, `npm run ci:v3`, `codegraph sync` e `qmd update`
