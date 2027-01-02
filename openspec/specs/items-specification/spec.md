# items-specification Specification

## Purpose
The items-specification capability defines the authoritative specification and quality contracts for creating and validating all Item documents (Combat Powers, General Powers, Spells, Weapons, Armors, Shields, Consumables, and Magic Items) in the Tormenta20 system for Foundry VTT within the compendios-para-t20 repository.

## Requirements

### Requirement: General and Combat Powers Schema
Every power item SHALL conform to the Tormenta20 Item Creator Macro V8 schemas. Standalone powers MUST specify `system.tipo` (`racial`, `classe`, or `geral` — legacy `ability`/`concedido`/`origem`/`distincao`/`complicacao` remain accepted for older packs), and when `system.tipo === "geral"` a valid `system.subtipo` (`combate`, `concedido`, `tormenta`, `destino`, `magia`, `distincao`, `origem`, `parceiro`, or `geral`). Assignable rules traits that do not map to another Foundry Item type (e.g., *Condições*, *Doenças*, *Parceiros*, *Montarias*, *Familiares*, *Origens*) SHALL be modeled as `Item:poder` with `system.tipo: "geral"`, `system.subtipo: "geral"`, descriptive `system.tags`, and dedicated subfolders. Execution action type (`padrao`, `movimento`, `reacao`, `livre`, or `passiva`), PM activation cost, prerequisites, and cleanly formatted HTML description faithfully reproducing the verbatim text from the source PDF MUST be populated.

#### Scenario: Creating a combat power from Caverna do Saber
- **GIVEN** a new combat power published in Dragão Brasil
- **WHEN** the item document is constructed
- **THEN** `system.tipo` is set to `geral`
- **AND** `system.subtipo` is set to `combate`
- **AND** `system.ativacao.execucao` and `system.ativacao.custo` reflect the published rule text
- **AND** `system.description.value` contains the verbatim PDF description text with prerequisites in bold

#### Scenario: Assignable rules traits stored as general powers
- **GIVEN** conditions, diseases, partners, mounts, familiars, or origins from a publication such as *Livro Básico (JdA)*
- **WHEN** they are authored into `*-poderes`
- **THEN** each item uses `type: "poder"`, `system.tipo: "geral"`, and `system.subtipo: "geral"`
- **AND** conditions and diseases are kept in separate source modules (`items-condicoes.js` vs `items-doencas.js`) and distinct subfolders (`Condições` vs `Doenças`)

### Requirement: Prohibition of Invented Power Flavor Text (Standalone Rule Items)
For **standalone** player/rule items (e.g. `packs/*-poderes`, `packs/*-magias`, `packs/Itens_T20`), artificial, invented, or homebrew roleplay quotes and decorative blockquotes MUST NOT be injected into `system.description.value` or `system.chatFlavor`; `system.chatFlavor` SHALL stay empty unless the published source explicitly provides flavor text (and MUST NEVER contain `"Habilidade especial ativada!"`).

#### Scenario: Standalone power published without flavor text
- **GIVEN** a standalone power whose source PDF gives only rules text
- **WHEN** the item document is constructed
- **THEN** `system.chatFlavor` is empty
- **AND** `system.description.value` contains no quote or blockquote that the publication does not carry

### Requirement: Immersive Chat Flavor for NPC-Embedded Combat Items
For **NPC-embedded** subdocuments (`!actors.items!` of types `arma`, `poder`, `magia`), `system.chatFlavor` SHALL display an evocative spoken line or onomatopoeia inside `<blockquote>` followed by a clean narrative action `<p>` (never repeating merely the item's own name such as `"Socão!"` or `"Tridente!"`, never emitting double punctuation `</p>. `, and never using `"Habilidade especial ativada!"`).

#### Scenario: NPC weapon, power or spell produces immersive chat card
- **GIVEN** an NPC-embedded `arma`, `poder` or `magia` authored with `flavorPhrase` and `flavorAction`
- **WHEN** `buildWeaponAttack()`, `buildSpecialPower()` or `buildSpellItem()` constructs the item
- **THEN** `system.chatFlavor` contains a `<blockquote>` quote distinct from the item name
- **AND** contains no `</p>. ` double-punctuation artifact

#### Scenario: Gate rejects lazy item-name echo or empty NPC chatFlavor
- **GIVEN** an NPC-embedded `arma`, `poder` or `magia` in a non-legacy pack whose `chatFlavor` lacks a `<blockquote>` or repeats only the item name
- **WHEN** `v3-pack-writer.js` or `npm run validate:conformance` (Gate D3) runs
- **THEN** validation fails naming the actor and item

### Requirement: Weapon Attack Builder Parameter Contract
`buildWeaponAttack()` in `scripts/create-entry.js` SHALL honor all canonical parameter aliases used by declarative authoring scripts: `skill`/`periciaAtaque`, `bonusDano`, `extraDano`/`danoExtra`+`tipoDanoExtra`, `criticoM`/`criticoMargem`, `criticoX`/`criticoMultiplicador`, `ataqueBonusDiff`, `ataques`, and `qtd`.

#### Scenario: Multi-attack weapon with bonus damage and extra elemental damage
- **GIVEN** `buildWeaponAttack({ name: 'Pancada', skill: 'luta', dano: '2d8', bonusDano: 4, tipoDano: 'impacto', extraDano: [{ formula: '1d6', tipo: 'eletricidade' }], criticoM: 19, criticoX: 3, ataques: 2 })`
- **WHEN** the weapon item is built
- **THEN** `system.dano` is `"2d8+4"`, `system.criticoM` is `19`, `system.criticoX` is `3`, `system.ataques` is `2`
- **AND** `system.rolls` contains `ataque0` (`luta`), `dano1` (`2d8+4`/`impacto`) and `dano2` (`1d6`/`eletricidade`)

### Requirement: Tormenta20 v1.5.015 Armor and Shield ActiveEffects
Because equipping armor or a shield without an `ActiveEffect` on `type: "npc"` in Tormenta20 `1.5.015` does NOT automatically adjust Defense or armor penalty (`pda`), standalone armor and shield items providing numeric Defense/PDA modifiers SHALL carry canonical `BaseEffect` subdocuments in `!items.effects!`.

#### Scenario: Standalone armor item applies Defense and PDA via ActiveEffect
- **GIVEN** a standalone armor item (e.g. *Couraça Reforçada*)
- **WHEN** the item is equipped on an actor in Foundry VTT `13.351` / `tormenta20` `1.5.015`
- **THEN** its `BaseEffect` subdocument updates `system.attributes.defesa.outros` and `system.pericias.{acro,furt,ladi}.outros`

### Requirement: Equipment Combat Statistics
Manufactured and natural weapons, armors, and shields SHALL define complete combat statistics including equipment slot, hands required (`empunhadura`), damage die, damage type (`corte`, `perfuracao`, `impacto`, etc.), critical threat range (`criticoM`) and multiplier (`criticoX`), defense bonus, armor penalty (`penalidade`), range category, and `description` faithful to the official PDF.

#### Scenario: Registering a two-handed manufactured weapon
- **GIVEN** a weapon item such as Espada Bastarda or Machado de Guerra
- **WHEN** the equipment document is saved in `packs/Itens_T20`
- **THEN** `type` is set to `arma`
- **AND** `system.empunhadura` is set to `duas` or `uma`
- **AND** `system.critico` contains numeric threat range and multiplier
- **AND** `system.dano` includes valid dice formula and damage type
- **AND** `system.criticoM` and `system.criticoX` are numeric properties on the system root
- **AND** `system.description.value` contains the verbatim description from the source publication

### Requirement: Weapon Roll Parts
Weapon items MUST include `rolls` with structured `parts` for attack rolls (`ataque0`) and damage rolls (`dano1`).

#### Scenario: Weapon document exposes roll parts
- **GIVEN** a weapon item persisted in `packs/Itens_T20`
- **WHEN** the document is inspected
- **THEN** `system.rolls` contains `ataque0` and `dano1` with valid `parts` arrays
- **AND** each part resolves against the value the published statblock declares

### Requirement: Spell Schema and Enhancements
Every Spell document SHALL specify its circle (`circulo`: 1 to 5), tradition (`tipo`: `arcana`, `divina`, or `universal`), school (`escola`: `abjuracao`, `convocacao`, `adivinhacao`, `encantamento`, `evocacao`, `ilusao`, `necromancia`, `transmutacao`), range, duration, target, resistance saving throw, and structured enhancements (`system.aprimoramentos`) with incremental PM costs and conditional effect descriptions.

#### Scenario: Spell item with circle and enhancements
- **GIVEN** a spell from Tormenta20 JdA or Dragão Brasil
- **WHEN** the spell item document is created
- **THEN** circle is integer from 1 to 5
- **AND** saving throw target attribute and effect (half, none, negate) are populated
- **AND** each enhancement entry defines cost in PM and mechanical modification

### Requirement: Active Effects for Persistent Modifiers
Items providing persistent passive bonuses, condition triggers, or temporary modifications SHALL define Active Effects with explicit changes targeting canonical Tormenta20 system keys (`system.attributes.pm.max`, `system.modificadores.defesa.outros`, `system.pericias.<key>.bonus`, `system.tracos.resistencias.<type>.base`), change modes (Add, Multiply, Upgrade, Override), transfer mode (`transfer: true`), and system transfer flag `flags.tormenta20.transfer: true`.

#### Scenario: Power granting bonus to Defense and Reflexes
- **GIVEN** a combat power like Esquiva II or Costas Largas II
- **WHEN** the item is equipped or added to an actor
- **THEN** embedded active effects define key targets like `system.modificadores.defesa.outros`
- **AND** `flags.tormenta20.transfer` is set to `true` to ensure automatic calculation on the sheet
- **AND** each effect has valid `changes` pointing to canonical system keys

### Requirement: Active Effect Subdocument Storage in ClassicLevel
In ClassicLevel compendiums (`packs/Itens_T20`) the parent Item document `item.effects` MUST strictly store an array of string IDs (`effects: ["effId1", ...]`), and the full ActiveEffect document MUST be stored at `!items.effects!${itemId}.${effId}`. Under NO circumstance SHALL ActiveEffect objects be embedded inline in the parent document's `effects` array, as inline objects break LevelDB indexing and fail to instantiate in Foundry VTT sheets.

#### Scenario: Inline effect object is rejected
- **GIVEN** an item whose `effects` array holds ActiveEffect objects instead of IDs
- **WHEN** the pack is audited
- **THEN** the document is reported as non-conforming
- **AND** the effect is moved to `!items.effects!${itemId}.${effId}` with only its ID left in the parent

#### Scenario: Item with stored effect subdocument
- **GIVEN** an item with one Active Effect
- **WHEN** the pack is read back
- **THEN** `item.effects` in the parent document stores only string IDs
- **AND** the child subdocument exists under `!items.effects!${itemId}.${effId}`

### Requirement: Base Property Items (`comodo` and `mobilia`), Cross-Type Name Uniqueness, and Spell Prose Damage Rolls
Base property items (`Item:comodo`, `Item:mobilia`) in non-legacy packs SHALL declare numeric `system.preco >= 0`, boolean `system.residentes`, and `ActiveEffect` subdocuments with `transfer: false` so attaching a base room or furniture item never corrupts baseline character sheets. Within a single `PUB-*` publication, standalone item names MUST be unique across all `item.type` values so `{{item:<Nome>}}` journal references remain unambiguous. Standalone `Item:magia` documents mentioning dice-based damage or HP loss in prose MUST declare a corresponding `type: "dano"` entry in `system.rolls[]`, and literary trailing ellipses in descriptions MUST use Unicode `…` rather than ASCII `...`.

#### Scenario: Gate D13 rejects invalid base item or transfer=true effect
- **GIVEN** an `Item:comodo` with negative `preco`, missing boolean `residentes`, or an effect with `transfer: true`
- **WHEN** `checkV3BaseItems()` runs during `npm run validate:conformance`
- **THEN** validation fails with a Gate D13 error naming the pack and offending item

#### Scenario: Pre-write validation rejects cross-type name collision and missing spell damage roll
- **GIVEN** a publication spec containing a `classe` and a `poder` sharing the same name, or a `magia` citing `1d6` HP loss without `system.rolls[]`
- **WHEN** `v3-pack-writer.js` `validateSpec()` runs
- **THEN** the build fails before writing LevelDB packs

### Requirement: Canonical BaseEffect DataModel
The ActiveEffect schema MUST follow the canonical Tormenta20 `BaseEffect` DataModel: `_id: effId`, `name: string`, `type: "base"`, `system: { identifier: string, targets: ['self'], status: null, abilityUse: { description, automatic: true, aumenta: false, custo: 0, names: [], types: [] } }`, `changes: [...]`, `transfer: true`, `priority: 20`, and `flags.tormenta20: { transfer: true, duration: "passivo", priority: 20 }`. In non-legacy packs, `origin` MUST strictly be a valid Foundry VTT v13 Document UUID reference (`Item.${itemId}` for `!items.effects!` and `Actor.${actorId}.Item.${itemId}` for `!actors.items.effects!`), never a free-text item name or pre-`detId()` identifier.

#### Scenario: Effect subdocument validated against BaseEffect and origin UUID
- **GIVEN** an item or embedded actor-item effect subdocument in a non-legacy pack
- **WHEN** its schema is validated by `v3-pack-writer.js` and Gate D6 (`validate-spec-conformance.js`)
- **THEN** `type` is `"base"` and `_id` is a 16-character alphanumeric identifier
- **AND** `origin` equals `Item.${itemId}` (for `!items.effects!`) or `Actor.${actorId}.Item.${itemId}` (for `!actors.items.effects!`)

### Requirement: Spell Enhancement (onuse) ActiveEffect Integrity
For every standalone `magia` item in non-legacy packs, every enhancement in `system.aprimoramentos` SHALL have a corresponding `ActiveEffect` subdocument with `flags.tormenta20.onuse === true` and synchronized `system.onuse === true`. Every `onuse: true` effect MUST declare a non-empty string `flags.tormenta20.custo` (`"0"` for *Truques* and zero-extra-cost toggles), MUST NOT contain typoed or empty `changes` keys/values (`system.attibutes.*`, `resistência`, `duracao: "in"`, `execucao: ""`), and MUST NOT carry placeholder `"0"` modifiers on Defense bonuses where the rule text states a numeric bonus. Mutually exclusive partner/elemental `onuse` variants SHALL default to `disabled: true`.

#### Scenario: Spell enhancement effects pass Gate D7
- **GIVEN** a standalone `magia` pack such as `pub-livro-base-magias`
- **WHEN** Gate D7 runs inside `npm run validate:conformance`
- **THEN** `onuse` count is at least `system.aprimoramentos.length`
- **AND** zero `onuse: true` effects have empty `flags.tormenta20.custo`, `sys.onuse !== flags.onuse`, typoed change keys, truncated `duracao: "in"`, empty `execucao`, or Defense `"0"` placeholders

#### Scenario: Gate D7 rejects blank custo or typoed change key
- **GIVEN** a standalone `magia` with an `onuse: true` effect having `custo: ""` or key `system.attibutes.movement.walk`
- **WHEN** Gate D7 runs
- **THEN** validation fails identifying the spell, effect name, and offending field

### Requirement: Race DataModel Attributes, Dynamic Attributes & Linked Racial Powers
Every standalone `Item:race` document in non-legacy packs SHALL populate `system.atributos` (`for`, `des`, `con`, `int`, `sab`, `car` integer modifiers), `system.atributosDinamicos` (`{ value: {}, description }`), `system.skills`, and `system.grants` containing `[{ title: "Habilidades de Raça", desc: "", type: "multi", choices: [{ uuid }] }]` linking directly to every racial power item in `*-poderes`.

#### Scenario: Race item exposes attributes and linked racial powers
- **GIVEN** the 17 races of *Livro Básico (JdA)* in `pub-livro-base-racas`
- **WHEN** each `Item:race` is inspected or dragged onto a character sheet
- **THEN** `system.atributos` reflects the official attribute modifiers
- **AND** `system.grants[0].choices` links all 55 racial powers in `pub-livro-base-poderes` via `@UUID`

### Requirement: Separation of Origin Descriptions from Exclusive Origin Powers
Origins MUST be split into two distinct `Item:poder` documents:
1. `Origem: <Nome>` (`system.tipo: "geral"`, `system.subtipo: "geral"`, `tags: ["Origem"]`, folder `Geral / Geral / Origens`) describing starting items, eligible skills/powers, and linking to its exclusive power via `@UUID`.
2. `<Nome do Poder Exclusivo>` (`system.tipo: "geral"`, `system.subtipo: "origem"`, `tags: ["Poder de Origem", "<Nome>"]`, folder `Geral / Origem`) holding the exclusive power's mechanics and any `ActiveEffects`.

#### Scenario: Origin and exclusive origin power are separated
- **GIVEN** the 35 origins of *Livro Básico (JdA)*
- **WHEN** `pub-livro-base-poderes` is inspected
- **THEN** there are 35 `Origem: <Nome>` description items in `Geral / Geral / Origens`
- **AND** 35 distinct exclusive power items in `Geral / Origem` carrying the 9 origin `ActiveEffects`

### Requirement: Official Tormenta20 v1.5.015 Mental & Physical Condition Modifier Keys
Condition, disease, and poison `ActiveEffects` penalizing mental or physical skills MUST use official `tormenta20` `1.5.015` keys (`system.modificadores.atributos.{int,sab,car|for,des,con}` mode `2` and `system.pericias.<skill>.condi` mode `3` DOWNGRADE), never obsolete `system.modificadores.pericias.atr.*` keys. Powers and gear granting attribute-group skill bonuses MUST target explicit `system.pericias.<skill>.outros` keys.

#### Scenario: Frustrada and Esmorecida keys match official system statusEffects
- **GIVEN** conditions (*Frustrado*, *Esmorecido*, *Cego*, *Fraco*, *Debilitado*) or diseases (*Febre do Riso*, *Febre Mental*)
- **WHEN** their `ActiveEffect.changes` are inspected
- **THEN** zero legacy `system.modificadores.pericias.atr.*` or `system.modificadores.atributos.{mentais,fisicos}` keys remain

### Requirement: Source Tree Subdocument Serialization
In the source tree (`src/packs/Itens_T20/`) the serialized JSON MUST retain `_subdocuments: { effects: [effObj, ...] }` so the JSON tree stays in bidirectional sync with the LevelDB database.

#### Scenario: Unpacked item keeps its embedded effects
- **GIVEN** an item document unpacked from `Itens_T20`
- **WHEN** the JSON file in `src/packs/Itens_T20/` is inspected
- **THEN** `_subdocuments.effects` contains the full effect objects
- **AND** repacking reproduces the same child keys in LevelDB

### Requirement: Visual Icon Resolution Standard
Every Item document SHALL be assigned a thematic, high-contrast icon. Icons MUST be resolved prioritizing:
1. Native Tormenta20 system icons in `systems/tormenta20/icons/...`
2. High-resolution themed icons from Wowhead in `modules/compendios-para-t20/assets/icons/...`
3. Themed game icons from Game-Icons.net in `modules/compendios-para-t20/assets/icons/...`
Generic placeholder icons such as `icons/svg/mystery-man.svg` or `icons/svg/item-bag.svg` MUST NOT be used.

#### Scenario: Resolving icon for an item
- **GIVEN** an item created via `buildItem` or injection scripts
- **WHEN** the document image is set
- **THEN** `icon-resolver.js` resolves the canonical path based on item name and subtype
- **AND** the icon exists locally in the repository or Tormenta20 core

### Requirement: Complete Template Schema for All Item Types
Every Item document regardless of type (`arma`, `equipamento`, `poder`, `magia`, `consumivel`, `tesouro`) SHALL retain 100% of the variables defined in the canonical Tormenta20 item templates. Optional or non-applicable fields MUST NOT be omitted; they SHALL be populated with typed default values (`0`, `""`, `null`, `false`, `[]`, or `{}`).

#### Scenario: Validating item document against omitted fields
- **GIVEN** an item document constructed for `Itens_T20`
- **WHEN** the document schema is inspected
- **THEN** no standard template variable is `undefined`
- **AND** `system.description.value` contains formatted HTML description
- **AND** all general attributes (`peso`, `espacos`, `qtd`, `preco`, `equipado`) are present
- **AND** type-specific sub-objects (`upgrades`, `propriedades`, `rolls`, `effects`) are initialized

### Requirement: Dragão Brasil #229 Partners as Power Items
All Partners from Dragão Brasil #229 (*Arius Gorgonius Dubitatius*, *Aylarianna Purpúrea*, *Ignis Crae*, *Kir’zanaath Odello*, *Rexthor*, *Defensor Rochoso Desperto*, *Kemooz Pensativo*, *Filhote de Grifo*) SHALL be created strictly as Items of type `poder` with `system.subtipo: "parceiro"` within the canonical folder *Parceiros* (`0uRx5Efj3tk7P5Xr`) in `packs/Itens_T20`, and all their descriptions MUST contain the verbatim text published in the official magazine PDF.

#### Scenario: Cães das Colinas special partners storage
- **GIVEN** a special partner from Os Cães das Colinas (Arius, Ayla, Ignis, Kiki, or Rexthor)
- **WHEN** the item document is persisted in `Itens_T20`
- **THEN** type is `poder`, subtipo is `parceiro`, folder is `0uRx5Efj3tk7P5Xr`
- **AND** `system.description.value` reproduces the published text verbatim

### Requirement: Dragão Brasil #229 Partner Active Effects
ActiveEffects of the Dragão Brasil #229 partners MUST follow the canonical Foundry VTT ClassicLevel subdocument architecture with BaseEffect data model schemas.

#### Scenario: Cães das Colinas partners with tiered ActiveEffects
- **GIVEN** a special partner from Os Cães das Colinas (Arius, Ayla, Ignis, Kiki, or Rexthor)
- **WHEN** the item document is validated
- **THEN** `effects` array contains the string IDs of the active effects
- **AND** persistent LevelDB subdocuments exist under `!items.effects!${itemId}.${effId}`
- **AND** effects provide the appropriate numerical modifiers for skills, defense, damage, or resistance

#### Scenario: Adventure Items and Poisons from O Olho do Basilisco
- **GIVEN** an item, raw material, weapon, or poison from O Olho do Basilisco
- **WHEN** the document is created in `Itens_T20`
- **THEN** *Machado de Batalha do Culto do Basilisco* has type `arma` with structured `rolls.parts`
- **AND** *Peçonha Concentrada* and *Peçonha Potente* have type `consumivel` in folder *Venenos* (`pJFxHpqcoNgiVRuo`)
- **AND** *Couro de Basilisco Ancestral* is in folder *Itens Superiores* (`qrF7mpfmMVo41wkr`) with value T$ 2.000
- **AND** *Olho de Basilisco Ancestral* is created with full description of its ritual properties

### Requirement: Dragão Brasil #230 Canonical Items and Partners Integration
All items, partners, and powers from Dragão Brasil #230 SHALL be stored in `packs/Itens_T20` with deterministic static IDs, mirrored in `src/packs/Itens_T20/`, with subdocuments stored in `!items.effects!itemId.effectId`. Partners MUST be registered as `type: "poder"` and `system.tipo: "parceiro"`.

#### Scenario: Parceira Rotsheel schema validation
- **GIVEN** the partner Rotsheel from Corrida Brutal
- **WHEN** the item document is validated
- **THEN** type is `poder`, subtipo is `parceiro`, partner tier is `veterano` (combatente)
- **AND** item effects contain active modifiers for attack bonuses and threat margin
- **AND** folder matches the canonical *Parceiros* folder (`0uRx5Efj3tk7P5Xr`)

#### Scenario: Veículos, Equipamentos e Consumíveis schema validation
- **GIVEN** the adventure gear from DB #230 (*Carruagem Duyshidakk*, *Machado do Campeão de Tyrondir*, *Kum'shrak Eviscerador*, *Centelha Onírica*, e poderes de *Sonhos Roubados*)
- **WHEN** the documents are validated
- **THEN** their types (`equipamento`, `arma`, `consumivel`, `poder`) match the T20 system data model
- **AND** verbatim textual descriptions match the DB #230 publication

### Requirement: Dragão Brasil #231 Canonical Items, Classes, Powers, and Origins
All powers, variant class features, hunter powers, regional origins, variant races, and items from Dragão Brasil #231 SHALL be stored in `packs/Itens_T20` inside appropriate canonical folders with strictly 16-character alphanumeric primary IDs (`/^[a-zA-Z0-9]{16}$/`), complete descriptions under `system.description.value`, and active effects formatted according to the canonical ClassicLevel architecture.

#### Scenario: Miragem Variant Class and Hunter Powers
- **GIVEN** the Miragem variant class and its 5 new hunter powers
- **WHEN** the item documents are validated in `packs/Itens_T20`
- **THEN** Dança da Areia, Cortina de Poeira, Passo do Deserto, Mestre do Deserto, Arsenal do Deserto, Escaramuça Distante, Passo Duplo, Passos Precisos, and Tesouros da Natureza exist as powers with correct action and PM costs
- **AND** their primary IDs have strictly 16 characters

#### Scenario: Regional Origins and Variant Race
- **GIVEN** Criança do Crepúsculo, Nascido nas Estepes, Nômade Ferani, and Sahiri racial traits (Animar Rochas, Proteção da Terra)
- **WHEN** the origin and power documents are inspected
- **THEN** origins specify skill trainings, benefits, and starting equipment
- **AND** Sahiri powers correctly replace Amiga das Plantas and Armadura de Allihanna

#### Scenario: Special Equipment and Relics
- **GIVEN** Presa de Ônix and Símbolo Sagrado de Azgher
- **WHEN** the items are validated
- **THEN** types, prices, and special properties match the published descriptions

### Requirement: Canonical Spell Item Schema & Classification

All spells created in `packs/Itens_T20` or embedded in actors SHALL comply with the Tormenta20 `SpellData` specification and SHALL be produced exclusively by `buildSpellItem()` in `scripts/create-entry.js`. The conformance gate SHALL verify every actor-embedded `magia` against that canonical schema: `system.resistencia.txt` drawn from the system spell index, `system.rolls[]` for any dice cited in the description, and no `CD <n>` inside the spell description.

#### Scenario: Spell attributes schema compliance
- **GIVEN** a spell item of type `magia`
- **WHEN** the item document is validated
- **THEN** `system.circulo` is an integer between 1 and 5
- **AND** `system.tipo` is one of `arc`, `div`, or `uni`
- **AND** `system.escola` is one of `abj`, `adv`, `con`, `enc`, `evo`, `ilu`, `nec`, `tra`
- **AND** `system.ativacao.execucao` is one of `action`, `reaction`, `move`, `full`, `free`, `passive`
- **AND** `system.ativacao.custo` matches the circle or published PM cost
- **AND** `system.description.value` contains the full formatted spell text

#### Scenario: Spell description cites a CD

- **GIVEN** a spell item whose description or resistance text cites `CD 24`
- **WHEN** the conformance gate runs
- **THEN** the spell is reported as non-compliant, because the CD belongs to the casting actor and not to the spell
- **AND** the description must be transcribed verbatim from the publication

### Requirement: Dragão Brasil #232 Canonical Lycanthropy Items and Powers
All lycanthropy powers, destiny powers, hybrid forms, and beast forms from Dragão Brasil #232 SHALL be stored in `packs/Itens_T20` inside appropriate canonical folders with strictly 16-character alphanumeric primary IDs (`/^[a-zA-Z0-9]{16}$/`), complete descriptions under `system.description.value`, and structured active effects.

#### Scenario: Controlar Licantropia destiny power
- **GIVEN** the destiny power Controlar Licantropia published in DB #232
- **WHEN** the item document is validated
- **THEN** type is `poder`, subtipo is `destino`
- **AND** action cost is full action, 3 PM
- **AND** description details the roll two dice on Will saves and druid Wild Shape compatibility

#### Scenario: Lycanthrope beast and hybrid form powers
- **GIVEN** the beast forms (Lobo, Onça, Rato, Selako, Texugo) and hybrid form
- **WHEN** the powers are validated in `packs/Itens_T20`
- **THEN** each form exists as an individual power with distinct mechanical benefits and natural attacks

### Requirement: Spell versus Power Name Classification Gate

Every `poder` document in the repository SHALL be cross-checked against the canonical Tormenta20 spell index (`packs/_source/magias` of the reference system). A `poder` whose normalized name equals a canonical spell name is a **violation**; spells MUST be `type: "magia"` with the `SpellData` schema.

#### Scenario: Creature power whose name is a canonical spell

- **GIVEN** an actor-embedded item `type: "poder"` named *Bola de Fogo* created from a statblock line `Magias — ... lança magias como um mago`
- **WHEN** `npm run validate:conformance` runs
- **THEN** the gate reports `Divergência de classificação` naming actor, item and the expected `magia` type
- **AND** `npm run ci:quality` fails until the item is rebuilt as `magia`

### Requirement: Mandatory Schema of Every Spell Item

Conversely, every `magia` SHALL declare `circulo` between 1 and 5, `tipo` in `{arc, div, uni}`, `escola` in `{abj, adv, con, enc, evo, ilu, nec, tra}`, a valid `ativacao.execucao` and a non-empty `description.value`.

#### Scenario: Spell item with incomplete schema

- **GIVEN** a `magia` item with `circulo` outside 1..5 or `escola` not in the canonical keys
- **WHEN** the conformance gate runs
- **THEN** the gate fails with the offending field and value

### Requirement: Canonical Biography Enforcement for Every Publication

Every `npc` actor of every publication SHALL carry the dual-blockquote biography contract defined in `actors-specification`: a creature quote with `border-left: 5px solid #800000`, a field-observer quote with `border-left: 5px solid #006400`, an Arial descriptive paragraph and the creature name highlighted with `color: #800000; font-weight: bold`.

#### Scenario: Publication whose actors lack citation blockquotes

- **GIVEN** a publication whose 27 actors store a single `<p>` biography without blockquotes
- **WHEN** the conformance gate runs
- **THEN** each non-compliant actor is reported
- **AND** the publication validator fails until `buildCanonicalBiography()` output is stored

#### Scenario: Complaint biography produced through the shared helper

- **GIVEN** an injector calling `buildCanonicalBiography({ citacao, observador, descricao })`
- **WHEN** the gate runs over the regenerated pack
- **THEN** both blockquote colors, the Arial paragraph and the bold-red name are found
- **AND** no manual HTML editing is required in the injector

### Requirement: Canonical Spell Resistance Fields

Every `magia` item SHALL store `system.resistencia` in the canonical Tormenta20 convention: `pericia` MUST be empty, `atributo` MUST be the caster's spellcasting attribute (`int`, `sab` or `car`) — never the saving-throw attribute of the target — `bonus` MUST be `0` unless an enhancement raises the DC, and `txt` MUST be the short canonical phrase from the system spell index (e.g. `Vontade parcial`, `Fortitude reduz à metade`).

#### Scenario: Spell built from a statblock resistance sentence

- **GIVEN** an item built with `resistencia: "Fortitude CD 24 reduz à metade"` for an arcane caster
- **WHEN** the item is written to a pack
- **THEN** `resistencia.pericia` is `""`, `resistencia.atributo` is `"int"`, `resistencia.bonus` is `0`
- **AND** `resistencia.txt` carries the canonical phrase without any `CD <n>`

#### Scenario: Conformance gate rejects inferred resistance attribute

- **GIVEN** a `magia` whose `resistencia.atributo` is `sab`, `con` or `des` (target saving-throw attribute)
- **WHEN** `npm run validate:conformance` runs
- **THEN** the gate fails naming actor, item and the received attribute
- **AND** the failure message states that the attribute is the caster's DC attribute

### Requirement: Spell Items Never Carry the Numeric DC

The numeric spell DC SHALL NOT appear in `resistencia.txt` nor in `system.description.value`; it belongs to `actor.system.attributes.cd`.

#### Scenario: Spell whose description still cites a CD

- **GIVEN** a spell item whose description or resistance text cites `CD 24`
- **WHEN** the item is written to a pack
- **THEN** `makeSpell` aborts with an explicit error naming the cited DC
- **AND** the description is transcribed verbatim from the publication, without the DC

### Requirement: Spell DC Belongs to the Actor

The numeric spell DC SHALL NOT be stored in the spell item. On the actor, `system.attributes.cd` SHALL be at least the CD declared in the statblock line `Magias <nome> lança magias ... (CD nn`. For NPCs without that line the gate SHALL NOT assert a value, because the sheet CD also covers statblock abilities (e.g. `Fortitude CD 13`) and is curated by `validate:fidelity`. No CD value SHALL be derived by arithmetic or copied from another creature.

#### Scenario: Caster whose sheet CD is below the declared spell DC

- **GIVEN** *Zort-Wert*, whose PDF declares `(CD 22, 24 para necromancia)`, with `attributes.cd = 18`
- **WHEN** `npm run validate:conformance` runs
- **THEN** the gate fails with `attributes.cd 18 é menor que a CD de conjuração declarada no PDF (22)`

#### Scenario: Non-caster with an ability DC

- **GIVEN** *Lacedon Lacerado*, whose statblock declares `Fortitude CD 13` inside a special ability and has no `Magias` line
- **WHEN** the conformance gate runs
- **THEN** no CD assertion is made on the actor
- **AND** `validate:fidelity` keeps auditing its curated CD

### Requirement: Supplement Spells Extraction and Verified Visual/Mechanical Parity
Official Tormenta20 supplement compendiums (`PUB-DEUSES-DE-ARTON`, `PUB-HEROIS-DE-ARTON`, `PUB-AMEACAS-DE-ARTON`, `PUB-BESTIARIO-DE-ARTON`, `PUB-GUERRA-ARTONIANA`, and compatible `PUB-GHANOR-RPG` spells) SHALL extract their published spell blocks into hierarchical `-magias` packs under `packs/livros/` when run with `--suplementos`, preserving verbatim PDF prose, wrapped multi-line titles, `aprimoramentos[]`, combat `rolls[]` for damage/healing dice, verified non-placeholder icons (prohibiting `mystery-man.svg`), and canonical `BaseEffect` ActiveEffects harvested from `scripts/data/tormenta20-supplement-spells.json` or deterministic text rules.

#### Scenario: Extracting unpublished supplement spells from Deuses de Arton and Herois de Arton
- **GIVEN** the extracted PDF pages in `catalogo/materiais/PUB-DEUSES-DE-ARTON/extracao.json.gz` and `PUB-HEROIS-DE-ARTON/extracao.json.gz`
- **WHEN** `node scripts/extract-runner.js --all-magias --suplementos --apply` executes
- **THEN** all published supplement spells (including 2-line titles such as *Arsenal de Allihanna* and *Desfazer Engenhoca*) are created cleanly in `pub-deuses-art-magias` and `pub-herois-art-magias`
- **AND** zero placeholders (`mystery-man.svg`) are assigned, damage/healing spells include `rolls[]`, and `validate:conformance` plus `avrl` pass with 0 errors

#### Scenario: Fixing OCR spacing and multi-line field headers in DB-0233 and Ghanor RPG
- **GIVEN** `DB-0233` p. 33 (*Controlar Ar* with `Dura ção:`) and `PUB-GHANOR-RPG` p. 155 (*Dissipar Magia* with 4+ field lines)
- **WHEN** `extrairMagias` parses those pages
- **THEN** `Execução`, `Alcance`, and `Duração` are parsed completely with zero `CAMPOS_INCOMPLETOS` rejections

### Requirement: Editorial Sentence Filtering in Prose Item Extraction
`scripts/varrer-itens.js` SHALL reject non-item editorial sentences containing exclamation/question/colon punctuation (`!?:;`) or leading Portuguese connectives regardless of letter casing in `nomeDeItemValido`.

#### Scenario: Rejecting editorial catchphrase in DB-0226
- **GIVEN** `DB-0226` page 1 containing `"também para a sua mesa de jogo!"`
- **WHEN** `node scripts/extrair-itens-prosa.js` runs
- **THEN** the editorial string is excluded from `catalogo/itens-prosa.json` and `catalogo/itens-prosa.md`

### Requirement: Deterministic ActiveEffect Enrichment for Equipment and Powers
`scripts/avrl-runner.js` SHALL deterministically generate canonical `BaseEffect` subdocuments (`!items.effects!`) for non-legacy items and powers whose verbatim descriptions state explicit static modifiers (Defense, Attack, Attributes, Skills, Resistances, or Damage Reduction) without inventing unstated numbers.

#### Scenario: Enriching equipment and power items with explicit static bonuses
- **GIVEN** items in `pub-deuses-art-equipamentos` or `db-0231-poderes` declaring explicit static modifiers such as `+1 em Sabedoria`, `+1 em Constituição`, or `+5 em testes de Fortitude`
- **WHEN** `npm run avrl` runs across the packs
- **THEN** corresponding canonical `BaseEffect` ActiveEffects targeting `system.atributos.*` / `system.pericias.*` / `system.attributes.defesa.bonus` are persisted in LevelDB subdocuments and pass `validate:conformance`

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

### Requirement: Complete Publication & Magazine Extraction Coverage
The module SHALL extract and persist all verifiable remaining Tormenta20 structured content across books (`PUB-*`), magazines (`DB-*`, `RT20-*`), including:
- `PUB-ATLAS-DE-ARTON` Regional Origins (`Item:poder` `origem`), `PUB-GUIA-DE-DEUSES-MENORES` Granted Powers (`Item:poder` `concedido`), `PUB-LIVRO-BASICO` Chapter 8 Magic Items & RollTables, `PUB-HEROIS-DE-ARTON` Specific Magic Items and Bases/Cômodos/Mobílias, and `PUB-AMEACAS-DE-ARTON` missing Equipment/Special Materials/Partners/Powers.
- Reclassified Tormenta20 `Dragão Brasil` editions (`DB-0158`, `DB-0163`, `DB-0165`, `DB-0167`, `DB-0197`, `DB-0203`) with full Journals, Items, and Actors.
- Extracted Powers, Distinções, Classes, Races, Spells, Equipment, Complex Hazards (`Actor:hazard`), Bases/Rooms (`Actor:bases`, `Item:comodo`, `Item:mobilia`), and salvageable RollTables across `PUB-*`, `DB-*`, and `RT20-*`.

#### Scenario: Conformance and Catalog Integrity After Full Extraction
- **GIVEN** all newly populated packs registered in `module.json`
- **WHEN** `npm run avrl`, `npm run validate:all`, unit tests, and `openspec validate complete-all-remaining-extractions` run
- **THEN** zero errors occur across schema, icon, spell/power classification, biography, and statblock fidelity gates.

### Requirement: Base Types and Domain Elements as Non-Slot Rooms
Base types and Domain characteristics/units/constructions SHALL be authored as `Item:comodo` with `transfer: false` ActiveEffects (Gate D16). Base types MUST carry `preco: 0` and tag `Não Ocupa Limite`.

#### Scenario: Validating a Base Type room item
- **GIVEN** an `Item:comodo` tagged `Tipo de Base`
- **WHEN** Gate D16 runs
- **THEN** `preco === 0`, tag `Não Ocupa Limite` is present, and at least one `ActiveEffect` exists with `transfer: false`

### Requirement: Distinction Summary and Independent Brand Separation
Every `Distinção: <Nome>` summary power MUST hold zero `ActiveEffects`, omit embedded brand headings, and link via `@UUID` (`data-linked-marca="true"`) to an independent `Marca da Distinção: <Nome>` power (`subtipo: "distincao"`, Gate D15).

#### Scenario: Validating a separated Distinction and Brand
- **GIVEN** a `Distinção:` power and its sibling `Marca da Distinção:` power
- **WHEN** Gate D15 runs
- **THEN** the summary has 0 effects and a valid link while the brand uses `tipo: "geral"` and `subtipo: "distincao"`

### Requirement: Varied Ages Powers and No Generic SVG Item Icons
Optional age brackets (`Faixa Etária:`) and individual traits (`Idade:`) SHALL be authored as `tipo: "geral"`, `subtipo: "geral"` powers. Standalone v3 items MUST NOT use `icons/svg/*` placeholders (Gate D17), and `ActiveEffects` MUST use `system.atributos.<atr>.bonus` rather than `.value`.

#### Scenario: Rejecting generic SVG icon or raw attribute value key
- **GIVEN** a v3 item using `icons/svg/sword.svg` or an effect modifying `system.atributos.for.value`
- **WHEN** `validateSpec` or Gate D9/D17 runs
- **THEN** validation fails with a clear remediation message

### Requirement: Embedded NPC Spell Resistencia and Canonical Name Disambiguation
Every `magia` embedded in an NPC actor MUST define `system.resistencia.pericia === ""`, `system.resistencia.atributo` within `{"int","sab","car"}`, and `system.resistencia.txt` matching the canonical `tormenta20` spell when applicable (Gate D18). Standalone powers or embedded abilities whose names collide with canonical `tormenta20` spells (such as *Proteção Divina* or *Teletransporte*) MUST be disambiguated with a contextual suffix.

#### Scenario: Rejecting invalid embedded NPC spell resistencia fields
- **GIVEN** an NPC actor containing an embedded `magia` with `resistencia.pericia: "refl"` or `resistencia.atributo: ""`
- **WHEN** `validateSpec` or Gate D18 (`checkV3NpcSpellResistencia`) executes
- **THEN** validation fails reporting the actor/spell name and offending `resistencia` field

### Requirement: Verbatim Spell Integrity, Enhancement Effects, and Automatic Rolls (Gate D30)
Every standalone `magia` (`!items!`) carrying enhancements (`+X PM:` / `Truque:`) MUST preserve the full verbatim PDF text in `description.value` (including the enhancement block), keep `system.aprimoramentos[]` synchronized, store non-empty verbatim `description` on every `onuse` `ActiveEffect`, set `flags.tormenta20.aumenta = true` for cumulative enhancements, and NEVER nest `flags.tormenta20.tormenta20`. Standalone `consumivel` items and embedded NPC `poder` items whose official text describes actionable damage, healing, or PV/PM loss/recovery dice MUST carry canonical `tormenta20 1.5.015` `system.rolls[]` (`curapv`, `curapm`, `perda`, `dano`, `formula`) via `inferDamageAndHealRolls()`. Specific magic weapons already encoding attack/damage bonuses in `system.rolls[]` MUST NOT duplicate them with global `system.modificadores.ataque.geral` effects.

#### Scenario: Gate D30 rejects missing enhancement descriptions, nested flags, missing consumable rolls, and missing actor source
- **GIVEN** synthetic docs with a spell having empty `system.aprimoramentos`, an `onuse` effect with empty `description` and nested `flags.tormenta20.tormenta20`, a healing consumable with `rolls: []`, and an NPC with blank `system.detalhes.source`
- **WHEN** `checkUniversalPackRules(docs, { strict: true })` executes
- **THEN** Gate D30 reports all 5 defects explicitly until remediated

### Requirement: Non-Positive Armor Penalty Convention (`system.armadura.penalidade <= 0`)
Every standalone armor or shield (`Item:equipamento` with `system.armadura`) across all `PUB-*` publications SHALL store `system.armadura.penalidade` as `<= 0` (matching *Livro Básico* and `tormenta20 1.5.015`). Builders accepting positive penalty values MUST negate them before persisting, and Gate D29 (`checkUniversalPackRules()`) SHALL reject any positive `system.armadura.penalidade`.

#### Scenario: Gate D29 rejects positive armor penalty
- **GIVEN** a standalone armor item with `system.armadura.penalidade: 5`
- **WHEN** `checkUniversalPackRules(docs, { strict: true })` runs
- **THEN** Gate D29 reports `system.armadura.penalidade deve ser <= 0 (negativa), recebeu 5` and exits non-zero
