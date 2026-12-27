# Tasks: Evolução SDD & Quality Gates v3.2.1

- [x] Adicionar Regras 18–20 em `openspec/config.yaml`.
- [x] Atualizar `journals-specification`, `audit-validation-remediation-loop`, `items-specification`, `leveldb-packaging` e `publicacoes-t20-valido`.
- [x] Implementar Gates D9 (`checkV3EffectKeys`), D10 (`checkV3RaceGrants`) e D11 (`checkV3JournalQuality`) em `scripts/validate-spec-conformance.js`.
- [x] Ampliar `scripts/test-v3-gates.js` cobrindo D9–D11, `35/35` Origens separadas e qualidade/navegação dos `4` diários / `29` páginas.
- [x] Validar com `openspec validate --specs`, `npm run ci:v3`, `codegraph sync` e `qmd update`.
