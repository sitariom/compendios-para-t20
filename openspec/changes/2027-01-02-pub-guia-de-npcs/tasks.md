# Tasks: PUB-GUIA-DE-NPCS

- [x] Extrair `Tormenta_20_JdA_Guia_de_NPCs.pdf` para `catalogo/materiais/PUB-GUIA-DE-NPCS/extracao-universal.json.gz` (83 páginas, score `97.6%`)
- [x] Auditar sumário, `Criaturas por ND` (93 entradas), quadros, Poderes Concedidos, *Preparação de Batalha*, armas, armaduras, acessórios, artefatos, parceiros e *Truques Mercenários*
- [x] Implementar normalizador small-caps + parser em `scripts/guia-de-npcs/parse-guia-utils.js` e `parse-pdf.js` e gerar `parsed-npcs.json` (93/93 atores)
- [x] Implementar builders modulares (`helpers.js`, `actor-tokens.js`, `actor-voices.js`, `actors-guia.js`, `items-poderes.js`, `items-magias.js`, `items-itens.js`, `tables.js`, `journals.js`, `macros.js`, `build.js`)
- [x] Executar `node scripts/guia-de-npcs/build.js --apply` (9 packs em `packs/publicacoes/guia-de-npcs/pub-guia-npcs-*` + registro em `module.json`)
- [x] Auditar 100% dos 93 atores e todos os itens contra o PDF (`verified-fixes.json` para páginas 2-col invertidas / continuações)
- [x] Evoluir `scripts/test-v3-gates.js`, `scripts/sync-catalogo-universal.js` e `openspec/config.yaml` (Regra 56)
- [x] Validar `npm run ci:v3`, `audit:pdf --strict` e `openspec validate --specs`
- [x] Sincronizar CodeGraph/QMD e salvar marco no Engram
