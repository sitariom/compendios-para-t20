# Design: Arquitetura Universal de Extração, Validação e Fidelidade (v3.9.0)

## Context
O repositório atingiu maturidade multi-livro (7 publicações `PUB-*`, 2.197 páginas PDF, 74 packs v3), mas regras críticas antes ficavam restritas a allowlists por publicação (`D24_STRICT_MATERIALS`, `D27_STRICT_MATERIALS`), permitindo que defeitos estruturais voltassem em livros antigos ou em novos suplementos.

## Decisions

### 1. Fonte Única de Regras (`scripts/lib/d29-universal-schema-rules.js`)
Centraliza validações multi-tipo e helpers canônicos consumidos simultaneamente por:
- `scripts/lib/v3-pack-writer.js` (bloqueio fail-fast antes da gravação em LevelDB)
- `scripts/validate-spec-conformance.js` (auditoria pós-build em **todos** os packs v3)
- `scripts/lib/d27-actor-fidelity-rules.js` (detecção de vazamento estatístico na biografia via `detectBioStatLeak()`)

### 2. Extração Universal Ciente de Colunas (`scripts/extract-pdf-universal.py`)
Usa PyMuPDF (`fitz`) com reconstrução de bandas horizontais (1, 2 ou 3 colunas), filtro de marcas d'água e números de página seguro para tabelas, emitindo `relatorio_extracao` para cada material em `catalogo/materiais/<PUB-ID>/extracao-universal.json.gz`.

### 3. Inferência Conservadora de Rolagens (`inferDamageAndHealRolls`)
Converte descrições oficiais de consumíveis e poderes embutidos com `system.rolls: []` em fórmulas canônicas `tormenta20 1.5.015` (`curapv`, `curapm`, `perda`, `dano`, `formula`), excluindo explicitamente `Parceiro:`, durações (`1d4 rodadas`, `1d10 dias`), invocações (`2d6 serpentes`) e reduções de dano (`reduzido em –1d6`).

### 4. Gate D30 — Integridade de Magias e Efeitos `onuse`
Impede que qualquer magia standalone volte a perder frases, omitir aprimoramentos em `description.value`, deixar `system.aprimoramentos[]` vazio, omitir `e.description` em efeitos `onuse`, aninhar `flags.tormenta20.tormenta20` ou deixar consumíveis com dados acionáveis sem `rolls[]`.

### 5. Prevenção de Dupla Contagem em `ActiveEffects`
Armas específicas que já embutem bônus de ataque/dano em `system.rolls[]` (ex.: *Vingadora Sagrada*, *Cimitarra Solar*, *Lança da Dominação*) **não** recebem `system.modificadores.ataque.geral` global. Bônus condicionais ou específicos de classe/arma ficam `disabled: true` como toggle manual seguro.

## Risks & Mitigations
- **Falso positivo léxico em biografias:** `BIO_STAT_LEAK_GLOBAL_RX` usa *case-sensitivity* nos cabeçalhos (`Corpo a Corpo`, `À Distância`, `Perícias`, etc.) para aceitar prosa legítima como `"combate corpo a corpo se..."`.
- **Vírgula decimal em deslocamentos:** `stripRedundantSpeedText()` divide apenas em `/,(?!\d)\s*/` para preservar `1,5m (1q)` antes da limpeza.
- **Regras especiais de movimento:** 3 atores em *Deuses de Arton* (*Avatar de Nimb*, *Gigante Máximo*, *Gigante Real*) preservam texto descritivo intencional em `detalhes.movimento`.
