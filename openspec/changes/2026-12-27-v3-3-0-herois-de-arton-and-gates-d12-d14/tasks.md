# Tasks: v3.3.0 — `PUB-HEROIS-DE-ARTON` & Gates D12–D14

- [x] Extrair e inventariar integralmente `Tormenta_20_JdA_Herois_de_Arton.pdf` (332 páginas, 183 entradas TOC).
- [x] Implementar pipeline modular `scripts/herois-de-arton/` (13 packs `pub-herois-art-*`).
- [x] Executar auditoria exaustiva pós-build PDF × Packs sobre todas as 332 páginas.
- [x] Fechar 100% das lacunas detectadas (76 Encantos, 19 Complicações de Idade, 2 Poderes Culinária, Tabela Masmorra, Tabus de Duende, `Valentia Inata`, Tabela 3-6 e seções de `journals.js`).
- [x] Atualizar `openspec/config.yaml` (Regras 21–24) e specs (`publicacoes-t20-valido`, `items-specification`, `audit-validation-remediation-loop`).
- [x] Implementar Gates D12–D14 em `scripts/validate-spec-conformance.js` e validações fail-fast em `scripts/lib/v3-pack-writer.js`.
- [x] Expandir `scripts/test-v3-gates.js` com testes para Gates D12–D14 e integridade de `PUB-HEROIS-DE-ARTON`.
- [x] Regravar packs, executar `npm run ci:v3`, `openspec validate --specs`, `catalogo-init.js`, `codegraph sync` e `qmd update`.
