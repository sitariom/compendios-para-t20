# Tasks: Supplement Spells, Prose Hygiene, and ActiveEffect Enrichment

## 1. OpenSpec & Infraestrutura de Magias Suplementares
- [x] 1.1 Gerar `scripts/data/tormenta20-supplement-spells.json` a partir dos efeitos/rolagens verificados existentes (ex.: `legado-magias-itens`) e integrar leitura em `scripts/spell-library.js`.
- [x] 1.2 Atualizar `scripts/lib/spell-parser.js` (`Dura\s*ç[ãa]o`, janela de 6 linhas em `lerCampos`, suporte `--suplementos` com títulos multilinha e `aprimoramentos[]`) e `scripts/extract-runner.js`.
- [x] 1.3 Executar `extract-runner.js --all-magias --suplementos --apply` criando os packs suplementares (`pub-deuses-art-magias`, `pub-herois-art-magias`, `pub-ameacas-art-magias`, `pub-best-art-magias`, `pub-guerra-art-magias`, `pub-ghanor-rpg-magias`) sem `mystery-man.svg` e com `rolls[]`.

## 2. Higiene de Prosa e Enriquecimento de ActiveEffects
- [x] 2.1 Corrigir `nomeDeItemValido` em `scripts/varrer-itens.js` (eliminar `"também para a sua mesa de jogo!"` em `DB-0226`) e regenerar `catalogo/itens-prosa.{json,md}`.
- [x] 2.2 Expandir extração determinística de `ActiveEffects` em `scripts/avrl-runner.js` cobrindo modificadores numéricos explícitos em `pub-deuses-art-equipamentos`, `db-0231-poderes` e demais itens elegíveis.

## 3. Testes, Catálogo, Playwright e Validação Global
- [x] 3.1 Adicionar testes unitários em `scripts/test-spell-parser.js` e `scripts/test-autorar-mercadoria.js` (ou `test-varrer-itens.js`) validando magias suplementares, OCR `DB-0233` e filtro `DB-0226`.
- [x] 3.2 Regenerar `catalogo/CATALOGO.md`, `catalogo/fila-medida.{json,md}` e `catalogo/vereditos.{json,md}`.
- [x] 3.3 Executar `validate-foundry-playwright.js` (smoke / `--no-update` nos materiais `VALIDADO` elegíveis), `npm run avrl`, `npm run validate:all` e `openspec validate` com 0 erros. (Smoke APROVADO + 19/19 materiais `VALIDADO` APROVADOS e promovidos a `PUBLICADO` em `teste-compendios-para-t20`; `avrl`, `validate:all` e `openspec validate` com 0 erros.)
