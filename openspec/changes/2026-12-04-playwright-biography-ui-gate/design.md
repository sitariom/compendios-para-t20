# Design: Biografia Verificada na Tela

## Contexto

`validateMaterialInPage` (`scripts/validate-foundry-playwright.js:550`) já renderiza a ficha com
`doc.sheet.render(true)`, mede imagens quebradas, rola iniciativa e alterna `ActiveEffect`, e
grava `report.json` em `catalogo/materiais/<ID>/playwright-evidencias/`. A promoção a `PUBLICADO`
acontece em `:695-696` a partir de `allOk`.

O que falta é **olhar a aba de biografia**. O gate Node confere a string armazenada; a tela mostra
o resultado do sistema Tormenta20 renderizando essa string — e é aí que cor, ordem e assinatura
podem divergir.

## Decisão

### 1. Ler o DOM renderizado, não o documento

O check não relê `actor.system.detalhes.biography.value`. Ele lê o que o usuário vê:

```
root = doc.sheet.element            // HTMLElement no Foundry 13, jQuery em versões antigas
blockquotes = root.querySelectorAll('blockquote')
borderLeftColor = getComputedStyle(bq).borderLeftColor
```

Isso captura CSS do sistema, tema e qualquer transformação de render. `#800000` computa como
`rgb(128, 0, 0)` e `#006400` como `rgb(0, 100, 0)`.

### 2. Ativação de aba tolerante

O seletor da aba de biografia varia entre versões do sistema Tormenta20. A estratégia é, em ordem:

1. procurar `[data-tab]` cujo valor casa `/biograf|biograph|bio/i` e clicar;
2. se não houver, procurar um botão/âncora com esse texto;
3. reconsultar os `blockquote` depois da ativação.

Se após as tentativas não houver blockquote algum, o check **falha** com
`aba de biografia inacessível` — nunca é marcado como pulado, porque "não vi" não é "está certo".

### 3. Contrato verificado

| Verificação | Regra |
|---|---|
| quantidade | exatamente 2 `blockquote` na aba |
| ordem e cor | 1º = `rgb(128, 0, 0)`, 2º = `rgb(0, 100, 0)` |
| assinatura 1 | `— <nome do ator>`, comparado ao `actor.name` |
| assinatura 2 | `— Grunk Ferroforja, Goblin Escriba` |
| rodapé | texto `Fonte:` presente na aba |

A assinatura é o último `<span>` de cada `blockquote` (é assim que
`buildCanonicalBiography` a emite); na ausência de `span`, cai para a última linha do texto.

### 4. Evidência

Dois screenshots por ator amostrado:

- `<Tipo>_<id>.png` — aba padrão (comportamento atual, preservado);
- `<Tipo>_<id>_biografia.png` — aba de biografia.

O ator é renderizado uma vez; a aba de biografia é ativada, lida e fotografada, e a aba original é
reposta antes do screenshot padrão, para que a evidência antiga continue significando o que
significava.

### 5. Falha propaga para o status

`biography.ok === false` reprova a amostra e, portanto, `allOk` e o `report.status`. Como a
promoção a `PUBLICADO` depende de `allOk`, um material com biografia fora do contrato **não é
promovido**. Isso é o objetivo: hoje o `APROVADO` não olhava para a biografia.

### 6. Compatibilidade

`--plan-only`, `--smoke` e o formato do `report.json` são preservados; o check acrescenta o campo
`biography` por ator e `biography_summary` no relatório. `--smoke` não é afetado: ele amostra um
documento para verificar conectividade, não contrato de biografia.

## Riscos

| Risco | Mitigação |
|---|---|
| Seletor de aba muda com a versão do sistema | três estratégias em cascata + falha explícita com o motivo |
| `getComputedStyle` devolve cor diferente do hex | comparar em `rgb()` normalizado, aceitando também o hex |
| Render lento faz o DOM não estar pronto | espera curta após ativar a aba, antes de ler |
| Screenshot extra polui a pasta de evidências | nome sufixado `_biografia` e listado no relatório |
