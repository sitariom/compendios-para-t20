# Proposal: PUB-BESTIARIO-DE-ARTON (Tormenta 20 JdA — Bestiário de Arton)

## Contexto
Processamento integral do PDF `Tormenta_20_JdA_Bestiario_de_Arton.pdf` (194 páginas, `PDF = livro + 4`), incluindo o encarte *Baú Secreto dos Monstros* (pp. 1–4), todas as 10 correções oficiais da *Errata* (p. 190), e re-auditoria exaustiva de armas, equipamentos, reagentes extraíveis, *Mercadorias Falsificadas* e *Licantropia* (pp. 109–111).

## Escopo
11 packs segregados sob `packs/publicacoes/bestiario-de-arton/pub-best-art-*`:
- `pub-best-art-ameacas`: **183** atores (**181** Apêndice B NPCs `ND 1/4`–`ND S` + `Ankhenaten (Chefe Final — Mestra da Fonte)` + `Briga de Taverna` hazard), pastas `<Categoria> → ND X`, 100% PNGs quadrados `2mtt/`, armas embutidas sem prefixos `E `/`Ou `/`Mais ` e *Rodrocentar* verificado (`6d20+90 mais 8d8 impacto`, *Âmbar dourado*).
- `pub-best-art-racas`: **7** `Item:race` (*Elfo-do-Gelo*, *Lâmia*, *Manotauro*, *Salamandra*, *Vampiro*, *Drigg*, *Khelk’kar*).
- `pub-best-art-poderes`: **103** poderes (47 traços/poderes raciais incl. 11 *Bênçãos Vampíricas*, 9 poderes de raça incl. *Alma da Fornalha*, 2 chassis de Golem; 26 parceiros *Tabela A-2*, 6 *Fontes de Poder*, 4 *Emanações*, 12 *Partes do Vilão Modular*; *Controlar Licantropia* + 7 habilidades/formas de *Lobisomem*).
- `pub-best-art-magias`: **2** (*Megalon* Transmutação, *Conjurar Noggs* Convocação).
- `pub-best-art-armas`: **2** (*Machado de Lenha*, *Gládio*).
- `pub-best-art-equipamentos`: **4** (*Amuleto de Neruíte* + 3 *Mercadorias Falsificadas*).
- `pub-best-art-consumiveis`: **7** (*Veneno Ósseo*, *Bomba Óssea*, *Mel de Abelha-Grifo*, *Língua Amaldiçoada*, *Pena de Fênix*, *Pergaminho com Erros Gramaticais*, *Poção Aguada*).
- `pub-best-art-tesouros`: **23** (*Carapaça de Ankthyr*, *Osso Entalhado*, *Cera de Abelha-Grifo* + 20 reagentes extraíveis / larva).
- `pub-best-art-tabelas`: **10** RollTables contínuas `1..max`.
- `pub-best-art-diarios`: **7** Diários temáticos (100% `@UUID`).
- `pub-best-art-macros`: **7** Macros Foundry v13-safe.

## Verificação
- Proibir placeholders (`mystery-man.svg` / `icons/svg/*`) em todo o material.
- Garantir tokens PNG quadrados 2-Minute Tabletop em 100% dos atores (Gate D24 estrito).
- Validar Gates D1–D25 via `npm run ci:v3`, `audit:pdf --strict` e `openspec validate --specs`.
