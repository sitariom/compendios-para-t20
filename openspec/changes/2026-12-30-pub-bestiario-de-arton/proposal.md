# Proposal: PUB-BESTIARIO-DE-ARTON (Tormenta 20 JdA — Bestiário de Arton)

## Contexto
Processamento integral do PDF `Tormenta_20_JdA_Bestiario_de_Arton.pdf` (194 páginas, `PDF = livro + 4`), incluindo o encarte *Baú Secreto dos Monstros* (pp. 1–4), todas as 10 correções oficiais da *Errata* (p. 190), e re-auditoria exaustiva de armas, equipamentos, reagentes extraíveis, *Mercadorias Falsificadas* e *Licantropia* (pp. 109–111).

## Escopo
11 packs segregados sob `packs/publicacoes/bestiario-de-arton/pub-best-art-*`:
- `pub-best-art-ameacas`: **187** atores (**186** NPCs `ND 1/4`–`ND S`, incl. `181` Apêndice B + `Ankhenaten (Chefe Final — Mestra da Fonte)` + **4** Mestres do Pesadelo nomeados [*Arquean*, *Zulfahar*, *Daennya*, *Tolzir*] + `Mestre do Pesadelo` genérico + `Briga de Taverna` hazard), `2.113` chaves LevelDB, pastas `<Categoria> → ND X`, 100% PNGs quadrados `2mtt/`, `movement.{walk,fly,...}.{base,bonus}` canônico, 97 armas multi-ataque (`xN` preservado), `empunhadura: "uma"`, vozes/reportes únicos sem templates, **0 vazamentos estatísticos na biografia (Gate D28)**, poderes com múltiplas opções decompostos em pai + subpoderes atômicos independentes (incl. `Múltiplas Caudas` + 4 armas roláveis, `Aspecto de Megalokk` c/ 9 cabeças limpas, `Judara, Soberana dos Pesadelos` completa com `Vilã Modular`, 3 `Parte:` e 8 subpoderes), **42** overrides PDF-verificados (incl. *Rhayrachay* c/ `Sopro` e *Javali* limpo) e *Rodrocentar* verificado (`6d20+90 mais 8d8 impacto`, 5 habilidades PDF p. 154, *Âmbar dourado*).
- `pub-best-art-racas`: **7** `Item:race` (*Elfo-do-Gelo*, *Lâmia*, *Manotauro*, *Salamandra*, *Vampiro*, *Drigg*, *Khelk’kar*).
- `pub-best-art-poderes`: **108** poderes (`185` chaves LevelDB; 26/26 `Parceiro:` com ActiveEffects por nível `disabled: true, transfer: true`; **5** poderes de Pesadelo [`Pesadelo Primordial` + 4 `Natureza do Pesadelo`]; 47 traços/poderes raciais incl. 11 *Bênçãos Vampíricas*, 9 poderes de raça incl. *Alma da Fornalha*, 2 chassis de Golem; 6 *Fontes de Poder*, 4 *Emanações*, 12 *Partes do Vilão Modular* com `execucao` ativa; *Controlar Licantropia* + 7 habilidades/formas de *Lobisomem*).
- `pub-best-art-magias`: **2** (*Megalon* Transmutação, *Conjurar Noggs* Convocação).
- `pub-best-art-armas`: **3** (*Machado de Lenha*, *Gládio*, *Arma Quebradiça* — `empunhadura: "uma"`, `tipo: "corpo-a-corpo"`).
- `pub-best-art-equipamentos`: **3** (*Amuleto de Neruíte* + 2 *Mercadorias Falsificadas*, `equipado: false`).
- `pub-best-art-consumiveis`: **7** (*Veneno Ósseo*, *Bomba Óssea*, *Mel de Abelha-Grifo*, *Língua Amaldiçoada*, *Pena de Fênix*, *Pergaminho com Erros Gramaticais*, *Poção Aguada*).
- `pub-best-art-tesouros`: **23** (*Carapaça de Ankthyr*, *Osso Entalhado*, *Cera de Abelha-Grifo* + 20 reagentes extraíveis / larva).
- `pub-best-art-tabelas`: **10** RollTables contínuas `1..max`.
- `pub-best-art-diarios`: **7** Diários temáticos (100% `@UUID`).
- `pub-best-art-macros`: **7** Macros Foundry v13-safe.

## Verificação
- Proibir placeholders (`mystery-man.svg` / `icons/svg/*`) em todo o material.
- Garantir tokens PNG quadrados 2-Minute Tabletop em 100% dos atores (Gate D24 estrito).
- Validar Gates D1–D27 v2 via `npm run ci:v3`, `audit:pdf` v4 `--strict` e `openspec validate --specs`.
