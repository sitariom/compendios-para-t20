# Tasks — v3.3.1 SDD & Gates D15–D17

- [x] Re-auditar `catalogo/materiais/PUB-HEROIS-DE-ARTON/extracao.json` (332 páginas, 56 `Tabela X-Y`) vs packs LevelDB `pub-herois-art-*`.
- [x] Atualizar `openspec/config.yaml` (Regras 25–28).
- [x] Atualizar `openspec/specs/publicacoes-t20-valido/spec.md`, `items-specification/spec.md` e `audit-validation-remediation-loop/spec.md`.
- [x] Adicionar travas fail-fast em `scripts/lib/v3-pack-writer.js` (`.value` em `ActiveEffects`, `icons/svg/*` em itens standalone).
- [x] Adicionar Gates D15–D17 em `scripts/validate-spec-conformance.js` (`checkV3DistinctionSeparation`, `checkV3BaseAndDomainCoverage`, `checkV3AgesAndIcons`).
- [x] Adicionar testes unitários em `scripts/test-v3-gates.js` para Gates D15–D17 e travas de `v3-pack-writer.js`.
- [x] Executar `openspec validate --specs`, `npm run test:v3`, `node scripts/validate-spec-conformance.js` e sincronizar memória 4 camadas + QMD + CodeGraph.
