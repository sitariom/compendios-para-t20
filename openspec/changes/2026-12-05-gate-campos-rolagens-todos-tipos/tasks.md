# Tasks: Auditoria de Campos, Rolagens e Todos os Tipos

## Fase 0 — Medição (concluída)

- [x] 0.1 Mapear o que o gate atual verifica: render, imagens, **só Iniciativa**, **só o primeiro efeito**, **só a aba de biografia**.
- [x] 0.2 Mapear os tipos do acervo: **22 combinações** `tipo:subtipo` em `catalogo/artefatos.json`; `Playlist` (913) não é amostrada hoje.
- [x] 0.3 Extrair os conjuntos canônicos dos builders: `Actor.system` 8 chaves, `Item.system` 32, `JournalEntry` 8, `RollTable` 13, `Macro` 12, `Playlist` 11.

## Fase 1 — Campos canônicos

- [x] 1.1 `scripts/data/campos-canonicos.json` gerado de `scripts/create-entry.js` (fonte única, não lista manual).
- [x] 1.2 `scripts/lib/screen-audit.js`: `camposFaltando`, `camposVazios`, `compararNaTela` puros e testáveis.
- [x] 1.3 Campos críticos por tipo (os que aparecem como `input`/`select` na ficha) declarados no mesmo módulo.

## Fase 2 — Amostragem por cobertura

- [x] 2.1 `planejarAmostragem(artefatos, { porTipo })`: 1 de cada `tipo:subtipo`, até `porTipo`, determinístico por `_id`.
- [x] 2.2 `Playlist` entra na lista de tipos amostrados.
- [x] 2.3 Tipo presente no catálogo e ausente do plano **reprova** a execução.

## Fase 3 — Auditoria de campos na tela

- [x] 3.1 Percorrer **todas as abas** (`[data-tab]`), coletando `name` → valor, e restaurar a aba original.
- [x] 3.2 Comparar conjunto canônico × `doc.system` (ausente = falha; vazio = relatório).
- [x] 3.3 Comparar valor renderizado × valor armazenado para os campos críticos; divergência = falha.
- [x] 3.4 Relatório por amostra: `campos { total, faltando, vazios, divergencias }`.

## Fase 4 — Rolagens

- [x] 4.1 `Actor`: Iniciativa + **cada arma** + **cada poder com `rolls`** + **cada magia**.
- [x] 4.2 `Item`: `roll()` para `arma`, `magia`, `consumivel` e `poder` com `rolls`.
- [x] 4.3 Cada rolagem exige cartão com total numérico; exceção = falha com a mensagem.
- [x] 4.4 `RollTable`: `draw()` até cobrir **todos** os resultados (limite 4×), falhando os inalcançáveis.

## Fase 5 — Efeitos

- [x] 5.1 Alternar **todos** os `ActiveEffect` do documento (ida e volta) e conferir estado final.
- [x] 5.2 Pack travado registra `locked-pack-skipped`, nunca aprovado silencioso.

## Fase 6 — Diário, macro e playlist

- [x] 6.1 `JournalEntry`: navegar **todas** as páginas, exigir conteúdo e `Fonte:` quando citado, screenshot por página.
- [x] 6.2 `Macro`: **executar** o comando, capturar texto do diálogo, fechar, exigir zero exceção.
- [x] 6.3 `Playlist`: abrir, exigir `sounds.size > 0` e nomes renderizados (sem tocar áudio).

## Fase 7 — Loop de auditoria (Node)

- [x] 7.1 `catalogo-runner`: conferir o mesmo conjunto canônico por documento e gravar `campos_faltando`/`campos_vazios`.
- [x] 7.2 Divergência de conjunto canônico bloqueia o artefato como as demais divergências.

## Fase 8 — Testes

- [x] 8.1 `scripts/test-screen-audit.js` cobrindo: faltando/vazios, divergência de valor na tela, amostragem por tipo, veredito agregado.
- [x] 8.2 `npm run test:screen-audit` no `package.json`; rodar de verdade.

## Fase 9 — Execução e fechamento

- [x] 9.1 Gate profundo em `PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS` (ator, item, diário, tabela, macro) — **9/9**, tabela 3/3 com cartão de chat.
- [x] 9.2 Gate profundo em `DB-0233` (arma, race, poder, tabela, diário) — **15/15** em v2.7.7; o material provou tabela em pack travado, diálogo de arma e `Item#roll` via ator temporário.
- [x] 9.3 Auditoria cega com os campos canônicos ativos — `catalogo-runner --blind-audit --material DB-0233`: **14/14 validados, 0 bloqueados**.
- [x] 9.4 `openspec validate --all --strict` (**16/0**), `test:screen-audit` **13/13**, conformidade DB-0233 **243/0**, churn limpo (141 packs íntegros) e `docs/memory`.
