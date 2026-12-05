# Tasks: Voz do Personagem + Reporte de Campo de Grunk

## Fase 0 — Medição (concluída)

- [x] 0.1 Varredura dos 126 packs `Actor`: 2.260 atores, 2.152 com `system.detalhes.biography.value`.
- [x] 0.2 Classificação por defeito: 1.391 assinaturas variantes, 59 sem assinatura, 89 observador de terceiro/ficha, 262 sem fala do personagem, 164 sem reporte de Grunk.
- [x] 0.3 Diagnóstico: `buildCanonicalBiography` correto na marcação; conteúdo gerado antes do contrato de voz.

## Fase 1 — Conteúdo autoral dos 316 verbetes

- [x] 1.1 Dividir o resíduo em 8 lotes de ~40 fichas com dados de lastro (descrição, equipamento, tesouro, blocos existentes).
- [x] 1.2 Redigir em paralelo (8 subagentes) fala do personagem + reporte de Grunk com guia de estilo estrito (`in-world`, 1ª pessoa, sem inventar nomes, sem números de ficha).
- [x] 1.3 Consolidar os lotes em `scripts/data/biografias-voz-e-reporte.json` (mapa `actorId → { nome, citacao, reporte }`), validando cobertura 1:1 com o resíduo.
- [x] 1.4 Revisão amostral de qualidade (≥ 20 verbetes: voz distinta, aderência à descrição, ausência de nomes inventados).

## Fase 2 — Normalizador

- [x] 2.1 `scripts/normalize-biography-grunk.js`: parsing tolerante dos blocos, classificação (personagem / Grunk / testemunho / publicação), recomposição `#800000 + #006400 + resto`.
- [x] 2.2 Dobrar testemunhos de terceiros no reporte com atribuição; descartar citação de publicação duplicada do parágrafo.
- [x] 2.3 Idempotência: segunda execução com 0 escritas; `--dry-run` e `--pack` implementados.
- [x] 2.4 `npm run biography:grunk` no `package.json`.

## Fase 3 — Gate B2

- [x] 3.1 Reescrever `checkBiography`/`validate-spec-conformance.js`: assinaturas exatas por papel, ordem dos blocos, prosa mínima do reporte.
- [x] 3.2 Allowlist `scripts/data/biografias-voz-e-reporte.json` para fala autoral sem lastro no PDF; verbatim mantido quando o PDF traz fala.
- [x] 3.3 Regressão negativa: fixture com assinatura `Goblin Repórter de Campo…` deve falhar; com observador de terceiro deve falhar; com fala autoral registrada deve passar.

## Fase 4 — Execução e validação

- [x] 4.1 `npm run biography:grunk` aplicado aos 126 packs; relatório de alterações por pack.
- [x] 4.2 `npm run audit` 100%, `npm run validate:fidelity` 0 erros, `npm run validate:conformance` 0 erros com os novos gates.
- [x] 4.3 `npm run avrl` (loop de auditoria/remediação) sem regressão; `npm run validate:fullgor21`, `22`, `23`, `24`, `33`.
- [x] 4.4 Verificação de árvore: somente `packs/**` e `scripts/**` alterados; churn de LevelDB limpo.
- [x] 4.5 Amostragem Playwright de 1 publicação para confirmar render das duas blockquotes no Foundry. **Feito em 2026-12-04** no mundo `teste-compendios-para-t20` (Foundry 13.351, tormenta20 1.5.015, módulo 2.7.0, 136 packs): `DB-0210` APROVADO em 5 amostras, com `biography_summary` = 2 atores verificados / 2 aprovados / 0 reprovados. Evidência visual em `catalogo/materiais/DB-0210/playwright-evidencias/Actor_fld210Capanga001_biografia.png`: aba *Diário*, bloco `#800000` assinado `— Capanga`, bloco `#006400` assinado `— Grunk Ferroforja, Goblin Escriba`, parágrafo Arial e `Fonte: Dragão Brasil #210, p. 68`. O check lê o DOM **visível** (a biografia vive na aba `journal`, não numa aba chamada "biografia").

## Fase 5 — Escopo real do Gate B1/B2 (2026-12-04)

- [x] 5.1 Varredura estendida a **todos** os packs `Actor` de `module.json` fora de `packs/publicacoes`: 24 packs, **2.099 atores**, antes invisíveis ao gate.
- [x] 5.2 `materialIdFromPackName` (`db-0NNN` → `DB-0NNN`, `rt20-0NN` → `RT20-0NN`; sem material → `LEGADO-*`).
- [x] 5.3 Acervo legado (`Ameacas_T20`, 1.978 npcs) tratado como **dívida rastreável**, não erro: não há PDF de origem e o design proíbe inventar `Fonte:`. Registradas **2.114 ocorrências**.
- [x] 5.4 `--material` passa a alcançar materiais fora de `packs/publicacoes`.
- [x] 5.5 Escopo e pendências impressos no relatório (packs varridos, atores, materiais sem extração).
- [ ] 5.6 **Remediar 182 violações reais em 16 packs de revista** — medido, não suposto:
  - **88** `falta rodapé Fonte:` (DB-0210, 0211, 0226–0233, RT20-025–032)
  - **54** `falta parágrafo descritivo Arial` (mesmos packs)
  - **40** `citação não é verbatim e não está registrada` — `_id` ausente de `scripts/data/biografias-voz-e-reporte.json` (ex.: `fld210Capanga001`, `fld210LurshLyin1`; RT20-025+ usam `_id` aleatórios)
  - **Nenhuma** violação de assinatura ou de ordem dos blocos: o contrato de duas vozes em si está correto nas revistas.
- [ ] 5.7 `Fonte:` e parágrafo Arial precisam de lastro por PDF (página), não de invenção — o insumo existe para as revistas (`catalogo/materiais/<ID>/extracao.json.gz`), ao contrário do legado.
- [ ] 5.8 Regularizar o registro autoral para os 40 verbetes sem `_id` cadastrado.

> **Consequência declarada:** `npm run validate:conformance` passa a sair **1** (11.161 checagens, 182 erros). O projeto estava "verde" apenas porque o gate cobria 40 de 2.152 biografias. `npm run ci:quality` reflete isso até a 6.6 ser concluída.

## Fase 6 — Fechamento

- [x] 6.1 Delta reconciliado e arquivável (2026-12-04): `actors-specification` com 3 MODIFIED sobre base existente + 6 ADDED inéditos; `audit-validation-remediation-loop` com 2 MODIFIED + 2 ADDED (inclui o Gate B2 que o proposal prometia e não existia). O requirement órfão `Canonical Signature of Each Biography Block` migrou de MODIFIED para ADDED, e `Canonical Biography Enforcement` recuperou o corpo normativo que estava tautológico. `openspec validate --all --strict`: 13 passed / 0 failed, sem o INFO `Archive would refuse`. A mescla em `openspec/specs/` ocorre no `openspec archive`, ainda pendente.
- [x] 6.2 `CHANGELOG.md` + nota de decisão em `docs/memory/`. Feito em 2026-12-04: o diretório `docs/` não existia; criados `docs/memory/2026-12-04-restauracao-contexto-e-diagnostico.md` e `docs/memory/log.md`.
- [x] 6.3 Persistir decisão em Engram (L1) e foco em Mnemosyne (L3). Feito: Engram #533 (decisão das duas vozes) e #544; foco em Mnemosyne L3 na chave `projeto/compendios-t20/foco`.
- [x] 6.4 Release (bump + tag + push) **somente com autorização explícita do usuário**. Feito na v2.7.0 (commit 437fa28, tag publicada, workflow Release Creation success, assets module.json + module.zip).
