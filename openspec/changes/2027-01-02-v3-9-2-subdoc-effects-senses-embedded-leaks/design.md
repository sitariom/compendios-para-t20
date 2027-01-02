# Design: Gate D25 v2 & Gate D31 v2 (Actor Subdocuments & Senses)

1. **Gate D25 v2 (Embedded Actor Effects):**
   - `checkV3OriginEffects()` (`scripts/validate-spec-conformance.js`) percorre **também** `!actors.items.effects!` usando `checkValidResistKeys()` (`+2.290` checagens no `ci:v3`).
   - `validateSpec()` (`scripts/lib/v3-pack-writer.js`) aplica a mesma checagem no write-time.
   - `sanitizeEffectChanges()` (`scripts/ameacas-de-arton/actors-shared.js`) converte `system.tracos.resistencias.(magia|medo|mental).bonus` → `system.modificadores.pericias.resistencia`.
2. **Gate D31 v2 (Senses & Embedded Power Descriptions):**
   - `checkUniversalPackRules()` (`scripts/lib/d29-universal-schema-rules.js`) rejeita:
     - `npc.system.attributes.sentidos.custom` contendo `Defesa \d+|Pontos de Vida|Corpo a Corpo|ND \d+|\bCriaturas\b`.
     - `!actors.items!` (`type === 'poder'`) `system.description.value` contendo `\b\d{1,3}\s+Criaturas\b|\be\s+ND\s+\d+|\bDefesa\s+\d+\s*,\s*Fort|\bIniciativa\s+[+\-−–]?\d+\s*,\s*Percep|\bPontos\s+de\s+Vida\s+\d+`.
3. **Parser Hardening (`scripts/bestiario-de-arton/parse-bestiario-utils.js`):**
   - `splitAtomicAbilities()` remove rodapés de página `"NN Criaturas [NN]"` e `"(e) ND X NN Criaturas"` antes de fatiar habilidades atômicas.
