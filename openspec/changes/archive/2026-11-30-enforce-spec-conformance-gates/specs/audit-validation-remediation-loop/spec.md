## ADDED Requirements

### Requirement: PDF Statblock Numeric Fidelity Gate

Every monitored publication SHALL compare its actors against the statblock parsed from `catalogo/materiais/<ID>/extracao.json`. For each creature whose block is found, `Defesa`, `Pontos de Vida`, `Pontos de Mana`, the six ability scores, `Iniciativa`, `Percepção`, `Fort`, `Ref`, `Von` and the statblock CD MUST equal the published values; missing fields are skipped, divergent fields are errors.

#### Scenario: Defense divergence between statblock and document

- **GIVEN** a creature published with `Defesa 57` stored as `defesa.value = 55`
- **WHEN** the conformance gate runs with `--material <ID>`
- **THEN** the gate fails naming `Defesa` and both values
- **AND** the fix must come from the PDF, never from a heuristic in AVRL

#### Scenario: Creature absent from the extraction

- **GIVEN** an actor whose statblock paragraph was not extracted
- **WHEN** the gate runs
- **THEN** the check is skipped with a warning, not counted as an error

## MODIFIED Requirements

### Requirement: Iterative Multi-Pass Auto-Remediation Loop and Lifecycle Hooks

The AVRL pipeline SHALL support multi-pass iterative execution (`scripts/avrl-runner.js`, `npm run avrl`) repeating audit and remediation passes until 100% convergence is attained (0 errors and 0 pending fixes) or maxRetries is reached. Entity generation tooling SHALL invoke automated lifecycle hooks upon creation of any Actor, Item, Journal, Table, or Macro prior to persistence. These hooks MUST inspect and enforce valid 2-Minute Tabletop token textures, dynamic defense base (`base = value - des`), 34 skills, ActiveEffects for numeric modifiers, weapon purposes, and LevelDB composite keys. The remediation loop SHALL additionally include a `poder→magia` classification hook driven by `scripts/spell-library.js`: when a `poder` name matches a canonical spell, AVRL rebuilds it as `magia` with the canonical schema, counts one correction and re-enters the loop until convergence. The conformance gate (`npm run validate:conformance`) is mandatory in `ci:quality` and in `validate:all`.

#### Scenario: Running multi-pass auto-remediation loop
- **GIVEN** compendiums with pending entity additions or potential schema discrepancies
- **WHEN** `npm run avrl` executes across multiple iterations
- **THEN** each pass applies automated remediations to detected anomalies
- **AND** re-audits the database until 0 errors remain
- **AND** terminates successfully upon full convergence

#### Scenario: AVRL converges after reclassifying a spell

- **GIVEN** a publication with four `poder` items named after canonical spells
- **WHEN** `npm run avrl` runs
- **THEN** iteration #1 reclassifies them to `magia` and counts four corrections
- **AND** iteration #2 reports zero anomalies

### Requirement: Spell, Power and Roll Schema Fidelity Gate

Every Actor-embedded `magia`, `poder`, `arma`, and `consumivel` created or adapted in the repository (`gq8*`, `fld*`, `STRICT_ACTOR_IDS`, and monitored editions) SHALL conform to the Tormenta20 DataModel (`module/dataModel/item/`, `CONFIG.T20`) and the canonical guides in `referencias_criacao_itens_atores_t20/`. `RollData.type` MUST be one of `ataque`, `dano` or `formula`; healing MUST be expressed as `type: "dano"` with damage type `curapv` (never `type: "cura"`). Damage types MUST use `CONFIG.T20` keys without accents (`perfuracao`, `acido`, `essencia`, `psiquico`). `duracao.units` MUST be one of `inst`, `scene`, `turn`, `round`, `sust`, `minute`, `hour`, `day`, `month`, `year`, `perm`, `special`. `alcance` and `range.units` MUST be one of `none`, `self`, `touch`, `short`, `medium`, `long`, `spec`, `any`, `m`, `km`. `ativacao.execucao` MUST be one of `passive`, `action`, `move`, `full`, `reaction`, `free`, `minute`, `hour`, `day`, `special`. `poder.system.tipo` MUST be a valid `T20.powerType` key (never `"poder"`), and `arma.system.equipado` MUST be numeric (`0 | 1 | 2`). Any `magia` or `poder` in `STRICT_ACTOR_IDS` whose description cites damage or healing dice MUST carry a non-empty `rolls[]`. Abilities with a saving throw MUST fill `resistencia.pericia`, `resistencia.atributo` and `resistencia.txt`, and the Actor `system.attributes.cd` MUST equal the official statblock CD (NPC items inherit it in `prepareFinalAttributes`). ActiveEffects MUST conform to `BaseEffect` (`type: "base"`, `img`, `system.identifier`, `targets`, `abilityUse`, `aura`, `upgrade`) and target valid Tormenta20 paths (`system.modificadores.ataque.geral`, `system.modificadores.dano.cac`, `system.modificadores.pericias.geral`, `system.modificadores.pericias.resistencia`, `system.tracos.resistencias.dano.bonus`, `system.attributes.defesa.bonus`). Items of a monitored publication SHALL additionally satisfy the magia/poder classification gate, and Damage or healing dice cited in a description MUST carry a `rolls[]` entry whose `parts[1][0]` is a canonical skill key for `ataque` rolls and a canonical damage type for `dano` rolls.

#### Scenario: Spell with dice in its description has no rolls
- **GIVEN** an embedded `magia` whose description cites `4d8+4 pontos de dano de trevas` and whose `rolls[]` is empty
- **WHEN** `npm run avrl` runs
- **THEN** the hook generates a `dano` roll `4d8+4` / `trevas` and counts one fix
- **AND** a second pass reports 0 anomalies

#### Scenario: Legacy roll type, accented damage type, or Portuguese enum
- **GIVEN** an item or embedded sub-item with `type: "cura"`, damage type `perfuração`, `execucao: "padrao"`, `alcance: "médio"`, or `duracao.units: "rodadas"`
- **WHEN** the AVRL hook or `create-entry.js` runs
- **THEN** it rewrites the roll to `type: "dano"` with `curapv` / `perfuracao`, and normalizes `execucao: "action"`, `alcance: "medium"`, and `duracao.units: "round"`

#### Scenario: Spell with dice and no roll

- **GIVEN** a newly reclassified `magia` citing `8d6 pontos de dano de fogo`
- **WHEN** the conformance gate runs
- **THEN** the item must expose a `dano` roll with `8d6` / `fogo`
