# Tasks: Integração de Encartes Mundos dos Deuses (`PUB-ENCARTES-MUNDOS-DOS-DEUSES`)

- [x] 1.1 Extrair integralmente as 42 páginas de `Tormenta_20_JdA_Encartes_Mundos_dos_Deuses - Digital.pdf` e mapear os 20 Mundos Divinos e os Símbolos Sagrados.
- [x] 1.2 Declarar `pub-enc-deuses-diarios` e `pub-enc-deuses-tabelas` em `module.json` (`Encartes Mundos dos Deuses`), `validate:pub:encartes-mundos-deuses` em `package.json` e atualizar `openspec/specs/publicacoes-t20-valido/spec.md`.
- [x] 1.3 Criar `scripts/inject-pub-encartes-mundos-deuses.js` e `scripts/validate-pub-encartes-mundos-deuses-compliance.js`.
- [x] 1.4 Executar `npm run ci:quality`, `npm run catalogo:init`, `catalogo-extract.js --material PUB-ENCARTES-MUNDOS-DOS-DEUSES` e `catalogo-runner.js --material PUB-ENCARTES-MUNDOS-DOS-DEUSES --blind-audit`.
