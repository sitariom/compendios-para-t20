# Proposal: PUB-GUIA-DE-NPCS (Tormenta 20 JdA — Guia de NPCs)

## Contexto
Processamento integral do suplemento `Tormenta_20_JdA_Guia_de_NPCs.pdf` (83 páginas PDF, `PDF = livro + 2`), abrangendo todas as **93** fichas indexadas em *Criaturas por ND* (p. 80 / PDF p. 82 — *Lendas de Arton*, *Bônus: Goblin do Cantinho*, *Povo de Arton* e mascotes/parceiros), os **4 Poderes Concedidos** de deuses menores (*Benthos*, *Gwen*, *Hippion*, *Inghlblhpholtsgt*), a nova magia **Preparação de Batalha**, todas as armas, armaduras, acessórios, artefatos, reagentes, **Parceiros/Montarias** (Gate D20) e o subsistema **Truques Mercenários**.

## Achado de Auto-Evolução (PDF Small-Caps)
Os statblocks deste PDF utilizam fonte small-caps sem espaços entre rótulo e valor (`Defesa66`, `PontosDe vIDa2.400`, `PontosDe mana274`, `corPoa corPo`, `for 0, Des 1`). O pipeline de `scripts/guia-de-npcs/parse-guia-utils.js` (e a futura evolução de `scripts/audit-pdf-completeness.js`) normaliza esses rótulos de forma determinística e preserva todos os valores canônicos do PDF sem perdas.

## Escopo
9 packs segregados sob `packs/publicacoes/guia-de-npcs/pub-guia-npcs-*`:
- `pub-guia-npcs-ameacas`: **93** atores (`Lendas de Arton`, `Goblin do Cantinho`, `Povo de Arton` [Plebe, Templo, Corte, Lei, Crime, Mercenários], `Molosso deheoni`, `Gorlogg de estimação`, `Falcão`), 100% PNGs quadrados `2mtt/`, pastas `<Categoria> → ND X`, `movement` canônico, perícias Regra 4, vozes/reportes únicos `#800000`/`#006400`, zero vazamentos estatísticos/regras em biografia (Gate D31 v3), magias embutidas (`spell-library.js`, Gate D18), resistências estruturadas/`ic`.
- `pub-guia-npcs-poderes`: 4 Poderes Concedidos + 7 `Parceiro:`/`Montaria:` (Gate D20 com ActiveEffects por nível) + 6 *Truques Mercenários*.
- `pub-guia-npcs-magias`: `Preparação de Batalha` (Universal 2, Convocação, `onuse` `+1 PM` integral).
- `pub-guia-npcs-armas`: 12 armas (mundanas, exóticas, mágicas específicas e artefatos — incl. *Presuntador*, *Kum’shrak*, *Carthalkan*, *O Artefato de Cross*, *Avir*, *Punhal Escarlate*, *Cajado de Batalha*, *Maça de Guerra*, *Machado de Lenha*, *Báculo da Fé*, *Balestra Explosiva*, *Pistola-tambor de Von Krauser*).
- `pub-guia-npcs-equipamentos`: 9 armaduras, acessórios e artefatos (*Armadura de Crânio Negro*, *Anel da Felicidade de Vallen*, *Braceletes das Escamas*, *Face Dracônica*, *Coroa de Madeira e Vinhas*, *Armadura de Khalmyr*, *Coroa Imperial*, *Gemas Eternas*, *Batina Consagrada*, `equipado: false`, `penalidade <= 0`).
- `pub-guia-npcs-tesouros`: *Rubi da Virtude de Megalokk*, *Fragmentos de Runas*.
- `pub-guia-npcs-diarios`: 6 diários completos (100% `@UUID`, zero dump bruto).
- `pub-guia-npcs-tabelas`: 7 RollTables contínuas `1..max` (Gate D14).
- `pub-guia-npcs-macros`: 6 macros Foundry v13-safe (`DialogV2` + fallback).

## Verificação
- Proibir placeholders (`mystery-man.svg` / `icons/svg/*`).
- Exigir tokens PNG quadrados `2mtt/` em 100% dos atores (Gate D24 estrito).
- Validar Gates D1–D31 v3 via `npm run ci:v3`, `audit:pdf --strict` e `openspec validate --specs`.
