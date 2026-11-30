# Design: Migração do Legado #21–#24 para Packs Hierárquicos Canônicos

## 1. Inventário do legado atual
`catalogo/artefatos.json` → `material_id: LEGADO-RT20-FULLGOR-PRE25` (16 atores, todos `Actor/npc`, todos no pack base `Ameacas_T20`, pasta `Fullgor dos Deuses`):

| `_id` legado | Nome | Edição provável (a confirmar no PDF) |
|---|---|---|
| `1YWqfXNhHETf3grp` | Espião Purista | 21–24 |
| `25IgllDqM73Np13f` | Protetor de Keenn | 21–24 |
| `3U3BCdQtTdLiWZeQ` | Slark Fullgori | 21–24 |
| `7IHgyS6lZFsjcmTw` | Zumbis Fullgori | 21–24 |
| `IwTkY0dIkI1yS0Lh` | Acólito da Pureza Divina | 21–24 |
| `U1QlDGDBcTg5CHJh` | Guardião das Cinzas | 21–24 |
| `W9LLAoiWhMtWKmyp` | Carvarel Fullgori | 21–24 |
| `WJPpYrGPj4ksNSFr` | Carvarel Enfraquecido | 21–24 |
| `eOFKBnK730P5lZxb` | Cicatriz de Keenn | 21–24 |
| `gbefTPGV3A5Yk4Cn` | Gorlogg do Rancor | 21–24 |
| `haJtiWdRtpKCNMoY` | Cultista da Pureza Divina | 21–24 |
| `iMxwnp69NjPmSwbM` | Ídolo Fullgori | 21–24 |
| `iQ7mbRvtKQAP1clt` | Avatar da Promessa | 21–24 |
| `j6jRECbkm6uqJPKD` | Criança do Solo Mudo | 21–24 |
| `jrjCzM0J2YvoTpNq` | Protetor Fullgori | 21–24 |
| `vdkt6NTFXKvzmIhB` | Emissária Deturpada | 21–24 |

Nenhum diário, tabela, macro ou item legado existe para essas edições. A atribuição edição-por-edição **só pode ser feita a partir do PDF** (é a primeira tarefa de cada rodada) — nada de heurística por nome.

## 2. Estrutura alvo (por edição NN = 21…24)
```
packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-NN/
├── rt20-0NN-ameacas     (Actor)
├── rt20-0NN-diarios     (JournalEntry, 7 páginas, quando o PDF publicar)
├── rt20-0NN-tabelas     (RollTable, quando o PDF publicar)
└── rt20-0NN-macros      (Macro, quando o PDF publicar)
```
`module.json`: as quatro edições entram na pasta `Fúlgor dos Deuses` com os packs que existirem (nunca pack vazio).

## 3. Pipeline por edição (mesmo ciclo de RT20-025…033)
1. `python scripts/extract-db.py "<pdf>" > catalogo/materiais/RT20-0NN/extracao.json`.
2. Digesto `digest.md` com página de origem (statblocks verbatim, tabelas de perícia, itens, citações).
3. `scripts/inject-fullgorNN.js` usando `create-entry.js` (sem editar o helper): `buildNpcActor`, `buildHazardActor`, `buildWeaponAttack`, `buildSpecialPower`, `buildSpellItem`, `buildCanonicalBiography` (com `observadorAutor` obrigatório).
4. `scripts/validate-fullgorNN-compliance.js` (IDs, derivadas, CD, magias, contagens).
5. Loop AVRL: `npm run audit` → `validate:fidelity` → `validate:fullgorNN` → `avrl` → `validate:conformance` → `catalogo-runner --material RT20-0NN --blind-audit`.
6. Playwright ao vivo (amostragem já abre itens embutidos desde a v2.4.4).

## 4. Regras de modelagem herdadas (não negociáveis)
- Defesa: `base = valor_ficha − des`.
- 34 perícias: `valor_ficha − meionivel − atributo − treino` (residual em `outros`).
- CD oficial do statblock em `system.attributes.cd`; nunca inventar CD; o texto da magia não cita `CD <n>`.
- Tokens: exclusivamente `assets/tokens/*.png` 2-Minute Tabletop; sem placeholder.
- Biografia: duas blockquotes canônicas, texto **verbatim** do PDF, atribuição com lastro (`personagem do material`, `<publicação>, p. N` ou `Ficha canônica, p. N`); persona inventada é proibida.
- `_id` 16 caracteres alfanuméricos, prefixo `fldNN`.

## 5. Migração dos 16 atores legados
- Para cada ator: localizar o statblock no PDF → reconstruir via `create-entry.js` → gravar no pack hierárquico com novo `_id` `fldNN…` → registrar o par em `catalogo/materiais/RT20-0NN/mapa_pdf_artefatos.json`.
- Após validação, **remover** o documento legado do pack `Ameacas_T20` (pasta `Fullgor dos Deuses`) e a pasta quando ficar vazia, com `npm run diff:pack` antes/depois para provar que só os migrados saíram.
- Nomes canônicos do PDF prevalecem sobre o nome legado; divergência de nome é reportada em `pendencias.md`.
- Atores sem statblock no PDF (citados apenas no texto) **não** são migrados como ameaça: viram entrada de diário, exatamente como nas edições 25–33.

## 6. Riscos
- **Consolidação de conteúdo**: duas edições podem descrever a mesma criatura; a decisão é publicar uma ficha por edição (comportamento das edições já integradas) e registrar a duplicidade em `pendencias.md`.
- **Dados ausentes no PDF** (PM, role, talentos): registrados explicitamente como ausentes, nunca preenchidos por analogia.
- **Regressão em `Ameacas_T20`**: qualquer remoção do legado exige `npm run audit` + `validate:fidelity` verdes na sequência.
