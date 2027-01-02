# Proposal: v3.9.1 — Integridade Cross-Pack de Raças, Biografias Narrativas, Continuações PDF & Tesouros Truncados

## Summary
Evolução cirúrgica da especificação OpenSpec/SDD, dos gates de validação (**Gate D10 v2** e **Gate D31**) e do auditor de completude (**`audit:pdf` v5**) após a re-auditoria completa dos 7 PDFs (`2.197` páginas) e correção das regressões reportadas pós-`v3.9.0`.

## Problem Statement
1. **Vínculos quebrados em `Item:race` (`PUB-BESTIARIO-DE-ARTON`):** `items-racas.js` usava seed `detId('${MATERIAL_ID}:Item:${pName}')` em vez de `:item:poder:`, deixando `25/25` UUIDs de `grants[]` quebrados nas 7 raças. O Gate D10 anterior validava apenas o formato regex da UUID, sem checar existência real no pack destino.
2. **Biografias boilerplate / vazamento de habilidades (`Roca`, `Príncipe Centauro` e +80 criaturas):** falhas silenciosas em `extractCompleteLore()` ativavam texto genérico ou vazavam blocos de habilidades/parceiros/cabeçalhos adjacentes.
3. **Statblocks multi-página incompletos (`Príncipe Centauro` pp. 139–140, `Veleiro de Piratas Condenados` p. 125, `O Profano` p. 127):** páginas com continuação ou 2 colunas invertidas causaram omissão de atributos/perícias/magias/equipamento ou cópia de atributos da criatura vizinha.
4. **Tesouros especiais e truncamento em ponto de milhar (`Ninho de Roca`, `T$ 1.000`/`4.000`/`2.560`/`3.000`):** `parse-pdf.js` parava no primeiro `.` em números `T$ X.YYY`, e `Ninho de Roca` + suas 2 RollTables não haviam sido criados como documentos standalone.
5. **Dois defeitos do Playwright ao vivo `v3.9.0`:** `Essência de mana` inferiu `curapv` em vez de `curapm`, e `Calor Natural (Salamandra)` mirava a chave genérica `ofic` em vez de `ofi0..ofi9`.

## Scope
- `scripts/bestiario-de-arton/{items-racas,items-itens,tables,parse-bestiario-utils,parse-pdf}.js` e `verified-fixes.json` (`114` entradas).
- `scripts/lib/d29-universal-schema-rules.js` (Gate D31: boilerplate, vazamentos de habilidade/parceiro/tag e `detalhes.tesouro` truncado + fix `curapm`).
- `scripts/lib/v3-pack-writer.js` (Gate D10 v2 write-time para `grants[].choices[].uuid` dentro de `spec.items`).
- `scripts/validate-spec-conformance.js` (Gate D10 v2 cross-pack pós-build).
- `scripts/audit-pdf-completeness.js` (`v5`: varredura de `Tesouro Especial / veja ...`).
- `scripts/test-v3-gates.js` (testes unitários e regressão real).
- `openspec/config.yaml` (Regras 51 e 52) e `openspec/specs/{actors-specification,audit-validation-remediation-loop}/spec.md`.
