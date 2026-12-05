# Tasks: Auditoria de Campos, Rolagens e Todos os Tipos

## Fase 0 — Medição (concluída)

- [x] 0.1 Mapear o que o gate atual verifica: render, imagens, **só Iniciativa**, **só o primeiro efeito**, **só a aba de biografia**.
- [x] 0.2 Mapear os tipos do acervo: **22 combinações** `tipo:subtipo` em `catalogo/artefatos.json`; `Playlist` (913) não é amostrada hoje.
- [x] 0.3 Extrair os conjuntos canônicos dos builders: `Actor.system` 8 chaves, `Item.system` 32, `JournalEntry` 8, `RollTable` 13, `Macro` 12, `Playlist` 11.

## Fase 1 — Campos canônicos

- [ ] 1.1 `scripts/data/campos-canonicos.json` gerado de `scripts/create-entry.js` (fonte única, não lista manual).
- [ ] 1.2 `scripts/lib/screen-audit.js`: `camposFaltando`, `camposVazios`, `compararNaTela` puros e testáveis.
- [ ] 1.3 Campos críticos por tipo (os que aparecem como `input`/`select` na ficha) declarados no mesmo módulo.

## Fase 2 — Amostragem por cobertura

- [ ] 2.1 `planejarAmostragem(artefatos, { porTipo })`: 1 de cada `tipo:subtipo`, até `porTipo`, determinístico por `_id`.
- [ ] 2.2 `Playlist` entra na lista de tipos amostrados.
- [ ] 2.3 Tipo presente no catálogo e ausente do plano **reprova** a execução.

## Fase 3 — Auditoria de campos na tela

- [ ] 3.1 Percorrer **todas as abas** (`[data-tab]`), coletando `name` → valor, e restaurar a aba original.
- [ ] 3.2 Comparar conjunto canônico × `doc.system` (ausente = falha; vazio = relatório).
- [ ] 3.3 Comparar valor renderizado × valor armazenado para os campos críticos; divergência = falha.
- [ ] 3.4 Relatório por amostra: `campos { total, faltando, vazios, divergencias }`.

## Fase 4 — Rolagens

- [ ] 4.1 `Actor`: Iniciativa + **cada arma** + **cada poder com `rolls`** + **cada magia**.
- [ ] 4.2 `Item`: `roll()` para `arma`, `magia`, `consumivel` e `poder` com `rolls`.
- [ ] 4.3 Cada rolagem exige cartão com total numérico; exceção = falha com a mensagem.
- [ ] 4.4 `RollTable`: `draw()` até cobrir **todos** os resultados (limite 4×), falhando os inalcançáveis.

## Fase 5 — Efeitos

- [ ] 5.1 Alternar **todos** os `ActiveEffect` do documento (ida e volta) e conferir estado final.
- [ ] 5.2 Pack travado registra `locked-pack-skipped`, nunca aprovado silencioso.

## Fase 6 — Diário, macro e playlist

- [ ] 6.1 `JournalEntry`: navegar **todas** as páginas, exigir conteúdo e `Fonte:` quando citado, screenshot por página.
- [ ] 6.2 `Macro`: **executar** o comando, capturar texto do diálogo, fechar, exigir zero exceção.
- [ ] 6.3 `Playlist`: abrir, exigir `sounds.size > 0` e nomes renderizados (sem tocar áudio).

## Fase 7 — Loop de auditoria (Node)

- [ ] 7.1 `catalogo-runner`: conferir o mesmo conjunto canônico por documento e gravar `campos_faltando`/`campos_vazios`.
- [ ] 7.2 Divergência de conjunto canônico bloqueia o artefato como as demais divergências.

## Fase 8 — Testes

- [ ] 8.1 `scripts/test-screen-audit.js` cobrindo: faltando/vazios, divergência de valor na tela, amostragem por tipo, veredito agregado.
- [ ] 8.2 `npm run test:screen-audit` no `package.json`; rodar de verdade.

## Fase 9 — Execução e fechamento

- [ ] 9.1 Gate profundo em `PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS` (ator, item, diário, tabela, macro).
- [ ] 9.2 Gate profundo em um material com magias e itens (`DB-0233`) para provar os subtipos.
- [ ] 9.3 Auditoria cega no mesmo material, com os campos canônicos ativos.
- [ ] 9.4 `openspec validate --all --strict`, testes, limpeza de churn e `docs/memory`.
