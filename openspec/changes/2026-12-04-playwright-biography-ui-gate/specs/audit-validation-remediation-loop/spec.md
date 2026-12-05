## MODIFIED Requirements

### Requirement: Live Foundry VTT Publication Validation via Playwright

`scripts/validate-foundry-playwright.js` SHALL open a real Foundry VTT world via Playwright, render the sampled Actors and Items, verify rendering and absence of errors, trigger rolls and `ActiveEffect` toggles, verify the biography UI contract on every sampled Actor, and write evidence to `catalogo/materiais/<ID>/playwright-evidencias/`.

#### Scenario: Validating a completed publication in a live Foundry VTT world

- **GIVEN** a publication whose artifacts passed the Node DataModel micro-loop and blind audit
- **WHEN** `node scripts/validate-foundry-playwright.js --material <ID>` runs against a configured Foundry VTT world
- **THEN** Playwright opens the sampled Actor and Item sheets, triggers weapon/skill/spell/table rolls and effect toggles
- **AND** verifies 0 browser console errors, 0 Foundry `ui.notifications` errors, and valid chat card output before marking the publication `PUBLICADO`

#### Scenario: Publication promoted without screen evidence

- **GIVEN** a material whose artifacts were never rendered in a live world
- **WHEN** its catalog status is inspected
- **THEN** it is not `PUBLICADO`, because promotion requires a report produced by the screen gate

## ADDED Requirements

### Requirement: Biography UI Contract Verification in the Screen Gate

The screen gate SHALL render each sampled Actor's biography tab and verify, from the rendered DOM, that exactly two blockquotes carry the `#800000` and `#006400` left borders in that order, that both signatures match the contract, and that a `Fonte:` footer is present.

#### Scenario: Biography tab renders the two quotes

- **GIVEN** an Actor whose stored biography satisfies the two-voice contract
- **WHEN** the screen gate renders its biography tab
- **THEN** the check passes, recording both signatures and the `Fonte:` footer as found

#### Scenario: Observer signature arrives on screen with a variant

- **GIVEN** an Actor whose observer block is signed `Grunk Ferroforja, Goblin Repórter de Campo`
- **WHEN** the screen gate renders its biography tab
- **THEN** the check fails naming the expected signature
- **AND** the material cannot be promoted to `PUBLICADO`

#### Scenario: Biography tab cannot be reached

- **GIVEN** an Actor whose sheet exposes no reachable biography tab
- **WHEN** the screen gate runs
- **THEN** the check is recorded as failed, never as skipped or passed

### Requirement: Target World Preflight Guard

Before opening a browser, the gate SHALL read `<origin>/api/status` and refuse to run when a world is active and its id differs from the configured `FOUNDRY_WORLD`. It SHALL fail closed when that status cannot be read; an explicit operator override is the only way past the guard.

#### Scenario: Server is serving a different world

- **GIVEN** a `FOUNDRY_URL` whose `/api/status` reports the active world `aventuras-casuais`
- **WHEN** the gate is asked to validate with `FOUNDRY_WORLD=teste-compendios-para-t20`
- **THEN** it aborts before launching a browser
- **AND** no `report.json` is written and no material is promoted or demoted

#### Scenario: Server has no active world

- **GIVEN** a `/api/status` reporting `active: false`
- **WHEN** the gate runs with a configured `FOUNDRY_WORLD`
- **THEN** it proceeds, because the world is launched from `/setup` by the normal flow

#### Scenario: Status endpoint unreachable

- **GIVEN** a target whose `/api/status` cannot be read
- **WHEN** the gate starts
- **THEN** it refuses to run rather than validating an unknown target

### Requirement: Dedicated Biography Screenshot Evidence

For every sampled Actor the gate SHALL capture a screenshot of the rendered biography tab, alongside the existing default-tab screenshot, so the two-voice contract is inspectable by a human.

#### Scenario: Evidence set for a validated actor

- **GIVEN** a sampled Actor that passed the biography check
- **WHEN** the run finishes
- **THEN** `playwright-evidencias/` holds both the default-tab and the biography-tab screenshots
- **AND** the report names both files for that actor
