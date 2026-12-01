## ADDED Requirements

### Requirement: Batch Intake of Registered Publications

Todo material com status `REGISTRADO` SHALL passar pelo intake documental antes de qualquer adaptação: `scripts/catalogo-intake.js` MUST gravar em `catalogo/materiais/<ID>/` a extração por página (`extracao.json`, schema `paginas[{pagina, texto, texto_norm}]`), o `digest.md` e o `mapa_pdf_artefatos.json`, e MUST atualizar `catalogo.json` com `hash_fonte` (SHA-256 do PDF) e `cobertura_pdf`. O intake MUST NOT escrever em `packs/`, MUST NOT promover material a `VALIDADO`/`PUBLICADO` e MUST marcar todo item do mapa como `CANDIDATO_INTAKE` com `origem_rastreavel: HEURISTICA_INTAKE`, deixando a adaptação e a validação para o motor micro e os gates existentes.

#### Scenario: Registered publication receives its extraction artifacts

- **GIVEN** um material `REGISTRADO` cuja `arquivo_fonte` existe
- **WHEN** `npm run catalogo:intake -- --material <ID>` executa
- **THEN** `catalogo/materiais/<ID>/extracao.json` contém todas as páginas do PDF com `texto` e `texto_norm`
- **AND** `digest.md` e `mapa_pdf_artefatos.json` existem e o material passa a `EM_DIGESTAO` com `hash_fonte` preenchido
- **AND** nenhum pack em `packs/` é modificado

#### Scenario: Idempotent reexecution

- **GIVEN** um material já em `EM_DIGESTAO` com `hash_fonte` igual ao do PDF atual
- **WHEN** `npm run catalogo:intake` executa sem `--force`
- **THEN** o material não é reescrito e o relatório informa `ignorado (hash igual)`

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
