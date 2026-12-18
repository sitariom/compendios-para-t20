# Proposal: Supplement Spells Extraction, Prose Hygiene, and ActiveEffect Enrichment

## Why
1. `scripts/extract-runner.js` e `scripts/lib/spell-parser.js` cobrem 100% das 200 magias canônicas do índice base (`Tormenta20-master/packs/_source/magias`), mas rejeitavam ~64 blocos reais em suplementos oficiais (`PUB-DEUSES-DE-ARTON` 29, `PUB-HEROIS-DE-ARTON` 22, `PUB-AMEACAS-DE-ARTON` 7, `PUB-BESTIARIO-DE-ARTON` 2, `PUB-GUERRA-ARTONIANA` 1, `PUB-GHANOR-RPG` 3) além de 1 falso-positivo de OCR (`Dura ção:`) em `DB-0233` (*Controlar Ar*).
2. `scripts/varrer-itens.js` aceitou uma sentença editorial em `DB-0226` p. 1 (`"também para a sua mesa de jogo!"`) em `catalogo/itens-prosa.{json,md}`.
3. Itens/equipamentos/poderes recentes (ex.: `pub-deuses-art-equipamentos`, `db-0231-poderes`) contêm bônus mecânicos explícitos no texto sem `ActiveEffects` estruturados no padrão `BaseEffect`.
4. Após as correções, é necessário regenerar os relatórios estáticos do catálogo, validar em Foundry vivo (Playwright) as edições elegíveis em `VALIDADO`, e certificar tudo em `avrl` e `validate:all`.

## What Changes
- **Parser & Biblioteca de Magias (`scripts/spell-library.js`, `scripts/lib/spell-parser.js`, `scripts/extract-runner.js`, `scripts/data/tormenta20-supplement-spells.json`)**:
  - Corrigir tolerância OCR em `Dura ção:` (`DB-0233`) e cabeçalhos de 4–6 linhas (`PUB-GHANOR-RPG`).
  - Adicionar modo `--suplementos` no extrator para processar magias inéditas dos PDFs suplementares com títulos em 1–3 linhas, `aprimoramentos[]`, `rolls[]`, ícones verificados (zero `mystery-man.svg`) e `ActiveEffects` verificados (colhidos de `legado-magias-itens` onde existentes + modificadores determinísticos do texto).
  - Gravar compêndios hierárquicos `pub-deuses-art-magias`, `pub-herois-art-magias`, `pub-ameacas-art-magias`, `pub-best-art-magias`, `pub-guerra-art-magias` e `pub-ghanor-rpg-magias` no `module.json`.
- **Higiene de Prosa & Enriquecimento de ActiveEffects (`scripts/varrer-itens.js`, `scripts/avrl-runner.js`)**:
  - Filtrar pontuação editorial (`!?:;`) e conectivos case-insensitive em `nomeDeItemValido` (`DB-0226`).
  - Expandir detecção determinística de bônus estáticos em `avrl-runner.js` (`+N` em atributos, Defesa, perícias, resistências, ataque, RD e deslocamento) respeitando o schema `BaseEffect` e o contrato verbatim sem inventar números.
- **Catálogo, Evidências Playwright e Validação**:
  - Regenerar `catalogo/itens-prosa.*`, `catalogo/fila-medida.*`, `catalogo/vereditos.*` e `catalogo/CATALOGO.md`.
  - Executar `validate:foundry-playwright.js` para edições elegíveis em `VALIDADO` e encerrar com `avrl`, testes unitários e `validate:all` em 0 erros.
