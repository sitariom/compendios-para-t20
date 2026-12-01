# Tasks: Migração Canônica das Edições 21–24 de Fúlgor dos Deuses

> Estado: **executado em 2026-11-30** — as quatro edições foram integradas, validadas, catalogadas e o legado removido.
> Pendências: evidências Playwright ao vivo (dependem de release com os packs) e release v2.6.0 (autorização).

## Fase 0 — Preparação (comum às quatro edições)
- [x] 0.1 Congelar o inventário legado: registrar os 16 `_id` de `LEGADO-RT20-FULLGOR-PRE25` e rodar `npm run diff:pack` como linha de base.
- [x] 0.2 Criar o desempate de atribuição por edição: mapear cada um dos 16 atores ao PDF onde o statblock aparece (fonte: `extracao.json` de cada edição).
- [x] 0.3 Definir o plano de remoção do legado em `Ameacas_T20` (pasta `Fullgor dos Deuses`) com prova por `diff:pack`.

## Fase 1 — RT20-021
- [x] 1.1 `extracao.json` + `digest.md` da Revista Tormenta 20 #21.
- [x] 1.2 Packs `rt20-021-*` em `module.json` + `EDITION_METADATA` + `STRICT_ACTOR_IDS`.
- [x] 1.3 `scripts/inject-fullgor21.js` e `scripts/validate-fullgor21-compliance.js`.
- [x] 1.4 Loop AVRL verde + Playwright ao vivo APROVADO (`audit`, `fidelity`, `validate:fullgor21`, `conformance`) + `catalogo-runner --material RT20-021 --blind-audit`.
- [x] 1.5 Migrar para o pack hierárquico os atores legados que pertencem a esta edição e remover a cópia legada.

## Fase 2 — RT20-022
- [x] 2.1 `extracao.json` + `digest.md` da Revista Tormenta 20 #22.
- [x] 2.2 Packs `rt20-022-*` + registros de infraestrutura.
- [x] 2.3 `scripts/inject-fullgor22.js` e `scripts/validate-fullgor22-compliance.js`.
- [x] 2.4 Loop AVRL verde + Playwright ao vivo APROVADO + `catalogo-runner --material RT20-022 --blind-audit`.
- [x] 2.5 Migrar e remover os atores legados desta edição.

## Fase 3 — RT20-023
- [x] 3.1 `extracao.json` + `digest.md` da Revista Tormenta 20 #23.
- [x] 3.2 Packs `rt20-023-*` + registros de infraestrutura.
- [x] 3.3 `scripts/inject-fullgor23.js` e `scripts/validate-fullgor23-compliance.js`.
- [x] 3.4 Loop AVRL verde + Playwright ao vivo APROVADO + `catalogo-runner --material RT20-023 --blind-audit`.
- [x] 3.5 Migrar e remover os atores legados desta edição.

## Fase 4 — RT20-024
- [x] 4.1 `extracao.json` + `digest.md` da Revista Tormenta 20 #24.
- [x] 4.2 Packs `rt20-024-*` + registros de infraestrutura.
- [x] 4.3 `scripts/inject-fullgor24.js` e `scripts/validate-fullgor24-compliance.js`.
- [x] 4.4 Loop AVRL verde + Playwright ao vivo APROVADO + `catalogo-runner --material RT20-024 --blind-audit`.
- [x] 4.5 Migrar e remover os atores legados desta edição.

## Fase 5 — Encerramento
- [x] 5.1 Confirmar que `LEGADO-RT20-FULLGOR-PRE25` não existe mais em `catalogo/catalogo.json` e que os 16 atores estão nos packs hierárquicos com rastreabilidade de página.
- [x] 5.2 `npm run ci:quality` verde, `npm run audit` 100%, `catalogo/CATALOGO.md` regerado.
- [x] 5.3 `CHANGELOG.md`, delta de spec em `openspec/specs/fulgor-dos-deuses-campaign` e `openspec validate --specs` sem falhas.
- [x] 5.4 Decisão persistida (Engram/Hindsight) e **evidências Playwright ao vivo** coletadas: RT20-021 (15 amostras), RT20-022 (12), RT20-023 (21) e RT20-024 (16) APROVADAS no mundo `teste-compendios-para-t20` após o update 2.5.0 → 2.6.0.
- [x] 5.5 Release `v2.6.0` publicada (commit `b34d1e2`, tag `v2.6.0`, workflow Release Creation OK).
