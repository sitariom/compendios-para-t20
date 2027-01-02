# publicacoes-t20-valido Specification

## Purpose
Define o contrato arquitetural para descoberta, revalidação legada, segregação hierárquica e certificação 1-por-1 das 26 publicações individuais de `T20_valido`.

## Requirements

### Requirement: Descoberta e Registro Canônico de Publicações `T20_valido`
`scripts/catalogo-init.js` SHALL descobrir automaticamente os PDFs da pasta configurada em `T20_VALIDO_PATH` sem disparar downloads de arquivos *cloud-only* do OneDrive, mapeando cada publicação para um ID estável `PUB-*` com destino hierárquico sob `packs/publicacoes/<slug>/`.

#### Scenario: Inicialização do catálogo com fonte `T20_valido`
- **GIVEN** a existência da pasta `C:\Users\simoe\OneDrive\Documentos\t20\T20\T20_valido`
- **WHEN** `npm run catalogo:init` é executado sem `--hash-all`
- **THEN** todas as publicações ainda não processadas são registradas em `catalogo/catalogo.json` e `catalogo/CATALOGO.md` com status `REGISTRADO`
- **AND** scripts `inject-pub-*.js` e `validate-pub-*.js` são reconhecidos como produtores de artefatos `CRIADO_AGENTE`

### Requirement: Revalidação e Migração Canônica do Acervo Legado por Publicação
Ao processar uma publicação `PUB-*` que já possua documentos em `Ameacas_T20`, `Itens_T20`, `Diarios_T20`, `Tabelas_T20` ou `Macros_T20`, `scripts/legacy-revalidator.js` SHALL migrar e revalidar esses documentos preservando seus `_id`s válidos de 16 caracteres, reescrevendo eventuais `@UUID[...]` e removendo as cópias antigas dos packs legados somente após persistência verificada nos packs hierárquicos destino.

#### Scenario: Migração e revalidação de atores legados
- **GIVEN** atores ou itens legados vinculados à publicação em `Ameacas_T20` ou `Itens_T20`
- **WHEN** o injetor da publicação executa a revalidação canônica
- **THEN** cada ator migrado passa a possuir 34/34 perícias (`nobr` em `int`), token 2-Minute Tabletop PNG em `assets/tokens/`, ícones de subitens verificados em `scripts/valid-system-icons.json`, `defesa.base = value - des`, equipamentos instanciados com `equipado: false` e zero subdocumentos órfãos
- **AND** nenhuma duplicata permanece nos packs legados raiz

### Requirement: A Voz das Marés (`PUB-VOZ-DAS-MARES`) em Compêndios Hierárquicos
Todos os artefatos de *A Voz das Marés* (Kit Introdutório de Tormenta20) SHALL residir sob `packs/publicacoes/a-voz-das-mares/pub-voz-mares-*`, incluindo os 8 atores legados revalidados (com seus `_id`s preservados e cópias antigas removidas de `Ameacas_T20`), o perigo complexo *Sala de Mangue (ND 1)*, equipamentos/armas/consumíveis/tesouros, diário completo, 3 tabelas de rolagem e macro interativa.

#### Scenario: Auditoria canônica de A Voz das Marés
- **GIVEN** os compêndios `pub-voz-mares-*` e as 20 páginas extraídas de `Tormenta_20_JdA_A_Voz_das_Mares.pdf`
- **WHEN** `npm run validate:pub:voz-mares`, `npm run ci:quality` e `catalogo-runner.js --material PUB-VOZ-DAS-MARES --blind-audit` executam
- **THEN** 100% dos documentos passam nos DataModels Tormenta20 v13 e v14 com 0 erros e 0 cópias remanescentes em `Ameacas_T20`

### Requirement: Tormenta 20 FAQ 1.2 (`PUB-FAQ-123`) em Compêndios Hierárquicos
Todas as respostas e esclarecimentos das 68 páginas de *Dúvidas Frequentes de Tormenta20 (v1.2)* SHALL residir em `packs/publicacoes/faq-123/pub-faq-123-diarios` (10 páginas organizadas por capítulo) acompanhadas de macro de busca rápida em `pub-faq-123-macros`.

#### Scenario: Auditoria canônica de PUB-FAQ-123
- **GIVEN** `Tormenta_20-faq-1.2-3.pdf` extraído integralmente (68 páginas)
- **WHEN** `npm run validate:pub:faq-123`, `npm run ci:quality` e `catalogo-runner.js --material PUB-FAQ-123 --blind-audit` executam
- **THEN** todos os documentos passam nos DataModels Tormenta20 v13+v14 com 0 erros e rastreabilidade PDF de 100%

### Requirement: Coleção Arton — Encartes (`PUB-COLECAO-ARTON-ENCARTES`) em Compêndios Hierárquicos
Todos os artefatos de *Coleção Arton — Encartes* (16 páginas) SHALL residir sob `packs/publicacoes/colecao-arton-encartes/pub-col-arton-*`, incluindo os 4 atores legados revalidados de `Ameacas_T20` (*Shatrur*, *Orc do Rosnado*, *Soldado*, *Guardião*), os 11 preparados alquímicos do *Empório Purpúrea* migrados e deduplicados de `Itens_T20`, diário completo em 8 páginas e 3 tabelas de rolagem.

#### Scenario: Auditoria canônica de Coleção Arton — Encartes
- **GIVEN** os compêndios `pub-col-arton-*` e as 16 páginas extraídas de `Tormenta_20_JdA_Colecao_Arton_Encartes.pdf`
- **WHEN** `npm run validate:pub:colecao-arton-encartes`, `npm run ci:quality` e `catalogo-runner.js --material PUB-COLECAO-ARTON-ENCARTES --blind-audit` executam
- **THEN** 100% dos documentos passam nos DataModels Tormenta20 v13+v14 com 0 erros, 0 cópias residuais em `Ameacas_T20` ou `Itens_T20` e rastreabilidade PDF de 100%

### Requirement: A Lenda de Ghanor — Só Aventuras (`PUB-GHANOR-SO-AVENTURAS`) em Compêndios Hierárquicos
Todo o conteúdo jogável de *A Lenda de Ghanor — Só Aventuras* (115 páginas) SHALL residir sob `packs/publicacoes/ghanor-so-aventuras/pub-gha-av-*`, cobrindo 22 criaturas/NPCs e 5 perigos complexos em `pub-gha-av-ameacas`, armas/equipamentos/poderes em packs segregados por subtipo, diário completo de 6 capítulos e 3 tabelas de rolagem.

#### Scenario: Auditoria canônica de PUB-GHANOR-SO-AVENTURAS
- **GIVEN** os compêndios `pub-gha-av-*` e as 115 páginas extraídas de `Tormenta_20_JdA_compativel_A-Lenda-de-Ghanor-So-aventuras.pdf`
- **WHEN** `npm run validate:pub:ghanor-so-aventuras`, `npm run ci:quality` e `catalogo-runner.js --material PUB-GHANOR-SO-AVENTURAS --blind-audit` executam
- **THEN** 100% dos documentos passam nos DataModels Tormenta20 v13+v14 com 0 erros e rastreabilidade PDF de 100%

### Requirement: Encartes Mundos dos Deuses (`PUB-ENCARTES-MUNDOS-DOS-DEUSES`) em Compêndios Hierárquicos
Todo o compêndio planar das 42 páginas de *Encartes Mundos dos Deuses* SHALL residir sob `packs/publicacoes/encartes-mundos-deuses/pub-enc-deuses-*`, organizado em `pub-enc-deuses-diarios` (21 páginas para Símbolos Sagrados + 20 Mundos Divinos) e `pub-enc-deuses-tabelas` (`1d20` de mundos divinos).

#### Scenario: Auditoria canônica de Encartes Mundos dos Deuses
- **GIVEN** os compêndios `pub-enc-deuses-*` e as 42 páginas extraídas de `Tormenta_20_JdA_Encartes_Mundos_dos_Deuses - Digital.pdf`
- **WHEN** `npm run validate:pub:encartes-mundos-deuses`, `npm run ci:quality` e `catalogo-runner.js --material PUB-ENCARTES-MUNDOS-DOS-DEUSES --blind-audit` executam
- **THEN** 100% dos documentos passam nos DataModels Tormenta20 v13+v14 com 0 erros e rastreabilidade PDF de 100%

### Requirement: Full Publication Coverage Beyond Single-Document Existence
Every `PUB-*` publication with extracted statblocks, equipment tables, prose magic items, broken roll tables, or bullet-formatted powers SHALL persist those documents into its segregated `pub-*` LevelDB packs and register any newly created packs in `module.json`.

#### Scenario: Processing all pending publication extractions
- **GIVEN** `PUB-*` publications with unextracted actors, 2-column equipment items, prose magic items, broken roll tables, or powers
- **WHEN** the publication runners execute with `--apply`
- **THEN** missing documents are created in `pub-*` packs without duplicating existing entries
- **AND** `npm run avrl` and `npm run validate:all` pass with 0 errors

### Requirement: Tormenta 20 — Jogo do Ano: Livro Básico (`PUB-LIVRO-BASICO`)
All playable rules content of the 407-page `Tormenta_20-JdA_livro_basico.pdf` (`PDF page = printed page + 6`) SHALL reside under `packs/publicacoes/livro-basico/pub-livro-base-*` (12 packs), built exclusively via modular declarative scripts under `scripts/livro-basico/`:
- `pub-livro-base-ameacas`: 120 actors (80 NPCs, 3 Troll variants, 23 Armadilhas, 10 Perigos Simples/Ambientais, 4 Perigos Complexos; mindless undead with `int: -5`; canonical observer `Grunk Ferroforja, Goblin Escriba`), organized retroactively in **Category → ND** folders (10 categories + `Perigos` + `Perigos Complexos`, depth `2 <= 3`, zero generic `Atores` folder).
- `pub-livro-base-armas`, `pub-livro-base-consumiveis`, `pub-livro-base-equipamentos`, `pub-livro-base-tesouros`: weapons, ammo, armors/shields, general gear, poisons, magic items, artifacts, improvements, special materials, and enchantments.
- `pub-livro-base-racas` (17 races with canonical `system.atributos`, `system.atributosDinamicos`, and `system.grants` linked to all 55 racial powers via `@UUID`) and `pub-livro-base-classes` (14 classes).
- `pub-livro-base-poderes`: 760 powers organized across **47 `!folders!`** (`racial` 55, `classe` 402, `geral` 303 including `combate` 40, `concedido` 72, `destino` 20, `magia` 8, `origem` 35 exclusive origin powers with ActiveEffects, `tormenta` 22, and `geral` 106 separating `Condições` 35, `Doenças` 8, `Familiares` 10, `Montarias` 6, `Origens` 35 descriptions linked via `@UUID`, and `Parceiros` 12).
- `pub-livro-base-magias`: 198 unique spells (95 arc, 74 div, 29 uni) organized across 45 `!folders!` (`1º Círculo`..`5º Círculo` × 8 schools), 516 structured `aprimoramentos`, 713 `BaseEffects` (544 `onuse: true` + 169 base/duration), 0 `CD <n>`, 0 missing `custo`, 0 stale `origin`s.
- `pub-livro-base-diarios` (**4 Journals / 29 pages**: Guia de Referência [6 pages, zero raw dumps, 20 Gods table, Melhorias/Encantos, Atitudes/Parceiros/Doenças, 29 RollTables], Índice Completo [11 multi-column grid pages mirroring exact `!folders!` hierarchies], Guia Completo de Perícias e Usos [7 pages, 29/29 skills], and Guia Completo de Condições [5 pages, 35/35 conditions + escalation chains], all connected via cross-journal hub navigation and 100% resolved `@UUID` links), `pub-livro-base-tabelas` (29 RollTables / 473 results), and `pub-livro-base-macros` (4 Foundry v13-safe `async try/catch` macros).
*Note:* Subsystems `cômodo`, `mobília`, `base`, and `domínio` do NOT exist in *Livro Básico (JdA)* (they belong to supplements such as *Heróis de Arton* and *Dragão Brasil #211*).

#### Scenario: Auditing PUB-LIVRO-BASICO conformance and folder organization
- **GIVEN** the 12 packs under `packs/publicacoes/livro-basico/` built by `node scripts/livro-basico/build.js --apply`
- **WHEN** `npm run ci:v3` runs
- **THEN** `PUB-LIVRO-BASICO` passes all Gate A/B/C/D1–D8 checks with 0 errors
- **AND** `pub-livro-base-ameacas` has 36 deterministic `!folders!` (`Atores`, `Perigos`, `Perigos Complexos` × ND)
- **AND** `pub-livro-base-poderes` has 47 deterministic `!folders!` separating `Condições` from `Doenças` and `Origens` from exclusive `Origem` powers
- **AND** `pub-livro-base-racas` links all 55 racial powers across 17 races via `system.grants`
- **AND** `pub-livro-base-magias` has 45 deterministic `!folders!` organized by Circle → School

### Requirement: OneDrive Cloud-Only PDF Stat Preservation
`scripts/catalogo-init.js` SHALL merge PDF file stats via `mergePdfStat(prev, st)` so that transient zero-byte or stub-date (`2009-04-22`) results returned by Windows `fs.statSync` on OneDrive cloud-only ReparsePoints never overwrite previously recorded valid `tamanho_bytes` or `modificado_em` metadata.

#### Scenario: Cloud-only file returns zero bytes during catalogo-init
- **GIVEN** a catalog entry with valid `tamanho_bytes > 0`
- **WHEN** `mergePdfStat(prev, { size: 0, mtime: new Date('2009-04-22T19:24:48.000Z') })` executes
- **THEN** the previous valid `tamanho_bytes` and `modificado_em` are preserved intact

### Requirement: Tormenta 20 — Jogo do Ano: Heróis de Arton (`PUB-HEROIS-DE-ARTON`)
All playable content of the 332-page `Tormenta_20_JdA_Herois_de_Arton.pdf` (`PDF page = printed page + 2`, 56/56 `Tabela X-Y`) SHALL reside under `packs/publicacoes/herois-de-arton/pub-herois-art-*` (13 packs matching `packPrefix: "pub-herois-art"`), built declaratively via `scripts/herois-de-arton/`:
- `pub-herois-art-ameacas`: 5 starter NPC companions (*O Melhor Amigo*, `ND 1/2`, 2MTT PNG tokens) + 15 `Actor:bases` models (6 Base portes + 9 Domain models: Nível 0–7 and *Domínio Místico*).
- `pub-herois-art-racas` (5 races with `grants` `@UUID` links) and `pub-herois-art-classes` (*Treinador* + 14 variant classes).
- `pub-herois-art-poderes`: 30 split origins, racial powers, 14 core class powers, *Treinador* & variants, general powers, 36 `Distinção:` summaries (0 effects, `@UUID` link) + 36 standalone `Marca da Distinção:` powers + 191 distinction powers, 7 `Faixa Etária:` + 9 `Idade:` + 19 `Complicação de Idade:`, 54 *Complicações* (official class icons), 2 *Culinária Avançada* powers, 7 *Objetivos Heroicos* and 9 *Papéis no Grupo*.
- `pub-herois-art-bases`: 152 `Item:comodo` (6 *Tipos de Base* `preco: 0` `Não Ocupa Limite` + 41 *Cômodos* + 80 *Construções* + 7 *Unidades Militares* + 9 *Terrenos* + 4 *Cortes* + 5 *Popularidades*) and 25 `Item:mobilia`, 100% with `transfer: false` ActiveEffects.
- `pub-herois-art-armas`, `pub-herois-art-equipamentos`, `pub-herois-art-consumiveis`, `pub-herois-art-tesouros`: Tabelas 3-1..3-5, *Capangas*, *Veículos*, *Culinária Avançada*, 76 *Encantos Mágicos*, Tabelas 3-9..3-12, *Itens Inteligentes*, 32 *Itens Amaldiçoados* and 8 *Artefatos* (1,780 items total, 846 with ActiveEffects, 0 SVG icons, 0 `.value` attribute keys).
- `pub-herois-art-magias` (22 spells, 58 `onuse`, `rolls[]` in *Ossos de Adamante*), `pub-herois-art-diarios` (5 themed Journals, 27 pages), `pub-herois-art-tabelas` (44 RollTables, zero gaps/overlaps) and `pub-herois-art-macros` (7 macros).

#### Scenario: Auditing PUB-HEROIS-DE-ARTON conformance and full PDF parity
- **GIVEN** the 13 packs under `packs/publicacoes/herois-de-arton/` built by `node scripts/herois-de-arton/build.js --apply`
- **WHEN** `npm run ci:v3` runs
- **THEN** `PUB-HEROIS-DE-ARTON` passes Gates A/B/C/D1–D17 with 0 errors
- **AND** `pub-herois-art-bases` stores 152 `comodo` (incl. 6 `Tipo de Base` `preco: 0` and 105 Domain items) and 25 `mobilia` items with `transfer: false` effects
- **AND** `pub-herois-art-poderes` separates 36 `Distinção:` entries from 36 `Marca da Distinção:` powers and stores 7 `Faixa Etária:` + 9 `Idade:` + 19 `Complicação de Idade:` general powers

### Requirement: Tormenta 20 — Jogo do Ano: Deuses de Arton (`PUB-DEUSES-DE-ARTON`)
All playable content of the 324-page `Tormenta_20_JdA_Deuses_de_Arton.pdf` (`PDF page = printed page + 2`, 5/5 `Tabela X-Y`) SHALL reside under `packs/publicacoes/deuses-de-arton/pub-deuses-art-*` (10 packs matching `packPrefix: "pub-deuses-art"`), built declaratively via `scripts/deuses-de-arton/`:
- `pub-deuses-art-ameacas`: 76 NPCs (20 Avatares, 6 Aspectos, 10 Abissais, 12 Celestiais, 12 Fadas, 6 Gênios, 10 Gigantes) + 3 Complex Hazards (`Vento Abrasador` ND 3, `Pântano Amaldiçoado` ND 5, `Cataclismo` ND 17), all with 2MTT PNG tokens, unique 76/76 quotes & Grunk reports, real PDF descriptions, synchronized `attr.base === attr.value`, PDF-verified `defesa`/`pericias`/`ataques`/`cd > 0` for casters, and canonical embedded spell `resistencia` (Gates D18–D19).
- `pub-deuses-art-classes` & `pub-deuses-art-poderes`: *Frade* (`Tabela 1-1`), 35 *Frade* powers + *Proteção Sagrada*/*Cólera Divina*, 3 *Linhagem Abençoada*, 22 *Suraggel*, 20 *Autoridades*, 36 *Fundamentalista:*, 16 *Dádivas*, 19 *Deuses Menores* system powers, 120 *Devoção/Crenças/Obrigações/Clero* powers, 78 *Poderes Concedidos*, and 23 `Distinção:` × 23 `Marca da Distinção:` + 115 powers + 16 *Exegeta do Akzath* + 36 multi-option sub-powers.
- `pub-deuses-art-equipamentos`, `pub-deuses-art-consumiveis`, `pub-deuses-art-armas`: 100% of `Tabela 1-3` (70), `Tabela 1-4` (5), 36 *Indumentárias*, 35 *Itens Litúrgicos*, 19 *Artefatos Divinos*, and 17 *Arsenal dos Avatares* items (0 SVG icons, 0 `.value` attribute keys, 0 bare `pv/pm.bonus`).
- `pub-deuses-art-magias` (29 spells, 96 `onuse` effects), `pub-deuses-art-diarios` (7 themed Journals), `pub-deuses-art-tabelas` (12 RollTables), and `pub-deuses-art-macros` (8 Foundry v13-safe async macros).

#### Scenario: Auditing PUB-DEUSES-DE-ARTON conformance and full PDF parity
- **GIVEN** the 10 packs under `packs/publicacoes/deuses-de-arton/` built by `node scripts/deuses-de-arton/build.js --apply`
- **WHEN** `npm run ci:v3` runs
- **THEN** `PUB-DEUSES-DE-ARTON` passes Gates A/B/C/D1–D19 with 0 errors
- **AND** `pub-deuses-art-ameacas` stores 76 NPCs with 76 unique quotes, `attr.base === attr.value`, and `cd > 0` for all spellcasters
- **AND** `pub-deuses-art-poderes` stores 23 `Distinção:`/`Marca da Distinção:` pairs, 52 independent multi-option sub-powers, 22 `Suraggel`, 36 `Fundamentalista:`, 120 devotion/clergy powers, and 19 Minor Gods system powers

### Requirement: Retroactive Deity Devotion Powers in Livro Básico (`PUB-LIVRO-BASICO`)
`PUB-LIVRO-BASICO` (`pub-livro-base-poderes`, 51 folders) SHALL also expose 60 standalone powers (`Devoção: <Deus>`, `Crenças & Objetivos: <Deus>`, `Obrigações & Restrições: <Deus>`) for all 20 Greater Gods, linked inside the `4. Deuses do Panteão (20 Deuses)` journal page.

#### Scenario: Validating retroactive deity powers in PUB-LIVRO-BASICO
- **GIVEN** `pub-livro-base-poderes` rebuilt via `node scripts/livro-basico/build.js --apply`
- **WHEN** `npm run ci:v3` executes
- **THEN** all 60 deity devotion powers resolve cleanly via `@UUID` and pass Gates D1–D19 with 0 errors

### Requirement: Bidirectional Partner, Mount & Familiar Coverage (Gate D20)
Every v3 publication with `Parceiro`, `Montaria`, or `Familiar` creatures SHALL provide both the embedded actor trait and a matching standalone power (`Parceiro:/Montaria:/Familiar:`) with tiered `ActiveEffects` (`disabled: true, transfer: true`) using official `tormenta20 1.5.015` keys:
- **`PUB-DEUSES-DE-ARTON`:** 18 embedded traits ↔ 18 standalone powers (`Familiar: Diabrete`, 4 `Montaria:`, 13 `Parceiro:`), linked in *Bestiário Divino & Perigos* (`794` standalone items total; *Dabbus* intentionally excluded per PDF p. 304).
- **`PUB-LIVRO-BASICO`:** `Lobo`, `Gorlogg`, `Lobo-das-Cavernas`, `Grifo`, and `Cascavel` embed their respective traits matching the existing standalone `Montaria:` / `Familiar:` powers.
- **`PUB-HEROIS-DE-ARTON`:** all 5 `Melhor Amigo` NPCs embed `Parceiro Especial (Melhor Amigo)` matching the standalone `Parceiro: Melhor Amigo` power (`1,781` standalone items total).

#### Scenario: Auditing Gate D20 across all v3 publications
- **GIVEN** rebuilt `PUB-DEUSES-DE-ARTON`, `PUB-LIVRO-BASICO`, and `PUB-HEROIS-DE-ARTON` packs
- **WHEN** `npm run ci:v3` executes
- **THEN** Gate D20 passes with 0 errors and all standalone powers resolve cleanly via `@UUID` in Gate D5

### Requirement: Compendium Depth <= 3, Clean Maneuvers & Verified Secondary Skills (Gate D21)
All v3 publications MUST keep every `!folders!` tree within depth `<= 3` (`PUB-DEUSES-DE-ARTON`: 175 docs unhidden; `PUB-LIVRO-BASICO`: 60 docs unhidden; `PUB-HEROIS-DE-ARTON`: 9 docs unhidden), avoid doubled `type: "ataque"` rolls on embedded maneuvers/powers (e.g., *Gigante Máximo* `Agarrar` `+75`, *Avatar de Allihanna* `[Arsenal]` `+54` / maneuvers `+59`), and apply PDF-exact secondary skill values and `treinado` flags (`scripts/deuses-de-arton/verified-extra-skills.json`, 33 legacy NPCs restored).

#### Scenario: Auditing Gate D21 across all v3 publications
- **GIVEN** rebuilt `PUB-DEUSES-DE-ARTON`, `PUB-LIVRO-BASICO`, and `PUB-HEROIS-DE-ARTON` packs
- **WHEN** `npm run ci:v3` executes
- **THEN** Gate D21 passes with 0 errors and 0 hidden depth-4 folders exist across all 108 packs

### Requirement: Tormenta 20 — Jogo do Ano: Ameaças de Arton (`PUB-AMEACAS-DE-ARTON`)
All playable content of the 436-page `Tormenta_20_JdA_Ameacas_de_Arton.pdf` (`PDF page = printed page + 2`, 430 Apêndice B/C entries, 29 `Tabela A-1` races, 67 `Tabela A-2` partner rows) SHALL reside under `packs/publicacoes/ameacas-de-arton/pub-ameacas-art-*` (11 packs matching `packPrefix: "pub-ameacas-art"`), built declaratively via `scripts/ameacas-de-arton/`:
- `pub-ameacas-art-ameacas`: **492** actors (`436` NPCs from `ND ?` through `ND S+`, including 9 created verbatim from the PDF + **159** PDF-verified overrides; duplicates *Brawar* and *Enxame Estirge* removed; typos *Goblin de Sombrero* / *Líder Goblin de Sombrero* renamed to *Sombreiro*; `0` SVG embedded icons; `0` bad attack rolls; canonical `spell-library.js` sync for embedded spells; `Voo (Habilidade)` disambiguated) + `56` Hazards (incl. *Vagalhão Kobold*). **100% of tokens** come from explicit square 2-Minute Tabletop PNGs under `assets/tokens/2mtt/*.png` (`scripts/ameacas-de-arton/actor-tokens.js`, zero legacy/root/distorted tokens). **Folders** follow the 30 Chapter 1 Sumário categories + `Doenças`/`Maldições`/`Fenômenos Rubros`/`Novos Perigos`/`Perigos Complexos` → `ND X` (`maxDepth: 2 <= 3`).
- `pub-ameacas-art-armas`, `pub-ameacas-art-equipamentos`, `pub-ameacas-art-consumiveis`, `pub-ameacas-art-tesouros`: 16 weapons (`Tabela 3-1`) + *Espada de Coral*, 4 armors/shields (`Tabela 3-2`), 45 general items (`Tabela 3-3`), 2 improvements + *Lancinante Revisado*, 8 special materials (`Tabela 3-4` + rare), 7 natural resources (`Tabelas 3-5/3-6`), 6 magic items, and 2 artifacts.
- `pub-ameacas-art-magias`: **9** spells with complete `onuse` effects and `rolls[]`: 7 new spells + expanded `Conjurar Monstro (Ameaças de Arton)` (full base text + 12 base + 2 Kobold enhancements p. 181 = `14` `onuse`) and `Conjurar Mortos-vivos (Ameaças de Arton)` (full base text + 3 base + 4 new enhancements p. 405 = `7` `onuse`), plus `Aprimoramentos: Conjurar Mortos-vivos` in `pub-ameacas-art-poderes`.
- `pub-ameacas-art-racas` & `pub-ameacas-art-poderes`: 29 `Item:race` entries using canonical `atributosDinamicos: { value: {}, description }` and `grants[].choices[].uuid` linked to 187 racial powers (all 12 *Moreau* heritages, 8 *Golem* chassis, 6 *Kallyanach* blessings, 10 *Mashin* marvels, 10 *Kobold* pack talents, *Nagah* male/female), 69 standalone `Parceiro:/Montaria:/Familiar:` powers (200 tiered `ActiveEffects`, `disabled: true, transfer: true`, Gate D20 clean), and 63 assignable hazard/disease/curse/red-phenomenon/gift/rule powers (`maxDepth <= 3`).
- `pub-ameacas-art-tabelas` (32 continuous RollTables incl. 18 `1d210` Apêndice D encounter tables), `pub-ameacas-art-diarios` (6 themed Journals, 100% resolved `@UUID` links), and `pub-ameacas-art-macros` (8 Foundry v13-safe async macros).

#### Scenario: Auditing PUB-AMEACAS-DE-ARTON conformance and full PDF parity
- **GIVEN** the 11 packs under `packs/publicacoes/ameacas-de-arton/` built by `node scripts/ameacas-de-arton/build.js --apply`
- **WHEN** `node scripts/validate-spec-conformance.js --material PUB-AMEACAS-DE-ARTON` executes
- **THEN** all checks pass with 0 errors across Gates D1–D24, `maxDepth <= 3`, Gate D5 (`@UUID` links), Gate D10 (`29` races), Gate D12 (`11` packs), Gate D20 (partner parity), Gate D22 (save sanity), Gate D23 (zero duplicate actors), and Gate D24 (100% square `2mtt/` tokens + Category → ND folders)

### Requirement: Tormenta 20 — Jogo do Ano: Atlas de Arton (`PUB-ATLAS-DE-ARTON`)
All playable content of the 484-page `Tormenta_20_JdA_Atlas_de_Arton.pdf` (`PDF page = printed page + 2`, 0 NPC statblocks, 0 new spells, 66 unique `Tabela: Origens Regionais` entries across 39 regions) SHALL reside under `packs/publicacoes/atlas-de-arton/pub-atlas-art-*` (9 packs matching `packPrefix: "pub-atlas-art"`), built declaratively via `scripts/atlas-de-arton/`:
- `pub-atlas-art-ameacas`: **5** regional/environmental `Actor:hazard` entries (`Área de Caos Arcano` ND 6, `Campo de Restrição de Vectora` ND 5, `Fiscalização da Milícia de Vectora` ND 3, `Extração de Madeira Tollon` ND 8, `Campo de Energia Positiva de Galrasia` ND 5), organized under `Perigos Regionais → ND X` (`maxDepth: 2 <= 3`), using 100% square `assets/tokens/2mtt/*.png` tokens (Gate D24 strict).
- `pub-atlas-art-poderes`: **79** standalone powers (`0` SVG icons): **66** Regional Origins (`Origem: <Nome>`) organized under `Origens Regionais → <Região>` (`maxDepth: 2 <= 3`, *Amazona de Hippion* stored once under `Deheon` referencing both *Deheon* and *Namalkah*), **6** `Parceiro: Alikunhá (<Elemento>)`, **4** regional partner powers (`Irmão Cavalo`, `Kami Incorpóreo`, `Animal Convocado`, `Povo Comum`), and **3** sidebar rule powers (`Encontrando-se Consigo Mesmo`, `Por um Punhado de Tibares`, `Personagens Puristas`).
- `pub-atlas-art-armas` (**1**: `Ferramenta Agrícola`), `pub-atlas-art-equipamentos` (**8**: 3 `Tatuagem Mística` incl. `RM +2`, `Aparato Mágico`, `Lupa`, `Títulos de Terras Expirados`, `Fragmento de Estandarte`, `Tatuagem de Tripulação`), `pub-atlas-art-consumiveis` (**4**: `Macarrão de Caravana` T$ 5, `Assado Deheoni` T$ 10, `Buquê de Thantalla` T$ 150, `Treckod` T$ 50), and `pub-atlas-art-tesouros` (**1**: `Fardo de Madeira Tollon`), all with `0` SVG icons and official `tormenta20 1.5.015` `ActiveEffect` keys (Gate D25).
- `pub-atlas-art-tabelas` (**6** continuous `1..max` RollTables: `Caos Arcano 1d8`, `Mercado de Vectora`, `Elementos de Alikunhá`, `Meses do Calendário Artoniano`, `Regiões de Arton`, `Origens Regionais de Arton`), `pub-atlas-art-diarios` (**7** cartographic-themed Journals covering Intro/Calendário, Caps. 1–5 incl. all 20 laws of *O Vigintílogo*, and Índice Completo with 100% resolved `@UUID` links), and `pub-atlas-art-macros` (**5** Foundry v13-safe async macros).

#### Scenario: Auditing PUB-ATLAS-DE-ARTON conformance and full PDF parity
- **GIVEN** the 9 packs under `packs/publicacoes/atlas-de-arton/` built by `node scripts/atlas-de-arton/build.js --apply`
- **WHEN** `node scripts/validate-spec-conformance.js --material PUB-ATLAS-DE-ARTON` executes
- **THEN** all checks pass with 0 errors across Gates D1–D25, `maxDepth <= 3`, Gate D5 (`@UUID` links), Gate D12 (`9` packs), Gate D24 (100% square `2mtt/` tokens + no generic `Atores` folder), and Gate D25 (all resistance/RD/PV-per-level ActiveEffects present and conditional Defense kept `disabled: true`)

### Requirement: Tormenta 20 — Jogo do Ano: Bestiário de Arton (`PUB-BESTIARIO-DE-ARTON`)
All playable content of the 194-page `Tormenta_20_JdA_Bestiario_de_Arton.pdf` (`PDF page = printed page + 4`, 181 Apêndice B creatures, *Baú Secreto dos Monstros* pp. 1–4, and all 10 Errata p. 190 fixes) SHALL reside under `packs/publicacoes/bestiario-de-arton/pub-best-art-*` (11 packs matching `packPrefix: "pub-best-art"`), built declaratively via `scripts/bestiario-de-arton/`:
- `pub-best-art-ameacas` (**2,113** LevelDB keys): **187** actors (`186` NPCs from `ND 1/4` to `ND S` — incl. `181` Apêndice B creatures, `Ankhenaten (Chefe Final — Mestra da Fonte)` PV `1520` / PM `171`, and **4** named Mestres do Pesadelo [*Arquean*, *Zulfahar*, *Daennya*, *Tolzir*] alongside the generic `Mestre do Pesadelo` — + `Briga de Taverna` `Actor:hazard` p. 130), organized under `<Categoria> → ND X` (`maxDepth: 2 <= 3`), using 100% square `assets/tokens/2mtt/*.png` tokens (Gate D24 strict), canonical `movement.{walk,burrow,climb,fly,swim}.{base,bonus}` objects, canonical Rule 4 skills (`outros = target - meionivel - atr - treino`), structured `tracos.resistencias` / `ic`, `buildWeaponAttack()` weapons with `extraDano`/`ataques` (**97** multi-hit weapons preserving `x2`–`x4`)/`tipo`/canonical `empunhadura: "uma"`/`proposito` (`corpo-a-corpo`/`disparo`/`arremesso`), **atomic individual `Item:poder` abilities** (0 `"Habilidades de X"` blobs, 0 raw `Magias` dumps, `(Habilidade)` suffix for spell-name collisions, `Conjuração` summary trait, maneuver `1d20+X` rolls, and **parent + independent sub-powers** for every multi-option bullet ability incl. `Múltiplas Caudas` + 4 rollable tail weapons, `Pesadelo Primordial`, 4 `Natureza do Pesadelo` powers, `Aspecto de Megalokk` w/ all 9 heads, `Rodrocentar` w/ all 5 PDF p. 154 abilities, and `Judara, Soberana dos Pesadelos` w/ `Vilã Modular`, 3 `Parte:` and 8 sub-powers), canonical embedded `Item:magia` spells (`spell-library.js` w/ `ActiveEffects`, Gate D18 clean), **bespoke unique dual-voice biographies with 0 statblock leaks (Gate D28)**, **42** PDF-verified overrides in `verified-fixes.json` (incl. *Rhayrachay* w/ `Sopro`, *Javali* clean bio, *Ceifeiro Sombrio*, *Elfo-do-Gelo Acólito da Geada*, *Protetor das Matas* w/ `Montaria Feérica (Alce)`, *Aspecto de Megalokk*, *Couatl da Luz*, *Pesadelo Polivalente*, *Mestre do Pesadelo*, *Megapeia*, *Bhargaal*, *Fera-da-Desgraça* and *Rodrocentar*), and Errata p. 190 subtypes (*Grifilho*→Animal, *Nogg*→Construto, *Khelk'kar*→khelk'kar, *Lâmias*→lâmia, *Salamandras*→salamandra, *Saedius Caecilianus*→deduped `gládio certeiro`).
- `pub-best-art-racas`: **7** `Item:race` entries (5 *Tabela A-1* + *Drigg* and *Khelk'kar* from *Baú Secreto* p. 2) with Errata p. 190 attributes (*Manotauro* `Sab -1`, *Vampiro* `+1 em dois atributos (exceto Con)`), canonical `atributosDinamicos`, and `grants[].choices[].uuid`.
- `pub-best-art-poderes` (**185** LevelDB keys): **108** standalone powers (`0` SVG icons, Gate D25 & D27 clean — active `execucao` whenever `custo > 0` or active Boss rule), covering all 47 racial traits/powers (incl. **11** *Bênçãos Vampíricas*, **9** racial powers [*Alma da Fornalha* p. 151 + 8 *Baú Secreto* p. 3], and **2** Golem chassis [*Palha*, *Topiaria*]), **26/26** `Tabela A-2` partner/familiar/engenhômato powers with tiered `ActiveEffects` (`disabled: true, transfer: true`; *Chacal* = `Montaria (Pequeno)`), **5** Pesadelo powers (`Pesadelo Primordial` + `Pesadelo de Desastre`, `Pesadelo de Fracasso`, `Pesadelo de Perseguição`, `Pesadelo de Morte`), **Chefes Finais** modular powers (**6** *Fontes de Poder*, **4** *Emanações*, **12** *Partes do Vilão Modular*), and **Licantropia** (**1** `Controlar Licantropia` Poder de Destino + **7** habilidades/formas de *Lobisomem*, pp. 109–111).
- `pub-best-art-magias` (**2**: *Megalon* Transmutação w/ 4 `onuse`, *Conjurar Noggs* Convocação w/ 2 `onuse` + `rolls[]`), `pub-best-art-armas` (**3**: *Machado de Lenha* p. 71, *Gládio* p. 105, *Arma Quebradiça* p. 129 — all `empunhadura: "uma"`, `tipo: "corpo-a-corpo"`), `pub-best-art-equipamentos` (**3**: *Amuleto de Neruíte* p. 147 w/ RD psíquico 20 AE + 2 *Mercadorias Falsificadas* w/ `equipado: false`), `pub-best-art-consumiveis` (**7**: *Veneno Ósseo* + `rolls[]`, *Bomba Óssea* + `rolls[]`/CD Des, *Mel de Abelha-Grifo*, *Língua Amaldiçoada*, *Pena de Fênix*, *Pergaminho com Erros Gramaticais*, *Poção Aguada*), `pub-best-art-tesouros` (**23**: *Carapaça de Ankthyr*, *Osso Entalhado*, *Cera de Abelha-Grifo* + 20 extractable reagents/larva), `pub-best-art-tabelas` (**10** continuous `1..max` RollTables), `pub-best-art-diarios` (**7** Journals w/ 100% `@UUID` links), and `pub-best-art-macros` (**7** Foundry v13-safe async macros).

#### Scenario: Auditing PUB-BESTIARIO-DE-ARTON conformance and Errata p. 190
- **GIVEN** the 11 packs under `packs/publicacoes/bestiario-de-arton/` built by `node scripts/bestiario-de-arton/build.js --apply`
- **WHEN** `node scripts/validate-spec-conformance.js --material PUB-BESTIARIO-DE-ARTON` executes
- **THEN** all checks pass with 0 errors across Gates D1–D28, `maxDepth <= 3`, Gate D5 (`@UUID` links), Gate D10 (`7` races), Gate D12 (`11` packs), Gate D24 (100% square `2mtt/` tokens + Category → ND folders), Gate D25 (only valid `tracos.resistencias.*` keys), Gate D26 (weapon names, zero duplicate-word patches, verified table/macro/item icons, multiform NPC weapons), Gate D27 v2 (canonical movement, `uma`, `equipado: false`, bespoke voices, 0 blob/garbage powers, 26/26 `Parceiro:` AEs), Gate D28 (0 bio statblock leaks, 0 corrupted power titles), and all 10 Errata p. 190 fixes are verified

### Requirement: Complete v3 Adaptation of `PUB-GUIA-DE-NPCS` (*Guia de NPCs*, JdA)
The publication `Tormenta_20_JdA_Guia_de_NPCs.pdf` (83 PDF pages, `PDF = book + 2`) SHALL be published under `packs/publicacoes/guia-de-npcs/pub-guia-npcs-*` with **9** segregated v3 packs covering **97** actors (`93` entries from *Criaturas por ND* p. 80 / PDF p. 82 + `4` explicit summon/minion statblocks: *Guarda-Costas de Elite*, *Sapo de Batalha*, *Capanga da Irmandade*, *Capanga (Mercador Desonesto)*), **43** standalone items (**4** Poderes Concedidos with exact PDF names — *Investida Tempestade*, *Liberdade Irrestrita*, *Ginete Altivo*, *Salto Anurídeo* —, **8** `Parceiro:`/`Montaria:` w/ ActiveEffects [incl. *Rainha Euphana*], **6** *Truques Mercenários*, *Preparação de Batalha* [Universal 2, Convocação, `onuse` `+1 PM`], **13** armas [incl. *Pistola-Tambor* base T$ 2.100], **9** equipamentos/artefatos com `equipado: false` e `penalidade <= 0`, **2** tesouros/reagentes), **7** continuous RollTables (`1..max`), **6** self-contained journals (`242` `@UUID` links) and **6** Foundry v13-safe macros.

#### Scenario: `PUB-GUIA-DE-NPCS` passes Gates D1–D32 and `audit:pdf` v7
- **GIVEN** the 9 built packs in `packs/publicacoes/guia-de-npcs/pub-guia-npcs-*`
- **WHEN** `npm run ci:v3` and `node scripts/audit-pdf-completeness.js --material PUB-GUIA-DE-NPCS --strict` execute
- **THEN** all checks pass with 0 errors across Gates D1–D32, `97` actors use square `2mtt/` tokens, `smallCapsLeaks === 0`, `dupShadowHeaders === 0`, `dotEGlyphs === 0`, and all `242` `@UUID` journal links resolve
