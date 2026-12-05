# Proposal: Publicação de Torre dos Pesadelos (JdA) em Compêndios Hierárquicos

## Why

`PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS` é o único PDF de `T20_valido` que estava fora do
catálogo. Foi registrado e extraído em 2026-12-05 (`catalogo/materiais/PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS/`,
cobertura **92% (11/12)**, era **T20**, 23 candidatos de intake) e está na fila como o material
adaptável de menor custo:

- **não colide com o acervo legado**: `Ameacas_T20` não tem *Cativo* nem *Centro Nervoso de Arquean*;
  os únicos documentos correlatos são as 5 criaturas citadas do *Bestiário de Arton* (p. 141–144),
  que são referência bibliográfica do próprio PDF, não conteúdo a criar;
- **statblocks completos no PDF**: os dois atores jogáveis (*Cativo* ND 5 e *Centro Nervoso de Arquean*
  ND 10) vêm com Defesa, PV, RD, imunidades, atributos, perícias e habilidades — adaptação fiel é
  possível sem inventar números;
- **2 atores e 6 seções**: o menor esforço de autorização da fila de 134 pendentes.

Medido em `catalogo/fila-processamento.md` (linha 17) e em `digest.md` do material.

Sem esta change, o material permanece `EM_DIGESTAO` com 0 documentos publicados, apesar de ter
extração integral, era confirmada e candidatos mapeados.

## What Changes

- **Cinco compêndios novos** sob `packs/publicacoes/torre-dos-pesadelos/`, registrados em
  `module.json` no folder `Tormenta 20 — Livros & Aventuras` → subfolder `Torre dos Pesadelos`:
  - `pub-torre-pesadelos-ameacas` (`Actor`) — *Cativo* (ND 5) e *Centro Nervoso de Arquean* (ND 10),
    com biografia canônica de duas vozes e rodapé `Fonte:`;
  - `pub-torre-pesadelos-itens` (`Item`) — *Tomo do Pesadelo* (artefato) e *Centelha Onírica Menor*;
  - `pub-torre-pesadelos-diarios` (`JournalEntry`) — a aventura completa em 9 páginas por cena;
  - `pub-torre-pesadelos-tabelas` (`RollTable`) — eventos de `1d4` do pesadelo;
  - `pub-torre-pesadelos-macros` (`Macro`) — painel do mestre com rastreador das 5 estruturas e
    cálculo da regeneração.
- **Injetor reprodutível** `scripts/inject-pub-torre-pesadelos.js`, construído sobre
  `scripts/create-entry.js` (`buildNpcActor`, `buildCanonicalBiography`, `buildItem`,
  `buildJournalEntry`, `buildRollTable`, `buildMacro`) e sobre `commitHierarchicalAndPurgeLegacy`
  com `legacyPurges: []` (nada é removido do acervo legado).
- **Validador** `scripts/validate-pub-torre-pesadelos.js`: confere contagem, rastreabilidade
  página-a-artefato, fidelidade dos statblocks contra o texto extraído e ausência de duplicatas.
- **Gate de tela** pelo harness existente (`validate-foundry-playwright.js --material ...`), sem
  código novo de tela.
- **Registro no catálogo**: `catalogo/materiais/<ID>/mapa_pdf_artefatos.json` passa de candidatos de
  intake a artefatos `CRIADO_AGENTE` rastreáveis, com `contagem` real.

## Decisões de escopo (medidas, não estéticas)

| Item do PDF | Tratamento | Motivo |
|---|---|---|
| 15 candidatos `Magia` (*Sonho*, *Adaga Mental*, *Desejo*, *Área Escorregadia*…) | **não** viram `Item` | são magias do sistema Tormenta20 citadas como referência; criar duplicaria `Magias_T20` |
| *Cativo* e *Centro Nervoso* | **viram** `Actor` `npc` | statblock completo publicado com Def/PV/RD/atributos/habilidades |
| 5 estruturas, paliçada, casulos | texto do diário + macro | são objetos de cenário com Def/PV, não atores com iniciativa |
| 200 casulos, portões, guaritas | texto do diário | quantidade e CD declaradas, sem statblock de ator |
| Tesouro "centelha onírica menor" | `Item` | o PDF define extração (CD 25) e efeito |
| *Tomo do Pesadelo* | `Item` (artefato) | regras próprias: teste estendido, falha total mata |

## Impact

- **Nada é removido**: `legacyPurges` vazio; nenhum documento de `Ameacas_T20`, `Itens_T20`,
  `Diarios_T20`, `Tabelas_T20` ou `Macros_T20` é tocado.
- `module.json`: +5 packs (136 → 141) e +1 subfolder; nenhum pack existente muda de nome ou caminho.
- Catálogo: 1 material sai de `EM_DIGESTAO` para o fluxo normal de validação/promoção.
- Custo de validação: 1 execução do harness de tela com 2 atores amostrados.
- Não altera specs de atores, itens, diários, tabelas ou macros: apenas os usa.
- Fixa em spec a política de colisão legado × fonte decidida pelo dono ("caso a caso, com
  relatório"), que vale para os 10 livros de `T20_valido` que já existem como `LEGADO_MANUAL`.
