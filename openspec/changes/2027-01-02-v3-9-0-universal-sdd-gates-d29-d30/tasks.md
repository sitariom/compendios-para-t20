# Tasks: v3.9.0 — SDD Universal, Saneamento das 7 Publicações e Gates D29/D30

- [x] Implementar `scripts/extract-pdf-universal.py` e integrar em `scripts/catalogo-extract.js`.
- [x] Re-extrair todas as 7 publicações `PUB-*` (`2.197` páginas) em `extracao-universal.json.gz`.
- [x] Criar `scripts/lib/d29-universal-schema-rules.js` e ativar **Gate D29** em `strict: true` global.
- [x] Sanear os 173 achados D29/SVG das 7 publicações (0 erros).
- [x] Evoluir `scripts/lib/screen-audit.js` e `scripts/validate-foundry-playwright.js` (auditoria profunda + `packFolders`).
- [x] Mapear e sanear gaps reais nas 7 publicações (`source` -138, `movimento` redundante -154, `rolls[]` em 44 consumíveis e 1.048 poderes embutidos, bug de vírgula decimal em `stripRedundantSpeedText`).
- [x] Corrigir `scripts/audit-pdf-completeness.js` para priorizar `extracao-universal.json.gz`.
- [x] Corrigir `Conjurar Noggs`, `Megalon`, 544 descrições `onuse` em *Livro Básico* e adicionar `ActiveEffects` sem dupla contagem.
- [x] Implementar e ativar **Gate D30** (Regra 50) em write-time e pós-build.
- [x] Re-auditar todos os 7 PDFs (`extracao-universal.json.gz`) quanto a magias, sentenças finais, definições parentéticas e erratas.
- [x] Expandir Gate D30 (`flags.tormenta20.tormenta20`, `source` em atores, `rolls[]` em consumíveis) e cobrir com testes em `scripts/test-v3-gates.js`.
- [x] Sincronizar `openspec/specs/{items-specification,audit-validation-remediation-loop,universal-extraction-pipeline}/spec.md` e `openspec/config.yaml`.
- [x] Validar `npm run ci:v3`, `test-screen-audit`, `test-playwright-biography`, `audit:pdf --strict` (7/7 publicações) e `openspec validate --specs`.
