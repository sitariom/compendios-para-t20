# Design: Gate D10 v2 (Write-Time + Cross-Pack), Gate D31 & `audit:pdf` v5

## Architectural Decisions
1. **Single-source write-time + post-build race UUID check (Gate D10 v2):**
   - `validateSpec()` (`scripts/lib/v3-pack-writer.js`) coleta os `_id` determinísticos de `spec.items` agrupados por `${packPrefix}-${slug}` e rejeita qualquer `grants[].choices[].uuid` interno que não exista.
   - `checkV3RaceGrants()` (`scripts/validate-spec-conformance.js`) recebe `validItemIdsByPack` e faz a mesma checagem em todos os packs pós-build.
2. **Gate D31 in `scripts/lib/d29-universal-schema-rules.js`:**
   - Bloqueia biografias boilerplate (`catalogada no Bestiário de Arton`, etc.).
   - Bloqueia vazamentos de habilidades/parceiros/tags/cabeçalhos adjacentes (`Agarrar Aprimorado`, `Parceiro O/A/Um`, `(Livre)/(Reação)/(Padrão)/(Completa)/(Movimento)`, `Pistoleiro mecânico` fora do ator homônimo).
   - Bloqueia `system.detalhes.tesouro` truncado em ponto de milhar (`T$\s*\d{1,3}\.$`), terminado em `vale`/`valem`/`CD` ou com parêntese aberto.
3. **Portuguese Thousands-Dot Safe Regex (`parse-pdf.js`):**
   - Substituir `[^.]+\.` por `(?:[^.]|\.(?=\d))+\.` em `Tesouro` e `Equipamento` para preservar `T$ 1.000`, `T$ 2.560`, `T$ 3.000`, `T$ 4.000`.
4. **`audit:pdf` v5 (`scripts/audit-pdf-completeness.js`):**
   - Novo detector `specialTreasures` para `Tesouro ... (especial|veja|tabela)` em qualquer PDF, garantindo materialização de itens/tabelas referenciados (como `Ninho de Roca` + 2 RollTables).
5. **Re-auditoria de páginas de continuação / 2 colunas invertidas:**
   - Conferidas todas as 10 páginas sinalizadas do Bestiário (`43, 55, 67, 77, 81, 108, 112, 140, 141, 169`) e navios fantasmas (`124–127`), corrigindo `Príncipe Centauro`, `Veleiro de Piratas Condenados` e `O Profano`.
