## ADDED Requirements

### Requirement: Canonical Threat Actors and Complex Hazard of Dragao Brasil 233 (Coracao de Aco)
All canonical threats and the complex hazard from *Breves Jornadas: Coração de Aço* (DB #233, p. 54–58) SHALL reside in `db-0233-ameacas` under `packs/revistas/dragao-brasil/edicao-233/db-0233-ameacas` with 16-char `gq8233*` IDs, 34+ skills under `system.pericias`, dynamic defense base (`base + des === value`), atomic abilities, verbatim resistances, and 2-Minute Tabletop transparent tokens.

#### Scenario: Coracao de Aco NPCs and Hazard schema validation
- **GIVEN** the four threats (`Glop de Óleo` ND `1/2`, `Braço Mecânico` ND `1`, `Axel` ND `4`, `Kharad Mecanizado` ND `4`) and the complex hazard (`Atravessar o Galpão` ND `3`)
- **WHEN** the actor documents are validated
- **THEN** Glop de Óleo has size `peq`, ND `1/2`, defense 13 (`base 11 + Des 2`), PV 15, fire immunity, `Pancada +9 (1d6+3, +1d6 fogo)`, and `Corpo Combustível`
- **AND** Braço Mecânico has size `grd` (`2x2`), ND `1`, defense 16 (`base 18 + Des -2`), PV 35, RD 5, `Pancada +9 (1d6+4)`, `Agarrar Aprimorado (+11)`, and `Constrição (2d6+4)`
- **AND** Axel has size `med`, ND `4`, defense 23 (`base 23 + Des 0`), PV 140, CD 18, fire immunity, `Duas pancadas +14 (2d6+5)`, and atomic powers (`Combatente Misericordioso`, `Fonte Elemental do Fogo`, `Pancada Atordoante`)
- **AND** Kharad Mecanizado has size `grd` (`2x2`), ND `4`, defense 20 (`base 22 + Des -2`), PV 100, RD 5, `Pancada +14 (2d8+5, +1d6 eletricidade)`, skills including `Ofício` (`arme`, `arte`, `enge` `+12`) and `Pilotagem +8`, and atomic powers (`Liberar Vapor`, `Marcha do Progresso`, `Pulso Elétrico`, `Sensores`, `Tremor`)
- **AND** Atravessar o Galpão uses type `hazard`, ND `3`, and verbatim rules from page 54
