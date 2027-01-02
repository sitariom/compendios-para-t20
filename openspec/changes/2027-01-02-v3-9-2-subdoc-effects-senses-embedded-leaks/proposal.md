# Proposal: v3.9.2 — Gate D25 em Subdocumentos de Atores, `sentidos.custom` & Vazamentos em Poderes Embutidos

## Summary
Endurecimento pós-varredura 100% ao vivo + local (`v3.9.1`, `74` packs v3 / `912` atores / `5.543` itens embutidos / `4.747` itens standalone / `5.772` efeitos): elimina os **3 bugs reais** remanescentes e fecha as brechas de auditoria em **Gate D25** (`!actors.items.effects!`) e **Gate D31** (`system.attributes.sentidos.custom` + `description.value` de `!actors.items!`).

## Root Causes Remediated
1. **Gate D25 (`!actors.items.effects!`):** `PUB-AMEACAS-DE-ARTON` → `Ceratops Chefe da Tribo :: Determinação Primal` mantinha `system.tracos.resistencias.magia.bonus` porque `checkV3OriginEffects()` e `v3-pack-writer.js` validavam apenas `!items.effects!`.
2. **`system.attributes.sentidos.custom` (`Príncipe Centauro`):** `2.323` chars do statblock de *Protetor das Matas* vazados na aba *Estatísticas*.
3. **Vazamentos de rodapé / próxima criatura em `!actors.items!` (`PUB-BESTIARIO-DE-ARTON`):** `8` poderes embutidos (`Quimera Zumbi` ×2, `Entessombra Broto`, `Corcel das Trevas` ×2, `Drachnir`, `Grifo Celestial`, `Saedius Caecilianus`, `Couatl das Trevas`) e `3` sub-poderes lixo gerados por rodapés `"NN Criaturas"`.

## Scope
- `scripts/ameacas-de-arton/actors-shared.js` (`sanitizeEffectChanges`)
- `scripts/bestiario-de-arton/{verified-fixes.json,parse-bestiario-utils.js}`
- `scripts/lib/{d29-universal-schema-rules.js,v3-pack-writer.js}`
- `scripts/validate-spec-conformance.js`
- `scripts/test-v3-gates.js`
- `openspec/config.yaml` (Regra 53) e `openspec/specs/{actors-specification,audit-validation-remediation-loop}/spec.md`.
