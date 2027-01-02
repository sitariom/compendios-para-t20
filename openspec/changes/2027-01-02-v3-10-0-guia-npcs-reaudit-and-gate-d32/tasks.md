# Tasks: v3.10.0 — 2ª Re-auditoria `PUB-GUIA-DE-NPCS` & Gate D32

- [x] Diff integral `legado-guia-de-npcs-ameacas` (99) × `PUB-GUIA-DE-NPCS` (93) e varredura de todas as 83 págs. do PDF (`ND –`, invocações, `Pistola-Tambor`, nomes oficiais de Poderes Concedidos)
- [x] Criar `scripts/lib/smallcaps-normalizer.js` (universal) corrigindo `Von tade`, `Defesa s do Templo`, `Povo/Lendas de Arton` e +25 cabeçalhos small-caps colados
- [x] Corrigir `Ginete Altivo`, `Salto Anurídeo`, adicionar `Pistola-Tambor` (`12 → 13` armas) e os 4 lacaios/invocações (`93 → 97` atores)
- [x] Implementar **Gate D32** em `scripts/lib/d29-universal-schema-rules.js` e evoluir `scripts/audit-pdf-completeness.js` para `v7`
- [x] Atualizar `openspec/config.yaml` (Regra 57), specs (`universal-extraction-pipeline`, `publicacoes-t20-valido`, `audit-validation-remediation-loop`) e `scripts/test-v3-gates.js`
- [x] Reconstruir `PUB-GUIA-DE-NPCS --apply`, sincronizar `catalogo.json`, validar `npm run ci:v3`, `audit:pdf` v7 `--strict`, `openspec validate --specs`, `codegraph sync`, `qmd update` e salvar no Engram
