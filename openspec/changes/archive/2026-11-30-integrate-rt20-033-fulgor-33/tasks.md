# Tasks: Integração Canônica de Revista Tormenta 20 — Fúlgor dos Deuses #33 (Visita à Memória)

## Fase 1 — Especificação e Ativos Visuais
- [x] 1.1 Extrair integralmente `RT20-33.pdf` (23 páginas) em `catalogo/materiais/RT20-033/extracao.json`.
- [x] 1.2 Produzir `catalogo/materiais/RT20-033/digest.md` com rastreabilidade por página (statblocks verbatim, tabelas de perícia, bênçãos, visões, lacunas).
- [x] 1.3 Tokens 2-Minute Tabletop selecionados por semântica: `Probo` → `defensor-rochoso-desperto` (construct de pedra com runas), `Klunc` → `gaardak` (brutamontes com peles, após comparar candidatos do acervo); arte definitiva e substituições documentadas em `pendencias.md`.
- [x] 1.4 Validar `openspec validate integrate-rt20-033-fulgor-33 --strict` e atualizar `openspec/specs/fulgor-dos-deuses-campaign/spec.md`.

## Fase 2 — Infraestrutura Hierárquica & Injeção Canônica
- [x] 2.1 Registrar `RT20-033` em `module.json` (4 packs `rt20-033-*`), `package.json` (`inject:fullgor33`, `validate:fullgor33`), `scripts/catalogo-init.js` (`EDITION_METADATA`), `scripts/validate-threat-sheet-fidelity.js` e `scripts/avrl-runner.js`.
- [x] 2.2 Criar `scripts/inject-fullgor33.js` (2 criaturas + 5 perigos, diário de 7 páginas, tabela 1d6, macro v12–v14).
- [x] 2.3 Criar `scripts/validate-fullgor33-compliance.js` (IDs 16-char, derivadas, CD, magias, tabelas, macro).

## Fase 3 — Auditoria, Fidelidade e Loop Catálogo v2
- [x] 3.1 `npm run audit` com 100% de integridade nos packs novos.
- [x] 3.2 `npm run validate:fullgor33` e `npm run validate:fidelity` com 0 erros.
- [x] 3.3 `npm run avrl` convergindo em 1 iteração (0 erros) e `npm run validate:conformance` verde.
- [x] 3.4 `node scripts/catalogo-runner.js --material RT20-033 --blind-audit` com `validados` 100%, `bloqueados=0`, `escalonados_3x=0` e rastreabilidade PDF integral.
- [x] 3.5 `catalogo/materiais/RT20-033/{validacao.md,pendencias.md}` atualizados e `catalogo/CATALOGO.md` regerado.

## Fase 4 — Documentação e Encerramento
- [x] 4.1 `CHANGELOG.md` com a versão 2.5.0 (RT20-033).
- [x] 4.2 Delta de spec em `openspec/specs/fulgor-dos-deuses-campaign` (requisito da Edição 33 com 2 criaturas, 5 perigos, 1 tabela, 1 macro e ausência de packs de itens).
- [x] 4.3 `openspec validate --specs` com 0 falhas e decisão persistida (Engram/Hindsight).
- [x] 4.4 Release `v2.5.0` publicada (commit `960cf4f`, tag `v2.5.0`, workflow Release Creation OK, `module.json`+`module.zip` no Release) e Playwright ao vivo **APROVADO (16 amostras)** no mundo `teste-compendios-para-t20` do servidor `lipesrpg.com.br`.
