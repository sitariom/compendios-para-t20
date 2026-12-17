# Design: Complete Publications Processing

## Architecture Decisions
1. **Zero `mystery-man.svg` & Verbatim Two-Voice Biography in `rodar-atores.js`**:
   - Reuse `resolveToken({ name })` (2-Minute Tabletop `.png` pool/map) and `resolveIcon({ name, type: 'npc' })` instead of resetting tokens to `mystery-man.svg`.
   - Extract the verbatim prose quote immediately preceding the statblock on the same PDF page (or from the creature's own statblock/lore excerpt on that page when no preceding prose exists) for `#800000`, paired with a deterministic factual `#006400` field report (`>= 80` chars, zero em-dashes, signed `Grunk Ferroforja, Goblin Escriba`) and `Fonte: <titulo>, p. <pagina>.`, ensuring Gate B1/B2 pass without manual `biografias-voz-e-reporte.json` overrides.
   - Deduplicate existing actors by normalized name (`norm`) so existing `_id`s and handcrafted actors remain untouched.
2. **Coordinate-Isolated 2-Column `Item | Preço | Espaços` Extraction**:
   - Pages with `Item | Preço | Espaços` headers (e.g., `PUB-DEUSES-DE-ARTON` p. 52, `PUB-AMEACAS-DE-ARTON` p. 400, `PUB-LIVRO-BASICO` pp. 157/162–163) are split into vertical column bands by `Preço` header X-coordinates in `extrair-itens.js` so left and right columns never cross-contaminate, preserving section subheaders (`Equipamento de Aventura`, `Alquímicos`, `Vestuário`, `Esotéricos`, `Alimentação`, `Serviços`, `Veículos`).
3. **Clean Prose Items & Broken Tables**:
   - Trim `. tesouro Nenhum.` / sentence-ending prefixes in `extrair-itens-prosa.js` so preceding statblock tails never leak into item names (*Presuntador* in `PUB-GUIA-DE-NPCS`).
   - Reassemble `PUB-HEROIS-DE-ARTON` `1d20` (`pp. 11–12`) and `1d6` (`p. 188`) into canonical `RollTable` documents.
4. **Deterministic Bullet Power Extraction (`extrair-poderes.js`)**:
   - Extract only entries matching `• <Nome>. <Descrição>` under recognized power headings (excluding canonical spells via `isCanonicalSpell`, excluding truncated `"..."` tails, and keeping `system.chatFlavor` empty per `items-specification`), mapping `system.tipo` (`geral`, `classe`, `concedido`, `racial`, `origem`, `distincao`, `complicacao`) and `system.subtipo` deterministically from section context.
