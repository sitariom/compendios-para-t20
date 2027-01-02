# Tasks: v3.9.2

- [x] Corrigir `Ceratops Chefe da Tribo :: Determinação Primal` em `scripts/ameacas-de-arton/actors-shared.js`
- [x] Estender Gate D25 para `!actors.items.effects!` em `validate-spec-conformance.js` e `v3-pack-writer.js`
- [x] Limpar `Príncipe Centauro` `sentidos.custom` e `abilitiesRaw` dos 7 atores do Bestiário (8 poderes embutidos vazados + 3 sub-poderes lixo)
- [x] Estender Gate D31 para `sentidos.custom` e `description.value` de `!actors.items!` em `d29-universal-schema-rules.js`
- [x] Endurecer `splitAtomicAbilities()` em `parse-bestiario-utils.js` contra rodapés `"NN Criaturas"`
- [x] Reconstruir `PUB-AMEACAS-DE-ARTON` e `PUB-BESTIARIO-DE-ARTON` e confirmar `0` bugs reais na re-varredura local 100%
- [x] Atualizar `openspec/config.yaml` (Regra 53), `openspec/specs/` e `scripts/test-v3-gates.js`
- [x] Validar `openspec validate --specs`, `npm run test:v3`, `codegraph sync` e `qmd update`
