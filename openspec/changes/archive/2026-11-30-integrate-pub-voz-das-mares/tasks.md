# Tasks: Integração de A Voz das Marés (`PUB-VOZ-DAS-MARES`)

## Fase 1 — Extração & Ativos Visuais
- [x] 1.1 Mapear integralmente as 20 páginas de `Tormenta_20_JdA_A_Voz_das_Mares.pdf` e diagnosticar os 8 atores legados em `Ameacas_T20`.
- [x] 1.2 Baixar os 8 tokens PNG transparentes de 2-Minute Tabletop e mapear ícones verificados de `valid-system-icons.json`.

## Fase 2 — Revalidação Legada & Injeção Hierárquica
- [x] 2.1 Declarar `pub-voz-mares-*` e pasta `Tormenta 20 — Livros & Aventuras` → `A Voz das Marés` em `module.json`, além de `validate:pub:voz-mares` em `package.json` (`validate:all`).
- [x] 2.2 Criar `scripts/inject-pub-voz-mares.js` usando `scripts/legacy-revalidator.js` para revalidar e migrar os 8 atores legados (removendo-os de `Ameacas_T20`) e criar o perigo complexo, itens, diário, tabelas e macro.

## Fase 3 — Auditoria, Catálogo & Certificação
- [x] 3.1 Criar `scripts/validate-pub-voz-mares-compliance.js` e executar `npm run ci:quality`, `npm run catalogo:init`, `catalogo-extract.js --material PUB-VOZ-DAS-MARES`, `catalogo-runner.js --material PUB-VOZ-DAS-MARES --blind-audit`.
