# Tasks: v3.9.4

- [x] Corrigir biografias residuais (`Saqueador Pugilista`, `Vestígio da Encruzilhada`) em `verified-fixes.json`
- [x] Endurecer `splitAtomicAbilities()` (`. e [A-Z]` + `+[,!]?`) e corrigir `Hipogrifo de Nimb :: Sorte dos Loucos` (`+19` poderes atômicos em `PUB-BESTIARIO-DE-ARTON`)
- [x] Normalizar `system.armadura.penalidade <= 0` em `PUB-HEROIS-DE-ARTON` (`11` itens) e `PUB-DEUSES-DE-ARTON` (`2` itens)
- [x] Endurecer Gate D31 (cabeçalho duplicado genérico) e Gate D29 (`armadura.penalidade <= 0`) + testes de regressão em `scripts/test-v3-gates.js`
- [x] Evoluir `scripts/audit-pdf-completeness.js` para `v6` (`dupShadowHeaders`, `dotEGlyphs`, `fusedPowerActions`)
- [x] Atualizar `openspec/config.yaml` (Regra 55) e `openspec/specs/{actors,items,audit-validation-remediation-loop}/spec.md`
- [x] Executar `openspec validate --specs`, `audit:pdf` v6 `--strict`, `npm run test:v3`, `codegraph sync` e `qmd update`
