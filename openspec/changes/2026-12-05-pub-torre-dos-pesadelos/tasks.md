# Tasks: Publicação de Torre dos Pesadelos (JdA)

## Fase 0 — Medição (concluída antes da change)

- [x] 0.1 Material registrado e extraído: 12 páginas, 11 com texto útil, cobertura `92% (11/12)`, era `T20`.
- [x] 0.2 Fila aponta o material como o de menor custo: `catalogo/fila-processamento.md` linha 17 (`a2 i0 d6 t0`, era T20, prontidão `sim`).
- [x] 0.3 Colisão medida: nenhum `Cativo` nem `Centro Nervoso` no acervo legado; as 5 criaturas citadas pertencem ao *Bestiário de Arton*.
- [x] 0.4 Falsos positivos identificados: 15 dos 23 candidatos são nomes de magias citadas no corpo do texto.

## Fase 1 — Injetor

- [x] 1.1 `scripts/inject-pub-torre-pesadelos.js` com leitura de `extracao.json.gz` e `exigirNaFonte()` por página (falha se o trecho não existe na página citada).
- [x] 1.2 `Actor` *Cativo* (ND 5, Construto Médio, Def 23, PV 40, RD 5/mágico, Fort +16, Ref +6, Von +11, dois tentáculos +20) com as 34 perícias.
- [x] 1.3 `Actor` *Centro Nervoso de Arquean* (ND 10, Construto Médio, Def 36, PV 500, RD 20/mágico, Fort +16, Ref +22, Von +10) com as 5 habilidades e os números preservados.
- [x] 1.4 Biografia canônica de duas vozes com observador `Grunk Ferroforja, Goblin Escriba` e rodapé `Fonte:` por página.
- [x] 1.5 `Item` *Tomo do Pesadelo* (artefato, 1 espaço, teste estendido Von CD 30 / 5 sucessos) e *Centelha Onírica Menor* (extração CD 25).
- [x] 1.6 `JournalEntry` com 9 páginas, uma por cena, cada título citando a página do PDF.
- [x] 1.7 `RollTable` `1d4` de eventos do pesadelo (fantasma de Judara e emergência de zangão).
- [x] 1.8 `Macro` painel do mestre: rastreador das 5 estruturas + regeneração `40 ×` ativas e `20 ×` ativas.
- [x] 1.9 `legacyPurges: []` e `uuidMap` vazio — nada foi removido do acervo legado.

**Correções nascidas da execução:**
- 1.10 `buildNpcActor` devolve `{ actorDoc, embeddedDocs }`, e os embutidos trazem a chave pronta (`e.key`). A primeira versão gravou `!actors.items!<id>.undefined`; corrigido e a chave órfã foi purgada pela reexecução.
- 1.11 `PAGINAS_DIARIO` precisou ser declarado antes das funções: a chamada síncrona de `main()` acontecia na TDZ do `const`.
- 1.12 A fala em primeira pessoa não existe no PDF para nenhum dos dois construtos. Em vez de inventar lastro, as duas falas foram registradas como verbete autoral em `scripts/data/biografias-voz-e-reporte.json` (317 → 319), que é o ponto de extensão do gate B2.

## Fase 2 — Registro

- [x] 2.1 `module.json`: 5 packs novos sob `Tormenta 20 — Livros & Aventuras` → `Torre dos Pesadelos` (136 → 141 packs).
- [x] 2.2 Nenhum pack existente mudou de nome, caminho ou tipo (`adicionados 0` na reexecução idempotente).
- [x] 2.3 Catálogo: `contagem` real (7 artefatos) e `mapa_pdf_artefatos.json` com `origem_rastreavel: CRIADO_AGENTE`.

## Fase 3 — Validador

- [x] 3.1 `scripts/validate-pub-torre-pesadelos.js`: contagem por pack, `Fonte:` por documento, ausência de tipo `magia`.
- [x] 3.2 Fidelidade de statblock contra o texto extraído (Def, PV, Fort, Ref, Von, Iniciativa, Percepção, atributos, ND).
- [x] 3.3 Preservação dos números sem campo no DataModel (40 PV/estrutura, 25%, 30m, 9d6, CD 30).
- [x] 3.4 `npm run validate:pub:torre-pesadelos` no `package.json` — **61 checagens, 0 erros**.

**Furo medido no gate compartilhado (registrado para o backlog):**
- 3.5 `validate-spec-conformance.js:417` (`findStatblock`) exige `nd \d` nos 60 primeiros caracteres do bloco. Os livros de JdA publicam o `ND` **no fim** do statblock — os dois atores desta publicação passam pelo Gate C **sem nenhuma verificação numérica** (o gate reporta `25 checagens, 0 erros`, mas as checagens de statblock não acontecem). O validador dedicado fecha o furo: recorta o bloco por âncora + primeiro `ND \d` posterior.

**Furo de normalização:**
- 3.6 O PDF usa travessão (en dash) como sinal negativo (`Des –5`) e `—` para atributo inexistente (`For -`). Sem normalizar, a comparação numérica não casa e a falha aparece como "linha de atributos não encontrada".

## Fase 4 — Gates

- [x] 4.1 `npm run test:biography` **8/8** e `npm run test:playwright-biography` **16/16**.
- [x] 4.2 `npm run validate:conformance`: material novo com **25 checagens e 0 erros**; total de erros permanece **182** (todas pré-existentes, nenhuma imputável a este material).
- [x] 4.3 `npx openspec validate --all --strict`: **15 passed, 0 failed** (14 specs + esta change).
- [x] 4.4 Gate de tela Playwright no mundo `teste-compendios-para-t20`: **APROVADO com 8 amostras** (2 atores + 2 itens + diário + tabela + macro + 2 poderes embutidos), **biografias 2/2 aprovadas**, módulo 2.7.3, 141 packs. Material promovido a **PUBLICADO** (29 no catálogo, auditoria cega `CONCLUIDA`).

**Defeitos que só a tela revelou (todos corrigidos):**
- 4.5 **Amostragem vazia.** `buildSamplePlan` lê `catalogo/artefatos.json`; sem entradas do material, o gate "aprovou" com **0 amostras** sem abrir nada. O injetor passou a registrar os 7 artefatos com UUID de compêndio.
- 4.6 **Ids instáveis.** `buildSpecialPower` gera `_id` aleatório por execução; o id local não casava com o publicado no zip e o gate reprovava com `UUID não encontrado` em *Tentáculos* e *Regeneração Biomecânica*. Os 7 embutidos agora têm id fixo e `actor.items` aponta para eles.
- 4.7 **`TABLE_NO_RESULTS`** (auditoria cega): resultados gravados só no documento da tabela. Foundry guarda resultados como embutidos — agora existem as chaves `!tables.results!<tabela>.<resultado>`.
- 4.8 **`TABLE_EMPTY_RESULT_NAME`** (auditoria cega): DataModel exige `name` por resultado; os três receberam nome.
- 4.9 **`npm run zip` não roda no Windows** (sem binário `zip`): o release sairia com zip de novembro. Criado `scripts/build-module-zip.ps1` (`.NET ZipArchive`), que empacota só `module.json`, `CHANGELOG.md`, `assets/` e `packs/`.
- 4.10 **Chave de embutido**: `buildNpcActor` devolve `{ actorDoc, embeddedDocs }` com `e.key` pronta; usar `d._id` grava `!actors.items!<id>.undefined` e a ficha abre sem habilidades.
- 4.11 **Status do artefato**: `EM_DIGESTAO` não entra na fila do `catalogo-runner`; o status inicial do contrato é `PROCESSADO_VALIDACAO_PENDENTE`. Com `EM_DIGESTAO`, a auditoria cega reportava "fila: 0" e parecia aprovada.

## Fase 5 — Política de colisão (decisão do dono)

- [x] 5.1 `scripts/relatorio-colisao-legado.js` + `catalogo/relatorios/colisao-legado.md`: comparação documento-a-documento dos 27 materiais de `T20_valido` contra 2.082 atores e 2.672 itens do acervo legado.
- [x] 5.2 Nomear, por livro, o que o legado **não** cobre: **136 candidatos plausíveis, 82 cobertos, 54 lacunas**.
- [x] 5.3 Apontar o relatório nos materiais adiados (deferimento nunca silencioso) e registrar a regra em `catalogo-adaptacoes`.

**Achado que muda a fila (medido):**
- 5.4 A heurística de intake devolve **pedaços de frase** como "atores" na maioria dos livros: *Ameaças de Arton* 215 de 223 candidatos são ruído; *Coração de Rubi* e *A Libertação de Valkária* têm **zero** candidatos plausíveis. O relatório passou a classificar esses materiais como **extração não confiável — exige leitura dirigida, não lote**, em vez de listar "lacunas" fictícias.
- 5.5 Consequência: os 112 números de Dragão Brasil e os 18 livros **não podem ser processados por contagem de candidatos**. Cada material precisa de leitura dirigida do PDF, como foi feito aqui.

## Fase 6 — Fechamento

- [x] 6.1 Limpar churn de LevelDB (`git restore packs/` + untracked) e conferir `CURRENT`→`MANIFEST` em 141 bancos.
- [x] 6.2 `docs/memory/2026-12-05-torre-dos-pesadelos.md` + entrada no `log.md`.
- [x] 6.3 Persistir decisão em Engram (L1) e foco em Mnemosyne (L3).
