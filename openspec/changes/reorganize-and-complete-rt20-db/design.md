# Design Técnico: Reorganização Hierárquica e Pipeline Unificado

## 1. Arquitetura de Hierarquia de Compêndios
- **Revista Tormenta 20** (`packs/revistas/revista-tormenta-20/`):
  - `duelo-de-dragoes/edicao-01/` .. `edicao-20/` (`rt20-001-*` .. `rt20-020-*`)
  - `fulgor-dos-deuses/edicao-21/` .. `edicao-33/` (`rt20-021-*` .. `rt20-033-*`)
  - Correção estrutural: `edicao-1`..`edicao-9` normalizadas para `edicao-01`..`edicao-09`; `rt20-025-tabelas` realocada de `duelo-de-dragoes/edicao-25/` para `fulgor-dos-deuses/edicao-25/`.
- **Dragão Brasil** (`packs/revistas/dragao-brasil/edicao-NNN/`):
  - Apenas edições classificadas com conteúdo Tormenta20/T20-compatível possuem compêndios instanciados; edições sem conteúdo T20 permanecem `SEM_CONTEUDO_T20` no catálogo sem packs vazios.
- **Livros, Publicações & Legado**:
  - `packs/livros/` (`pub-*` consolidados e livros oficiais JdA/campanhas)
  - `packs/publicacoes/` (encartes, FAQ, Voz das Marés, Só Aventuras, Torre dos Pesadelos)
  - `packs/legado/` + 6 compêndios raiz (`Ameacas_T20`, `Itens_T20`, `Diarios_T20`, `Tabelas_T20`, `Macros_T20`, `Playlist_T20`) integralmente mapeados em `packFolders` sem órfãos.

## 2. Fusão Segura `main` + `release/v2.7.37`
- Adotar de `release/v2.7.37`: `scripts/lib/*`, extratores Python (`extract-*.py` executados com o runtime Python + `fitz` disponível), classificadores, `rodar-atores/itens`, `extrair-tabelas/itens`, `vereditos`, `reparar-*`, `validate-spec-conformance.js`, `validate-threat-sheet-fidelity.js`, `audit.js` (cópia temporária anti-churn), `scripts/data/*`, `scripts/test-*.js`, `docs/memory/*`, `openspec/specs/catalogo-adaptacoes/spec.md`, packs `DB-*`, `PUB-*` e `packs/legado/*`.
- Preservar de `main`: `assets/tokens/*` (27 tokens RT20-021..024 + `slark.png`), `openspec/specs/duelo-de-dragoes-campaign/spec.md`, `DB-0233` (93 itens, 5 ameaças, 6 diários, 3 tabelas), `RT20-033` (13 itens e 3 tabelas somados aos atores reais), e validadores `validate-fullgor{21..24,33}` + `validate-fullgor-edition.js`.
- Substituir/corrigir os scripts de `main` que geravam stubs (`inject-duelo-all.js` com Sckhar ND 1 e tokens `lynel.png`; `inject-duelo-items.js` com `preco: 0`) pelo pipeline real (`reorganizar-duelo-por-edicao.js` corrigido para `edicao-01..20` + extração direta dos 20 PDFs de `T20/Duelo_de_dragoes`).

## 3. Fluxo de Execução Verificável
1. **Unificação & Hierarquia**: Portar ferramentas/dados de `v2.7.37`, normalizar `edicao-01..20` + `rt20-025-tabelas`, sincronizar `module.json.packs` ↔ `packFolders` (100% cobertura) ↔ disco (`npm run test:packs`).
2. **Fúlgor dos Deuses (`RT20-021..033`)**: Garantir extração completa dos 13 PDFs, preservar os 27 tokens e conteúdo completo em `RT20-021..033`, auditar conformidade, fidelidade e blind-audit.
3. **Duelo de Dragões (`RT20-001..020`)**: Extrair os 20 PDFs em `T20/Duelo_de_dragoes`, consolidar os 191+ atores reais e extrair ameaças/itens/magias/tabelas/diários reais sem stubs, validar `validate:duelo`, fidelidade e conformidade.
4. **Dragão Brasil T20 (`DB-0112..0233`)**: Auditar todas as 122 edições contra os PDFs em `T20/dragao_brasil/Edicoes_Completas` (especialmente falsos negativos `DB-0160/0164/0170/0172/0177` e pendência `DB-0222`), executar digestão/autoria/extração e validar `validate:db*`, fidelidade, conformidade e `vereditos --check`.
5. **Fechamento & SDD**: Atualizar `catalogo/*`, sincronizar specs em `openspec/specs/`, rodar bateria completa de validação e arquivar a change.
