# Proposal: Auditoria de Campos, Rolagens e Todos os Tipos de Criação na Tela

## Why

O gate de tela atual abre a ficha e prova que ela **renderiza**, mas não prova que ela está
**correta**. Medido em `scripts/validate-foundry-playwright.js`:

| Verificação | Estado atual |
|---|---|
| Render da ficha | sim (`doc.sheet.render(true)`) |
| Imagens quebradas | sim |
| Rolagem | **só Iniciativa** (`rollPericia('inic')`), só em `Actor` |
| Efeitos | **só o primeiro** `ActiveEffect`, só em `Item` |
| Abas | **só a de biografia** |
| Campos preenchidos | **nenhum** |
| Valores renderizados × armazenados | **nenhum** |
| `JournalEntry` | abre; **não percorre as páginas** |
| `Macro` | abre; **não executa** |
| `Playlist` | **não é amostrada nem aberta** |
| Tabela | rola 1 vez; não confere se todos os resultados são alcançáveis |

O material de *Torre dos Pesadelos* passou com `8/8` amostras — e ainda assim uma tabela sem
resultados embutidos só foi descoberta pela auditoria cega, e o painel do mestre (macro) nunca foi
executado. Aprovar sem exercitar é atestar o que não se olhou.

Além disso, a amostragem não cobre o acervo: `buildSamplePlan` pega **um** representante por
`tipo:subtipo`. O catálogo tem **22 combinações** (`Actor` npc/hazard/character/simple/bases,
`Item` poder/equipamento/consumivel/arma/tesouro/comodo/mobilia/magia/race/classe, `JournalEntry`,
`RollTable`, `Macro`, `Playlist`), e `Playlist` fica fora até da lista de tipos.

## What Changes

- **Auditoria de campos**: cada documento amostrado é comparado com o **conjunto canônico de campos**
  do seu tipo (`scripts/data/campos-canonicos.json`, gerado de `scripts/create-entry.js`). Campo
  ausente reprova; campo vazio é reportado com nome e caminho.
- **Valores renderizados × armazenados**: para os campos críticos de cada tipo, o valor que aparece
  no `<input>`/`<select>`/checkbox da ficha tem de ser igual ao valor do documento. Divergência
  reprova — é o que pega template que não liga o campo (`name` errado, campo morto na tela).
- **Rolagens de verdade, por tipo**:
  - `Actor`: Iniciativa + **cada arma** (ataque) + **cada poder com `rolls`** + **cada magia**;
  - `Item`: `roll()` para `arma`, `magia` e qualquer item com `rolls` (consumível, poder);
  - `RollTable`: rola até que **todos os resultados** sejam alcançados.
  Cada rolagem exige cartão de chat com total numérico e zero exceção.
- **Efeitos**: alterna **todos** os `ActiveEffect` do documento (não só o primeiro) e confere o
  estado de ida e volta.
- **Todas as abas**: percorre cada `[data-tab]` da ficha, coleta os campos de cada uma e restaura a
  aba original.
- **Diário**: navega **todas as páginas**, confere título e conteúdo não vazio, e screenshot por página.
- **Macro**: **executa** o comando, exige zero exceção, captura o texto do diálogo aberto (quando há)
  e fecha.
- **Playlist**: passa a ser amostrada, aberta e conferida (`sounds` presentes e renderizados).
- **Amostragem por cobertura de tipo**: no mínimo 1 documento de **cada** `tipo:subtipo` presente no
  material e até `--por-tipo N` (padrão 3) por tipo, priorizando o documento com mais campos
  preenchidos e depois o de menor `_id` (determinístico).
- **Loop de auditoria (Node)**: o `catalogo-runner` passa a conferir o **mesmo** conjunto canônico de
  campos nos documentos e a registrar `campos_faltando`/`campos_vazios` por artefato, para que a
  aprovação do DataModel não esconda um documento incompleto.

## Impact

- Nenhum pack muda de conteúdo; a mudança é de **gate**.
- O relatório `report.json` ganha, por amostra: `campos`, `rolagens`, `efeitos`, `paginas`, `macro`,
  `playlist` — e o `status` passa a exigir todos eles.
- Custo por execução cresce: cada ator rola iniciativa + ataques + poderes + magias, e cada diário
  renderiza todas as páginas. Aceitável: a validação é 1 material por vez.
- Materiais já `PUBLICADO` com evidência antiga continuam válidos até serem revalidados; os novos
  não sobem sem a auditoria profunda.
- `--no-deep` (novo) mantém o comportamento antigo para depuração, nunca para promoção.
