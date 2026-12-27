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
- `pub-livro-base-ameacas`: 120 actors (80 NPCs, 3 Troll variants, 23 Armadilhas, 10 Perigos Simples/Ambientais, 4 Perigos Complexos; mindless undead with `int: -5`; canonical observer `Grunk Ferroforja, Goblin Escriba`), organized in **36 `!folders!`** under `Atores` (19 ND subfolders), `Perigos` (10 ND subfolders), and `Perigos Complexos` (4 ND subfolders).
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
All playable content of the 332-page `Tormenta_20_JdA_Herois_de_Arton.pdf` (`PDF page = printed page + 2`) SHALL reside under `packs/publicacoes/herois-de-arton/pub-herois-art-*` (13 packs matching `packPrefix: "pub-herois-art"` in `scripts/catalogo-init.js` and `PUB_ALIASES`), built exclusively via modular declarative scripts under `scripts/herois-de-arton/`:
- `pub-herois-art-ameacas`: 5 starter NPC companions (*O Melhor Amigo*, `ND 1/2`, dual-voice biographies, `Grunk Ferroforja, Goblin Escriba`, 2MTT PNG tokens) + 12 `Actor:bases` templates covering all 6 portes (`Mínima`..`Suprema`) and 6 real PDF base types (`Centro de Poder`, `Empreendimento`, `Esconderijo`, `Fortificação`, `Móvel`, `Residência`).
- `pub-herois-art-racas` (5 new races with full `atributos`, `atributosDinamicos`, and `system.grants` `@UUID` links) and `pub-herois-art-classes` (*Treinador* + 14 variant classes).
- `pub-herois-art-poderes`: 30 split origins (`Origem: <Nome>` + 30 exclusive origin powers), racial abilities & Tabela 1-22 powers (+ *Ginete de Javali*), 14 core class powers (+ 7 *Golpe Pessoal* effects), *Treinador* (incl. 22 Truques) & 14 variant class powers, general powers (Combate, Destino, Magia, Tormenta, Grupo), 36 *Distinções* (summary + 191 powers), 54 *Complicações*, 19 *Complicações de Idade*, 2 *Culinária Avançada* general powers, 7 *Objetivos Heroicos*, 9 *Papéis no Grupo*, 80 *Construções*, and 7 *Unidades Militares*.
- `pub-herois-art-armas`, `pub-herois-art-equipamentos`, `pub-herois-art-consumiveis`, `pub-herois-art-tesouros`: Tabelas 3-1 to 3-5, *Capangas*, *Veículos*, *Culinária Avançada* (20 Ingredientes + 27 Pratos), 76 *Encantos Mágicos* (22 Armas, 20 Armaduras/Escudos, 26 Esotéricos, 8 Acessórios), Tabelas 3-9 to 3-12 magic items, *Itens Inteligentes*, 32 *Itens Amaldiçoados*, and 8 *Artefatos*.
- `pub-herois-art-bases`: 41 *Cômodos* (`Item:comodo`, Tabela 3-7) and 25 *Mobílias* (`Item:mobilia`, Tabela 3-8) with `transfer: false` ActiveEffects.
- `pub-herois-art-magias`: 22 new spells (18 arc, 4 uni) organized by Circle → School with 58 `onuse` effects and `rolls[]` for prose damage (*Ossos de Adamante*).
- `pub-herois-art-diarios` (5 themed Journals connected via `t20-hub-nav`, footers `← →`, zero raw PDF dumps, 100% resolved `@UUID` links covering Tabela 3-6 corrected maintenance costs, Tabela 4-2, Exploração de Masmorras, Domínios Tabelas 4-9 & 4-12, and all Cap. 4 optional rules), `pub-herois-art-tabelas` (44 RollTables covering 1..max with zero gaps/overlaps incl. *Templo do Conflito Eterno*), and `pub-herois-art-macros` (7 Foundry v13-safe `async try/catch` macros).

#### Scenario: Auditing PUB-HEROIS-DE-ARTON conformance and full PDF parity
- **GIVEN** the 13 packs under `packs/publicacoes/herois-de-arton/` built by `node scripts/herois-de-arton/build.js --apply`
- **WHEN** `npm run ci:v3` runs
- **THEN** `PUB-HEROIS-DE-ARTON` passes Gates A/B/C/D1–D14 with 0 errors
- **AND** `pub-herois-art-bases` stores all 41 `comodo` and 25 `mobilia` items with `transfer: false` effects
- **AND** `pub-herois-art-equipamentos` and sibling item packs contain all 76 `Encanto: <Nome>` entries
