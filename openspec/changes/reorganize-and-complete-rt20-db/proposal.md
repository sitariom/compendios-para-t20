# Proposal: Reorganização Hierárquica do Módulo e Processamento Completo de RT20 (1–33) e Dragão Brasil T20

## Contexto e Motivação
Uma auditoria completa entre `main` (`v2.5.0` pós-PR #49) e `remotes/origin/release/v2.7.37` revelou que:
1. O workspace acumulou pastas lixo e resquícios inconsistentes (`.tmp/`, `.playwright-mcp/`, `.ruff_cache/`, `module.zip` obsoleto, 171 pastas vazias em `packs/`, 18 subdiretórios obsoletos em `src/packs/`, 13 changes já concluídas duplicando 17 stubs vazios em `openspec/changes/archive/`).
2. A infraestrutura mais madura de extração, classificação de era (`era-classifier.js`), parsing de statblocks/magias/tabelas/itens, validação sem churn (`scripts/lib/packs.js`, `validate-spec-conformance.js`, `audit.js`) e o acervo de `DB-0115..0232`, `PUB-*` e 191 atores reais de `Duelo de Dragões` residiam em `release/v2.7.37`, enquanto `main` possuía ativos únicos (27 tokens em `assets/tokens/`, `DB-0233` estendido com 93 itens, `RT20-033` com 13 itens e 3 tabelas, validadores `validate-fullgor*`).
3. Mesmo em `release/v2.7.37`, havia incoerências hierárquicas e lacunas: caminhos sem zero à esquerda em Duelo (`edicao-1`..`9` vs `edicao-10`..`33`), `rt20-025-tabelas` sob `duelo-de-dragoes/edicao-25`, 135–160 packs ausentes de `packFolders` no `module.json`, edições de Dragão Brasil com `sistema_era: T20` marcadas como `SEM_CONTEUDO_T20` (`DB-0160`, `DB-0164`, `DB-0170`, `DB-0172`, `DB-0177`) e pendência de atores em `DB-0222`.

## Escopo e Limites
- **Inclui**:
  1. Limpeza completa de pastas lixo e restauração limpa de `packs/` (já executada na auditoria inicial).
  2. Unificação do pipeline de extração, normalização, validação sem churn e catálogo (`scripts/`, `openspec/specs/`, `docs/memory/`, `catalogo/`) preservando os ativos e avanços de `main` e `release/v2.7.37`.
  3. Reorganização canônica da hierarquia em `packs/` e `module.json` (`edicao-01`..`edicao-20` sob `duelo-de-dragoes/`, `edicao-21`..`edicao-33` sob `fulgor-dos-deuses/`, `packFolders` cobrindo 100% dos packs declarados).
  4. Processamento integral, auditoria SDD/AVRL/Fidelidade/Conformidade/Blind-Audit e registro no catálogo para:
     - **Fúlgor dos Deuses** (`RT20-021` a `RT20-033`, 13 PDFs)
     - **Duelo de Dragões** (`RT20-001` a `RT20-020`, 20 PDFs — substituindo stubs defeituosos por conteúdo real extraído dos PDFs + acervo legado reconciliado)
     - **Dragão Brasil com conteúdo T20** (`DB-0112` a `DB-0233`, 122 PDFs auditados e filtrados por `era-classifier.js`, processando todas as edições com conteúdo T20 e zerando pendências em `vereditos.json`).
- **Não Inclui**: Fabricação de lore, estatísticas ou citações ausentes nas fontes; inclusão de edições exclusivamente `TORMENTA_RPG_3.5` / `OUTRO_SISTEMA` sem conteúdo T20.

## Critérios de Sucesso
1. `npx openspec validate reorganize-and-complete-rt20-db --strict` passa com 0 falhas.
2. `npm run test:packs` e toda a suíte `node --test scripts/test-*.js` passam com 0 falhas, 100% dos packs em `module.json.packs` presentes no disco e em `module.json.packFolders`.
3. `npm run validate:all` (`audit`, `validate:fidelity`, `validate:conformance`, `validate:duelo`, `validate:fullgor*`, `validate:db*`, `validate:pub:*`), `npm run avrl`, `npm run vereditos -- --check` e `npm run catalogo:run -- --blind-audit` concluem com 0 erros bloqueantes.
4. `catalogo/catalogo.json`, `catalogo/artefatos.json`, `catalogo/CATALOGO.md` e `catalogo/vereditos.{json,md}` refletem 100% das edições processadas.
