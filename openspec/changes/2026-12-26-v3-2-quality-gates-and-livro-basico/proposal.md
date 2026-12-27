# Proposal: Evolução SDD & Quality Gates v3.2 (Origens UUID, Integridade `onuse` de Magias, Taxonomia de Poderes, Pastas `!folders!` e `PUB-LIVRO-BASICO`)

## Why
Durante o processamento integral de *Tormenta 20 — Jogo do Ano (Livro Básico)* (`PUB-LIVRO-BASICO`, 407 páginas) e a auditoria pós-construção das magias/efeitos, cinco classes de defeito estrutural e de especificação foram identificadas e corrigidas:
1. **`ActiveEffect.origin` desatualizado ou em texto livre** em `1.518/1.518` efeitos de `PUB-LIVRO-BASICO`, `18/18` de `PUB-VOZ-DAS-MARES` e `34/34` de `RT20-025`, porque `v3-pack-writer.js` sobrescrevia `doc._id` via `detId()` sem atualizar `ef.origin` (e a spec antiga `items-specification` ainda descrevia `origin: item.name`).
2. **Defeitos sutis em efeitos `onuse` de magias**: `15` efeitos `onuse` com `flags.tormenta20.custo: ""`, `1` efeito base morto em *Alterar Destino*, `2` `changes` incompletos/zerados (*Armadura Arcana* `"0"`, *Armamento da Natureza* `""`), typos herdados do `spell-library.js` (`system.attibutes.movement.walk`, `resistência`, `duracao: "in"`, `execucao: "ação padrão"`), `6` variantes mutuamente exclusivas pré-habilitadas e `31` aprimoramentos mecânicos sem `changes`.
3. **Ausência de especificação formal para organização hierárquica `!folders!`**, taxonomia completa de poderes (`racial`, `classe`, `geral` + subtipos + traços atribuíveis) e separação estrita de *Condições* × *Doenças*.
4. **Cobertura incompleta do `npm run test:v3`**, que ainda não incluía `scripts/test-catalogo-init.js` (proteção `mergePdfStat` contra 0 bytes do OneDrive) nem testes dos Gates D6–D8 e `!folders!`.
5. **Documentação formal pendente de `PUB-LIVRO-BASICO`** no spec `publicacoes-t20-valido` (incluindo o registro explícito de que `cômodo`/`mobília`/`base`/`domínio` não existem no Livro Básico JdA).

## What Changes
- Atualiza `openspec/config.yaml` com as regras arquiteturais 14–17 (UUID `origin`, `onuse` de magias, taxonomia/pastas `!folders!` e `mergePdfStat`).
- Evolui `items-specification`, `leveldb-packaging`, `publicacoes-t20-valido` e `audit-validation-remediation-loop` com requisitos e cenários BDD (`GIVEN`/`WHEN`/`THEN`) consistentes com Foundry VTT `13.351` / `tormenta20` `1.5.015`.
- Adiciona **Gates D6–D8** em `scripts/validate-spec-conformance.js` (exportando `checkV3ActiveEffectOrigins`, `checkV3SpellOnUse` e `checkV3PowerTaxonomy`).
- Reconstrói `PUB-VOZ-DAS-MARES` e `RT20-025` com o `v3-pack-writer.js` corrigido para zerar `origin`s desatualizados em 100% dos packs não-legado.
- Amplia `scripts/test-v3-gates.js` com testes unitários para Gates D6, D7, D8 e determinismo de `!folders!`, e inclui `scripts/test-catalogo-init.js` em `npm run test:v3`.
- Registra atalho `validate:pub:livro-basico` em `package.json`.

## Impact
- **Escopo**: OpenSpec (`config.yaml`, 4 specs, esta change), `scripts/validate-spec-conformance.js`, `scripts/test-v3-gates.js`, `package.json`, packs v3 `pub-voz-mares-*` e `rt20-025-*` (somente correção de `origin`).
- **Compatibilidade**: zero mutação em `packs/legado/*`; 100% dos packs não-legado ficam protegidos contra regressão de `origin`, `onuse`, taxonomia de poderes e `!folders!`.
