# Proposal: Integração Canônica de Revista Tormenta 20 — Fúlgor dos Deuses #33 (Visita à Memória)

## Contexto e Motivação
Dando sequência à campanha **Fúlgor dos Deuses** (`Revista Tormenta 20`), a **Edição 33 — *Visita à Memória*** continua após *Como um Deus* (`RT20-032`). Os personagens de **13º nível** são levados a **Terápolis**, o Reino de **Tanna-Toh**, para testemunhar a verdade sobre o Fullgor e o passado de Arsenal. O material é **uma aventura de 23 páginas**, com estrutura diferente das edições 25–32: **2 statblocks** (`Probo` ND 11 e `Klunc, o Bárbaro` ND 13), **5 desafios com mecânica de contador**, **1 tabela de rolagem** e **nenhuma ficha de item**.

O PDF (`T20/Fullgor_dos_Deuses/RT20-33.pdf`) já existe na fonte e o material está registrado no catálogo como `RT20-033` (`REGISTRADO`, 0 artefatos) — é a única edição do arco ainda não integrada.

## Escopo e Limites
- **Inclui**:
  - **Ameaças & Perigos** em `rt20-033-ameacas`: `Probo` (ND 11, Construto inevitável Médio, `CD 31`, 4 magias divinas de clérigo 11º), `Klunc, o Bárbaro` (ND 13, Humanoide Grande) e os **5 desafios**: *A Ruína que Lembra* (ND 13), *Selva de Pedra* (ND 13), *O Cartório da Compreensão* (sem ND, 3 declarações), *Tomos Infinitos* (ND 13) e *Batalhas Históricas* (ND 13).
  - **Diário** em `rt20-033-diarios`: *Fúlgor dos Deuses — Edição 33: Visita à Memória* (7 páginas com `@UUID`s e as tabelas de perícia verbatim).
  - **Tabela** em `rt20-033-tabelas`: *Visões do Tomo da Memória (1d6)* com os 6 resultados verbatim (`CD 28`, resultado 6 `CD 30`).
  - **Macro** em `rt20-033-macros`: *Rastreador: Perigos Complexos & Visões do Tomo (Edição 33)* — contadores 4×3 e 5×3, efeitos escalonados de falha/sucesso e rolagem 1d6 das visões.
  - Registro de `RT20-033` em `module.json`, `package.json`, `scripts/catalogo-init.js`, `scripts/validate-threat-sheet-fidelity.js` e `scripts/avrl-runner.js`.
- **Não Inclui**:
  - **Packs de itens** (`equipamentos`/`poderes`): a edição **não publica nenhuma ficha de item**; os equipamentos aparecem apenas dentro dos statblocks (`Espada bastarda sagrada, loriga segmentada`; `Armadura completa de adamante defensora, machado de guerra aumentado energético magnífico`) e são instanciados como itens embutidos dos atores, conforme o padrão vigente.
  - Placeholders visuais (`mystery-man.svg` proibido); tokens de atores seguem exclusivamente o acervo 2-Minute Tabletop.
  - Texto inventado, citações parafraseadas ou persona de autor não presente no PDF (gates A2/B2/C2).

## Critérios de Sucesso
1. `openspec validate integrate-rt20-033-fulgor-33 --strict` sem erros e `openspec validate --specs` com 0 falhas.
2. `npm run validate:fullgor33` conclui com **0 erros**.
3. `npm run ci:quality` (`avrl`, `audit`, `validate:fidelity`, `validate:conformance` e todos os `validate:*`) conclui com **0 erros**.
4. `node scripts/catalogo-runner.js --material RT20-033 --blind-audit` reporta `validados` 100%, `bloqueados=0`, `escalonados_3x=0` e rastreabilidade PDF integral dos 2 atores de criatura + 5 perigos.
5. Toda linha de statblock, tabela de perícia e resultado de tabela de rolagem rastreável à página do PDF em `catalogo/materiais/RT20-033/digest.md`.
