# Proposal: Evolução SDD & Quality Gates v3.2.1 (Chaves Oficiais T20, Raças `grants`, Origens Separadas, Pastas de Atores por ND e Diários Estruturados)

## Why
A validação ao vivo da release **`v3.2.0`** no Foundry VTT `13.351` (`tormenta20` `1.5.015`) e a revisão de organização dos compêndios e diários de `PUB-LIVRO-BASICO` revelaram cinco oportunidades críticas de endurecimento e documentação:
1. Chaves obsoletas `system.modificadores.pericias.atr.*` e `system.modificadores.atributos.(mentais|fisicos)` não afetam perícias no `tormenta20` `1.5.015` (detectado ao testar *Doença: Febre do Riso — Estágio 1: Frustrada* contra `vont` ao vivo).
2. `scripts/lib/screen-audit.js` não confirmava o diálogo `AbilityUseDialog` (`"Usar Habilidade"` / `"Lançar Magia"`) e reprovava `<input>` desabilitado computado `atributosDinamicos.description` em raças.
3. `Item:race` precisava preencher `system.atributos`, `system.atributosDinamicos`, `system.skills` e `system.grants` vinculando os **55 poderes raciais** às **17 raças**.
4. `Origens` precisavam separar a descrição (`Origem: <Nome>`, `Geral / Geral / Origens`) do poder exclusivo (`Geral / Origem`, detentor dos `ActiveEffects`), e atores precisavam ser organizados em **`Atores`**, **`Perigos`** e **`Perigos Complexos`** com subpastas por **ND**.
5. Os diários continham 4 dumps brutos do PDF e uma página única de 77k chars no Índice Completo; faltavam guias dedicados e bem formatados para **Perícias e Usos** e **Condições**.

## What Changes
- **OpenSpec / SDD:** adiciona Regras 18–20 em `openspec/config.yaml`, atualiza `journals-specification`, `audit-validation-remediation-loop`, `items-specification`, `leveldb-packaging` e `publicacoes-t20-valido`.
- **Pipeline / Gates D9–D11:** adiciona `checkV3EffectKeys()`, `checkV3RaceGrants()` e `checkV3JournalQuality()` em `scripts/validate-spec-conformance.js`.
- **Testes de regressão:** amplia `scripts/test-v3-gates.js` com testes unitários para Gates D9–D11, `35` `Origens` + `35` poderes exclusivos de origem e integridade dos `4` diários / `29` páginas em `pub-livro-base-diarios`.
