## ADDED Requirements

### Requirement: DB 233 Race Variant, Mystico Class, Zipana Weapon, and Controlar Ar Spell
`db-0233-racas` SHALL contain `Qareen Ubaneri` (`type: "race"`). `db-0233-classes` SHALL contain `Místico` (`type: "classe"`). `db-0233-armas` SHALL contain `Zipana` (`type: "arma"`). `db-0233-magias` SHALL contain `Controlar Ar` (`type: "magia"`, Divina 2, Transmutação).

#### Scenario: Core DB 233 non-power items validation
- **GIVEN** `Qareen Ubaneri`, `Místico`, `Zipana`, and `Controlar Ar` across `db-0233-{racas,classes,armas,magias}`
- **WHEN** `npm run audit` and `npm run validate:db233` execute
- **THEN** all documents pass 16-char ID, Tormenta20 schema, and verified icon checks with 0 errors

### Requirement: DB 233 Origins, Mystico Powers, Distinctions, and Partner Kharad
`db-0233-poderes` SHALL contain all 4 Ubani regional origins, 6 Kipane lineages, 9 Místico class features, 46 Místico powers, 6 elemental guides, 3 distinction marks and 15 distinction powers (*Gêmeo do Trovão*, *Retalhador Panzajiri*, *Senhor das Chamas*), and `Parceiro: Kharad`.

#### Scenario: Validating DB 233 powers and ActiveEffects
- **GIVEN** the item documents in `db-0233-poderes`
- **WHEN** `npm run audit` and `npm run validate:db233` execute
- **THEN** all documents pass 16-char ID, Tormenta20 schema, verified icon, and ActiveEffect checks with 0 errors
