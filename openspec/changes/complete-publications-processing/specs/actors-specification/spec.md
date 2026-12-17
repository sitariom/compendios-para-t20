# actors-specification Delta

## ADDED Requirements

### Requirement: Automated Publication Threat Extraction Parity
`scripts/extract-statblocks.py` and `scripts/rodar-atores.js` SHALL extract complete statblocks across all `PUB-*` layouts, assign 2-Minute Tabletop PNG tokens and verified icons (never `mystery-man.svg`), preserve existing actors by normalized name, and emit verbatim two-voice biographies passing Gate B1/B2.

#### Scenario: Extracting Ghanor and Bestiario do Folclore statblocks
- **GIVEN** `PUB-GHANOR-RPG` (`Nome/ND` separated by lore) and `PUB-BESTIARIO-FOLCLORE` (`(ND x)` and multi-column continuation)
- **WHEN** `rodar-atores.js --apply` runs on those publications
- **THEN** extracted actors use 2-Minute Tabletop `.png` tokens and verbatim PDF two-voice biographies
- **AND** `validate:conformance` passes with 0 errors
