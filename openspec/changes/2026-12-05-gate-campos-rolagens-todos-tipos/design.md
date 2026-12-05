# Design: Auditoria Profunda da Ficha na Tela

## Contexto

`validateMaterialInPage` (`scripts/validate-foundry-playwright.js:858`) já tem o ciclo certo:
resolve UUID → renderiza ficha → mede imagens → rola → screenshot → fecha. O que falta é
**profundidade** e **cobertura**.

O T20 guarda a ficha em `doc.system`; a tela renderiza `<input name="system.X">`, `<select>`,
checkboxes e `<span>` de valor calculado. Divergência entre os dois é o defeito que mais dói e o que
nenhum teste Node pega.

## Decisões

### 1. Conjunto canônico de campos vem dos builders, não de uma lista escrita à mão

`scripts/data/campos-canonicos.json` é gerado a partir de `scripts/create-entry.js`
(`buildNpcActor`, `buildItem`, `buildJournalEntry`, `buildRollTable`, `buildMacro`,
`buildPlaylist`). Uma lista manual envelhece em silêncio; o builder é a fonte.

```json
{
  "Actor":  { "sistema": ["atributos","attributes","detalhes","dinheiro","modificadores","pericias","resources","tracos"] },
  "Item":   { "sistema": ["alcance","alvo","area","ativacao", "...32 chaves"] },
  "JournalEntry": { "documento": ["_id","_stats","flags","folder","name","ownership","pages","sort"] },
  "RollTable":    { "documento": ["... 13 chaves"] },
  "Macro":        { "documento": ["... 12 chaves"] },
  "Playlist":     { "documento": ["... 11 chaves"] }
}
```

O gate compara **conjunto**, não ordem: `faltando = canônico - presente`. Chave presente com valor
vazio entra em `vazios`, que é **relatório**; chave ausente é **falha**.

### 2. Valor na tela × valor no documento

`screen.tela_divergencias`: percorre os campos críticos por tipo, localiza o elemento por
`[name="system.<campo>"]` (ou prefixo, para objetos) e compara normalizado (número com `,`/`.`, vazio
como `""`, booleano como `checked`). Não tenta comparar campos derivados (Defesa total, PV máximo):
eles são calculados pelo sistema e comparados contra o **PDF** no validador Node, não contra o
documento.

### 3. Rolagens: o que é "de verdade"

Uma rolagem só conta se produz cartão de chat com total numérico. O gate:

```
Actor : iniciativa + itens tipo 'arma' (ataque) + itens com system.rolls (poder/magia)
Item  : roll() quando o tipo é 'arma' | 'magia' | 'consumivel' | 'poder' e existe roll()
RollTable: draw() repetido até todos os results terem sido sorteados (limite = 4 × results)
```

Cada rolagem guarda `{ alvo, ok, erro, total }`. Qualquer `ok:false` reprova a amostra.

### 4. Efeitos: todos, com ida e volta

Para cada `effect` do documento: `update({disabled: !disabled})` duas vezes e conferir o estado
final igual ao inicial. Em pack travado (`pack.locked`) o teste é registrado como
`locked-pack-skipped`, nunca como aprovado em silêncio.

### 5. Diário: todas as páginas

`sheet.goToPage(id)` (com fallback `render(true, {pageId})`) por página; exige conteúdo com
`length > 0`, `Fonte:` presente quando a página cita adaptação, e screenshot `<safeName>_pg<NN>.png`.

### 6. Macro: executar e sobreviver

`doc.execute()` dentro de `try`; intercepta `ui.notifications` e erros de `DialogV2`. Se um diálogo
abrir, captura o texto visível (`datasource` do painel) e fecha. Regra de veredito: **zero exceção**
e, quando o comando abre diálogo, o texto tem de conter o título esperado.

### 7. Playlist

Abre a ficha e confere `sounds.size > 0` e que cada `sound.name` aparece no DOM. Não toca áudio
(servidor headless sem dispositivo de som): `playback` fica fora do escopo declarado.

### 8. Amostragem por cobertura

`planejarAmostragem(artefatos, { porTipo = 3 })`:

1. agrupa por `tipo:subtipo` (garante 1 de cada, inclusive `Playlist`);
2. completa até `porTipo` com os demais, ordenados por `_id` (determinístico);
3. **sempre** inclui os embutidos (`!actors.items!`) do tipo `magia`/`poder` dos atores sorteados.

### 9. Compatibilidade

`--no-deep` mantém o caminho antigo (render + imagem + iniciativa + biografia) para depuração. A
promoção a `PUBLICADO` só acontece em modo profundo — o relatório grava `modo: "deep" | "legacy"`.

## Riscos

| Risco | Mitigação |
|---|---|
| Rolagem abrir diálogo e travar o teste | `withTimeout` + fechar diálogos a cada passo |
| Macro com efeito colateral (cria documento) | executar em mundo de teste; registrar o que foi criado |
| Ficha grande estourar tempo | orçamento por documento (`--deep-timeout`, padrão 60s) e falha explícita |
| Falso positivo em campo derivado | comparar só campos de entrada, nunca calculados |
| Amostragem lenta em material grande | `porTipo` configurável; padrão 3 |
