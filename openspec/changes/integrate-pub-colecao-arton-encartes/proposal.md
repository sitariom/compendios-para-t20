# Proposal: Integração e Revalidação de Coleção Arton — Encartes (`PUB-COLECAO-ARTON-ENCARTES`)

## Why
`Tormenta_20_JdA_Colecao_Arton_Encartes.pdf` (16 páginas) contém encartes oficiais da Coleção Arton (*A Corte de Shivara*, *O Exército do Reinado*, *A Heráldica de Arton*, *A Noite das Máscaras*, *Triunphus*, *Shatrur e o Rosnado*, *Empório Purpúrea* e *Procurados pela Supremacia Purista*). Quatro atores (`Shatrur`, `Orc do Rosnado`, `Soldado`, `Guardião`) e 12 registros de consumíveis do *Empório Purpúrea* (incluindo uma duplicata de *Essência de mana aguada*) já existiam nos packs legados raiz (`Ameacas_T20` e `Itens_T20`) com ícones genéricos (`mystery-man.svg`, `svg/skills.svg`), perícias incompletas (6–7/34), ausência de `ActiveEffect`s e `ativacao.custo = 1` indevido.

## What Changes
- Revalidar e migrar os 4 atores legados (`JXiITgEfK6d7L7fw`, `arEC9ghmprJ6VMhR`, `lmZnrFbOJLNpTflR`, `sjv7gBGpUd8gTlXa`) de `Ameacas_T20/Ameaças de Arton / Encarte` para `packs/publicacoes/colecao-arton-encartes/pub-col-arton-ameacas`, preservando seus `_id`s, aplicando tokens PNG 2MTT distintos, `34/34` perícias, ícones verificados de `valid-system-icons.json` e `Couro Batido Reforçado` no *Shatrur*.
- Revalidar, deduplicar (`77CAlj6vSwNj19TQ` -> `Vx8uenRWQ1woKlPt`) e migrar os 11 preparados alquímicos do *Empório Purpúrea* de `Itens_T20/Consumível` para `pub-col-arton-consumiveis` com `ativacao.custo = 0`, `rolls` corretos e `ActiveEffect`s canônicos (`BaseEffect`), removendo os 12 registros antigos de `Itens_T20` e reescrevendo eventuais `@UUID`s.
- Criar `pub-col-arton-diarios` (8 páginas cobrindo 100% das 16 páginas do PDF) e `pub-col-arton-tabelas` (3 tabelas de rolagem).
- Registrar a publicação em `module.json` (`Tormenta 20 — Livros & Aventuras` → `Coleção Arton — Encartes`) e `validate:pub:colecao-arton-encartes` em `package.json`.
