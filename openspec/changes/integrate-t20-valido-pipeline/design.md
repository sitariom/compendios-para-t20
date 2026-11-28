# Design: Pipeline de Publicações `T20_valido` & Revalidação Legada

## Convenção de IDs e Packs Hierárquicos
- Cada PDF em `C:\Users\simoe\OneDrive\Documentos\t20\T20\T20_valido` recebe um ID canônico `PUB-*` com prefixo curto `pub-<slug>` para nomes de pack (ex.: `PUB-VOZ-DAS-MARES` → `packs/publicacoes/a-voz-das-mares/pub-voz-mares-ameacas`, `-consumiveis`, `-equipamentos`, `-armas`, `-tesouros`, `-diarios`, `-tabelas`, `-macros`).
- Em `module.json` (`packFolders`), as publicações são agrupadas em no máximo 3 níveis de profundidade (respeitando o limite do Foundry VTT v13/v14):
  - `Tormenta 20 — Livros & Aventuras` (cor `#1b5e20`) → `<Publicação>` → Compêndios (ou subpastas por aventura/capítulo quando aplicável)
  - `Cenários Compatíveis (T20 JdA)` (cor `#004d40`) → `<Publicação>` → Compêndios

## Estratégia de Revalidação Não-Destrutiva (`scripts/legacy-revalidator.js`)
1. Ler os registros originais (`!actors!*`, `!actors.items!*`, `!actors.items.effects!*`, `!items!*`, `!items.effects!*`, etc.) dos packs legados (`Ameacas_T20`, `Itens_T20`, `Diarios_T20`, `Tabelas_T20`, `Macros_T20`).
2. Preservar `_id`s canônicos (16 chars alfanuméricos) e mesclar calibrações contra o PDF oficial (atributos, PV, PM, CD, resistências verbatim, ataques corpo-a-corpo/distância, 34 perícias, subdocumentos e `ActiveEffect` `BaseEffect`).
3. Substituir placeholders (`mystery-man.svg`, `icons/svg/*`, `tokenizer/*`) por tokens 2-Minute Tabletop (`assets/tokens/*.png`) e ícones verificados de `scripts/valid-system-icons.json`.
4. Gravar nos packs hierárquicos destino, expurgar apenas os documentos migrados dos packs legados raiz (e remover pastas legadas somente quando vazias após a migração) e reescrever referências `@UUID[...]` em todos os compêndios declarados em `module.json`.
