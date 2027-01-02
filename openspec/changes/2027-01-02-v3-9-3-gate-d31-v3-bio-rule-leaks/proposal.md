# Proposal: v3.9.3 — Gate D31 v3 (Zero Bullets, PM, Dados, CD & Fragmentos de Regra em Biografias)

## Summary
Auditoria exaustiva sobre todas as `794` biografias de NPCs (`7` publicações `PUB-*`) após relato de biografias irregulares em `Mestre da Feitiçaria Rubra` e `Falso Vidente`: corrigidas `14` biografias com vazamento de magia/regra + `3` caudas de fronteira/legenda-sombra (`Anão Brigão`, `Ceifeiro Sombrio`, `Limpa-Túneis`), sincronizado `BIO_STAT_LEAK_RX` no parser e endurecido o **Gate D31 v3**.

## Root Causes
- O regex anterior exigia `)` logo após `(Padrão)`, deixando escapar `(Padrão, 3 PM)`, bullets `•`, dados `XdY`, `CD N`, descontos/regras (`vendidos com`, `% de desconto`) e fragmentos de regra (`Se falhar, pelas próximas...`, `Mestre: seu deslocamento...`).
- `Anão Brigão` e `Ceifeiro Sombrio` carregavam legendas-sombra/números de página no final; `Limpa-Túneis` estava truncado no meio da frase.

## Scope
- `scripts/bestiario-de-arton/{verified-fixes.json,parse-bestiario-utils.js}`
- `scripts/lib/d29-universal-schema-rules.js` (Gate D31 v3)
- `scripts/test-v3-gates.js`
- `openspec/config.yaml` (Regra 54) e `openspec/specs/{actors-specification,audit-validation-remediation-loop}/spec.md`.
