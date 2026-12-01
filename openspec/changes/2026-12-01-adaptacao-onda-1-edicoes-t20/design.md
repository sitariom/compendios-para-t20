# Design: Onda 1 de Adaptação (Edições T20)

## Seleção do lote por evidência

| Era detectada | Materiais | Pode adaptar? |
|---|---:|---|
| `T20` | 67 (52 Dragão Brasil + 15 livros) | sim |
| `TORMENTA_RPG_3.5` | 4 | não — exigiria conversão (invenção) |
| `INDEFINIDO` | 65 | não — resenha/coluna, sem ficha |

`scripts/era-classifier.js` conta marcadores por página: `Defesa N` + `fort/ref/von` (peso 2), `Pontos de Vida`/`PV N` (peso 1) contra `CA N (…)`/`LB;` (peso 2) e `For N, Des N` (peso 1). Era = T20 quando `t20 ≥ 6` e `t20 > 2×legado`; 3.5 no espelho; resto `INDEFINIDO`. A decisão fica no catálogo (`sistema_era`) e no `digest.md`, com as páginas testemunhas.

A classificação é **por material**, mas a decisão final é **por artigo**: a DB-0210 tem a página 68 em Tormenta20 e a página 92 em 3DeT Victory. Por isso o injetor de cada edição lê a página e transcreve apenas o que o sistema publica.

## Piloto DB-0210 — artigo *NPCs & Criaturas* (p. 68)

Fonte transcrita (Tormenta20):

| Campo | Capanga | Lursh-Lyin Predador |
|---|---|---|
| Tipo / raça | Humanoide (humano) Médio | Monstro Médio |
| ND | ½ | 1 |
| Iniciativa / Percepção | +3 / +2 | +5 / +3, percepção às cegas (só na água), visão no escuro |
| Defesa | 13 (fort +5, ref +3, von +0) | 15 (fort +6, ref +6, von +4) |
| PV | 7 | 16 |
| Deslocamento | 9m (6q) | 9m (6q), natação 12m (8q) |
| Ataques | Tacape +10 (1d10+5) | Mordida +11 (1d6+3) e duas garras +11 (1d4+3) |
| Habilidades | Ímpeto Agressor | Frenesi Sangrento |
| Atributos | For 3, Des 1, Con 1, Int –1, Sab 0, Car –1 | For 3, Des 2, Con 1, Int –1, Sab 1, Car –1 |
| Perícias | — | Atletismo +7, Furtividade +4 (+9 na água) |
| Equipamento / Tesouro | Tacape / Metade | — / Padrão |

## Arquitetura

```
packs/revistas/dragao-brasil/edicao-210/
  db-0210-ameacas/   2 Actors (buildNpcActor)
  db-0210-diarios/   1 JournalEntry (página verbatim da p. 68)
module.json          2 entradas novas (Actor / JournalEntry)
```

- IDs determinísticos de 16 caracteres (`fld210Capanga001`, `fld210LurshLyin1`, `db210Ameacas0001`…) — prefixo por edição, como nos packs existentes.
- Perícias calculadas por `buildSkills` (fórmula do sistema) com sobreposição dos valores publicados; nenhuma perícia inventada.
- Biografia pelo contrato de duas vozes: fala do personagem + reporte de Grunk Ferroforja, `Fonte: Dragão Brasil #210, p. 68`.
- Diário: uma página com o texto da p. 68 em HTML simples, **verbatim** (só quebras de linha da diagramação são normalizadas).
- Validador próprio confere tudo isso contra a extração do material (`catalogo/materiais/DB-0210/`), não contra o script.

## Riscos

| Risco | Mitigação |
|---|---|
| Transcrever número errado do PDF | validador compara cada linha de ataque e cada valor com a extração |
| ND fracionário quebrar a fórmula de perícias | `ndNum = 0.5` para o cálculo, `attributes.nd = '1/2'` na ficha, verificado pelo validador |
| Confundir artigo 3DeT com T20 | transcrição página a página; o validador exige sistema T20 no texto da página |
| Inflar o módulo com packs vazios | só packs não vazios, como na taxonomia |
