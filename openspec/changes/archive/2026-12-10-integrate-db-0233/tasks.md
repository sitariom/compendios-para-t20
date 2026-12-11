# Tasks: Integração Canônica de Dragão Brasil #233

## Fase 1 — Especificação e Ativos Visuais
- [x] 1.1 Registrar `DB-0233` em `scripts/catalogo-init.js` e extrair `Dragao_Brasil_233.pdf` (97 páginas) em `catalogo/materiais/DB-0233/extracao.json`.
- [x] 1.2 Obter tokens PNG transparentes de 2-Minute Tabletop (`glop-de-oleo.png`, `braco-mecanico.png`, `axel.png`, `kharad-mecanizado.png`, `atravessar-o-galpao.png`) e selecionar ícones verificados.
- [x] 1.3 Validar `openspec validate integrate-db-0233 --strict`.

## Fase 2 — Infraestrutura Hierárquica & Injeção Canônica
- [x] 2.1 Registrar os packs `db-0233-*` em `module.json`, `package.json`, `scripts/validate-threat-sheet-fidelity.js` e adicionar `zipana` a `isWeaponClause` em `scripts/create-entry.js`.
- [x] 2.2 Criar `scripts/inject-db233.js` e `scripts/validate-db233-compliance.js`.

## Fase 3 — Auditoria, Fidelidade e Loop Catálogo v2
- [x] 3.1 Executar `npm run avrl`, `npm run audit`, `npm run validate:fidelity`, `npm run validate:conformance`, `npm run validate:db233`, `npm run catalogo:init`, `node scripts/catalogo-extract.js --material DB-0233` e `node scripts/catalogo-runner.js --material DB-0233 --blind-audit`.
