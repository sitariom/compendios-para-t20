# Pendências — A Lenda de Ghanor — Só Aventuras (PUB-GHANOR-SO-AVENTURAS)

## Concluídas em 2026-11-30 (v2.4.3)

- [x] Corrigir o campo de CD das magias (`resistencia.atributo` = atributo de conjuração; `pericia` vazia; `txt` canônico sem número).
- [x] Remover a CD do texto das magias (pertence ao ator) e transcrever os 8 bullets verbatim do PDF.
- [x] Substituir as citações inventadas por texto verbatim do PDF, com atribuição à publicação/ficha canônica (persona *Grunk Ferroforja* removida — não existe no livro).
- [x] Gates A2/B2/C2 no `validate:conformance`; `validate:pub:ghanor-so-aventuras` com os mesmos invariantes (476 checagens).
- [x] Remediador genérico `npm run biography:normalize` aplicado a *A Voz das Marés* e *Coleção Arton*.

## Release e validação final

- [x] Validação Playwright (v2.4.2) e release publicada.
- [x] Release `v2.4.3` publicada (PR #45, tag `v2.4.3`) e Playwright APROVADO com o módulo já em 2.4.3 — 32 amostras, 0 erros de console/página/network/UI.


## Concluídas em 2026-11-30 (v2.4.2)

- [x] Reclassificar os 8 itens `poder` que eram magias canônicas do T20 para `magia` com `SpellData` completo.
- [x] Canonicalizar as 22 biografias (`#800000` + `#006400` + Arial + rodapé `Fonte:`).
- [x] Auditar fidelidade de statblock dos 27 atores contra `extracao.json` (0 divergências).
- [x] Adicionar o Gate A/B/C (`scripts/validate-spec-conformance.js`) ao `validate:all`.
- [x] Hook D no AVRL: remediação automática `poder` → `magia` por nome canônico.

## Release e validação final

Nada em aberto nesta publicação.

- [x] Validação Playwright em mundo real do Foundry VTT (`teste-compendios-para-t20`): APROVADO, 32 amostras, 0 erros — evidências em `playwright-evidencias/`.
- [x] Release `v2.4.2` publicada (tag `v2.4.2`, workflow Release Creation OK, PR #43 em squash merge).

## Observações de auditoria

- As 8 magias são itens **embutidos** nas fichas (Elegast 4, Zort-Wert 4); por isso `contagem.magias` (artefatos de pack) permanece 0 e a contagem real fica em `contagem.magias_embutidas = 8`.
- `scripts/catalogo-init.js` passou a contar itens embutidos (`itensEmbutidos` / `magiasEmbutidas`) para que a lacuna não volte silenciosamente.
