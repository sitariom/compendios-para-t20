# Tasks: Reorganização e Processamento Completo RT20 + Dragão Brasil

## 1. Unificação da Arquitetura e Hierarquia do Módulo
- [x] 1.1 Portar pipeline, extratores, dados, testes, specs e packs complementares de `release/v2.7.37` preservando ativos únicos de `main` (`assets/tokens/`, `DB-0233` 93 itens, `RT20-033` itens/tabelas).
- [x] 1.2 Normalizar caminhos de `Duelo de Dragões` para `edicao-01`..`edicao-20` e corrigir `rt20-025-tabelas` para `fulgor-dos-deuses/edicao-25/`.
- [x] 1.3 Atualizar `scripts/lib/packs.js`, `scripts/reorganizar-duelo-por-edicao.js`, `scripts/catalogo-init.js` e `module.json` garantindo 100% dos packs em `packFolders` e aprovação em `npm run test:packs`.

## 2. Processamento e Auditoria — Fúlgor dos Deuses (`RT20-021..033`)
- [x] 2.1 Verificar e completar extrações de layout/texto dos 13 PDFs de `T20/Fullgor_dos_Deuses`.
- [x] 2.2 Consolidar e validar todas as edições `RT20-021`..`RT20-033` (`validate:fullgor21..33`, `validate:fidelity`, `validate:conformance`, `catalogo:run --blind-audit`).

## 3. Processamento e Auditoria — Duelo de Dragões (`RT20-001..020`)
- [x] 3.1 Reconciliar atores reais de `Duelo de Dragões` e executar extração estruturada dos 20 PDFs em `T20/Duelo_de_dragoes` eliminando stubs (`ND 1`, `lynel.png`, `preco: 0`).
- [x] 3.2 Extrair/remediar itens, magias, diários e tabelas verídicas das edições 1–20 e aprovar `validate:duelo`, `validate:fidelity`, `validate:conformance` e `blind-audit`.

## 4. Processamento e Auditoria — Dragão Brasil T20 (`DB-0112..0233`)
- [x] 4.1 Inspecionar/reclassificar todas as edições `DB-0112..0233` contra os PDFs em `Edicoes_Completas` (resolvendo `DB-0160/0164/0170/0172/0177`, `DB-0222` e quaisquer lacunas T20).
- [x] 4.2 Executar pipelines de extração/autoria/reparação para todas as edições DB com conteúdo T20 e zerar pendências em `vereditos --check`.

## 5. Catálogo Final e Validação Global
- [x] 5.1 Regenerar `catalogo/catalogo.json`, `catalogo/artefatos.json`, `catalogo/CATALOGO.md` e `catalogo/vereditos.{json,md}`.
- [x] 5.2 Executar `node --test scripts/test-*.js`, `npm run audit`, `npm run validate:all`, `npm run avrl`, `npm run vereditos -- --check` e `npm run catalogo:run -- --blind-audit` com 0 erros.
