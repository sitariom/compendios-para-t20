# Tasks: Evolução SDD & Quality Gates v3

- [x] Auditar specs OpenSpec, `openspec/config.yaml`, `audit.js`, `validate-spec-conformance.js` e `package.json`.
- [x] Atualizar `openspec/config.yaml` com regras 8–13 da arquitetura v3.
- [x] Evoluir `actors-specification`, `items-specification`, `journals-specification` e `audit-validation-remediation-loop`.
- [x] Tornar `requireImmersiveFlavor` e `requireFullJournalLinks` padrões em `scripts/lib/v3-pack-writer.js`.
- [x] Adicionar Gates D1–D5 em `scripts/validate-spec-conformance.js` e trava ND fracionário em `scripts/audit.js`.
- [x] Criar `scripts/test-v3-gates.js` e scripts `test:v3` / `ci:v3` em `package.json`.
- [x] Executar `openspec validate --specs`, `npm run ci:v3`, `qmd update` e `npx codegraph sync`.
