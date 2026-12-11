# Tasks: Integração Canônica de Revista Tormenta 20 — Fúlgor dos Deuses #33 (Visita à Memória)

## Fase 1 — Especificação e Ativos Visuais
- [x] 1.1 Registrar `RT20-033` em `scripts/catalogo-init.js` e extrair `RT20-33.pdf` (23 páginas) em `catalogo/materiais/RT20-033/extracao.json`.
- [x] 1.2 Obter tokens PNG transparentes de 2-Minute Tabletop (`probo.png`, `klunc-o-barbaro.png`, `ruina-que-lembra.png`, `selva-de-pedra.png`, `tomos-infinitos.png`, `batalhas-historicas.png`) e selecionar ícones verificados.
- [x] 1.3 Validar `openspec validate integrate-rt20-033-visita-memoria --strict`.

## Fase 2 — Infraestrutura Hierárquica & Injeção Canônica
- [x] 2.1 Registrar os packs `rt20-033-*` em `module.json`, `package.json`, `scripts/validate-threat-sheet-fidelity.js`.
- [x] 2.2 Criar `scripts/inject-fullgor33.js` e `scripts/validate-fullgor33-compliance.js`.

## Fase 3 — Auditoria, Fidelidade e Loop Catálogo v2
- [x] 3.1 Executar `npm run avrl`, `npm run audit`, `npm run validate:fidelity`, `npm run validate:conformance`, `npm run validate:fullgor33`, `npm run catalogo:init`, `node scripts/catalogo-extract.js --material RT20-033` e `node scripts/catalogo-runner.js --material RT20-033 --blind-audit`.
