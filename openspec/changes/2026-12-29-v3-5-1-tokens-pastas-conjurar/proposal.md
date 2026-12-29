# Proposta — `v3.5.1`: Tokens 2MTT Novos, Pastas Categoria → ND e Magias `Conjurar` Expandidas

## Contexto & Problema
1. Em `PUB-AMEACAS-DE-ARTON`, o importador herdava tokens legados incorretos (48 PNGs da raiz + dezenas de tokens `2mtt/` semanticamente desconexos — ex.: dragões com goblin/commoner/demonchurl, cavalos/unicórnio com troll, mamute/rinoceronte com ogro/crownsguard, urso com fireelemental/skeleton, gambá com `wolf1.png` 480x864).
2. Ambos `PUB-AMEACAS-DE-ARTON` e `PUB-LIVRO-BASICO` ainda agrupavam NPCs sob a pasta genérica `Atores → ND X`, sem seguir o padrão temático `<Categoria do Livro> → ND X` adotado em `PUB-DEUSES-DE-ARTON`.
3. `PUB-AMEACAS-DE-ARTON` continha apenas o poder `Aprimoramentos: Conjurar Mortos-vivos`, sem versões completas e autossuficientes das magias `Conjurar Monstro` (+ aprimoramentos de kobolds, p. 181) e `Conjurar Mortos-vivos` (+ 4 novos aprimoramentos, p. 405) combinando o texto integral e aprimoramentos do Livro Básico.

## Solução
- Download de **153 novos tokens PNG oficiais CC BY-NC 4.0** de `tools.2minutetabletop.com` (totalizando `905` PNGs quadrados limpos em `assets/tokens/2mtt/`, removendo arquivos de humor/decoração).
- Criação de `scripts/ameacas-de-arton/actor-tokens.js` com mapeamento explícito 492/492 descartando 100% dos tokens legados/raiz/distorcidos.
- Criação de `scripts/ameacas-de-arton/actor-categories.js` (30 categorias do Sumário do Cap. 1 + `Doenças`/`Maldições`/`Fenômenos Rubros`/`Novos Perigos`/`Perigos Complexos` → `ND X`, profundidade 2 ≤ 3) e atualização retroativa de `scripts/livro-basico/build.js` (10 categorias + `Perigos`/`Perigos Complexos` → `ND X`, profundidade 2 ≤ 3).
- Criação de `Conjurar Monstro (Ameaças de Arton)` (14 aprimoramentos `onuse`) e `Conjurar Mortos-vivos (Ameaças de Arton)` (7 aprimoramentos `onuse`) em `scripts/ameacas-de-arton/items-magias.js`.
- Correção da string residual `, 9m (6q)` em `buildPdfNpcEntry` (`sys.detalhes.movimento = ''`).
- Novo **Gate D24** (`checkV3ActorTokenHygiene`) em `scripts/validate-spec-conformance.js`, Regra 38 em `openspec/config.yaml` e cobertura de testes em `scripts/test-v3-gates.js`.
