# catalogo-adaptacoes Specification

## Purpose

Define o contrato normativo do Catálogo Cumulativo de Adaptações T20 → Foundry VTT (`catalogo/`), sua taxonomia hierárquica de publicações, o inventário retroativo do acervo manual legado, os estados de ciclo de vida e as regras de escalonamento e reentrada.

## Requirements

### Requirement: Cumulative Adaptation Catalog and Source Tracking
O repositório SHALL manter em `catalogo/` a fonte de verdade de todas as publicações e artefatos (`catalogo.json`, `artefatos.json`, `CATALOGO.md`, `auditoria.jsonl` e `materiais/<ID>/`). Todo material descoberto nas fontes indexadas MUST ser registrado com seu identificador canônico e hash SHA-256 dos arquivos de origem.

#### Scenario: Indexing existing and newly discovered source materials
- **GIVEN** source directories containing processed and unprocessed Tormenta20 PDFs
- **WHEN** `npm run catalogo:init` (ou varredura de catálogo) executes
- **THEN** `catalogo/catalogo.json` records every processed edition with its SHA-256 hash and every unprocessed file as `REGISTRADO`
- **AND** `catalogo/CATALOGO.md` renders the up-to-date summary table per series and edition

### Requirement: Retroactive Inventory of Legacy Manual Content
Todo documento existente nos 6 packs originais (`Ameacas_T20`, `Itens_T20`, `Macros_T20`, `Tabelas_T20`, `Diarios_T20`, `Playlist_T20`) proveniente de adaptações manuais anteriores ao catálogo SHALL ser catalogado retroativamente em `catalogo/artefatos.json` agrupado por sua publicação/pasta de origem com status `LEGADO_MANUAL`, sem ser alterado, duplicado ou movido até que sua publicação seja explicitamente incluída em lote de reprocessamento.

#### Scenario: Preserving manual legacy items while cataloging them
- **GIVEN** pre-existing manual threats and items in folders such as `Ameaças de Arton`, `Coração de Rubi`, or legacy `Dragão Brasil`
- **WHEN** the retroactive catalog scan runs
- **THEN** every legacy document is inventoried in `catalogo/artefatos.json` with `origem_tipo: "LEGADO_MANUAL"` and its current pack and UUID
- **AND** its binary LevelDB record in the legacy pack remains untouched

### Requirement: Hierarchical Publication Taxonomy
Toda adaptação catalogada SHALL seguir a taxonomia: revistas com campanha (`Publicação -> Campanha -> Edição -> Compêndios`), revistas sem campanha (`Publicação -> Edição -> Compêndios`), e publicações individuais ou livros (`Publicação -> Capítulo/Sessão/Aventura -> Compêndios`). Compêndios de `Item` SHALL ser segregados por subtipo ao lado de `ameacas`, `diarios`, `tabelas`, `macros` e `playlists`, instanciando apenas packs não vazios.

#### Scenario: Mapping an edition with threats, powers, equipment, and journal
- **GIVEN** an edition such as `RT20-028` containing `npc`/`hazard`, `equipamento`, `poder`, `JournalEntry`, `RollTable`, and `Macro` documents
- **WHEN** the hierarchical pack plan is generated
- **THEN** the target path places them under `Revista Tormenta 20` / `Fúlgor dos Deuses` / `Edição 28 — Aço e Arcano`
- **AND** separates `equipamento` (`rt20-028-equipamentos`) from `poder` (`rt20-028-poderes`) without creating empty packs for absent subtypes

### Requirement: Migration Plan for Agent-Created Editions (`DB #226–#232` and `RT20 #25–#28`)
Todas as entidades criadas pelas rotinas automatizadas de `Dragão Brasil #226–#232` e `Fúlgor dos Deuses #25–#28` SHALL possuir um plano determinístico de migração (`scripts/migrate-hierarchical-packs.js`) capaz de rodar em modo `--dry-run` (gerando `catalogo/plano-migracao.json` sem mutação) e `--apply` (migrando documentos para os packs hierárquicos, atualizando `module.json`, reescrevendo 100% dos `@UUID[...]` referenciados e removendo cópias dos packs legados).

#### Scenario: Dry-run verification of migration plan
- **GIVEN** created documents for `DB #226–#232` and `Fúlgor #25–#28` currently stored in the 6 core packs
- **WHEN** `node scripts/migrate-hierarchical-packs.js --dry-run` runs
- **THEN** `catalogo/plano-migracao.json` maps every created document ID to its exact target hierarchical pack and new UUID
- **AND** verifies zero ID collisions and zero unresolved `@UUID` references before applying changes

### Requirement: Prohibition of Legacy Host Paths
Nenhum script ativo, especificação ou artefato do catálogo SHALL conter referências hardcoded a caminhos legados do ambiente anterior (`/home/orange/...`).

#### Scenario: Checking codebase for legacy paths
- **GIVEN** active automation and extraction scripts in `scripts/`
- **WHEN** the repository is scanned for `/home/orange/`
- **THEN** zero occurrences are found in active execution paths

### Requirement: Intake Artifacts for Registered Publications

Todo material com status `REGISTRADO` SHALL passar pelo intake documental antes de qualquer adaptação, e `scripts/catalogo-intake.js` MUST gravar em `catalogo/materiais/<ID>/` a extração por página (`extracao.json`, schema `paginas[{pagina, texto, texto_norm}]`), o `digest.md` e o `mapa_pdf_artefatos.json`.

#### Scenario: Registered publication receives its extraction artifacts

- **GIVEN** um material `REGISTRADO` cuja `arquivo_fonte` existe
- **WHEN** `npm run catalogo:intake -- --material <ID>` executa
- **THEN** `catalogo/materiais/<ID>/extracao.json` contém todas as páginas do PDF com `texto` e `texto_norm`
- **AND** `digest.md` e `mapa_pdf_artefatos.json` existem e o material passa a `EM_DIGESTAO` com `hash_fonte` preenchido

### Requirement: Intake Catalog Bookkeeping

O intake SHALL registrar em `catalogo.json` o `hash_fonte` (SHA-256 do PDF) e a `cobertura_pdf` de cada material processado, MUST marcar todo item do mapa como `CANDIDATO_INTAKE` com `origem_rastreavel: HEURISTICA_INTAKE` e MUST NOT promover material a `VALIDADO`/`PUBLICADO`, deixando a adaptação e a validação para o motor micro e os gates existentes.

#### Scenario: Intake leaves promotion to the existing gates

- **GIVEN** um material `REGISTRADO` recém-ingerido
- **WHEN** o intake termina
- **THEN** `catalogo.json` traz `hash_fonte` e `cobertura_pdf` preenchidos e o status máximo alcançado é `EM_DIGESTAO`
- **AND** todo item do `mapa_pdf_artefatos.json` é `CANDIDATO_INTAKE` com `origem_rastreavel: HEURISTICA_INTAKE`

#### Scenario: Idempotent reexecution

- **GIVEN** um material já em `EM_DIGESTAO` com `hash_fonte` igual ao do PDF atual
- **WHEN** `npm run catalogo:intake` executa sem `--force`
- **THEN** o material não é reescrito e o relatório informa `ignorado (hash igual)`

### Requirement: Intake Isolation from Compendium Packs

O intake MUST NOT escrever em `packs/`, para que a ingestão documental nunca altere artefatos publicados.

#### Scenario: Intake run leaves every pack untouched

- **GIVEN** um lote de materiais `REGISTRADO` a ingerir
- **WHEN** o intake executa sobre o lote completo
- **THEN** nenhum pack em `packs/` é modificado
- **AND** o `git status` fica restrito a `catalogo/` e `scripts/`

### Requirement: Intake Coverage and Audit Failures

O intake SHALL registrar `EXTRACAO_INSUFICIENTE` em `pendencias.md` quando a cobertura textual ficar abaixo de `--min-cobertura`, e a auditoria de intake MUST falhar com código de saída 1 diante de material inconsistente.

#### Scenario: Scanned PDF without text layer

- **GIVEN** um PDF cuja extração fica abaixo de `--min-cobertura`
- **WHEN** o intake executa
- **THEN** `pendencias.md` do material registra `EXTRACAO_INSUFICIENTE` com a cobertura medida
- **AND** nenhum texto é inventado e nenhum candidato é gerado a partir de página vazia

#### Scenario: Intake audit fails loudly

- **GIVEN** um material `EM_DIGESTAO` sem `extracao.json` ou com `hash_fonte` divergente do arquivo atual
- **WHEN** `npm run catalogo:intake:audit` executa
- **THEN** o material é listado como falha com o motivo
- **AND** o processo termina com código de saída 1

### Requirement: Era-Gated Adaptation Queue

Todo material adaptado SHALL ter `sistema_era = "T20"` registrado no catálogo, decidido por evidência textual (`Defesa` + `fort/ref/von`, `Pontos de Vida`, `PV`) e nunca por data, edição ou título. Materiais classificados `TORMENTA_RPG_3.5` ou `INDEFINIDO` MUST NOT entrar na fila de adaptação sem um registro explícito de conversão, porque converter fichas de outro sistema exigiria inventar números.

#### Scenario: Tormenta20 edition enters the queue

- **GIVEN** um material cujo texto tem `Defesa 13` com `fort/ref/von` e `Pontos de Vida`
- **WHEN** o classificador de era roda
- **THEN** o catálogo registra `sistema_era: "T20"` com as contagens e as páginas testemunhas
- **AND** o material fica elegível para adaptação

#### Scenario: Legacy 3.5 edition stays out

- **GIVEN** um material cujo texto tem `CA 24 (+…)` e `For 10, Des 14`
- **WHEN** o classificador roda
- **THEN** o catálogo registra `sistema_era: "TORMENTA_RPG_3.5"`
- **AND** o material não entra na fila de adaptação

#### Scenario: Mixed-system edition is adapted per article

- **GIVEN** uma edição com um artigo em Tormenta20 (p. 68) e outro em 3DeT Victory (p. 92)
- **WHEN** a adaptação da edição roda
- **THEN** apenas o artigo compatível gera artefatos
- **AND** o validador da edição falha se um artefato citar texto do artigo de outro sistema
