## ADDED Requirements

### Requirement: Torre dos Pesadelos (`PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS`) in Hierarchical Compendia

All playable content of *Torre dos Pesadelos* SHALL reside under `packs/publicacoes/torre-dos-pesadelos/pub-torre-pesadelos-*`, one pack per document type, and SHALL NOT duplicate content that already exists in the Tormenta20 system compendia or in the legacy packs.

#### Scenario: Canonical audit of PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS

- **GIVEN** the compendia `pub-torre-pesadelos-*` and the 12 pages extracted from `Tormenta_20_JdA_Torre-dos-Pesadelos.pdf`
- **WHEN** `npm run validate:pub:torre-pesadelos`, `npm run ci:quality` and the Playwright screen gate run
- **THEN** 100% of the documents pass the Tormenta20 DataModels with 0 errors
- **AND** every document carries a `Fonte:` reference to the page it was adapted from
- **AND** no legacy document is created, moved or removed

#### Scenario: Pack layout covers every document type of the adventure

- **GIVEN** the adventure's 12 pages and its 2 published statblocks
- **WHEN** the packs are inspected
- **THEN** `pub-torre-pesadelos-ameacas` holds *Cativo* (ND 5) and *Centro Nervoso de Arquean* (ND 10)
- **AND** `pub-torre-pesadelos-itens` holds the *Tomo do Pesadelo* and the *Centelha Onírica Menor*
- **AND** `pub-torre-pesadelos-diarios` holds the adventure with one page per scene
- **AND** `pub-torre-pesadelos-tabelas` holds the `1d4` nightmare event table
- **AND** `pub-torre-pesadelos-macros` holds the game master panel

#### Scenario: Published spells are referenced, never recreated

- **GIVEN** the intake candidates flagged as `Magia` (*Sonho*, *Adaga Mental*, *Desejo*, *Intervenção Divina*, *Área Escorregadia*)
- **WHEN** the publication packs are inspected
- **THEN** no `spell` document exists in any `pub-torre-pesadelos-*` pack
- **AND** the journal references the Tormenta20 system compendium instead

#### Scenario: Statblock fidelity against the extracted source

- **GIVEN** the *Cativo* statblock published on page 9 and the *Centro Nervoso de Arquean* statblock on page 11
- **WHEN** the validator compares stored actors with the extracted text
- **THEN** defence, hit points, damage reduction, immunities, attributes and skills match the published values exactly
- **AND** rules with no DataModel field (*Regeneração Biomecânica* 40 PV per structure, *Natureza Onírica* 25%, *Partilhar Pesadelo* 30 m aura) are preserved verbatim in the ability text

#### Scenario: Compendium registration stays hierarchical

- **GIVEN** `module.json` with its `packFolders` tree
- **WHEN** the injector registers the new packs
- **THEN** the five packs appear under `Tormenta 20 — Livros & Aventuras` → `Torre dos Pesadelos`
- **AND** no existing pack changes name, path or type
