# Tasks: Migração Canônica das Edições 21–24 de Fúlgor dos Deuses

> Estado: **proposta aprovada para execução incremental** — nenhuma tarefa abaixo foi executada ainda.
> Ordem obrigatória: fechar uma edição com o loop AVRL verde antes de abrir a seguinte.

## Fase 0 — Preparação (comum às quatro edições)
- [ ] 0.1 Congelar o inventário legado: registrar os 16 `_id` de `LEGADO-RT20-FULLGOR-PRE25` e rodar `npm run diff:pack` como linha de base.
- [ ] 0.2 Criar o desempate de atribuição por edição: mapear cada um dos 16 atores ao PDF onde o statblock aparece (fonte: `extracao.json` de cada edição).
- [ ] 0.3 Definir o plano de remoção do legado em `Ameacas_T20` (pasta `Fullgor dos Deuses`) com prova por `diff:pack`.

## Fase 1 — RT20-021
- [ ] 1.1 `extracao.json` + `digest.md` da Revista Tormenta 20 #21.
- [ ] 1.2 Packs `rt20-021-*` em `module.json` + `EDITION_METADATA` + `STRICT_ACTOR_IDS`.
- [ ] 1.3 `scripts/inject-fullgor21.js` e `scripts/validate-fullgor21-compliance.js`.
- [ ] 1.4 Loop AVRL verde (`audit`, `fidelity`, `validate:fullgor21`, `conformance`) + `catalogo-runner --material RT20-021 --blind-audit`.
- [ ] 1.5 Migrar para o pack hierárquico os atores legados que pertencem a esta edição e remover a cópia legada.

## Fase 2 — RT20-022
- [ ] 2.1 `extracao.json` + `digest.md` da Revista Tormenta 20 #22.
- [ ] 2.2 Packs `rt20-022-*` + registros de infraestrutura.
- [ ] 2.3 `scripts/inject-fullgor22.js` e `scripts/validate-fullgor22-compliance.js`.
- [ ] 2.4 Loop AVRL verde + `catalogo-runner --material RT20-022 --blind-audit`.
- [ ] 2.5 Migrar e remover os atores legados desta edição.

## Fase 3 — RT20-023
- [ ] 3.1 `extracao.json` + `digest.md` da Revista Tormenta 20 #23.
- [ ] 3.2 Packs `rt20-023-*` + registros de infraestrutura.
- [ ] 3.3 `scripts/inject-fullgor23.js` e `scripts/validate-fullgor23-compliance.js`.
- [ ] 3.4 Loop AVRL verde + `catalogo-runner --material RT20-023 --blind-audit`.
- [ ] 3.5 Migrar e remover os atores legados desta edição.

## Fase 4 — RT20-024
- [ ] 4.1 `extracao.json` + `digest.md` da Revista Tormenta 20 #24.
- [ ] 4.2 Packs `rt20-024-*` + registros de infraestrutura.
- [ ] 4.3 `scripts/inject-fullgor24.js` e `scripts/validate-fullgor24-compliance.js`.
- [ ] 4.4 Loop AVRL verde + `catalogo-runner --material RT20-024 --blind-audit`.
- [ ] 4.5 Migrar e remover os atores legados desta edição.

## Fase 5 — Encerramento
- [ ] 5.1 Confirmar que `LEGADO-RT20-FULLGOR-PRE25` não existe mais em `catalogo/catalogo.json` e que os 16 atores estão nos packs hierárquicos com rastreabilidade de página.
- [ ] 5.2 `npm run ci:quality` verde, `npm run audit` 100%, `catalogo/CATALOGO.md` regerado.
- [ ] 5.3 `CHANGELOG.md`, delta de spec em `openspec/specs/fulgor-dos-deuses-campaign` e `openspec validate --specs` sem falhas.
- [ ] 5.4 Decisão persistida (Engram/Hindsight) e evidências Playwright ao vivo.
- [ ] 5.5 Release `v2.6.0` (commit, PR, tag) — depende de autorização explícita.
