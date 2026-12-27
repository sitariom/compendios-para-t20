# Design: Gates D9–D11 & Arquitetura de Diários v3.2.1

## Gates Adicionados (`scripts/validate-spec-conformance.js`)

### Gate D9 — `checkV3EffectKeys(material, packName, docs)`
- Escopo: todos os subdocumentos `!items.effects!` e `!actors.items.effects!` de packs não-legado.
- Bloqueia:
  - `^system\.modificadores\.pericias\.atr\.`
  - `^system\.modificadores\.atributos\.(mentais|fisicos)$`
- Padrão oficial `tormenta20` `1.5.015`: `system.modificadores.atributos.{int,sab,car|for,des,con}` (`mode: 2`) + `system.pericias.<skill>.condi` (`mode: 3` DOWNGRADE) para condições/doenças/venenos; `system.pericias.<skill>.outros` explícitos para poderes e equipamentos.

### Gate D10 — `checkV3RaceGrants(material, packName, docs)`
- Escopo: todo `!items!` standalone `type: "race"` em packs não-legado.
- Verifica:
  - `system.atributos.{for,des,con,int,sab,car}` numéricos (`Number.isFinite`)
  - `system.atributosDinamicos` objeto com string `description`
  - Cada `uuid` em `system.grants[].choices[]` casa com `/^Compendium\.[^.]+\.[^.]+\.Item\.[a-zA-Z0-9]{16}$/`

### Gate D11 — `checkV3JournalQuality(material, packName, docs)`
- Escopo: todo `!journal.pages!` de packs `JournalEntry` não-legado.
- Bloqueia:
  - Dump bruto do PDF (`/<h3[^>]*>\s*Referência\s*—\s*p\.\s*\d+\s*<\/h3>/i`)
  - Marca d'água residual (`/Felipe Simões de Almeida/i`)
- Compatível com `pub-voz-mares-diarios` e `rt20-025-diarios`.
