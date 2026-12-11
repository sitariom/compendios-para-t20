# Proposal: Integração Canônica de Revista Tormenta 20 — Fúlgor dos Deuses #33 (Visita à Memória)

## Contexto e Motivação
Dando sequência à campanha **Fúlgor dos Deuses** (`Revista Tormenta 20`), a **Edição 33 — *Visita à Memória*** continua após *Como um Deus* (`RT20-032`). Buscando compreender as origens do Fullgor antes da ida a Sillaria, os campeões (13º nível, avançando ao 14º ao final) alcançam um antigo templo de Tanna-Toh, cruzam seu portal rumo a Terápolis e adentram a Biblioteca dos Planos até o **Tomo da Memória**, enfrentando **Probo (Patrulha da Ordem Registrada, ND 11)**, **Klunc, o Bárbaro (ND 13)** e quatro perigos complexos (*A Ruína que Lembra*, *Selva de Pedra*, *Tomos Infinitos* e *Batalhas Históricas*, todos ND 13).

## Escopo e Limites
- **Inclui**:
  - Ameaças & Perigos em `rt20-033-ameacas`: **Probo (ND 11)** com 4 magias individuais (`Disfarce Ilusório`, `Dissipar Magia`, `Imobilizar`, `Silêncio`), **Klunc, o Bárbaro (ND 13, Grande 2x2)** e os 4 perigos complexos ND 13 (`A Ruína que Lembra`, `Selva de Pedra`, `Tomos Infinitos`, `Batalhas Históricas`).
  - Bênçãos & Memórias em `rt20-033-poderes`: 7 bênçãos do Panteão na Biblioteca (p. 13) e 6 memórias do Tomo da Memória (p. 19–20), com `ActiveEffects` canônicos onde há bônus numéricos estáticos.
  - Diário em `rt20-033-diarios`: *Fúlgor dos Deuses — Edição 33: Visita à Memória* (7 páginas com `@UUID`s para ameaças, perigos, poderes e tabelas).
  - Tabelas em `rt20-033-tabelas`: *Tomo da Memória — Seis Visões de Sillaria (1d6)*, *Terápolis — Cenas Aleatórias (1d6)* e *Klunc, o Bárbaro — Frases e Reações Verbatim (1d6)*.
  - Macro em `rt20-033-macros`: *Rastreador: Cartório da Compreensão, Klunc & Tomo da Memória (Edição 33)*.
- **Não Inclui**:
  - Placeholders visuais (`mystery-man.svg` proibido).
  - Duplicação de ameaça externa já publicada em outro livro sem statblock na edição (*Tanalomm — Ameaças de Arton, p. 99*, referenciado com token próprio/guia no Diário).

## Critérios de Sucesso
1. `npx openspec validate integrate-rt20-033-visita-memoria --strict` passa com 0 falhas.
2. `npm run avrl`, `npm run audit`, `npm run validate:fidelity`, `npm run validate:conformance` e `npm run validate:fullgor33` concluem com 0 erros.
3. `node scripts/catalogo-runner.js --material RT20-033 --blind-audit` conclui com 100% dos artefatos validados e 0 divergências.
