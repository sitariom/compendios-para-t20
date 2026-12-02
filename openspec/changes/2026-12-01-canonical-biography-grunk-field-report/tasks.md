# Tasks: Voz do Personagem + Reporte de Campo de Grunk

## Fase 0 — Medição (concluída)

- [x] 0.1 Varredura dos 126 packs `Actor`: 2.260 atores, 2.152 com `system.detalhes.biography.value`.
- [x] 0.2 Classificação por defeito: 1.391 assinaturas variantes, 59 sem assinatura, 89 observador de terceiro/ficha, 262 sem fala do personagem, 164 sem reporte de Grunk.
- [x] 0.3 Diagnóstico: `buildCanonicalBiography` correto na marcação; conteúdo gerado antes do contrato de voz.

## Fase 1 — Conteúdo autoral dos 316 verbetes

- [x] 1.1 Dividir o resíduo em 8 lotes de ~40 fichas com dados de lastro (descrição, equipamento, tesouro, blocos existentes).
- [x] 1.2 Redigir em paralelo (8 subagentes) fala do personagem + reporte de Grunk com guia de estilo estrito (`in-world`, 1ª pessoa, sem inventar nomes, sem números de ficha).
- [x] 1.3 Consolidar os lotes em `scripts/data/biografias-voz-e-reporte.json` (mapa `actorId → { nome, citacao, reporte }`), validando cobertura 1:1 com o resíduo.
- [x] 1.4 Revisão amostral de qualidade (≥ 20 verbetes: voz distinta, aderência à descrição, ausência de nomes inventados).

## Fase 2 — Normalizador

- [x] 2.1 `scripts/normalize-biography-grunk.js`: parsing tolerante dos blocos, classificação (personagem / Grunk / testemunho / publicação), recomposição `#800000 + #006400 + resto`.
- [x] 2.2 Dobrar testemunhos de terceiros no reporte com atribuição; descartar citação de publicação duplicada do parágrafo.
- [x] 2.3 Idempotência: segunda execução com 0 escritas; `--dry-run` e `--pack` implementados.
- [x] 2.4 `npm run biography:grunk` no `package.json`.

## Fase 3 — Gate B2

- [x] 3.1 Reescrever `checkBiography`/`validate-spec-conformance.js`: assinaturas exatas por papel, ordem dos blocos, prosa mínima do reporte.
- [x] 3.2 Allowlist `scripts/data/biografias-voz-e-reporte.json` para fala autoral sem lastro no PDF; verbatim mantido quando o PDF traz fala.
- [x] 3.3 Regressão negativa: fixture com assinatura `Goblin Repórter de Campo…` deve falhar; com observador de terceiro deve falhar; com fala autoral registrada deve passar.

## Fase 4 — Execução e validação

- [x] 4.1 `npm run biography:grunk` aplicado aos 126 packs; relatório de alterações por pack.
- [x] 4.2 `npm run audit` 100%, `npm run validate:fidelity` 0 erros, `npm run validate:conformance` 0 erros com os novos gates.
- [x] 4.3 `npm run avrl` (loop de auditoria/remediação) sem regressão; `npm run validate:fullgor21`, `22`, `23`, `24`, `33`.
- [x] 4.4 Verificação de árvore: somente `packs/**` e `scripts/**` alterados; churn de LevelDB limpo.
- [ ] 4.5 Amostragem Playwright de 1 publicação para confirmar render das duas blockquotes no Foundry.

## Fase 5 — Fechamento

- [x] 5.1 Specs sincronizados (`openspec/specs/actors-specification`, `audit-validation-remediation-loop`).
- [x] 5.2 `CHANGELOG.md` + nota de decisão em `docs/memory/`.
- [x] 5.3 Persistir decisão em Engram (L1) e foco em Mnemosyne (L3). Feito: Engram #533 (decisão das duas vozes) e #544; foco em Mnemosyne L3 na chave `projeto/compendios-t20/foco`.
- [x] 5.4 Release (bump + tag + push) **somente com autorização explícita do usuário**. Feito na v2.7.0 (commit 437fa28, tag publicada, workflow Release Creation success, assets module.json + module.zip).
