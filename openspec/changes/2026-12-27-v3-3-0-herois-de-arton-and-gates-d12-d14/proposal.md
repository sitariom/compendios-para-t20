# Proposal: Evolução SDD & Quality Gates v3.3.0 (`PUB-HEROIS-DE-ARTON` + Gates D12–D14)

## Why
O processamento integral e a auditoria pós-build das **332 páginas** de *Tormenta 20 — Heróis de Arton (JdA)* (`PUB-HEROIS-DE-ARTON`) revelaram cinco aprendizados arquiteturais que precisam ser travados na spec, nos gates e nos testes para evitar regressões nas próximas publicações:
1. Divergência inicial de prefixo (`pub-herois-de-arton` vs `pub-herois-art` já registrado em `scripts/catalogo-init.js` e ausente em `PUB_ALIASES`).
2. Omissão inicial de subsistemas em capítulos extensos (**76 Encantos Mágicos**, **19 Complicações de Idade**, **2 Poderes Gerais de Culinária Avançada**, **Exploração de Masmorras**, **Tabus de Duendes** e **custos da Tabela 3-6** em `journals.js`), detectada apenas pela auditoria de paridade integral PDF × Packs.
3. Novos tipos de documentos usados em escala real pela primeira vez: `Actor:bases`, `Item:comodo`, `Item:mobilia`, `Distinções`, `Complicações`, `Complicações de Idade`, `Culinária Avançada` e `Domínios`.
4. Colisões de nome entre tipos diferentes (`Machado de Pedra` como `classe` e `poder`), dano em prosa sem `rolls[]` (*Ossos de Adamante*) e reticências ASCII `...` confundidas com truncamento.
5. Necessidade de validar lacunas/sobreposições em `RollTable`s e `transfer: false` em `ActiveEffects` de itens de base (`comodo`/`mobilia`).

## What Changes
- **OpenSpec / SDD:** adiciona Regras 21–24 em `openspec/config.yaml`, atualiza `publicacoes-t20-valido`, `items-specification`, `actors-specification`, `tables-specification` e `audit-validation-remediation-loop`.
- **Pipeline (`v3-pack-writer.js`):** validação fail-fast de colisão de nome entre tipos de itens standalone, dano em prosa sem `rolls[]` em `magia`, e reticências ASCII `...` finais.
- **Conformidade (`validate-spec-conformance.js`):** adiciona **Gate D12** (`checkV3PackPrefixSync`), **Gate D13** (`checkV3BaseItems`) e **Gate D14** (`checkV3RollTableIntegrity`).
- **Testes (`scripts/test-v3-gates.js`):** adiciona testes unitários para Gates D12–D14 e testes de regressão estrutural de `PUB-HEROIS-DE-ARTON` (13 packs, `bases`, `comodos`, `mobilias`, `encantos`, `distincoes`, `origens`, `racas grants`, `magias onuse`, `tabelas`, `diarios`).
- **Reconciliação de `PUB-HEROIS-DE-ARTON`:** fecha 100% das lacunas encontradas na auditoria exaustiva das 332 páginas.
