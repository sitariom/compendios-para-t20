# Tasks: Integração de Coleção Arton - Encartes (`PUB-COLECAO-ARTON-ENCARTES`)

- [x] 1.1 Extrair integralmente as 16 páginas de `Tormenta_20_JdA_Colecao_Arton_Encartes.pdf` e mapear os 4 atores legados (`Ameacas_T20`) e os 12 registros de preparados do *Empório Purpúrea* (`Itens_T20`).
- [x] 1.2 Baixar 4 tokens 2MTT PNG distintos e atualizar `openspec/specs/publicacoes-t20-valido/spec.md`, `module.json` e `package.json`.
- [x] 1.3 Criar `scripts/inject-pub-colecao-arton-encartes.js` e `scripts/validate-pub-colecao-arton-encartes-compliance.js` (e atualizar `scripts/validate-threat-sheet-fidelity.js`).
- [x] 1.4 Executar `npm run ci:quality`, `npm run catalogo:init`, `catalogo-extract.js --material PUB-COLECAO-ARTON-ENCARTES` e `catalogo-runner.js --material PUB-COLECAO-ARTON-ENCARTES --blind-audit`.
- [x] 1.5 Corrigir regressão de `rolls[].parts[1][0]` (perícia do teste de ataque) na arma *Escudo Pesado* de *Shatrur* e adicionar `normalizeSkillKey()` ao motor compartilhado (`scripts/create-entry.js`, `scripts/legacy-revalidator.js`) — revalidado por `validate:pub:colecao-arton-encartes`, `ci:quality` e `validate:fidelity`.
