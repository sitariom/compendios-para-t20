# Tasks: Pipeline de Publicações Individuais (`T20_valido`)

## Fase 1 — Especificação e Infraestrutura Base
- [x] 1.1 Criar OpenSpec change `integrate-t20-valido-pipeline` e spec canônica `publicacoes-t20-valido`.
- [x] 1.2 Estender `scripts/catalogo-init.js` com `SOURCE_PATHS.t20Valido`, `T20_VALIDO_CATALOG` (26 publicações) e suporte a `inject-pub-*.js` / `validate-pub-*.js`.
- [x] 1.3 Criar `scripts/legacy-revalidator.js` para revalidação e migração determinística (preservando `_id`s de 16 chars, reescrevendo `@UUID`s e removendo cópias legadas já migradas).
- [x] 1.4 Validar `npm run catalogo:init`, `openspec validate integrate-t20-valido-pipeline` e `openspec validate --specs`.
