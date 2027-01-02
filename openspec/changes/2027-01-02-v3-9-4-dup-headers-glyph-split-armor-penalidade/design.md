# Design: v3.9.4 — Prevenção Estrutural em Parser, Gates D29/D31 & `audit:pdf` v6

- **Generic Duplicate Shadow-Header Guard:** usa `/([A-ZÀ-Ú][a-zà-ú]+(?:\s+[a-zà-ú]+){1,2})\s+\1\b/` diretamente sobre o corpo narrativo fora das blockquotes e rodapé `Fonte:`, eliminando a necessidade de listas manuais de nomes.
- **PDF Icon-Glyph Split Safety:** em `splitAtomicAbilities()`, substitui `([.!?])\s+e\s+(?=[A-ZÀ-Ú])` por `$1 ` antes da varredura de títulos e aceita `+[,!]?` em tokens de título (mantendo `+` obrigatório de 2+ chars para nunca capturar artigos isolados como `O` em `O Hipogrifo de`).
- **Armor Penalty Normalization:** garante `system.armadura.penalidade <= 0` na origem (`helpers.js` / builders) e no Gate D29 (write-time + pós-build).
- **Visibility in `audit:pdf` v6:** reporta `dupShadowHeaders`, `dotEGlyphs` e `fusedPowerActions` em qualquer publicação `PUB-*`, destacando imediatamente se algum sub-poder ficou preso dentro de outro.
