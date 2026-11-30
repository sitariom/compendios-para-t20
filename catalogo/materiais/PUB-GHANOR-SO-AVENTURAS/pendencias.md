# Pendências — A Lenda de Ghanor — Só Aventuras (PUB-GHANOR-SO-AVENTURAS)

## Concluídas em 2026-11-30 (v2.4.2)

- [x] Reclassificar os 8 itens `poder` que eram magias canônicas do T20 para `magia` com `SpellData` completo.
- [x] Canonicalizar as 22 biografias (`#800000` + `#006400` + Arial + rodapé `Fonte:`).
- [x] Auditar fidelidade de statblock dos 27 atores contra `extracao.json` (0 divergências).
- [x] Adicionar o Gate A/B/C (`scripts/validate-spec-conformance.js`) ao `validate:all`.
- [x] Hook D no AVRL: remediação automática `poder` → `magia` por nome canônico.

## Abertas

- [ ] Executar validação Playwright em mundo real do Foundry VTT (`npm run validate:playwright -- --material PUB-GHANOR-SO-AVENTURAS`).
- [ ] Publicar release `v2.4.2` (tag → workflow gera `module.json` + `module.zip`).

## Observações de auditoria

- As 8 magias são itens **embutidos** nas fichas (Elegast 4, Zort-Wert 4); por isso `contagem.magias` (artefatos de pack) permanece 0 e a contagem real fica em `contagem.magias_embutidas = 8`.
- `scripts/catalogo-init.js` passou a contar itens embutidos (`itensEmbutidos` / `magiasEmbutidas`) para que a lacuna não volte silenciosamente.
