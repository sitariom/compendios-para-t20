# Tasks: Onda 1 de Adaptação (Edições T20)

## Fase 0 — Seleção (concluída)

- [x] 0.1 Classificador de era `scripts/era-classifier.js` com evidências por página.
- [x] 0.2 `sistema_era` gravado no catálogo e no `digest.md` para os 136 materiais (67 T20 · 4 3.5 · 65 indefinidos).
- [x] 0.3 Leitura do artigo escolhido (DB-0210, p. 68) e confirmação de que é Tormenta20 (a p. 92 da mesma edição é 3DeT Victory).

## Fase 1 — Piloto DB-0210

- [x] 1.1 `scripts/inject-db210.js`: 2 atores (`Capanga`, `Lursh-Lyin Predador`) + 1 diário verbatim.
- [x] 1.2 Packs `db-0210-ameacas` e `db-0210-diarios` criados e registrados no `module.json`.
- [x] 1.3 Tokens 2-Minute Tabletop e ícones do sistema verificados em `scripts/valid-system-icons.json`.
- [x] 1.4 Biografia no contrato de duas vozes (fala do personagem + Grunk) com `Fonte: Dragão Brasil #210, p. 68`.

## Fase 2 — Validação

- [x] 2.1 `scripts/validate-db210-compliance.js` (ids, ND, Defesa, PV, ataques verbatim, perícias, biografia, diário, packs no `module.json`).
- [x] 2.2 `npm run validate:db210` 0 erros.
- [x] 2.3 `catalogo-runner --material DB-0210` sem divergências → status `VALIDADO`.

## Fase 3 — Loop de auditoria

- [x] 3.1 `npm run audit` 100%, `validate:fidelity` 0, `validate:conformance` 0, `avrl` convergência.
- [x] 3.2 `audit:churn`: só os packs novos mudam; nenhum pack existente alterado.
- [x] 3.3 `git status` restrito a `packs/revistas/dragao-brasil/edicao-210`, `scripts`, `module.json`, `catalogo`, `openspec`, `CHANGELOG.md`.

## Fase 4 — Fechamento

- [x] 4.1 Delta de spec validado (`openspec validate --strict`).
- [x] 4.2 Fila documentada das 51 edições T20 restantes com a receita do piloto (ver `docs` do change: `sistema_era: T20` no catálogo).
- [x] 4.3 Persistir decisão (Engram + Mnemosyne) e atualizar `CHANGELOG.md`.
