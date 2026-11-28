# Proposal: Arquitetura de Pipeline para Publicações Individuais e Livros (`T20_valido`)

## Why
A pasta `C:\Users\simoe\OneDrive\Documentos\t20\T20\T20_valido` reúne 26 publicações oficiais e compatíveis de Tormenta 20 JdA (livros básicos, suplementos, bestiários e campanhas/aventuras). Parte relevante de seus atores e itens já existe nos compêndios legados (`Ameacas_T20`, `Itens_T20`, `Diarios_T20`, `Tabelas_T20`, `Macros_T20`) sob pastas `LEGADO-*`, porém sem validação dual DataModel v13/v14, com imagens placeholder (`mystery-man.svg`, `icons/svg/*`, `tokenizer/*`), perícias incompletas (29/34) e itens/perigos/diários/tabelas ausentes.

## What Changes
1. **Descoberta e Catálogo (`scripts/catalogo-init.js`, `catalogo/`)**:
   - Adicionar `SOURCE_PATHS.t20Valido` (`T20_VALIDO_PATH`) e registro canônico `PUB-*` para as 26 publicações de `T20_valido`, sem baixar arquivos OneDrive *cloud-only* durante a descoberta.
   - Estender `collectScriptIdMap()` para reconhecer `scripts/inject-pub-*.js` e `scripts/validate-pub-*.js`.
   - Organizar `packFolders` de publicações individuais no padrão `Livros & Aventuras (T20 JdA)` / `Cenários Compatíveis (T20 JdA)` → `<Publicação>` → `[<Capítulo / Aventura> →]` Compêndios segregados por subtipo (`ameacas`, `armas`, `equipamentos`, `consumiveis`, `poderes`, `magias`, `tesouros`, `classes`, `racas`, `bases`, `diarios`, `tabelas`, `macros`).
2. **Motor Compartilhado de Revalidação & Migração Legada (`scripts/legacy-revalidator.js`)**:
   - Extrair atores/itens legados preservando seus `_id`s alfanuméricos de 16 caracteres (ou gerando determinísticos com reescrita global de `@UUID`).
   - Promover atores legados para conformidade estrita DataModel v13 (`1.5.015`) + v14 (`1.6.7`): tokens PNG 2-Minute Tabletop, 34/34 perícias (`nobr` em `int`), `defesa.base = value - des`, equipamentos instanciados (`equipado: false`), subdocumentos LevelDB isolados, `BaseEffect` e ícones verificados de `valid-system-icons.json`.
   - Remover dos packs legados raiz apenas os documentos já validados e migrados para seus packs hierárquicos, mantendo o restante do acervo manual preservado.
3. **Processamento Incremental 1-por-1**:
   - Cada publicação `PUB-*` é processada individualmente com extração completa de PDF, revalidação dos itens/atores legados, criação de artefatos faltantes, suite `validate:pub-*`, `ci:quality`, `catalogo:init`, `catalogo-extract`, `catalogo-runner --blind-audit` e validação Playwright.
