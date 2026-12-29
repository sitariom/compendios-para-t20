# Proposal: `PUB-ATLAS-DE-ARTON` (Tormenta 20 — Atlas de Arton, JdA)

## Contexto
Processamento integral de `Tormenta_20_JdA_Atlas_de_Arton.pdf` (484 páginas, `PDF = livro + 2`, cobertura de extração 91% — 442/484 páginas), usando o pipeline declarativo v3 (`scripts/lib/v3-pack-writer.js`), Gate D24 estrito (`scripts/lib/d24-token-rules.js`) e `scripts/audit-pdf-completeness.js`.

## Escopo
Publicar 9 packs segregados sob `packs/publicacoes/atlas-de-arton/pub-atlas-art-*` (registrados em `module.json`, `119 → 128` packs):
- `pub-atlas-art-ameacas`: 5 perigos regionais/ambientais (`Actor:hazard`, `Perigos Regionais → ND X`, tokens PNG quadrados `assets/tokens/2mtt/`). O PDF possui 0 statblocks de NPC e 0 magias novas.
- `pub-atlas-art-poderes`: 66 Origens Regionais únicas (paridade 1-a-1 com `Tabela: Origens Regionais` p. 473; *Amazona de Hippion* em *Deheon* citando *Namalkah*), 6 `Parceiro: Alikunhá (<Elemento>)`, 4 parceiros regionais e 3 poderes de regras em quadro (total: 79).
- `pub-atlas-art-armas` (1), `pub-atlas-art-equipamentos` (8), `pub-atlas-art-consumiveis` (1) e `pub-atlas-art-tesouros` (1) — 11 itens no total, zero `icons/svg/*`.
- `pub-atlas-art-tabelas`: 6 RollTables contínuas `1..max`.
- `pub-atlas-art-diarios`: 7 Journals com tema cartográfico e 100% de links `@UUID` (incl. *O Vigintílogo* completo e *Calendário Artoniano*).
- `pub-atlas-art-macros`: 5 macros assíncronas compatíveis com Foundry VTT v13.

## Fora de escopo
- Nenhum placeholder visual (`mystery-man.svg` ou `icons/svg/*`).
- Nenhum statblock de NPC ou magia inventados além do PDF.
- Sem bump de release/PR até solicitação explícita do usuário.
