# Design: `PUB-COLECAO-ARTON-ENCARTES`

## Decisões Arquiteturais
1. **Preservação de Identidades Legadas & Deduplicação**:
   - Atores: preservam `_id` (`JXiITgEfK6d7L7fw`, `arEC9ghmprJ6VMhR`, `lmZnrFbOJLNpTflR`, `sjv7gBGpUd8gTlXa`) e têm seus registros e subdocumentos removidos de `Ameacas_T20` via `commitHierarchicalAndPurgeLegacy`.
   - Consumíveis do Empório Purpúrea: preservam os 11 `_id`s canônicos únicos (`Vx8uenRWQ1woKlPt` é mantido para *Essência de Mana (aguada)* e `77CAlj6vSwNj19TQ` é consolidado e removido de `Itens_T20` com mapeamento `@UUID`).
   - Os 5 *Parceiros* encontrados em `Itens_T20/Parceiros` (*Reynard*, *Kadeen*, *Lothar*, *Nargom*, *Klunc*) pertencem às campanhas/livros (*A Libertação de Valkária* / *Guerra Artoniana*) e NÃO são movidos para este encarte (evitando colisão com seus materiais originais).
2. **Normalização Tormenta20 v13/v14**:
   - *Shatrur* recebe `Couro Batido Reforçado` (`equipamento`, `equipado: false`), mantendo `Lança` e `Escudo Pesado` (`arma`) e suas habilidades (`Bando do Rosnado`, `Grito de Guerra`, `Escudo Atordoante`, `Estocada Atroz`) com ícones validados.
   - *Orc do Rosnado* mantém `nd: '—'` conforme PDF p. 12 (lacaio sem ND e falha automática em testes de resistência) e ganha todas as `34/34` perícias estruturadas (`inic` +4, `perc` +1).
   - Os 11 preparados do *Empório Purpúrea* corrigem `ativacao.custo` para `0`, adicionam rolagens `1d4` / `2d4` / `3d4` nas Essências de Mana e `ActiveEffect`s de bônus/penalidade onde há modificadores numéricos explícitos.
