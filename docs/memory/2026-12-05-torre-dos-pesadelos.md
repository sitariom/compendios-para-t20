# 2026-12-05 — Torre dos Pesadelos publicada e política de colisão medida

## What

Executada a primeira adaptação autorizada sob a política nova: **`PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS`**
publicada em 5 compêndios hierárquicos, com injetor reprodutível, validador próprio e registro no
catálogo.

| Item | Resultado |
|---|---|
| Change SDD | `openspec/changes/2026-12-05-pub-torre-dos-pesadelos/` (proposal, design, 2 delta specs, tasks) |
| Packs | `pub-torre-pesadelos-{ameacas,itens,diarios,tabelas,macros}` — 136 → **141 packs** |
| Documentos | 2 atores + 2 itens + 1 diário (9 páginas) + 1 tabela `1d4` + 1 macro = **7** |
| `legacyPurges` | **vazio** — nenhum documento legado criado, movido ou removido |
| Validador | `npm run validate:pub:torre-pesadelos` → **61 checagens, 0 erros** |
| Gate compartilhado | material novo: **25 checagens, 0 erros**; total do repositório segue **182 erros** (todos pré-existentes) |
| Testes | `test:biography` **8/8** · `test:playwright-biography` **16/16** |
| OpenSpec | `validate --all --strict` → **15 passed, 0 failed** |
| Bancos | **141/141** íntegros (`CURRENT` → `MANIFEST`) após limpeza do churn |

Decisões de escopo medidas (não estéticas):

- **15 candidatos `Magia` não viraram item.** São magias do sistema citadas no corpo do texto
  (*Sonho*, *Adaga Mental*, *Desejo*, *Área Escorregadia*). Recriá-las duplicaria `Magias_T20`.
- **Regras sem campo no DataModel foram preservadas no texto da habilidade**: *Regeneração
  Biomecânica* (40 PV por estrutura, funciona a 0 PV), *Natureza Onírica* (25%), *Partilhar
  Pesadelo* (aura 30 m), *Mente Alienígena* (9d6), *Manifestar Pesadelo* (CD 30).
- **A fala em primeira pessoa não existe no PDF** para nenhum dos dois construtos. As duas
  biografias usam verbete autoral registrado em `scripts/data/biografias-voz-e-reporte.json`
  (317 → 319) em vez de inventar citação com lastro falso.

## Why

Decisão do dono em duas partes: (1) o acervo legado é avaliado **caso a caso, com relatório** —
nem fonte de verdade absoluta, nem dívida a substituir em bloco; (2) escrever a change primeiro e
depois implementar, com autonomia total e sem gate de aprovação intermediário.

## Where

- `openspec/changes/2026-12-05-pub-torre-dos-pesadelos/`
- `scripts/inject-pub-torre-pesadelos.js`, `scripts/validate-pub-torre-pesadelos.js`,
  `scripts/relatorio-colisao-legado.js`
- `packs/publicacoes/torre-dos-pesadelos/pub-torre-pesadelos-*`
- `module.json` (141 packs, subfolder `Torre dos Pesadelos` em `Tormenta 20 — Livros & Aventuras`)
- `catalogo/relatorios/colisao-legado.md`, `catalogo/catalogo.json`,
  `catalogo/materiais/PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS/`
- `scripts/data/biografias-voz-e-reporte.json`

## Learned

1. **O Gate C não verifica o statblock de livros de JdA.** `findStatblock()`
   (`validate-spec-conformance.js:417`) exige `nd \d` nos 60 primeiros caracteres do bloco; JdA
   publica o `ND` **no fim**. Resultado medido: os dois atores passam com "0 erros" porque
   **nenhuma** comparação numérica acontece. Qualquer publicação futura de JdA precisa de
   validador dedicado, como o desta change.
2. **Travessão como sinal negativo.** O PDF usa `–` (en dash) em `Des –5` e `—` em `For -`. Sem
   normalizar, a comparação numérica falha silenciosamente e o erro aparece como "linha de
   atributos não encontrada".
3. **`buildNpcActor` devolve `{ actorDoc, embeddedDocs }`** e cada embutido já traz `key`
   (`!actors.items!<atorId>.<itemId>`). Usar `d._id` grava `!actors.items!<id>.undefined` — silencioso
   e só visível ao ler o LevelDB.
4. **A heurística de intake não serve como lista de trabalho.** Medido no relatório de colisão:
   *Ameaças de Arton* tem **215 de 223** "atores" que são pedaços de frase ("Pontos de Vida 196",
   "Deslocamento 9m (6q)"); *Coração de Rubi* e *A Libertação de Valkária* têm **zero** candidatos
   plausíveis. Fila por contagem de candidatos produz plano fictício — cada material exige leitura
   dirigida do PDF.
5. **Colisão medida (27 materiais, 2.082 atores + 2.672 itens legados):** 136 candidatos
   plausíveis, **82 já cobertos** pelo legado, **54 lacunas** reais. *Deuses de Arton* é o único
   livro inteiramente coberto (1/1); *Fim dos Tempos — Arco 2* tem 19/22 cobertos.
6. **Churn de LevelDB é inevitável em leitura.** Abrir `Ameacas_T20` + `Itens_T20` para o relatório
   mexeu em 141 bancos; `git restore packs/` + remoção de untracked resolveu e a verificação
   `CURRENT`→`MANIFEST` confirmou 141/141 íntegros.

## Aberto

- **Gate de tela não executado.** O servidor (`lipesrpg.com.br`) serve o módulo 2.7.0 com 136
  packs; os 5 packs novos existem só na árvore local. Exige atualização do módulo no servidor —
  ação de deploy, pendente de autorização explícita.
- 182 violações de biografia pré-existentes nas revistas (88 sem `Fonte:`, 54 sem parágrafo
  Arial, 40 verbetes autorais não registrados) e 2.114 de dívida no acervo legado.
