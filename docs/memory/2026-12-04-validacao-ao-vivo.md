# Validação ao vivo por tela — 2026-12-04

> Quarto documento da série. Registra a execução real do harness Playwright contra o mundo de
> teste, os defeitos que só apareceram na tela, e o movimento do catálogo.

---

## 1. Ambiente exercitado

| Item | Valor medido |
|---|---|
| Servidor | `https://lipesrpg.com.br` |
| Foundry | **13.351** |
| Sistema | `tormenta20` **1.5.015** |
| Mundo | **`teste-compendios-para-t20`** |
| Módulo | **2.7.0** |
| Packs ativos | **136** = 136 locais (`pack_sync_match: true`) |
| Login | `Gamemaster`, sem senha |

O mundo de campanha (`aventuras-casuais`) **não** foi usado: o harness trocou para o mundo de
teste via `/setup` com o admin password, e a verificação pós-join (`assertJoinedWorld`) confirmou
`game.world.id === teste-compendios-para-t20` antes de qualquer evidência.

## 2. Resultado — 7 execuções, 6 materiais, 23 biografias na tela

| Material | Resultado | Amostras | Biografia (verif/aprov/rep) |
|---|---|---:|---|
| `--smoke` | ✅ APROVADO | — | — |
| `DB-0210` | ✅ APROVADO | 5 | 2 / 2 / 0 |
| `DB-0211` | ✅ APROVADO | 16 | 8 / 8 / 0 |
| `DB-0233` | ✅ APROVADO | 13 | 4 / 4 / 0 |
| `PUB-VOZ-DAS-MARES` | ✅ APROVADO | 23 | 9 / 9 / 0 |
| `PUB-FAQ-123` | ✅ APROVADO | 2 | 0 / 0 / 0 (sem npc) |
| `PUB-ENCARTES-MUNDOS-DEUSES` | ✅ APROVADO | 2 | 0 / 0 / 0 (sem npc) |

**23 biografias verificadas na tela, 23 aprovadas, 0 reprovadas.**

### A evidência que fecha a tarefa 4.5

`catalogo/materiais/DB-0210/playwright-evidencias/Actor_fld210Capanga001_biografia.png`
mostra, num mundo Foundry real logado como `Gamemaster [GM]`, a ficha do Capanga na aba
**Diário** com:

- bloco de borda vermelha (`#800000`) — `"O tacape é só para começar a conversa. Se o patrão
  mandou cobrar, eu cobro."` assinado **`— Capanga`**;
- bloco de borda verde (`#006400`) — reporte de campo assinado
  **`— Grunk Ferroforja, Goblin Escriba`**;
- parágrafo descritivo em Arial com o nome em vermelho negrito;
- rodapé **`Fonte: Dragão Brasil #210, p. 68`**.

## 3. Cinco defeitos que só a tela revelou

| # | Defeito | Correção |
|---|---|---|
| 1 | `page.waitForFunction(fn, { timeout })` passa as opções como **arg**; o timeout real era o default de 30 s e o mundo de 136 packs estourava | `waitForFunction(fn, null, { timeout: 180000 })` |
| 2 | A aba **não se chama "biografia"**: as abas reais são `statblock`, `ficha`, `journal`, `efeitos` | a coleta percorre as abas até achar a que **mostra** os blocos |
| 3 | `querySelectorAll` encontrava blockquotes de **abas ocultas** — passava no contrato sem evidência visual | exige elemento **visível** (`getBoundingClientRect` com área) |
| 4 | `hazard` (`Sala de Mangue`, Perigo Complexo) reprovava com "elemento da ficha indisponível" | tipo é lido antes; `type !== 'npc'` vira `nao_aplicavel`, igual ao gate Node |
| 5 | `rollOk: false` sem motivo — `Axel` reprovou DB-0233 por timeout de 4 s na rolagem | `rollErro` por amostra + timeout de 8 s; DB-0233 passou a aprovar |

O defeito 3 é o mais instrutivo: o check **passava** lendo DOM invisível. Só a captura de tela
expôs que a evidência não mostrava o que o relatório afirmava.

## 4. Movimento do catálogo

| Antes | Depois |
|---|---|
| 22 `PUBLICADO/APROVADO` | **28** `PUBLICADO/APROVADO` |
| 5 `VALIDADO` + 1 `EM_AUDITORIA_CEGA` | **0** (fila zerada) |
| `DB-0211` auditoria cega `PENDENTE` | **`CONCLUIDA`** — `catalogo-runner --blind-audit`: 9/9 validados, 0 bloqueados, 0 escalonados |

Os seis materiais alvo saíram de `VALIDADO`/`EM_AUDITORIA_CEGA` para `PUBLICADO`.

## 5. Ainda pendente

1. **182 violações reais nas revistas** (88 `Fonte:`, 54 parágrafo Arial, 40 verbete autoral não
   registrado) — medido pelo gate estendido, registrado nas tasks 5.6–5.8 do change de biografias.
   O `validate:conformance` sai **1** até lá, e isso é correto.
2. **2.114 de dívida** no acervo legado `Ameacas_T20` (sem PDF de origem).
3. **`openspec archive`** dos dois changes — agora ambos estão com as tarefas de campo concluídas.
4. **Push** de `1bdb9db` + os commits desta sessão (seguem locais).
5. **Mundo do servidor**: após as execuções, o servidor ficou em `/setup` (o harness devolve ao
   setup por padrão). O mundo `aventuras-casuais` **não está rodando** — religue-o quando quiser
   a campanha de volta.
6. **Higiene de configuração**: `FOUNDRY_URL` aponta para o servidor de produção, onde agora roda
   o mundo de teste. O correto é ter um alvo dedicado; a guarda de mundo impede acidentes, mas
   não substitui a separação.

## 6. Verificação de não-regressão

| Check | Resultado |
|---|---|
| `npm run test:biography` | 8/8 |
| `npm run test:playwright-biography` | **16/16** |
| `openspec validate --all --strict` | **14 passed / 0 failed** |
| Integridade dos packs | 136/136 `CURRENT` → `MANIFEST` existente |
| Árvore | sem `packs/` suja; 61 entradas legítimas (catálogo + evidências + código + SDD) |
