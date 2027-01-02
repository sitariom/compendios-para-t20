# Design: Gate D31 v3 & Parser Sync

1. **`scripts/lib/d29-universal-schema-rules.js` (Gate D31 v3):**
   - Bloqueia em biografias narrativas de NPC: bullets `•`, `\b\d+\s*PM\b`, `\b\d+d\d+(?:\s*[+\-]\s*\d+)?\b`, `pontos de dano` (plural — evitando falso positivo em prosa narrativa `"Cada ponto de dano"`), `\bCD\s+\d+\b`, `\((Livre|Reação|Padrão|Completa|Movimento)[,)\s]`, `vendidos com`, `\d+% de desconto`, `Pontos de Vida.\s*\d`, cabeçalhos duplicados (`Falsa vidente Falsa vidente`, `Grifo celestial Grifo celestial`) e fragmentos de regra (`Mestre: seu deslocamento`, `Se falhar, pelas próximas`, `Se houver uma parede ou outro`, `Se acumular uma penalidade`).
2. **`scripts/bestiario-de-arton/parse-bestiario-utils.js`:**
   - `BIO_STAT_LEAK_RX` sincronizado com Gate D31 v3 para impedir re-injeção no parse-time.
3. **Verificação de fronteira (`0/186`):**
   - Corrigidas as `3` caudas residuais em `PUB-BESTIARIO-DE-ARTON` (`Anão Brigão`, `Ceifeiro Sombrio`, `Limpa-Túneis`).
