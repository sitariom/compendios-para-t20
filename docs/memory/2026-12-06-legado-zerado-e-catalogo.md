# Legado medido e zerado; catálogo destravado (fase 2 do gate)

- **Data:** 2026-12-05/06
- **Releases:** v2.7.9 → v2.7.12
- **Estado:** 141 packs íntegros, **433/433 artefatos validados** no loop micro, **27/27 materiais
  prontos aprovados na tela**.

## O que a dívida era, de verdade

O número "2.114 de dívida" vinha do contrato **genérico** de `Item`: a lista de campos era a união de
todos os subtipos, então 1.898 poderes eram cobrados por `peso`/`preco`/`qtd` e 25 raças por `tipo`.
Medição após corrigir o contrato: **0 termos soltos no dano, 0 roles fora de domínio, 0 raízes de
tabela inline**. Os defeitos reais eram pontuais e agora estão corrigidos:

| Defeito | Antes | Depois | Como |
|---|---|---|---|
| Dano com atributo solto (`for`/`des`) | 66 + 11 embutidos | 0 | `fix-legacy-fields.js` troca por `padrao` |
| `detalhes.role` fora do domínio | 85 | 0 | mapa + original em `flags.auditoriaRole` |
| Raça com `atributosDinamicos` vazio | 5 | 0 (+ Jotunn intencional) | pool conforme a descrição |
| Biografia sem rodapé `Fonte:` | 88 | 0 | `fix-biografia-fonte.js` usa o mapa PDF |

## Ferramentas novas (permanentes)

- `scripts/audit-legacy-fields.js` — diagnóstico **sem churn** (copia o pack para temporário).
- `scripts/fix-legacy-fields.js` — correção em lote, dry-run por padrão, varre `!items!` **e**
  `!actors.items!`.
- `scripts/fix-biografia-fonte.js` — rodapé `Fonte: <material>, p. <páginas>` a partir de
  `mapa_pdf_artefatos.json`.
- `validate-foundry-playwright.js --dump-schema` — grava `scripts/data/schema-t20.json` (schema do
  DataModel vivo: 5 subtipos de Actor, 10 de Item).
- `catalogo-runner` lê cada pack **uma vez**, de uma **cópia temporária** (fim do churn e dos
  `RenameFile CURRENT: Acesso negado` do OneDrive).

## Falsos negativos do gate corrigidos

1. Efeito em pack travado era reprovado por permissão — agora confere os efeitos renderizados na aba.
2. Tabela sorteada no próprio pack travado emitia erro de console que contaminava o relatório global
   — agora a tabela é copiada para o mundo, sorteada lá e apagada.
3. Diálogo de arma da rolagem **anterior** era clicado por engano (timeout em `Garras`/`Chifres`).
4. Recusa de escrita em pack travado deixou de reprovar a execução: vai para `avisos_acesso`.

## Gates (verificação real)

- Loop micro: **433/433** validados, 0 bloqueados.
- Tela: DB-0210 5/5, DB-0211 6/6, DB-0226 7/7, DB-0227 6/6, DB-0229 17/17, DB-0230 18/18,
  DB-0231 26/26, DB-0232 15/15, DB-0233 15/15, PUB-COLECAO-ARTON 12/12, PUB-GHANOR 22/22,
  PUB-VOZ-DAS-MARES 23/23, RT20-021…033 — **24 aprovados na rodada em lote + 3 reexecutados**.

## O que falta para "todo o catálogo"

- **133 materiais em `EM_DIGESTAO`**: extração existe (91% de cobertura típica), mas não há artefatos
  — exigem autoria de conteúdo (atores/itens/diários) como foi feito em DB-0233 e na Torre. É trabalho
  de criação, não de validação.
- **2 `DESATUALIZADO`** (DB-0228 e Torre) por mudança de fingerprint em `create-entry.js`: basta
  revalidar na tela para o runner repromover.
- **68 `LEGADO_MANUAL`**: fora do pipeline automático por decisão de produto.
