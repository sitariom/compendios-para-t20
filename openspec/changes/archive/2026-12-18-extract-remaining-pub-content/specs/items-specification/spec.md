# items-specification Delta

## ADDED Requirements

### Requirement: Heading-Block Powers, Races, Classes, Origins, and Ghanor Spells Extraction
The publication extraction pipeline SHALL extract:
1. Heading-block and small-caps powers (General, Concedidos, Tormenta, Raça, Grupo, Distinções, Complicações with `tipo: "complicacao"`, Origens with `tipo: "origem"`, and Skyfall Trilhas/Concedidos) using deterministic typographic styles (`Tormenta20-Regular`, `InknutAntiqua`, `AGaramondPro-Bold`) without colliding with canonical spells or inventing `chatFlavor`.
2. Playable `Item:race` and `Item:classe` documents in `pub-*-racas` and `pub-*-classes` conforming to the Tormenta20 Foundry DataModel (`system.atributos`, `system.atributosDinamicos`, `system.pvPorNivel`, `system.pmPorNivel`, `system.niveis`, `system.pericias`, verified icons, verbatim description + `Fonte:`).
3. Ghanor RPG spells (`Erudita`, `Rústica`, `Clérigo`, `Druida`, `S. ...`) from 3-column layout into `pub-ghanor-rpg-magias` passing `validate:conformance` Gate A/A2.

#### Scenario: Extracting non-bullet General Powers cleanly
- **GIVEN** heading-block General Powers in `PUB-LIVRO-BASICO`, `PUB-HEROIS-DE-ARTON`, `PUB-DEUSES-DE-ARTON`, or `PUB-GHANOR-RPG`
- **WHEN** `extrair-poderes.js --apply` runs
- **THEN** powers retain their verbatim body and `Fonte: <publicação>, p. N.` citation with empty `system.chatFlavor` and zero canonical spell collisions

#### Scenario: Extracting playable Races and Classes
- **GIVEN** race and class sections in `PUB-LIVRO-BASICO`, `PUB-HEROIS-DE-ARTON`, `PUB-DEUSES-DE-ARTON`, `PUB-AMEACAS-DE-ARTON`, `PUB-GHANOR-RPG`, or `PUB-SKYFALL-RPG`
- **WHEN** `extrair-racas-classes.js --apply` runs
- **THEN** `Item:race` and `Item:classe` documents are saved in `pub-*-racas` / `pub-*-classes`, registered in `module.json`, and pass `validate:conformance` with 0 errors
