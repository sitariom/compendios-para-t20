# Proposal: Resistência de Magia Canônica e Citações Ancoradas na Fonte

## Why

A entrega **v2.4.2** corrigiu a classificação das magias e introduziu as biografias canônicas em `PUB-GHANOR-SO-AVENTURAS`, mas a revisão do ator **Zort-Wert** expôs dois defeitos que os gates novos não cobriam — e que também existiam em publicações anteriores:

1. **Campo de CD da magia com valor errado.** `scripts/create-entry.js` (`buildSpellItem`) **inferia** `system.resistencia.atributo` a partir do texto da resistência (`Vontade`→`sab`, `Fortitude`→`con`, `Reflexos`→`des`) e preenchia `resistencia.pericia` com a perícia de resistência. No Tormenta20, `resistencia.atributo` é o **atributo de conjuração do lançador** (define a CD) e `resistencia.pericia` fica vazio; o valor da CD pertence ao ator (`system.attributes.cd`). Resultado no pack: *Amedrontar* com `atributo: sab`, *Crânio Voador* e *Toque Vampírico* com `atributo: con`, `pericia: fort`, e o número da CD **repetido dentro da descrição/resistência** (`"Fortitude CD 24 reduz à metade"`) — inventado, porque os bullets do PDF não trazem CD.
2. **Citação de personagem que não parece personagem.** As 22 biografias de Ghanor atribuíam a segunda blockquote a **“Grunk Ferroforja, Goblin Escriba”** — persona que **não existe** n'*A Lenda de Ghanor* (a varredura do PDF não encontra “Grunk” nem “Ferroforja”) — e boa parte das citações era **paráfrase inventada**, não texto do livro. A mesma persona assinava biografias de `PUB-VOZ-DAS-MARES` (*Grunk Ferroforja, Goblin Repórter de Campo*) e de `PUB-COLECAO-ARTON-ENCARTES` (*Goblin Escriba*).

Causa raiz: o contrato de biografia em `actors-specification` exigia “field observer quote canonically featuring goblin chronicler Grunk Ferroforja” — escrito para as ameaças da Dragão Brasil — e foi aplicado a publicações onde o cronista não existe; e `buildCanonicalBiography` tinha `observadorAutor = 'Grunk Ferroforja'` como **default**, o que tornou a fabricação o caminho de menor esforço.

## What Changes

- **Convenção canônica de `system.resistencia` (magia)**: `pericia` sempre vazio; `atributo` = atributo de conjuração (`int`/`sab`/`car`, derivado de `tipo` quando não informado); `txt` = frase curta canônica do índice do sistema (`Vontade parcial`, `Fortitude reduz à metade`), **nunca** com o número da CD. `buildSpellItem` deixa de inferir atributo pelo nome da resistência.
- **CD vive no ator**: o número da CD sai do item. Quando o PDF traz a linha `Magias <nome> lança magias ... (CD nn`, o gate exige `attributes.cd >= nn`; quando não traz, o gate não opina — a CD da ficha também cobre habilidades do statblock (ex.: `Fortitude CD 13` do Lacedon) e segue auditada por `validate:fidelity`.
- **Citações ancoradas na fonte**: `buildCanonicalBiography` passa a **exigir** `observadorAutor` explícito (sem default de persona) e as biografias de Ghanor vão para `scripts/data/ghanor-biografias.json`, com texto **verbatim** do PDF e atribuição à publicação (`A Lenda de Ghanor — Só Aventuras, p. N`) ou à `Ficha canônica, p. N`.
- **Novo remediador genérico** `scripts/normalize-biographies-from-pdf.js` (`npm run biography:normalize`): reconstrói citações verbatim + linha de tipo do statblock + `attributes.cd` a partir do `extracao.json`, preservando o parágrafo descritivo; aplicado a `PUB-VOZ-DAS-MARES` (8) e `PUB-COLECAO-ARTON-ENCARTES` (4).
- **Gates novos** em `scripts/validate-spec-conformance.js`: Gate A2 (resistência canônica e ausência de CD em `txt`/descrição), Gate B2 (citação verbatim do PDF + atribuição com lastro no material), Gate C2 (`attributes.cd` confrontada com o PDF).
- **Specs atualizados**: `items-specification`, `actors-specification` e `audit-validation-remediation-loop`.

## Impact

- `PUB-GHANOR-SO-AVENTURAS`: 22 biografias reconstruídas, 8 magias com resistência canônica, 20 NPCs com `cd: 0`.
- `PUB-VOZ-DAS-MARES` (8 NPCs) e `PUB-COLECAO-ARTON-ENCARTES` (4 NPCs): biografias e CD remediadas.
- Gates: 647 checagens / 0 erros nas 5 publicações.
- Sem mudança de esquema do módulo; nenhum documento migra de pack.
