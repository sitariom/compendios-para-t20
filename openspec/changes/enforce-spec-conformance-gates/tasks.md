# Tasks: Enforcement de Conformidade de Spec (`enforce-spec-conformance-gates`)

## 1. Infraestrutura de referência
- [x] 1.1 Criar `scripts/spell-library.js` (parser do YAML canônico de magias, índice normalizado, `findSpell`, `isCanonicalSpell`, `buildSpellItem`) com `T20_SYSTEM_SOURCE` configurável.
- [x] 1.2 Smoke test da biblioteca: `>250` magias indexadas e presença de *Armadura Arcana*, *Bola de Fogo*, *Explosão de Chamas*, *Primor Atlético*, *Amedrontar*, *Crânio Voador*, *Toque Vampírico*.
- [x] 1.3 Adicionar `buildCanonicalBiography()` a `scripts/create-entry.js` e exportá-lo.

## 2. Gate de conformidade
- [x] 2.1 Criar `scripts/validate-spec-conformance.js` com Gate A (magia × poder), Gate B (biografia canônica) e Gate C (fidelidade de statblock via `extracao.json`).
- [x] 2.2 Registrar `validate:conformance` em `package.json` e encadear em `ci:quality` e `validate:all`.
- [x] 2.3 Registrar o hook de auto-correção `poder→magia` no `scripts/avrl-runner.js`.

## 3. Remediação de `PUB-GHANOR-SO-AVENTURAS`
- [x] 3.1 Reclassificar os 8 itens de `poder` para `magia` no `scripts/inject-pub-ghanor-so-aventuras.js` com dados canônicos e texto verbatim do PDF (Elegast p. 72, Zort-Wert p. 73).
- [x] 3.2 Regerar as 27 biografias no padrão canônico com o parágrafo descritivo do PDF e citação de fonte/página.
- [x] 3.3 Corrigir divergências numéricas apontadas pelo Gate C (Defesa, PV, PM, atributos, perícias, CD).
- [x] 3.4 Atualizar `scripts/validate-pub-ghanor-so-aventuras-compliance.js` para contar também as magias e usar os gates novos (sem duplicar lógica).

## 4. Verificação
- [x] 4.1 `npm run validate:conformance -- --all` com 0 erros nas 6 publicações.
- [x] 4.2 `npm run validate:pub:ghanor-so-aventuras` com 0 erros (incluindo contagem 22 NPCs / 5 hazards / 8 magias).
- [x] 4.3 `npm run ci:quality` com AVRL convergindo e `validate:fidelity` 0 erros.
- [x] 4.4 `npm run validate:all` 0 erros.
- [x] 4.5 Gate Playwright da publicação com módulo atualizado.

## 5. Fechamento
- [x] 5.1 Atualizar `CHANGELOG.md`, `module.json`/`package.json` e catálogo (`CATALOGO.md`, `catalogo.json`).
- [x] 5.2 Sincronizar CodeGraph (`npx codegraph sync`) e persistir decisão em Engram/Hindsight.
