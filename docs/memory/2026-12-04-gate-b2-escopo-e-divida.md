# Gate B2: escopo real, 182 violações e a dívida do legado — 2026-12-04

> Terceiro documento da série. Cobre a extensão do gate de biografia a **todos** os packs
> `Actor` (`validate-spec-conformance.js`) e o que ela revelou.

---

## 1. O furo que foi fechado

`validate-spec-conformance.js:26` fixava `PUBS_DIR = packs/publicacoes`. O laço de biografia
(`checkBiography`) só rodava ali.

| Antes | Depois |
|---|---|
| 3 packs `Actor` varridos | **24** packs fora de `publicacoes` + os 3 de lá |
| **40 atores** cobertos | **2.099** atores adicionais |
| 545 checagens | **11.161** checagens |

Implementado: `listActorPacksOutsidePublications()` lê o `module.json` e seleciona
`type === "Actor"` fora de `packs/publicacoes`; `materialIdFromPackName()` deriva o material
(`db-0210-ameacas` → `DB-0210`, `rt20-021-ameacas` → `RT20-021`) e marca como `LEGADO-*` o que
não tem material. `--material` passou a alcançar esses packs (antes o script abortava porque só
procurava em `publicacoes`).

## 2. Resultado medido

```
Escopo varrido: 24 pack(s) de Ator fora de packs/publicacoes, 2099 ator(es).
Total de checagens: 11161 | Erros: 182
Dívida registrada (acervo legado sem PDF de origem): 2114
```

| Grupo | Packs | Atores | Erros |
|---|---:|---:|---:|
| `packs/publicacoes` | 3 | 40 | **0** |
| `Ameacas_T20` (legado) | 1 | 1.978 | 0 (2.114 de **dívida**) |
| `packs/revistas` — limpos | 5 | 19 | **0** |
| `packs/revistas` — com falha | 16 | ~100 | **182** |

**Revistas limpas:** RT20-021, 022, 023, 024, 033.
**Revistas com falha:** DB-0210, 0211, 0226, 0227, 0228, 0229, 0230, 0231, 0232, 0233,
RT20-025, 026, 027, 028, 029, 030, 031, 032.

### Categorias dos 182

| Ocorrências | Falha |
|---:|---|
| **88** | `falta rodapé Fonte:` |
| **54** | `falta parágrafo descritivo Arial` |
| **40** | `citação não é verbatim do PDF e não está registrada em biografias-voz-e-reporte.json` |

**Nenhuma** falha de assinatura ou de ordem dos blocos. O contrato de duas vozes em si está
correto nas revistas — o normalizador fez o que prometia nessa parte. O que falta é o resto do
contrato de marcação e o registro autoral.

### Por que 40 citações não estão registradas

O registro tem 317 verbetes, mas a distribuição por pack não cobre todos os packs:

- `packs/Ameacas_T20` → 215
- `db-0226` 2 · `db-0227` 3 · `db-0229` 1 · `db-0230` 14 · `db-0231` 10 · `db-0232` 15
- `rt20-021` 5 · `rt20-022` 3 · `rt20-023` 6 · `rt20-024` 3 · `rt20-026` 2 · `rt20-027` 1 · `rt20-028` 1 · `rt20-033` 2
- `pub-gha-av-ameacas` 22 · `pub-voz-mares-ameacas` 8 · `pub-col-arton-ameacas` 4

**Ausentes do registro:** `db-0210`, `db-0228`, `db-0233`, `rt20-025`, `rt20-029`, `rt20-030`,
`rt20-031`, `rt20-032` — exatamente os packs que apresentam a falha de verbatim.
Verificado: `fld210Capanga001` (Capanga, DB-0210) e `fld210LurshLyin1` → **AUSENTE** no registro.
Os packs RT20-025+ usam `_id` aleatórios de 16 caracteres (ex.: `5lj7QlBvNNhd03Ry`), o que
impede qualquer correspondência que não seja construída a partir do próprio pack.

## 3. A dívida do acervo legado (2.114)

`Ameacas_T20` tem 1.978 npcs. As biografias não têm `Fonte:` nem, em muitos casos, o parágrafo
Arial. Contudo:

- **não existe PDF de origem** mapeado para esse pack (`LEGADO-Ameacas_T20` não tem
  `catalogo/materiais/<ID>/extracao.json.gz`);
- o contrato exige `Fonte: <publicação>, p. N` e o próprio `design.md` determina **nunca inventar**.

Logo, exigir `Fonte:` ali seria exigir uma invenção. A decisão implementada: `checkBiography`
recebe `mode: 'debt'` para `LEGADO-*`; as ocorrências vão para um contador de **dívida
rastreável** (2.114), impresso no relatório, sem reprovar o gate. Nada é escondido — o número
aparece e é auditável.

## 4. Estado declarado

`npm run validate:conformance` agora sai **1** (182 erros). Isso **não é regressão**: é o gate
enxergando o que sempre existiu. O projeto estava verde porque cobria 1,8% das biografias.

`npm run ci:quality` reflete o mesmo até a remediação. As tarefas 5.6–5.8 do change
`2026-12-01-canonical-biography-grunk-field-report` registram o backlog com os números medidos.

## 5. Caminho de remediação

| Passo | Insumo | Observação |
|---|---|---|
| 1. Registrar os 40 verbetes autorais | `extracao.json.gz` do material | chave é o `_id` real do pack, não um id inventado |
| 2. Aplicar `Fonte:` com página | extração do material | 88 ocorrências; página tem de sair do PDF |
| 3. Repor o parágrafo Arial | descrição do verbete | 54 ocorrências |
| 4. Reexecutar o gate | — | espera-se 182 → 0 |
| 5. Legado | decisão de produto | 2.114 permanecem como dívida até haver fonte por verbete |

O passo 1 é pré-requisito lógico dos demais para os mesmos atores: sem o registro, o gate
continua acusando verbatim mesmo depois de corrigir `Fonte:` e Arial.

## 6. Verificação de não-regressão

| Verificação | Resultado |
|---|---|
| `npm run test:biography` | **8/8** |
| `npm run test:playwright-biography` | **14/14** |
| `PUB-GHANOR-SO-AVENTURAS` | 416 checagens, 0 erros (número idêntico ao de antes da mudança) |
| `openspec validate --all --strict` | **14 passed / 0 failed** |
| Integridade dos packs | 136/136 `CURRENT` → `MANIFEST` existente |
| Árvore | 9 entradas, 0 em `packs/` |
