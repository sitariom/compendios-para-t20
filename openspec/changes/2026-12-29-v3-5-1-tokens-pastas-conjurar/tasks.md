# Tarefas — `v3.5.1`

- [x] Baixar tokens 2-Minute Tabletop ausentes em `assets/tokens/2mtt/` (153 PNGs limpos)
- [x] Mapear 492/492 atores/perigos de `PUB-AMEACAS-DE-ARTON` em `scripts/ameacas-de-arton/actor-tokens.js` descartando 100% dos tokens legados/raiz/distorcidos
- [x] Reorganizar `PUB-AMEACAS-DE-ARTON` por Categoria do Sumário → `ND X` (`actor-categories.js`, profundidade 2 ≤ 3)
- [x] Reorganizar retroativamente `PUB-LIVRO-BASICO` por Categoria → `ND X` (`scripts/livro-basico/build.js`, profundidade 2 ≤ 3)
- [x] Adicionar `Conjurar Monstro (Ameaças de Arton)` (14 `onuse`) e `Conjurar Mortos-vivos (Ameaças de Arton)` (7 `onuse`) em `scripts/ameacas-de-arton/items-magias.js`
- [x] Limpar `sys.detalhes.movimento` em `buildPdfNpcEntry` (remove `, 9m (6q)` duplicado)
- [x] Adicionar Gate D24 (`checkV3ActorTokenHygiene`), Regra 38 em `openspec/config.yaml` e testes em `scripts/test-v3-gates.js`
- [x] Reconstruir ambos os packs (`--apply`), validar `npm run ci:v3`, `openspec validate --specs`, `codegraph sync` e `qmd update`
- [x] Re-auditar integralmente os 436 pp. do PDF de *Ameaças de Arton* (`npm run audit:pdf -- --material PUB-AMEACAS-DE-ARTON --strict`) — confirmadas apenas 2 sidebars de aprimoramento de magia (p. 181 e p. 405), todas as 14 `Tabela X-Y`/`A-D` cobertas
- [x] Extrair fonte única `scripts/lib/d24-token-rules.js` e espelhar Gate D24 no write-time em `scripts/lib/v3-pack-writer.js` + `scripts/validate-spec-conformance.js`
- [x] Corrigir causa raiz em `buildHazardActor()` (suporte a `tokenImg`) e `stripRedundantSpeedText()` em `normalizeLegacyNpcActor()` (remove `9m (6q)` redundante dos 104 NPCs legados)
- [x] Evoluir `openspec/specs/audit-validation-remediation-loop/spec.md` e `openspec/config.yaml` (Regra 39)
