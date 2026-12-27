# Tasks: Evolução SDD & Quality Gates v3.2

- [x] Atualizar `openspec/config.yaml` com Regras 14–17.
- [x] Evoluir `items-specification`, `leveldb-packaging`, `publicacoes-t20-valido` e `audit-validation-remediation-loop`.
- [x] Implementar Gates D6 (`checkV3ActiveEffectOrigins`), D7 (`checkV3SpellOnUse`) e D8 (`checkV3PowerTaxonomy`) em `scripts/validate-spec-conformance.js`.
- [x] Reconstruir `PUB-VOZ-DAS-MARES` e `RT20-025` com `v3-pack-writer.js` corrigido (0 `origin`s inválidos em packs não-legado).
- [x] Adicionar testes unitários dos Gates D6–D8 e `!folders!` em `scripts/test-v3-gates.js`.
- [x] Incluir `scripts/test-catalogo-init.js` em `npm run test:v3` e adicionar `validate:pub:livro-basico` em `package.json`.
- [x] Validar com `openspec validate --specs`, `npm run ci:v3`, `codegraph sync` e `qmd update`.
