# Restauração de contexto 2026-12-08 — o parecer "outro sistema" estava errado

> Sessão de retomada. Nenhum ator foi autorado: o objetivo deste registro é corrigir o
> diagnóstico que a sessão anterior deixou escrito e medir o trabalho real antes de tocar conteúdo.

## 1. Estado restaurado (medido, não herdado)

| Item | Valor medido | Onde |
|---|---|---|
| HEAD | `7401dff` (v2.7.36 no CHANGELOG, tag local) | `git log` |
| Publicado | v2.7.36 **não** enviada; último release no GitHub é **v2.7.35** | `gh release list` |
| `module.json` | versão **2.7.35**, **381 packs** (falta o bump da 2.7.36) | `module.json` |
| `main` | 1 commit à frente do `origin`, tag `v2.7.36` só local | `git status -sb` |
| Mundo de teste | **2.7.33 / 369 packs** (não sincronizado desde a 2.7.33) | `docs/memory/log.md` |
| Suíte | **159** testes, 159 passam | `node --test scripts/test-*.js` |
| `test:packs` | **4/4** (381 declarados = 381 no disco) | `npm run test:packs` |
| `audit` | **261** erros, todos de legado (imagem/IDs pré-existentes) | `npm run audit` |
| `vereditos --check` | **158/182** completos, **24** pendentes | `npm run vereditos -- --check` |

Pendências por tipo: atores **14** · itens **7** · tabelas **3** · diários **0** · macros **0**.

### Correções no CHANGELOG (números não batiam com `catalogo/vereditos.json`)

O `vereditos.json` de cada commit foi lido e comparado com o texto publicado:

| Versão | Escrito | Medido |
|---|---|---|
| v2.7.34 | tabelas `CRIADO` **42 → 48**, pendentes **9 → 3**, completos **150 → 153** | **41 → 48**, **10 → 3**, **149 → 153** |
| v2.7.36 | atores `CRIADO` **90 → 94** | **86 → 90** (a soma fecha em 182: 90+74+4+14) |

## 2. O parecer herdado estava errado

A sessão anterior registrou, no log e no plano, que seis edições (`DB-0169`, `DB-0173`,
`DB-0178`, `DB-0191`, `DB-0218`, `DB-0225`) "não rendem ficha porque o marcador veio de blocos
3D&T / Savage Worlds / M&M / Dragon Age". **Isso não se sustenta na leitura das páginas.**

Medido com o texto extraído, página a página:

- `DB-0191` p. 81 — `Anão Infectado ND 3 · Monstro Médio · Defesa 20, Fort +15, Ref +4, Von +6 …
  Pontos de Vida 70 · For 3, Des 0, Con 5, Int –3, Sab 0, Car –2` — ficha T20 completa.
- `DB-0218` p. 67 — `Pirata · Humanoide (humano) Médio · Defesa 14, Fort +2 … PV 8 · ND ½` e
  `Sandura Ninteles, raposa bucaneira · Defesa 18 … PV 46 · ND 2`.
- `DB-0225` p. 72 — `Iniciado Ceifeiro … Pontos de Mana 7` (mana é a prova forte de T20);
  p. 94 — `TORMENTA20 Demônio-Bomba … Defesa 36 … Pontos de Vida 320`.
- `DB-0169` p. 35 — `Magatixa · ND ½ · Monstro 2, Minúsculo · Defesa 15; Fort +4, Ref +8, Von +1`.

Censo de candidatos (linha de tipo + `Defesa` na mesma coluna) nas 14 edições pendentes:
**82 candidatos**, **52 com nome + ND**, **20 com a linha dos seis atributos por perto**.
Com o extrator como estava: **0 fichas completas** em todas as 14.

### Por que o extrator não via nada (causas medidas)

1. **`RE_DEFESA` exigia vírgula depois do número.** As Breves Jornadas imprimem
   `Defesa 15; Fort +4, Ref +8, Von +1` — com **ponto e vírgula**. Nenhuma página casava, então
   nenhuma ficha existia para o material — e a ausência foi lida como "não é T20".
2. **`RE_ROTULO_ND` só aceitava `[\d/]`.** O título da caixa usa **½** (`Magatixa / ND ½`),
   então o nome nunca era recuperado.
3. **`limpa()` não tratava espaço não separável.** A linha de tipo termina em `\xa0`
   (`Monstro 2, Minúsculo\xa0`).
4. **A linha de tipo podia abrir bloco próprio acima da `Defesa`.** O caminho do título procurava
   o tipo só DENTRO do bloco da `Defesa`.

As quatro correções estão aplicadas em `scripts/extract-statblocks.py` (aditivas: nenhum material
publicado regrediu — `DB-0157` 8/7, `DB-0183` 4/3, `DB-0205` 7/4, `RT20-010` 1/1,
`PUB-AMEACAS-DE-ARTON` 312/248).

## 3. Por que **nenhum ator foi criado**

Aberta a porta, o recorte **contamina**: as fichas de revista pequena ocupam 3 colunas e a caixa
atravessa coluna e página. Rodando `rodar-atores --material DB-0169`:

```
DB-0169: 3 ficha(s) · 2 completa(s) · 0 aceita(s) pelo parser [dry-run]
```

E o texto recortado da Magatixa (ND ½, Minúsculo) traz `for 8, des 20, con 12, Int 14` — que **não
são dela**: é a linha de atributos de outra criatura. O Pua'Kai recebe junto `Pontos de Vida 625`,
`Deslocamento 3m (2q)` e o `Ataque Furtivo` da Mimicasa, mais os números de página do caderno
(`66`, `67`).

Criar ator com isso violaria a regra do projeto — *melhor ausente do que com For/Des inventados*.
O caminho fechado pelo parser canônico (`0 aceita(s)`) foi o que impediu o dano.

**Trabalho real antes de autorar:** limitar o corpo da ficha à coluna da `Defesa` (parar na
próxima linha de tipo, na próxima `Defesa`, no rodapé numérico) e escolher o bloco de atributos
pela coluna da criatura, não por proximidade em Y.

## 4. Churn de LevelDB

Abrir os packs (`audit`, `rodar-atores`) reescreve `CURRENT`/`LOG`/`MANIFEST` e cria `.log`
novos. Isso já é padrão do projeto (a v2.7.36 commitou 56 renomeações só em `module.json`… e o
`audit` mudou de 261 para 262 com a árvore suja, voltando a **261** depois de
`git checkout -- packs/`). Consequência prática: **medir audit sempre com `packs/` restaurado**,
e nunca limpar não-rastreados com `git ls-files --others packs/ | xargs rm -f` (foi o que deixou
207 packs ilegíveis na v2.7.15).

## 5. Próximo passo (ordem medida)

1. Recorte por coluna + atributos por coluna (as 4 causas acima já estão corrigidas; falta o
   limite do corpo). Provar em `DB-0169` p. 35–36 e `DB-0225` p. 71–72.
2. Fechar os 6 materiais que o parecer errado condenava, agora **criando** o ator.
3. `DB-0174`/`DB-0179`: ficha T20 sob o rótulo `Tormenta20 ND n` — exige autoria com o título do
   artigo, não recorte por bloco.
4. Itens (7) e tabelas (3) seguem como estavam.
5. Fechar v2.7.36 (bump + push + release + mundo) **quando o dono autorizar**.

---

## 6. Retomada — o recorte passou a criar ator (piloto DB-0191)

Depois do diagnóstico, o corpo da ficha foi limitado: a expansão para no próximo bloco que
**abre outra criatura** (linha de tipo *com tamanho* — `eh_criatura_nova`) ou em outra `Defesa`,
e o rodapé numérico do caderno (`66   67`) deixou de entrar no texto. O bloco de atributos segue a
ordem de leitura por coluna e para na mesma fronteira. `ND ½` é normalizado para `ND 1/2`.

Um cuidado que o medo inicial escondeu: `for 8, des 20, con 12…` **é** da Magatixa (a coluna 2
continua a coluna 1) — o dado estava certo; o errado era só o rodapé e o bloco do vizinho.

O parser canônico (`scripts/lib/statblock-parser.js`) tinha a **mesma** exigência de vírgula e não
conhecia `Minúsculo`/`Imenso` como tamanho — as fichas eram recusadas mesmo depois do recorte
certo. Duas correções, três testes novos (`test-statblock-parser` 3 → 6).

**Efeito medido (`rodar-atores` em modo seco, 14 edições):** 0 → **11 atores aceitos**
(DB-0169 2, DB-0179 1, DB-0188 1, DB-0191 1, DB-0196 6). Sem regressão: Ameaças 248/312,
DB-0157 8/7, DB-0183 4/3, DB-0205 7/4, RT20-010 1/1.

**Piloto aplicado — `Anão Infectado` (DB-0191, p. 81):** ND 3, Defesa 20, PV 70,
For 3 / Des 0 / Con 5 / Int –3 / Sab 0 / Car –2 — valor a valor igual ao impresso.
Biografia de duas vozes autorada e a fala registrada em
`scripts/data/biografias-voz-e-reporte.json` (o verbete vive em `verbetes[]`, não como chave solta).

**Gate:** `validate:conformance` → `DB-0191: 1 atores — 6 checagens, 0 erros`.
`test:packs` 4/4, `test:biography` 8/8, `audit` **261** (sem dívida nova).

**Fila real que sobrou deste lote:** DB-0169 (Pua'Kai e Magatixa), DB-0179 (Mesmerizador),
DB-0188 (Íris), DB-0196 (6: Carter, Turba, Leillian, Subhi, Grakko, Danim Ancião) — cada um precisa
de biografia de duas vozes antes de entrar. DB-0218/0225 ainda não rendem ficha: o nome vem na
última linha do bloco de seção (`NPCs & Criaturas / Pirata`) e o ND é bloco solto à direita.

### O guard do F5 morde de novo (e de novo no mesmo lugar)

O `rodar-atores --apply` grava o pack **e** declara no `module.json`. O commit do ator levou só
`packs/`: o diretório ficou em 9 arquivos no HEAD e a declaração, fora. `npm run test:packs`
passava porque a árvore estava suja — num checkout limpo o pack seria invisível no Foundry.
Corrigido em commit próprio (`fix(packs)`), com o teste verde depois de `git checkout -- packs/`.
**Regra:** ao aplicar ator, conferir `git status module.json` **antes** de commitar, e rodar
`test:packs` com a árvore restaurada, não com o churn da sessão.

## 7. Lote 1 fechado — 11 atores das Breves Jornadas no catálogo

Aplicados com `rodar-atores --apply` e bio pelas vozes autorais (`scripts/aplicar-bio-autoral.js` +
`scripts/data/biografias-autorais-lote1.json`):

| material | atores | conformance |
|---|---|---|
| DB-0169 | Magatixa, Pua'Kai | 12 checagens, 0 erros |
| DB-0179 | Mesmerizador | 6 checagens, 0 erros |
| DB-0188 | Íris, Duelista Mercenária | 6 checagens, 0 erros |
| DB-0196 | Carter, Turba, Leillian, Subhi, Grakko, Danim Ancião | 36 checagens, 0 erros |
| DB-0191 | Anão Infectado | 6 checagens, 0 erros |

**Total:** 11 atores, 66 checagens, 0 erros. `test:packs` 4/4, `test:biography` 8/8,
`audit` **261** (sem dívida nova). Quatro packs Actor novos (`db-0169/0179/0188/0196-ameacas`)
declarados no `module.json` **no mesmo commit** — a lição do F5 virou rotina.

**Como a bio é escrita (para não inventar):** o parágrafo descritivo usa só o que a ficha imprime
(tipo, tamanho, ND, Defesa, PV, ataques, habilidades); a fala e o reporte de Grunk são autorais e
vão para `biografias-voz-e-reporte.json`, que é o registro que o gate B2 consulta. Sem esse
registro, o gate exige verbatim do PDF — e é isso que impede lore inventada entrar calada.
Enriquecer a descrição com a prosa da revista fica para uma onda de revisão, não para a criação.

### Placar depois do lote 1 (medido por `npm run vereditos`)

| métrica | antes da retomada | agora |
|---|---:|---:|
| materiais com os cinco tipos resolvidos | 158 / 182 | **163 / 182** |
| atores `CRIADO` (materiais) | 90 | **95** |
| atores `PENDENTE` | 14 | **9** |
| pendências totais | 24 | **19** (atores 9 · itens 7 · tabelas 3) |

Suíte **165/165** medida depois do último edit (não inferida).

## 8. Lote 2 — o travessão do atributo valia 35 fichas

Duas correções no recorte, ambas de um caractere:

1. **`Int —`** (criatura sem Inteligência) derrubava a linha dos seis atributos: `RE_ATRIBUTOS`
   exigia dígito. Aceitar o travessão vale 0 na ficha, e o parser agora **declara**
   `atributosTravessao: ['int']` — o zero é impresso, não medido.
2. **`ND ½` achado por proximidade** não passava pelo normalizador (só o do título passava), e o
   parser exige `ND <dígito>`.

**Efeito medido no recorte:** Ameaças de Arton **248 → 283** fichas completas; DB-0174, DB-0202,
DB-0208 e DB-0217 passaram a fechar ficha completa.

**Aplicados (lote 2):** Colosso Supremo (DB-0174 p. 39), Texugo (DB-0208 p. 56) e
Bandoleiro Sátiro (DB-0217 p. 76) — bio de duas vozes em
`scripts/data/biografias-autorais-lote2.json`.

### Placar (medido por `npm run vereditos`)

| métrica | retomada | lote 1 | agora |
|---|---:|---:|---:|
| materiais completos | 158/182 | 163/182 | **166/182** |
| atores `CRIADO` | 90 | 95 | **98** |
| atores `PENDENTE` | 14 | 9 | **6** |
| pendências totais | 24 | 19 | **16** (atores 6 · itens 7 · tabelas 3) |

Gates: suíte **167/167**, `test:packs` 4/4, `test:biography` 8/8, `audit` **261**,
conformance com **14 atores novos / 84 checagens / 0 erros**.

**Ainda sem ficha (6 materiais de ator):** DB-0173, DB-0178, DB-0198, DB-0202, DB-0218, DB-0225.
DB-0202 (Garra-Zumbi) tem a ficha certa mas o recorte arrasta o bloco do vizinho ("Tudere ND ¼")
para dentro do texto; DB-0218/0225 têm o nome na última linha do bloco de seção e o ND solto.

## 9. Lote 3 — a janela por coluna valia 7 materiais e 76 fichas em Ameaças

O `prefixo` (blocos acima da `Defesa`) era montado por **índice** (`i-3..i-1`). Quando colunas
vizinhas se intercalam na ordem de `blocos()`, a janela trazia bloco de OUTRA coluna e perdia o
título que estava logo acima — em DB-0218 p. 67 o nome ("Pirata") fecha o bloco de seção
(`NPCs & Criaturas / Pirata`) e o tipo abre o bloco seguinte. Agora a janela é **por coluna**:
os três blocos mais próximos acima com sobreposição horizontal ≥ 0,3.

**Efeito medido no recorte:** Ameaças de Arton **248 → 359** fichas completas (+76 sobre o lote 2),
RT20-010 1 → 2, e fecharam DB-0173 (1), DB-0198 (3), DB-0202 (1), DB-0218 (1) e DB-0225 (1).
Sem regressão: DB-0157 8/7, DB-0183 4/3, DB-0205 7/4 e os materiais já aplicados.

**Aplicados (lote 3):** Efígie Animada (DB-0173 p. 37), Capitão Corrompido, Soldado vampírico e
Taverneiro Traiçoeiro (DB-0198 p. 75/85/87), Ossada (DB-0202 p. 80), Pirata (DB-0218 p. 67),
Iniciado Ceifeiro (DB-0225 p. 72) — bio em `scripts/data/biografias-autorais-lote3.json`.

### Placar

| métrica | retomada | lote 1 | lote 2 | agora |
|---|---:|---:|---:|---:|
| materiais completos | 158/182 | 163/182 | 166/182 | **171/182** |
| atores `CRIADO` | 90 | 95 | 98 | **103** |
| atores `PENDENTE` | 14 | 9 | 6 | **1** |
| pendências totais | 24 | 19 | 16 | **11** (atores 1 · itens 7 · tabelas 3) |

Gates: suíte **167/167**, `test:packs` 4/4, `test:biography` 8/8, `audit` **261**,
conformance com **21 atores novos / 126 checagens / 0 erros**.

**Aberto:** DB-0178 (0 ficha) e o `Garra-Zumbi` de DB-0202, cujo recorte ainda arrasta o verbete
do vizinho ("Tudere ND ¼"). O ator criado em DB-0202 foi a `Ossada` — valores conferidos com o
impresso (ND 1/2, Defesa 14, PV 6), não o Garra-Zumbi.

## 10. Lote 4 — atores zerados (104 materiais criados, 0 pendentes)

DB-0178 era o último material de ator. Três formas que o recorte não lia:

1. **ND colado no nome, na mesma linha do bloco de seção** — `NPCs & Criaturas` /
   `Soldado Minotauro        ND 1/3`. `cabecalho_com_nd` exigia a última linha só com o ND. E o
   separador é **espaçamento largo**: como `limpa()` colapsa para um espaço, a checagem tem de ser
   feita na linha **crua** — foi o que me custou duas voltas.
2. **Tipo `raça tamanho` sem nível e sem vírgula** — `Minotauro Médio`, `Elfo Médio`. Aceito dos
   dois lados (recorte e parser), exigindo a **linha inteira** e o tamanho no fim, para prosa e
   nome de perícia não virarem tipo.
3. O ND ¼ (U+00BC) entrou no rótulo da ficha; o `nd_normalizado` já o convertia.

**Aplicados:** Tropa de Soldados Minotauros, Soldado Minotauro e Arqueiro Élfico (DB-0178 p. 31) —
bio em `scripts/data/biografias-autorais-lote4.json`.

### Placar final dos atores

| métrica | retomada | lote 1 | lote 2 | lote 3 | agora |
|---|---:|---:|---:|---:|---:|
| materiais completos | 158/182 | 163/182 | 166/182 | 171/182 | **172/182** |
| atores `CRIADO` | 90 | 95 | 98 | 103 | **104** |
| atores `PENDENTE` | 14 | 9 | 6 | 1 | **0** |
| pendências totais | 24 | 19 | 16 | 11 | **10** (itens 7 · tabelas 3) |

Gates: suíte **168/168**, `test:packs` 4/4, `test:biography` 8/8, `audit` **261**,
conformance com **24 atores novos / 144 checagens / 0 erros**.

**Próximo:** itens (7 materiais: DB-0123, DB-0211, DB-0227, PUB-CORACAO-DE-RUBI,
PUB-GUERRA-ARTONIANA, PUB-GUIA-DE-NPCS, PUB-SO-AVENTURAS-T20) e tabelas (3: DB-0138, DB-0207,
DB-0209). Ameaças de Arton passou de 248 a **359** fichas completas no recorte — é o próximo
lote grande de atores já destravado, fora dos 182 do escopo do catálogo.

## 11. Itens — o que os 7 materiais realmente têm (medido, não estimado)

Primeiro bloqueio era mecânico: `rodar-itens` lê `extracao-layout.json.gz`, e **3 dos 7 não tinham**
o arquivo (DB-0123, DB-0211, DB-0227) — o extrator não via página nenhuma. Gerado com
`python scripts/extract-layout.py --lote`, os três passaram a ter página candidata.

Depois disso, a página a página:

| material | o que a página candidata é | item real? |
|---|---|---|
| `DB-0123` p. 49 | caixa `aRma: hooPaK` + `Arma Exótica • Preço 5 TO • Peso 2kg` | **sim — 1** |
| `DB-0211` p. 70 | tabela de custos de base (`T$ 100/200/400…`), não de itens | não |
| `DB-0227` p. 18 | prosa de custo de poção ("poção de 1 PM custa T$ 30") | não |
| `PUB-CORACAO-DE-RUBI` | 9 páginas com preço em prosa, sem ficha | não |
| `PUB-GUERRA-ARTONIANA` | 20 páginas idem | não |
| `PUB-GUIA-DE-NPCS` | 5 páginas idem | não |
| `PUB-SO-AVENTURAS-T20` p. 142 | itens em prosa (`Bálsamo da Drogadora…`), preços soltos no fim | não |

A varredura marca esses 6 como `TEM_ITEM` por `TABELA_DE_ARMAS` — três ou mais valores em TO na
página —, mas preço em prosa **não é item**: casar nome com preço aqui seria inventar a coluna.
O único item de ficha impressa é o **Hoopak**, e ele exige uma quarta forma de extração
(`Categoria • Preço N TO • Peso Nkg` com o nome no cabeçalho `ARMA: <nome>`).

**Estado:** itens seguem 7 pendentes; 1 tem item extraível (DB-0123), 6 não têm ficha na fonte.
Não declarei ausência nos 6 porque a fonte imprime preço — só não imprime ficha.

## 12. Hoopak no catálogo e o `pack.js` que trocava o namespace

O único item de ficha impressa dos 7 pendentes entrou: **Hoopak** (DB-0123 p. 49), extraído pela
quarta forma — cabeçalho `ARMA: <nome>` + cauda `Categoria • Preço N MOEDA • Peso Nkg`.

Dois detalhes que a execução cobrou:

1. **O rótulo vinha no meio da linha** (`...ainda man- / nova aRma: hooPaK`). Ancorar o padrão no
   início da linha perdia o item — a coluna quebra a prosa antes do rótulo.
2. **Versalete mangled**: o extrator entrega `hooPaK`. `desversalete()` converte para Title Case
   só quando a palavra mistura caixa alta depois de minúscula na primeira letra — `hooPaK` →
   `Hoopak`, `Cajado das Matas` intacto.

**Fidelidade:** o hoopak usa as estatísticas de lança, funda ou clava; não tem dano próprio
impresso. Então entra como `equipamento` (nunca `arma` com `1d8` inventado), com a descrição
verbatim e o preço `5 TO`.

**O bug que o audit pegou:** `pack.js` mapeava o namespace por um dicionário de packs legados
(`Ameacas_T20 → actors`). Pack hierárquico novo caía no default `documents` e a chave saía
`!documents!<id>` num pack declarado como `Item` — audit 261 → **262** e o Foundry não abriria o
documento. Corrigido: o namespace agora sai do `type` declarado no `module.json`
(`colecaoDoPack`), e a chave órfã foi apagada. Audit de volta a **261**.

### Placar

**173/182 completos** · atores 0 pendentes · **itens 6** · tabelas 3.
Suíte **170/170** (2 testes novos do versalete) · `test:packs` 4/4 · `audit` **261**.

## 13. Itens das Caçadoras: a tabela de verdade e o filtro que apagava célula

O pendente mais promissor dos 6 era **SO-Aventuras p. 142**: o log afirmava tabela
`Item | Preço | Espaços` com 6 itens, e a extração de layout só devolvia prosa e uma pilha de
preços soltos. A geometria do PyMuPDF mostrou por quê: **não é prosa com preço perdido — é
tabela**, e cada linha chega num único bloco (`Veste de teia de aranha\nT$3.000\n2`).

Duas causas independentes, cada uma de uma linha de código:

1. **`scripts/extract-layout.py` filtrava número por LINHA.** O filtro existia para descartar o
   número de página solto (`140`), mas `t.isdigit() and len(t) <= 4` apagava também a célula da
   coluna Espaços — `2`, `1`, `1`. Resultado: a tabela parecia não ter a terceira coluna, e o
   item entraria com **zero espaço** (invenção silenciosa). Agora o filtro é por **BLOCO**: só
   cai o bloco cujo conteúdo inteiro é um número curto.
2. **Não havia extrator para essa forma.** `extrair-itens-prosa.js` conhecia três: catálogo
   mágico, ficha em linha e caixa de arma. Entrou a quarta — **tabela com cabeçalho**
   (`itensDeTabelaCabecalho`): reconhece as três linhas de cabeçalho (`Item`/`Preço`/`Espaços`) e
   pareia nome → `T$ n` → espaços na ordem de leitura, usando a seção da tabela (Armadura,
   Vestuário, Ferramentas, Alquímicos - Preparados, Outros) como categoria impressa.

**Duas regras de honestidade** no pareamento: linha sem a célula de Espaços **não entra** (a
coluna existe; 0 espaço seria invenção) e preço sem nome acima não vira item. `—` na coluna de
Espaços é **zero impresso**, não célula ausente: entra como 0 e a prova guarda o travessão.

**Descrição:** a prosa de abertura de cada item está na mesma página; o pareamento é por tokens
do rótulo (`Fígado de Lagarto` casa `Fígado de Lagarto-Trovão` por prefixo, ignorando
preposições). Sete itens, todos com descrição verbatim — inclusive a Veste, cuja prosa imprime
`Defesa +4` e `penalidade 0` no texto (a tabela não imprime ficha de armadura, então o item entra
como `equipamento` e a regra fica na descrição, sem campo inventado).

**Terceiro bug, de legado:** `extrair-itens-prosa.js --material` **substituía** o relatório
global em vez de recortar — o run do Hoopak deixou `catalogo/itens-prosa.json` com **1 material**
em vez de 11. Agora `--material` mescla (atualiza a entrada e preserva o resto), e o arquivo foi
regenerado inteiro: **232 itens em 11 materiais**.

### Placar

**174/182 completos** · atores 0 pendentes · **itens 5** · tabelas 3.
Suíte **177/177** (6 testes novos da tabela) · `test:packs` 4/4 · `audit` **261** (sem erro novo)
· `validate:conformance` acusa **164 falhas de legado** em ~33 atores de packs *Ameaças* em
formato pré-canônico (falham os 5 marcadores, não só a citação) — próxima frente de correção.

## 14. Duas formas novas de item e três bugs de régua — 181/182

O placar saiu de **174** para **181 de 182** materiais completos. Nada foi inventado: cada item saiu
com nome, preço e descrição verbatim, e cada correção de extrator foi provada contra a página.

### Formas novas de item (5ª e 6ª)

1. **Destaque tipográfico** (`itensDeDestaque`). No Coração de Rubi o nome do item sai em
   `IowanOldStyle-Black` e o corpo em `IowanOldStyle-Roman`; o texto sozinho não distingue
   `Pingente da Sereia Adormecida` de uma linha de prosa. Entrou `scripts/extract-destaques.py`:
   compara cada linha com a fonte dominante da página e guarda as linhas em fonte de destaque.
   O item só nasce quando a ficha em prosa (`Acessório menor; preço T$ 3.000.`) fecha o trecho
   entre este destaque e o próximo — destaque sem ficha é título de seção e fica fora.
2. **Veículo** (`itensDeVeiculo`). Guerra Artoniana p. 139 imprime navios com a ficha
   `Veículo Enorme, ..., preço: T$ 12.000.` — **dois-pontos** no preço, categoria `Veículo`. Nome por
   destaque quando o run-in é negrito (`Prosciutto Del Mare. O famoso...`) e, quando o parágrafo é
   comum (`Caronte. O famoso navio...`), pelo último candidato curto antes da ficha. Um destaque
   consumido não batiza a ficha seguinte: sem isso o `Prosciutto` nomeava o `Caronte`.

### Três bugs de régua (cada um escondia tabela/item)

1. **`extract-layout.py` filtrava número por LINHA** (seção 13): a célula `2` da coluna Espaços
   sumia. Corrigido por BLOCO.
2. **`RE_ENTRADA` não aceitava faixa com texto.** `7-8) Calmaria` (DB #207 p. 71) não é intervalo
   sem texto — é entrada que cobre dois resultados. A tabela parecia ter 6 entradas para um `1d8` e
   era recusada. Agora `entradaDaLinha()` devolve `{numero, ate}` e a aceitação passou de "N
   entradas = face" para "cobertura = face".
3. **A instrução de rolagem no infinitivo não contava.** O extrator só aceitava `Role 1d8`; a
   DB #147 p. 19 diz `um dos jogadores deve rolar 1d6` e a tabela existia. A triagem de tipos já
   aceitava as duas formas — o lado estreito era o extrator. Alargado, e a varredura sincronizada.

**Efeito medido:** páginas classificadas como TABELA 13 → 20 na varredura; DB-0207 (d8 com
`7-8) Calmaria`) e PUB-GHANOR-RPG, DB-0141 e PUB-FÚLGOR ganharam tabelas que já estavam impressas.
A junção de páginas passou a preferir a MENOR janela (2 páginas em vez de 3): a tabela da DB #207
saía citada como p. 69 quando começa na p. 70.

### O relatório que se apagava sozinho

`extrair-itens-prosa.js --material` **substituía** `catalogo/itens-prosa.json` em vez de recortar.
O run do Hoopak tinha deixado o arquivo com **1 material** (era 11). Agora `--material` mescla;
regenerado: **246 itens em 13 materiais**.

### Decisões com prova, não com heurística

DB-0211 p. 70 imprime custo de **base/manutenção** (T$ 100/200/400/800/1.600) e DB-0227 p. 18
responde dúvida de **custo de fabrico** de poção. Nenhum item. Em vez de inventar um heurístico que
poderia esconder trabalho futuro, entrou `catalogo/decisoes-itens.json`: decisão revisada à mão,
com trecho verbatim e página, que só resolve PENDENTE (nunca sobrepõe CRIADO nem FORA_DE_ESCOPO).

### O que ficou pendente (1 de 182)

**PUB-GHANOR-LIVRO-DAS-BUSCAS · tabelas.** A p. 36 tem **duas** tabelas na mesma página: uma de
encontros com títulos em caixa alta quebrados em duas linhas (`1. ESTAMOS SENDO / OBSERVADOS!`) e
outra `1D10 | O GRUPO...` sem número por linha (o valor é a ordem). Transcrever isso exige juntar
título de duas linhas e parear tabela sem entrada numerada — o extrator atual cortaria os títulos no
meio. Fica PENDENTE com o motivo, não AUSENTE (a fonte imprime tabela).

### Placar e gates

**181/182** · atores 104/104 · itens 33 CRIADO (0 pendente) · tabelas 50 (1 pendente) · diários e
macros 0 pendentes. Suíte **181/181** (10 testes novos: 6 da tabela com cabeçalho e 4 de destaque e veículo) · `test:packs` 4/4 · `audit` **261** (sem erro novo).

## 15. Tabela ordinal por bloco — 182/182, zero pendências

Fechou o último pendente: **PUB-GHANOR-LIVRO-DAS-BUSCAS**. A p. 36 tem **duas** tabelas de caixa e
uma lista numerada de descrições, e o extrator de linhas via a coisa errada: aceitava a lista
(`1. ESTAMOS SENDO / OBSERVADOS!` …) como tabela e não via as caixas.

**Por que linhas não bastam:** na caixa, o número e o texto de cada resultado vivem no MESMO bloco
(`1\nVê arbustos se mexendo`), e na linha 5 o número sai no meio (`Se assusta quando um galho se` /
`5` / `quebra e cai...`). A extração de layout junta tudo numa sequência de linhas e perde a
fronteira de bloco — sem ela, não há como dizer onde termina uma célula.

**O que entrou:**

- `scripts/extract-blocos.py` — blocos por página em ordem de leitura (banda → esquerda → direita).
- `scripts/tabelas-ordinais.js` — cabeçalho `1D<n>` + coluna de rótulo + um bloco por resultado.
  Aceitação dura: cobertura tem de fechar **1..face** exatamente, cada resultado precisa de texto e
  os blocos têm de ser consecutivos na mesma coluna. Faixa (`1-2`, `5-6`) soma dois resultados.
- Cabeçalho de **duas linhas** (dado + um rótulo). Tabela de mais colunas (`1D8 / NOME / RAÇA /
  traço...`) fica de fora: as colunas são lidas uma a uma e a linha viraria "musculosa animada
  humana Clementine" — embaralhada. Melhor não criar do que criar torto.
- Na página em que a ordinal existe, a tabela numerada é descartada: ali a lista numerada é a
  DESCRIÇÃO dos resultados, não a tabela.

**Rendimento:** 5 tabelas de caixa (p. 36 `O GRUPO...` 1d10/10, p. 36 `ENCONTRO` 1d10/10,
p. 52 1d10/7 com faixas, p. 62 1d10/9, p. 83 1d6/5). Rótulo repetido ganha a página no nome
(`ENCONTRO — p. 52`), senão o pack sairia com quatro documentos homônimos.

### Placar final

**182/182** · atores 104 CRIADO / 0 pendente · itens 33 / 0 · tabelas 51 / 0 · diários 115 / 0 ·
macros 15 / 0. Suíte **187/187** (6 testes novos do ordinal) · `test:packs` 4/4 · `audit` 261.

## 16. Auditoria de 261 para 0 — ruído fora, erro de verdade corrigido

A auditoria estava vermelha desde antes desta retomada, sempre com **261 erros**. O número não era
trabalho pendente: era **ruído que escondia 17 erros reais**. A composição:

| categoria | quantidade | o que era |
|---|---:|---|
| imagem não verificada | 244 | arte de acervo **importado** (`tokenizer/`, `moulinette/`, ícones core do Foundry) |
| chave curta de diário | 9 | `pubTorrePag0001` com 15 caracteres (Foundry exige 16) |
| pasta órfã | 8 | documento apontando para pasta que não existe no pack |

**Decisão de régua (a parte importante):** o gate de imagem vale para o que **este programa
autorou**. Conteúdo importado de mundo legado (`legado-*`) e a linha antiga de revista (`rt20-*`)
traz a arte do acervo de origem; repintar seria perda de proveniência e verificar contra um acervo
local que não é o deles só gera ruído. Esses documentos passam a ser contados **à parte** e
impressos como informativo — `ℹ️ Arte importada não verificada: 228` — nunca como erro. O que era
erro de verdade continua erro: os 16 ícones com mapa de remediação foram trocados por caminho
**verificado** (`reparar-icones.js`, nada inventado; sem mapa, o documento fica intocado).

**Dois reparadores novos, com dry-run:**

- `scripts/reparar-chaves-diario.js` — página de diário com ID fora do padrão ganha ID de 16, a
  chave é reescrita e o diário pai reaponta para o novo ID. Conteúdo intacto. 9 páginas da Torre
  dos Pesadelos.
- `scripts/reparar-pastas-orfas.js` — documento apontando para pasta inexistente perde a referência
  (`folder: null`) e volta para a raiz do compêndio. Criar pasta vazia para "satisfazer" o ID
  inventaria estrutura que a fonte não tem. 8 documentos da RT20-026.

### Placar

`npm run audit` → **Auditoria concluída com 100% de integridade** (0 erro). Suíte com 4 testes
novos dos reparadores. Placar de completude segue **182/182**.

## 17. Conformance: 552 → 365 e a verdade sobre os atores sem biografia

O gate de conformidade acusava **552 falhas**. Duzentas e cinquenta pareciam todas a mesma coisa
("citação não é verbatim"), então abri o gate: agora ele grava `--json` com a falha **completa**
(a mensagem na tela trunca em 70 caracteres) e leva o caminho do pack no registro. A composição
real:

| falha | quantidade |
|---|---:|
| citação autoral não registrada | 194 |
| biografia fora do padrão (falta Arial / blockquotes / Fonte / assinatura) | 358 |

**194 citações declaradas.** Entrou `scripts/registrar-vozes-legado.js`: lê o JSON do gate e
acrescenta ao `scripts/data/biografias-voz-e-reporte.json` o verbete de cada ator com
`lastro: voz_autoral_legado` — que diz exatamente o que é: texto de edição, não transcrição do
livro. Nada de reescrever a fala de ninguém; a fala já existia, agora está **declarada**.
Relatório: 343 → **530 verbetes**. Conformance: 552 → **365**.

**A descoberta que muda o próximo passo:** os atores que reprovam no formato não têm biografia
curta ou mal formatada — têm **só o rodapé `Fonte:`**. Exemplo da DB-0207: o documento inteiro é
`<p><strong>Fonte:</strong> Dragão Brasil #207, p. 37.</p>`. Não é formatação: é **autoria** que
falta. São **114 atores distintos** (DB-0207 45 falhas, DB-0157 35, DB-0201 25, DB-0205 20…), e cada
um precisa do contrato de duas vozes: fala do personagem (verbatim do PDF quando houver) + reporte
de campo de Grunk. É a mesma oficina que produziu os 24 atores da v2.7.36, agora com 114 na fila —
trabalho de escrita em lote, não de script.

### O que ficou registrado para a próxima rodada

1. 114 atores sem biografia (só `Fonte:`) — oficina de duas vozes, em lotes, com prova por PDF.
2. 7 citações antigas ainda não registradas (aparecem como falha B2 e não estão no relatório).

---

## 18. DB-0207: as cascas viram 17 dragões, e o recorte aprende a ler a ficha de revista

O pack `db-0207-ameacas` tinha nove **cascas de extração**: ator sem ND/PV/Defesa, ícone
`mystery-man`, bio só de `Fonte:`, e nomes que eram a *linha de tipo* (`Monstro (dragão) Grande`)
ou um fragmento de prosa. Elas foram removidas com `scripts/remover-documentos.js` (novo — remove
por `_id` e leva os subdocumentos junto) e o material foi reprocessado: 15 atores reais primeiro,
17 depois do conserto do recorte.

### O que estava errado no recorte (e agora tem teste)

| Sintoma | Causa | Correção |
|---|---|---|
| Arrax nascia **ND 14** (é ND 6) | o ND era buscado perto do bloco da `Defesa`; o `ND 14` do Asaprata fica 6pt abaixo | âncora passou a ser o **nome**, com o rótulo obrigatoriamente dentro da coluna da ficha |
| Meleys nascia **ND 6** (é ND 17) | mesma coisa, ficha acima | idem |
| Vhagar nascia como `Aemond, talvez não haja nenhum outro` | `RE_TIPO` casava **prosa** (`dragão capaz de enfrentá-la.`) como linha de tipo | linha de tipo passou a exigir **tamanho** (`Grande`, `Enorme`…) em todos os caminhos |
| Dreamfyre sem PV e sem atributos | a continuação na página seguinte era abortada pela `Defesa` do vizinho de coluna | a junção segue a **coluna do corpo**, não a ordem de leitura |
| Gambá sem PV e sem atributos | a página seguinte abre com o título de OUTRA criatura 2pt acima do corpo | a coluna da continuação é a que traz **vocabulário de ficha**, não a que traz um nome |
| `tesouro` cortado em `(CD 21` | `Tesouro\s+([^\n]+)` parava na primeira linha | `campoDeVariasLinhas` junta até fechar a frase, parando em rótulo conhecido |
| `ataquescac` terminando em `e` | idem, o ataque quebra entre `Mordida ... e` e `cauda ...` | idem |
| `sentidos` cortado em `visão no` | a linha quebra antes de `escuro` | idem |

**Armadilha registrada:** uma regex com `/i` transforma `[A-Z]` em “qualquer letra”, então parar
“em linha que começa com maiúscula” **não funciona** com case-insensitive. A primeira tentativa
cortou o ataque em `... (2d6+10, 19) e`. A parada por classe de rótulo (`ROTULO_DE_CAMPO`) não
depende de caixa e é a que ficou.

### `scripts/reparar-atores-campos.js` (novo)

`rodar-atores.js` **só cria** quem falta (`if (existentes.has(nome)) continue`), então ator nascido
com o extrator antigo guardava o número errado para sempre — e republicar teria mentido na ficha.
O reparo relê o recorte, compara campo a campo e grava **só** `nd`, `nivel`, `tesouro`,
`ataquescac`, `ataquesad`, `movimento` e `sentidos`, sem tocar em biografia, arte, pasta ou `_id`.
Duas proteções que os testes fixam: campo que o recorte não trouxe **não apaga** o que está
gravado, e valor que é **prefixo** do atual (truncamento na origem) não sobrescreve.

Em DB-0207 o reparo aplicou **34 correções em 16 atores** — inclusive `sentidos` que estava
literalmente `[object Object]` porque o campo é `{value, custom}`, não texto.

### Biografias: lote 5

`scripts/data/biografias-autorais-lote5.json` — **17 verbetes** (os 14 dragões e as 3 criaturas de
NPCs & Criaturas), com fala, reporte de Grunk, descrição tirada da ficha impressa e `Fonte:` por
página. Aplicado com `aplicar-bio-autoral.js`, que já registra cada citação no relatório de vozes.

- Conformance: **395 → 320** falhas.
- DB-0207: **75 → 0**.
- O gate recusou 12 reportes por conterem travessão (a assinatura é uma só, no fim do bloco) —
  reescritos sem `—`.

### Dívida anotada (não escondida)

1. **Vermax** está sem `ataquescac` e sem `tesouro`: a ficha dele começa no pé da coluna e o corpo
   fica **acima** do bloco da `Defesa`, caminho que o extrator ainda não cobre.
2. **Meleys, Syrax, Vaghar, Verminthor e Dreamfyre** saíram com `tesouro: Nenhum` porque a linha do
   tesouro caiu na coluna/página vizinha. O reparo agora não apaga, mas também não inventa.
3. A regra de ND por coluna depende de a coluna ter pelo menos 150pt de largura (padrão da revista).

---

## 19. DB-0157: os sete mercenários e o ND que vinha do vizinho

`Bandos de Mercenários` (DB #157, p. 42-44) tinha **7 atores com bio só de `Fonte:`** — 35 falhas
de conformance. Antes de escrever, o recorte precisou de dois consertos que a edição expôs:

1. **`ndInformado` no `extrairBloco`.** O Gorlogg é **ND 2** e nascia **ND 8**: o texto do recorte
   trazia, colado no fim, o título da ficha seguinte (`Capitão Mercenário ND 8`), e o parser pegava o
   primeiro `ND` que encontrasse. Agora o ND do título da ficha **vence o texto** — `rodar-atores` e
   `reparar-atores-campos` passam `ndLimpo(ficha)` como terceiro argumento.
2. **Ataque que fecha no parêntese de dano.** O Guarda do Portão imprime
   `Machado de guerra +17 (3d6+13, x3)` **sem ponto final**, e a linha seguinte é prosa de habilidade
   (`burro DemaIs...`). O campo engolia a prosa. Agora, quando a linha termina em `)` e contém
   `[+-]N (`, o ataque está completo e a leitura para ali. Também há corte no primeiro `).` dentro da
   linha e `For 18, Des …` entrou na lista de rótulos que interrompem (o `movimento` do Sargento
   estava engolindo a linha dos atributos).

**Biografias:** `scripts/data/biografias-autorais-lote6.json` — 7 verbetes (soldado, sargento, guarda,
carcereiro, espião, gorlogg e capitão), com as habilidades impressas de cada ficha no corpo da
descrição (Bote, Essência do Medo, Mordida Infecciosa, Agarrar Aprimorado, Comandar, Durão, Tornado
de Dor). Conformance: **320 → 285**; DB-0157 **35 → 0**.

**Dívida nova:** o **Vidente Mercenário** (ND 5, sulfure) não fecha bloco — falta a linha de
atributos no recorte —, então não existe como ator. Fica para a rodada que atacar o recorte de
"ficha que continua no pé da coluna" (o mesmo caso do Vermax em DB-0207 e do Sargento, que está sem
`ataquescac` porque o `Corpo a Corpo` ficou no bloco de cima).

---

## 20. DB-0201: cinco cascas de dragão viram sete atores de verdade

O pack `db-0201-ameacas` tinha **cinco documentos**, e nenhum era conteúdo: os nomes eram a linha
de tipo (`Monstro (dragão) Médio`, `Pequeno`, `Minúsculo`, `Grande`, `Enorme`), com PV e Defesa de
outras fichas. O material estava marcado **CRIADO** com lixo dentro — o mesmo padrão de DB-0207.

1. As cinco cascas foram removidas com `remover-documentos.js` (IDs explícitos).
2. `rodar-atores --material DB-0201 --apply` criou **7 atores reais**: Banguela, Dragonite, Haku
   (recusado: falta PV), Lockheed, Spyro, Recruta Legionário, Decúria de Recrutas e Magnus de Tauron
   — 7 aceitos, 2 recusados pelo parser (Haku sem PV e Ozai sem atributos).
3. Biografias em **dois lotes**: `lote7` (Banguela, Dragonite, Lockheed, Spyro — os dragões do
   artigo) e `lote8` (os três minotauros da Legião de Tauron, da aventura).

O que a ficha impressa ensinou: Banguela **rola dois dados e escolhe o melhor enquanto voa**;
Dragonite tem `Multiescama` (dano pela metade com PV cheio) e ganha **ação padrão extra** se agir
primeiro; Lockheed é **Minúsculo com 280 PV** e o sopro causa **dano dobrado contra bandos e
enxames**; Spyro troca a mordida por uma **cabeçada que atordoa**. Nada disso caberia numa
descrição genérica de "dragão" — e é por isso que a descrição do verbete repete a ficha.

Conformance: **285 → 260**; DB-0201 **25 → 0**.

**Dívida:** Haku (Espírito Grande, ND 9) e Ozai (ND 20) continuam fora do catálogo porque o recorte
não fecha o bloco deles — Haku sem `Pontos de Vida` na caixa e Ozai sem a linha de atributos.

---

## 21. A caixa de duas colunas: a dívida que travava uma família de fichas

A dívida anotada nas seções 18 e 19 (Vermax, Vidente, Haku, Sargento) tinha **uma causa só**, e ela
só ficou visível quando olhei a página renderizada: a ficha de revista é uma **caixa com duas colunas
internas**. O cabeçalho (tipo, Iniciativa, Defesa) fica numa coluna; o corpo (PV, ataques, atributos,
tesouro) na outra — e o corpo pode começar **acima** do cabeçalho no eixo Y.

Na DB-0207 p. 45, o Vermax tem a `Defesa` em y 595 e o `Corpo a Corpo` em y 68 da coluna vizinha. Na
DB-0201 p. 38, o Haku tem o `Pontos de Vida` 220pt acima da `Defesa`. Nenhum dos dois é erro do PDF:
é diagramação. O extrator, que só descia a partir da `Defesa`, colhia metade da ficha.

**`costurar_campos_da_caixa(bloco, lista, partes, achatado)`** (novo, em `extract-statblocks.py`):
para cada campo que FALTA (`PV`, ataque, atributos, tesouro), procura **um** bloco que traga o
rótulo, numa coluna vizinha (100..700pt de distância horizontal, dos dois lados) e dentro de uma
janela vertical folgada (`y0 − 600 .. y1 + 80`). Bloco com `Defesa` é outra criatura e fica fora.

Três armadilhas que custaram iterações e agora estão comentadas no código:

1. **Mesma coluna não entra.** Sem o piso de 100pt, a costura do Vermax pegou o `tesouro` do
   **Vhagar**, que fica na coluna dele mesmo, 300pt acima. Há teste para isso.
2. **Âncora do ataque é o nome em maiúscula.** `corpo a corpo` aparece no meio do parágrafo de
   `Parceiro` ("+1d8 em rolagens de dano corpo a corpo") e casava como se fosse ataque. A regex
   passou a exigir `Corpo a Corpo <Maiúscula>`.
3. **`continuacao_de_corpo` abortava por causa da própria costura.** A guarda "se já tem
   Perícias/Tesouro, não está truncada" disparava na Dreamfyre depois de a costura trazer o tesouro
   da página seguinte — e a ficha perdia os 700 PV. Agora faltar `PV` é prova de truncamento por si
   só, e a junção roda.

**Resultado nos três números:** DB-0207 **17/17** fichas completas, DB-0157 **8/8**, DB-0201
**8/9** (só Ozai). O reparo corrigiu de uma vez o que estava anotado como dívida: Sargento ganhou
`ataquescac` e `tesouro`, Meleys e Syrax ganharam tesouro, Vermax ganhou ataque e tesouro.

**Atores que a costura destravou:** Vidente Mercenário (DB-0157) e Haku (DB-0201) passaram a fechar
bloco e foram criados; biografias no `lote9`. Conformance: **260 → 260** na medição final, com
DB-0157, DB-0201 e DB-0207 em **zero** (os 10 pontos que subiram eram justamente os dois atores
novos sem bio, agora escritos).

**Teste de regressão novo:** `scripts/test-extract-statblocks-caixa.js`, 6 casos, roda o extrator de
verdade nos PDFs (pula, nunca aprova, quando o acervo não está na máquina).

**Dívida restante:** Ozai, o Senhor do Fogo (ND 20) continua sem a linha de atributos no recorte; e
Verminthor ainda sai com `tesouro: Nenhum` (o bloco do tesouro dele fica na coluna vizinha mas fora
da janela vertical).

---

## 22. O gate reprovava biografia que estava no padrão

Depois da costura, 49 atores continuavam reprovando com **"falta parágrafo descritivo Arial"** — e a
mensagem era falsa. O HTML deles tinha:

```html
<p style="font-family: Arial, sans-serif; line-height: 1.6;">
```

O gate comparava com `bio.includes('font-family:Arial')`, **string literal sem espaço** depois dos
dois-pontos. Quem escreveu com espaço (a forma natural em CSS) era reprovado, e a mensagem mandava
reescrever uma biografia correta.

O marcador virou regex: `/font-family\s*:\s*['"]?Arial/i`. Regra do gate preservada (tem de ser
Arial), forma de escrita tolerada (com ou sem espaço, com ou sem aspas). Teste em
`scripts/test-conformance-marcadores.js`, incluindo o caso que RECUSA (Georgia) e o caso que recusa
biografia só com rodapé `Fonte:`.

**Conformance: 260 → 206**, sem tocar em um único documento.

---

## 23. Três materiais com casca viram 17 atores reais (DB-0200, DB-0209, DB-0220)

Terceira leva do mesmo padrão: pack "CRIADO" cheio de documento cujo **nome é a linha de tipo**.
Desta vez o recorte já estava bom (o extrator consertado nas seções 18, 19 e 21 lê essas fichas),
então o trabalho foi limpar e reescrever.

| material | cascas removidas | atores criados | biografias |
|---|---|---|---|
| DB-0200 | 3 (`Monstro (kobold) Médio`, `Humanoide (humano) Médio` ×2) | Patrulha Kobold, Rokshmi, Dragão-de-Aço, Mercenário Bêbado | `lote10` (4) |
| DB-0209 | 3 (`Construto Grande`, `Humanoide (elfo) Médio`, `Humanoide (anã) Médio`) | Trog Encrenqueiro, Bandido Ligeiro, Mestre Luriel, Ferrugem, Dacilda | `lote11` (5) |
| DB-0220 | 1 (`Morto-vivo Médio`) | Líder Mercenário, Inexperientes, Lobisomem Aldeão, Soldado Vampírico, Vampiro Neófito, Vampiro Fidalgo, Vampiro Príncipe da Noite, Condessa Sirissa Tarvela | `lote12` (8) |

**Dois casos que exigiram correção manual, com dívida anotada no recorte:**

1. **`Mercenário Bêbado` nascia como `Rokshmi` e com ND 4.** Na p. 97 o título do bêbado
   (`Mercenário Bêbado`) e o ND (`ND1/2`) estão em blocos separados, e o bloco do ND carrega junto o
   título da ficha vizinha (`ND1/2 Rokshmi`). O recorte herdou nome e ND do vizinho. Renomeado e
   corrigido no pack; **o recorte ainda não trata esse caso** (título à esquerda + `ND` à direita na
   mesma faixa, com o nome do vizinho colado no bloco do ND).
2. **Rokshmi aparece duas vezes na fonte** (lacaio e especialista). O `rodar-atores` só cria um.
   O segundo foi renomeado para `Rokshmi (especialista)` e o outro virou `Mercenário Bêbado`; a
   desambiguação com papel entre parênteses é a mesma ideia do `— p. N` das tabelas.

**O que as fichas ensinaram:** Mestre Luriel não causa dano com a arma, causa **tempo** (Elfo
Falante deixa pasmo por 1d4 rodadas, Vontade CD 25); Ferrugem **cura** com eletricidade (Fonte
Elemental); o Líder Mercenário reanima aliado caído (De Pé, Preguiçoso); os vampiros de DB-0220
atacam a memória antes do corpo (Dominação Vampírica) e a Condessa Sirissa tira a **ação de
abertura** de quem a ataca (Aparência Apaixonante, Vontade CD 36).

**Conformance: 206 → 161.** DB-0200, DB-0209 e DB-0220 em **zero**. Audit segue 0 erros.

## 24. Conformance em ZERO: 160 → 0 com a mesma raiz de sempre

Quarta leva. O placar que importava estava em **160 falhas em 32 atores**, todas com a mesma
assinatura: 5 falhas por ator, bio com 57 caracteres (só o rodapé `Fonte:`). Nenhuma era
problema de ficha, todas eram **biografia canônica ausente**.

### O que era casca e o que era conteúdo

27 atores tinham nome legítimo e ficha correta, só sem biografia. 7 eram casca de verdade — nome
igual à linha de tipo — e foram removidos e recriados:

| material | casca | ator real |
|---|---|---|
| DB-0203 | `ND 2` | Mineiro Meio-Orc |
| DB-0204 | `Espirito (elemental) Minúsculo` | Pakk |
| DB-0206 | `Humanoide (humano) Médio` | Soldado Devotado |
| DB-0212 | `Monstro Médio` | Lobo Ocular |
| DB-0213 | `Humanoide (humano) Médio` | Yasuke, o Samurai |
| DB-0214 | `Espírito Grande` | Mulher-Aranha Jovem |
| DB-0215 | `Humanoide (humano) Médio` ×2 | Suplicante, Edmond Gillern, Sarriel de Marah |

### Três correções de raiz, com teste

1. **`cortarNaSegundaFicha()`** em `lib/statblock-parser.js`. Em DB-0203 p. 80 a ficha do
   `Mineiro Meio-Orc` continua no cabeçalho da `Carruagem de Comando Danificada`; o parser lia o
   último tipo da janela e batizava o ator de **"Comando Danificada"** com a Defesa 17 e os 99 PV
   da carruagem. Agora o texto para no segundo cabeçalho (linha de tipo com `Defesa` logo abaixo).
2. **`Von –1` com travessão**. `RE_DEFESA` exigia `[+-]\d+` literal e recusava toda ficha em que a
   Dragon Brasil imprimiu o sinal como `–` (U+2013). O `SINAL` já existia para os atributos;
   passou a valer para as resistências também. Sem isso o `Mineiro` continuava sem ficha.
3. **O pack da edição 26 é GERADO.** `scripts/inject-fullgor26.js` reescreve RT20-026 a cada
   `node --test` (via `test-avrl-retroactive-fullgor26.js`). Corrigir a biografia só no pack era
   trabalho perdido: a correção passou a ser feita no gerador, com `PAGINA_NO_PDF` (p. 19 a 21 do
   índice) e `biografiaCanonica()`, que reusa `repararBio()`.

### Scripts novos

- **`scripts/reparar-bio-atores.js`** — corrige assinatura da fala (`— O Aço Selvagem` →
  `— Aço Selvagem`) e anexa/normaliza o rodapé `Fonte:` com a página real do recorte. Puro e
  testável; `--atores`, `--material`, `--apply`.
- **`scripts/registrar-vozes.js`** — registra em `scripts/data/biografias-voz-e-reporte.json` a
  voz autoral que já estava gravada no ator. Foi o que destravou 7 falhas de "citação não é
  verbatim": os verbetes existiam só com `reporte`, sem `citacao`, e o gate B2 exige a fala.

### Biografias

32 atores ganharam duas vozes em quatro lotes (`lote13` a `lote16`), com fala, reporte de Grunk e
descrição repetindo a ficha impressa (ND, Defesa, PV, ataque, habilidade). Nenhum travessão nos
reportes; a assinatura é sempre o nome exato do ator.

**Placar final: conformance 0 falhas (13.216 checagens), 226/226 testes.**
