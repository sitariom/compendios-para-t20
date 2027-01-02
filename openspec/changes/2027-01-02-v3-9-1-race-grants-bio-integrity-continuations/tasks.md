# Tasks: v3.9.1

- [x] Corrigir seed `:item:poder:` em `scripts/bestiario-de-arton/items-racas.js` e auditar todas as 58 raças (0 UUIDs quebrados)
- [x] Implementar Gate D10 v2 em `validate-spec-conformance.js` (cross-pack) e `v3-pack-writer.js` (write-time)
- [x] Reconstruir `Príncipe Centauro` (pp. 139–140), `Roca` (p. 149/152), `Ninho de Roca` + 2 RollTables e +80 biografias no Bestiário
- [x] Corrigir `Veleiro de Piratas Condenados` (p. 125), `O Profano` (p. 127) e os 4 tesouros truncados (`Pistoleiro Mecânico`, `Campeão de Mitral`, `Lagarto-de-Megalon`, `Mecanófago`) + regex em `parse-pdf.js`
- [x] Corrigir `Essência de mana` (`curapm`) e `Calor Natural` (`disabled: true`, nota `ofi0..ofi9`)
- [x] Implementar Gate D31 (boilerplate, vazamento de habilidades/parceiros e tesouro truncado) e `audit:pdf` v5 (`specialTreasures`)
- [x] Atualizar `openspec/config.yaml` (Regras 51–52), `openspec/specs/` e `scripts/test-v3-gates.js`
- [x] Validar `openspec validate --specs`, `audit:pdf --strict` e `npm run ci:v3` com 0 erros
- [x] Sincronizar CodeGraph (`codegraph sync`) e QMD (`qmd update`) e salvar marco no Engram
