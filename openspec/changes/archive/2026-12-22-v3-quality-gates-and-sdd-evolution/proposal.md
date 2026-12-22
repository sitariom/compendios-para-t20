# Proposal: Evolução SDD & Quality Gates v3 (ND Fracionário, Ataques NPC, ChatFlavor, Biografias Imersivas e Diários @UUID)

## Why
Durante a validação manual ao vivo dos pilotos `v3.0.0` (`PUB-VOZ-DAS-MARES` e `RT20-025`) no Foundry VTT `13.351` (`tormenta20` `1.5.015`), cinco classes de falha foram encontradas e corrigidas em `v3.0.1` e `v3.0.2`:
1. ND menor que 1 gravado em decimal (`0.5`, `0.25`) em vez de fração (`1/2`, `1/4`).
2. `buildWeaponAttack()` ignorando silenciosamente `skill`, `bonusDano`, `extraDano`, `criticoM`, `criticoX`, `ataqueBonusDiff` e `qtd`, somado à ausência de `luta`/`pont` treinadas nos atores NPC (ex.: `Canceronte Filhote` rolando `+4 (1d8)` em vez de `+10 (1d8+4)`).
3. Cartões de chat (`chatFlavor`) repetindo apenas o nome do item (`"Socão!"`, `"Tridente!"`) ou com ponto duplicado (`</p>. `), enquanto poderes/magias de NPC saíam sem fala/onomatopeia.
4. Biografias na aba `Diário` dos atores curtas demais, listando apenas itens/poderes em vez de background e história.
5. Diários de aventura resumidos sem automação completa, e `_id` aleatório sendo preservado em rebuilds no `v3-pack-writer.js`.

## What Changes
- Atualiza `openspec/config.yaml` com as regras arquiteturais 8–13 da era v3.
- Evolui `actors-specification`, `items-specification`, `journals-specification` e `audit-validation-remediation-loop` com requisitos e cenários BDD (`GIVEN`/`WHEN`/`THEN`) que eliminam contradições antigas (ex.: `chatFlavor` de itens de regra standalone vs itens embutidos de NPC; `SIGN_OBSERVADOR` canônico).
- Torna `requireFullJournalLinks` e `requireImmersiveFlavor` padrões (`true`) em `scripts/lib/v3-pack-writer.js`.
- Adiciona **Gates D1–D5** globais em `scripts/validate-spec-conformance.js` e trava de ND decimal em `scripts/audit.js` para todos os packs não-legado (`pub-*`, `rt20-*`, `db-*`).
- Cria `scripts/test-v3-gates.js` e os scripts `npm run test:v3` e `npm run ci:v3` em `package.json`.

## Impact
- **Escopo**: specs OpenSpec, `scripts/lib/v3-pack-writer.js`, `scripts/audit.js`, `scripts/validate-spec-conformance.js`, `scripts/test-v3-gates.js`, `package.json`.
- **Compatibilidade**: 100% preservados os 56 packs base (`packs/legado/*` + 6 packs raiz); gates estritos D1–D5 aplicam-se apenas a packs não-legado.
