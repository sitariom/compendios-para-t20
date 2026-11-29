# Tasks: Integração de A Lenda de Ghanor — Só Aventuras (`PUB-GHANOR-SO-AVENTURAS`)

- [x] 1.1 Extrair integralmente as 115 páginas de `Tormenta_20_JdA_compativel_A-Lenda-de-Ghanor-So-aventuras.pdf` e mapear as 3 aventuras, 19 ameaças/NPCs, 5 perigos complexos, itens, parceiros, tatuagens e tabelas.
- [x] 1.2 Baixar tokens 2MTT PNG ausentes e registrar `pub-gha-av-*` em `module.json`, `package.json` e `openspec/specs/publicacoes-t20-valido/spec.md`.
- [x] 1.3 Criar `scripts/inject-pub-ghanor-so-aventuras.js`, `scripts/validate-pub-ghanor-so-aventuras-compliance.js` e atualizar `scripts/validate-threat-sheet-fidelity.js`.
- [x] 1.4 Executar `npm run ci:quality`, `npm run catalogo:init`, `catalogo-extract.js --material PUB-GHANOR-SO-AVENTURAS` e `catalogo-runner.js --material PUB-GHANOR-SO-AVENTURAS --blind-audit`.
