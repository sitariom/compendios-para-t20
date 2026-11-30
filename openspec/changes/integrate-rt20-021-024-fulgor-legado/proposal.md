# Proposal: Migração Canônica das Edições 21–24 de Fúlgor dos Deuses (Legado Manual)

## Contexto e Motivação
O arco **Fúlgor dos Deuses** (`Revista Tormenta 20`) teve as edições **25 a 33** integradas pelo pipeline canônico (packs hierárquicos `rt20-025-*` … `rt20-033-*`, com auditoria cega, `validate:fidelity`, `validate:conformance` e evidências Playwright). As **edições 21 a 24** continuam apenas como **legado manual**: 16 atores soltos na pasta `Fullgor dos Deuses` do pack base `Ameacas_T20` (`material_id: LEGADO-RT20-FULLGOR-PRE25`), **sem** diários, tabelas, macros, fichas de item, sem `ND`/CD verificados e sem rastreabilidade de PDF. Os quatro PDFs existem na fonte (`T20/Fullgor_dos_Deuses/Revista Tormenta20 #21..#24.pdf`) e estão registrados no catálogo como `RT20-021`…`RT20-024` (`REGISTRADO`, 0 artefatos).

Esse legado cria três problemas reais: (a) o acervo não é auditável — `validate:fidelity` e `validate:conformance` não cobrem essas fichas; (b) a hierarquia declarada em `module.json` mostra um "Legado (#21–#24)" sem conteúdo real por edição; (c) qualquer correção de regra (CD, tokens, perícias, biografias com lastro) não alcança essas fichas.

## Escopo e Limites
- **Inclui** (por edição `RT20-021`…`RT20-024`):
  - Extração integral do PDF em `catalogo/materiais/<ID>/extracao.json` e digesto com rastreabilidade por página.
  - Packs hierárquicos `rt20-0NN-{ameacas,diarios,tabelas,macros}` sob `packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-NN/`, com IDs 16-char prefixados `fldNN`.
  - Remediação e **realocação** dos 16 atores legados: cada um mapeado para a edição correta conforme o PDF, reconstruído por `create-entry.js` (34 perícias, `base + des = defesa`, `traços`, CD oficial, biografia com citação verbatim e `observadorAutor` com lastro) e substituído no pack hierárquico; a cópia legada é retirada da pasta `Fullgor dos Deuses` do pack base.
  - Registro de `RT20-021`…`RT20-024` em `module.json`, `package.json`, `scripts/catalogo-init.js` (`EDITION_METADATA`), `scripts/avrl-runner.js` (`STRICT_ACTOR_IDS`) e validador próprio por edição.
  - Diário (7 páginas), tabelas e macro **somente onde o PDF publicar** — a edição que não tiver o material não recebe pack vazio.
- **Não Inclui**:
  - Reescrita das edições 25–33 (já canônicas).
  - Arte nova: tokens seguem exclusivamente o acervo 2-Minute Tabletop existente; substituições provisórias ficam registradas em `pendencias.md`.
  - Publicação/release (`v2.5.x`) — depende de autorização explícita.

## Riscos e Mitigação
- **Perda de conteúdo legado**: os 16 atores foram escritos manualmente ao longo de versões; a migração reconstrói a ficha a partir do PDF. Mitigação: `npm run diff:pack` e `audit:churn` antes/depois, e um mapa `legado → novo _id` em `catalogo/materiais/<ID>/mapa_pdf_artefatos.json`.
- **Fichas sem referência de página**: sem `extracao.json` não há como validar; por isso a extração é a primeira tarefa de cada edição.
- **Escopo grande (4 edições)**: entrega incremental, uma edição por vez, cada uma fechando com o loop AVRL verde antes de iniciar a seguinte.

## Critérios de Sucesso
1. `openspec validate integrate-rt20-021-024-fulgor-legado --strict` sem erros e `openspec validate --specs` com 0 falhas.
2. Para cada edição migrada: `npm run validate:fullgorNN` e `npm run validate:fidelity` com 0 erros.
3. `npm run ci:quality` conclui com 0 erros e `npm run audit` mantém 100% de integridade.
4. Nenhum ator de `RT20-021..024` permanece apenas no legado: `catalogo/catalogo.json` passa a mostrar as quatro edições como `CRIADO_AGENTE` com contagem > 0 e `LEGADO-RT20-FULLGOR-PRE25` deixa de existir.
5. Toda ficha migrada tem página de origem no PDF e citação de biografia verbatim com lastro (gates A2/B2/C2 verdes).
