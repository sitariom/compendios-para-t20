# Proposal: v3.10.0 — 2ª Re-auditoria `PUB-GUIA-DE-NPCS`, Normalizador Small-Caps Universal, Gate D32 & `audit:pdf` v7

## Contexto
Durante a 2ª re-auditoria completa das 83 páginas de `Tormenta_20_JdA_Guia_de_NPCs.pdf` contra `packs/publicacoes/guia-de-npcs/pub-guia-npcs-*` e o pack legado (`legado-guia-de-npcs-ameacas`, 99 atores), foram identificados e corrigidos desvios reais que motivam a evolução universal do SDD e dos quality gates:
1. **4 lacaios/invocações explícitos ausentes** (`Guarda-Costas de Elite` p. 19, `Sapo de Batalha` p. 23, `Capanga da Irmandade` p. 42, `Capanga (Mercador Desonesto)` p. 73) → `PUB-GUIA-DE-NPCS` sobe de `93 → 97` atores.
2. **1 arma base ausente** (`Pistola-Tambor` genérica, `T$ 2.100`, 4 munições, p. 19) → `12 → 13` armas standalone.
3. **2 Poderes Concedidos com nome abreviado/divergente** corrigidos para os nomes oficiais exatos do PDF: `Ginete Altivo` (Hippion, p. 20) e `Salto Anurídeo` (Inghlblhpholtsgt, p. 23).
4. **Bug de regex no normalizador small-caps** (`Von tade` / `Defesa s do Templo` / cabeçalhos corridos `Povo de Arton` / `Lendas de Arton` em `detalhes.movimento`) corrigido na raiz com promoção de `scripts/lib/smallcaps-normalizer.js` para uso universal em qualquer PDF Jambô.

## Evolução do SDD, Pipelines & Gates
- `scripts/lib/smallcaps-normalizer.js`: biblioteca universal compartilhada entre parsers de livros e `audit:pdf`.
- **Gate D32** (`scripts/lib/d29-universal-schema-rules.js`): bloqueia cabeçalhos corridos (`Lendas de Arton`, `Povo de Arton`) em `detalhes.movimento` e vazamentos small-caps (`InIcIatIva`, `PontosDe`, `corPoa`, `DIstâncIa`, `Von tade`, `Defesa s do`, etc.) em campos/nomes/descrições.
- **`audit:pdf` v7** (`scripts/audit-pdf-completeness.js`): adiciona `PUB-GUIA-DE-NPCS` em `slugMap`, passa a reportar `smallCapsLeaks` e `tracoEspecial`.
- **`scripts/test-v3-gates.js`**: cobertura estrutural atualizada de `PUB-GUIA-DE-NPCS` (`97` atores, `13` armas, `Ginete Altivo`, `Salto Anurídeo`, `Pistola-Tambor`) e teste unitário de **Gate D32**.
