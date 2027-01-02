# Proposal: v3.9.0 — Extração Universal, Saneamento das 7 Publicações e Gates D29/D30

## Why
Durante o processamento e auditoria de `PUB-BESTIARIO-DE-ARTON` e das outras 6 publicações `PUB-*`, identificamos falhas estruturais recorrentes que precisavam de defesa em profundidade transversal a **todos** os livros, suplementos e revistas:
1. Extração PDF linear invertendo colunas em páginas de 2/3 colunas.
2. Defeitos de schema/higiene fora do escopo estrito de um único livro (`equipado=true`, `custo > 0` passivo, `Parceiro:` sem AEs, ícones SVG, `proposito: 'distancia'`, poderes `"Magias"` brutos, `detalhes.source` ausente, `detalhes.movimento` redundante com vírgula decimal).
3. Consumíveis e poderes embutidos citando dados de dano/cura/perda com `system.rolls: []`.
4. Magias (ex.: `Conjurar Noggs` e `Megalon`) com frases finais do PDF omitidas, `system.aprimoramentos[]` vazio, efeitos `onuse` resumidos ou sem `e.description` (544 no *Livro Básico*) e flag `aumenta: false` em aprimoramentos cumulativos.
5. `audit-pdf-completeness.js` procurando apenas `extracao.json.gz` (ponto cego em `PUB-VOZ-DAS-MARES`).

## What Changes
- **Extração Universal (`scripts/extract-pdf-universal.py`):** PyMuPDF (`fitz`) ciente de 1/2/3 colunas, bandas horizontais, `lead` tipográfico, filtro de marcas d'água e `relatorio_extracao` (`completeness_score`, `low_text_pages`, `swapped_raw_pages`, `swapped_layout_pages`, `detected_statblocks`, `detected_tables`, `detected_items`, `detected_sidebars`). Wired em `scripts/catalogo-extract.js`.
- **Re-extração das 7 publicações `PUB-*` (2.197 páginas):** `catalogo/materiais/<PUB-ID>/extracao-universal.json.gz` + sincronização de `catalogo/catalogo.json` via `scripts/sync-catalogo-universal.js`.
- **Gate D29 estrito global (`scripts/lib/d29-universal-schema-rules.js`):** fonte única entre `v3-pack-writer.js` (write-time) e `validate-spec-conformance.js` (pós-build), cobrindo `npc`, `hazard`, `arma`, `equipamento`, `consumivel`, `tesouro`, `magia`, `poder`, `classe`, `race`, `comodo` e `mobilia`, mais guarda *case-sensitive* de vazamento estatístico na biografia (Gate D28).
- **Completude operacional e rolagens automáticas (Regra 49):**
  - `stripRedundantSpeedText()` corrigido para preservar vírgula decimal (`/,(?!\d)\s*/`).
  - `v3-pack-writer.js` preenche `system.detalhes.source = spec.titulo`, limpa `detalhes.movimento` e aplica `inferDamageAndHealRolls()` (`curapv`, `curapm`, `perda`, `dano`, `formula`) em consumíveis standalone e poderes embutidos vazios.
  - `scripts/audit-pdf-completeness.js` prioriza `extracao-universal.json.gz`.
- **Integridade integral de magias, aprimoramentos e efeitos (Gate D30 / Regra 50):**
  - `Conjurar Noggs` e `Megalon` restaurados com texto integral do PDF, `system.aprimoramentos[]`, descrições verbatim em `onuse`, `aumenta: true` e `ActiveEffects` aplicáveis.
  - 544 efeitos `onuse` de `PUB-LIVRO-BASICO` com `e.description` preenchida.
  - `ActiveEffects` automatizados sem dupla contagem em *Bestiário*, *Livro Básico*, *Heróis*, *Deuses* e *Ameaças*.
  - Gate D30 ativo no write-time (`v3-pack-writer.js` inclui `!items.effects!`) e pós-build (`validate-spec-conformance.js`).
- **Auditoria profunda Playwright (`screen-audit.js` + `validate-foundry-playwright.js`):** `evaluateUniversalLiveIntegrity()`, amostragem de `['arma', 'equipamento', 'magia', 'poder']` e validação de `packFolders` no `--smoke`.

## Impact
- **74 packs v3** (`912` atores, `4.745` itens standalone, `37` diários, `136` tabelas, `40` macros, `5.741` efeitos, `21.110` chaves).
- **Zero regressões:** `npm run ci:v3`, `test-screen-audit`, `test-playwright-biography`, `audit:pdf --strict` e `openspec validate --specs` verdes.
