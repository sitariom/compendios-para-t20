# items-specification Delta

## ADDED Requirements

### Requirement: Two-Column Equipment Table and Publication Power Extraction
`scripts/extrair-itens.js` and `scripts/extrair-poderes.js` SHALL extract 2-column `Item | Preço | Espaços` equipment tables by column X-bounds and bullet-formatted publication powers (`• Nome. Descrição`) without cross-column contamination, spell collisions, or invented `chatFlavor`.

#### Scenario: Extracting 2-column general equipment without column bleed
- **GIVEN** a 2-column equipment table page in `PUB-DEUSES-DE-ARTON` or `PUB-AMEACAS-DE-ARTON`
- **WHEN** geometric extraction runs on that page
- **THEN** each item retains its own column category, price, and weight without mixing adjacent columns
- **AND** authored documents pass `avrl` and `validate:conformance` with 0 errors

#### Scenario: Extracting publication powers cleanly
- **GIVEN** bullet-formatted powers in `PUB-LIVRO-BASICO`, `PUB-HEROIS-DE-ARTON`, `PUB-DEUSES-DE-ARTON`, or `PUB-GHANOR-RPG`
- **WHEN** `extrair-poderes.js --apply` runs
- **THEN** generated `poder` items omit canonical spells, keep `chatFlavor` empty, and include verbatim source text
