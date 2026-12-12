# Programa de completude do acervo T20 → Foundry VTT

> Gerado em `2026-12-07`, HEAD `261cb2d` (v2.7.22); **estado reverificado em 2026-12-07,
> HEAD `b95069f`**. Substitui a fila de 2026-12-05 como documento de direção: a fila dizia
> *o que falta processar*, este documento diz **o que significa "completo" e em que ordem se
> chega lá**. Números de §1 e §7 são medidos do repositório, não estimados.

---

## 0. Decisões do dono (fechadas nesta sessão)

| # | Pergunta | Decisão | Consequência |
|---|---|---|---|
| D1 | Acervo legado é fonte de verdade ou dívida? | **Híbrido: auditar e completar** | Legado fica; cada livro com PDF passa por auditoria de fidelidade (PV/Defesa/ND) e recebe os artefatos que faltam. **Nada é re-adaptado do zero**, nada é depreciado. |
| D2 | Universo de "todos os PDFs" | **T20 + compatíveis** | 195 publicações: Dragão Brasil (122), Revista Tormenta 20 (33), `T20_valido` (27), Fúlgor dos Deuses (13). Os ~3.269 PDFs restantes (recortes artigo-a-artigo, Não-Oficial, 3.5, 3D&T, outros sistemas) ficam registrados como **fora de escopo**, com motivo. |
| D3 | Migração do legado em packs por publicação (incompleta) | **Concluir e registrar** | Fase 0: refazer o dedupe idempotente, provar 4.559 documentos, registrar 50 packs no `module.json` e commitar. |

---

## 1. Estado verificado em disco (HEAD `b95069f`)

| Série | Materiais | Status | Atores | Itens | Magias | Diários | Tabelas | Macros |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| Dragão Brasil #112–#233 | 122 | 55 `PUBLICADO` · 67 `SEM_CONTEUDO_T20` | 69 | 78 | 1 | 424 | 20 | 0 |
| Revista Tormenta 20 #1–#33 | 33 | 29 `PUBLICADO` · 4 `VALIDADO` (só falta o gate de tela) | 262 | 53 | 0 | 79 | 34 | 12 |
| Tormenta 20 — Livros & Aventuras | 23 | 23 `PUBLICADO` | 33 | 29 | 154 | 562 | 21 | 1 |
| Acervo legado (68 materiais) + 4 publicações | 72 | 68 `LEGADO_MANUAL` · 4 `PUBLICADO` | 1.911 | 2.584 | 89 | 57 | 94 | 29 |
| **Total** | **250** | | **2.275** | **2.744** | **244** | **1.122** | **169** | **42** |

> **Atualização de 2026-12-08 (sessão 26).** RT20 #5–#20 saíram de `PROCESSADO_VALIDACAO_PENDENTE`
> para `PUBLICADO` (16 edições, `auditoria_cega = CONCLUIDA`), somando as 13 já publicadas. RT20
> #1–#4 ficaram em `VALIDADO` com auditoria cega concluída: o único item aberto é o gate de tela
> (`playwright_status = PENDENTE`), que roda no mundo depois do release. Os dois bloqueios reais da
> promoção eram `BLIND_AUDIT_NO_PDF_EXTRACT` (faltava `extracao.json` com páginas) e arte de ator —
> resolvidos por `scripts/catalogo-extract.js --material <ID>` e pela **dívida de arte declarada**
> (`flags.compendios.arte_pendente` → aviso `ARTE_PENDENTE_DECLARADA`, nunca mais divergência
> silenciosa). `npm run audit` segue em **245** erros.

Somatório do catálogo: **7.509 artefatos** (7.504 + as 5 tabelas novas), distribuídos em 314 packs.

Árvore do módulo, medida e coberta por teste (`npm run test:packs`):

- `module.json` declara **314 packs**; `packs/` tem **314** diretórios LevelDB — **igual**, zero órfão.
- O diretório vazio herdado `packs/revistas/revista-tormenta-20/edicao-026/rt20-026-poderes` saiu de
  `packs/` (movido para `.tmp/packs-orfaos/`, nada apagado).
- `packs/legado/` está registrado: 50 packs, 4.560 documentos (F0, commit `ec8c6ba`).

## 2. Por que "2.418 artefatos novos" ainda não é "completo"

1. **45 das 55 revistas Dragão Brasil publicadas só têm diários.** Só as edições #210–#233 têm ator/item/tabela. O digesto verbatim foi desenhado para texto com lastro; ele **não cria ficha** — e é por isso que atores/itens/tabelas/macros continuam em zero nessas 45.
2. **RT20 #5–#20 têm 140 atores e 50 diários, e zero item/tabela/macro.** As edições #21–#33 têm porque foram autoradas à mão (`inject-*`). As #5–#20 nunca passaram por esse passo.
3. **RT20 #1–#4 e #15 estão mal classificadas.** O PDF assina `Defesa` (8×) e `Pontos de Vida` (8×), zero `CA`, zero `Teste de Resistência`, zero `3D&T`; 39 atores do Duelo já foram distribuídos para elas. O gate de era aplica a regra de *revista de sistema misturado* (Dragão Brasil) a uma revista que é Tormenta 20 por definição do catálogo — e rejeitou 25–26 capítulos.
4. **67 revistas Dragão Brasil em `SEM_CONTEUDO_T20` é resultado, não dívida** — em boa parte são era 3D&T/Tormenta RPG. Mas 8 delas (#176, #186, #189, #197, #203, #216, #219, #224) chegaram a ser publicadas e voltaram por correção de gate. O parecer precisa ser **por edição, com evidência**, não por status herdado.
5. **Os 10 livros em colisão (D1) não precisam de nova adaptação** — precisam de auditoria + complemento: tabelas, macros e diários ausentes, fichas conferidas valor a valor.
6. **Candidato heurístico não é conteúdo.** O intake aponta 317 atores e 554 tabelas nas revistas DB; converter isso em pack é fabricar ficha. Só entra o que parseia como ficha (regra do projeto, mantida).

---

## 3. Definição de "completo" (critério de aceitação)

Um material só fecha quando os **cinco tipos** têm veredito explícito, com prova:

| Veredito | Significado | Prova exigida |
|---|---|---|
| `CRIADO` | artefato existe no pack | documento no pack por `_id` |
| `AUSENTE_NA_FONTE` | a fonte não tem esse tipo | varredura do PDF + motivo no `digest-report.json`; ou triagem de marcador (`catalogo/triagem.json`); macros: ausência estrutural (não há macro impressa) |
| `FORA_DE_ESCOPO` | existe, mas é de outro sistema | classificação de era com contagem de marcadores |

E o material precisa de: `cobertura_pdf` medida, `auditoria_cega` concluída, `playwright_status` APROVADO (conteúdo novo) **ou** auditoria de fidelidade + leitura de compêndio (legado), e `Fonte:` no rodapé quando houver diário.

`SEM_CONTEUDO_T20` deixa de ser estado terminal silencioso: passa a exigir o parecer por edição no `catalogo/materiais/<id>/pendencias.md`.

---

## 4. Arquitetura do programa (6 estágios, um só caminho)

```
registrar → extrair → digerir → autorar → validar → publicar
 catalogo   extract-    digest-   inject/    audit +    zip +
  :init     layout.py   runner    extract-   playwright release
                     (diários)   statblocks
```

| Estágio | Ferramenta hoje | Lacuna |
|---|---|---|
| registrar | `scripts/catalogo-init.js` (4 fontes, hash SHA-256) | reparo manual pontual (`reparar-materiais-rt20.js`) |
| extrair | `scripts/extract-layout.py` (ordem de leitura por coordenadas) | — |
| digerir | `scripts/digest-runner.js` (verbatim + gate de era por capítulo) | era por *série* para RT20 |
| autorar | 41 `inject-*.js` + `scripts/extrair-tabelas.js` (tabela com prova de rolagem) | **sem extrator de item e macro** — é o gargalo real |
| validar | `audit.js`, `validate-spec-conformance.js`, `validate-foundry-playwright.js`, `audit-fichas-lote.js` | gate profundo cobra rodapé/token do legado (não se aplica) |
| publicar | `build-module-zip.ps1`, release GitHub, update no mundo de teste | — |

**Decisão de engenharia:** o gargalo é o estágio *autorar*. O programa troca "41 injetores à mão" por **quatro extratores dirigidos por dados** (actor, item, tabela, macro) que leem `catalogo/materiais/<id>/mapa_pdf_artefatos.json` e são validados pelo mesmo contrato dos `inject-*`. Nenhum artefato é criado sem página de origem e sem passar pelo `validate-spec-conformance`.

---

## 5. Ondas

### F0 — Estabilizar a árvore (bloqueia tudo) — ✅ concluída em 2026-12-07 (commits `ec8c6ba`, `b5b07b8`)
1. `node scripts/dedupe-organizar-legado.js --apply` idempotente: completar os 50 packs, provar 4.559 documentos, corrigir os 4 packs ilegíveis.
2. Registrar os 50 packs no `module.json`; alinhar `packs/` (267) com o declarado (243 + 50).
3. Baseline verde: `npm run audit`, `validate:conformance`, `test:biography`, `openspec validate --specs --strict`.
4. Commit único (migração + catálogo), sem release.

**Saída:** `packs/` = `module.json` (314 = 314, provado por `scripts/test-packs-coerencia.js`),
nenhum pack ilegível. A guarda nasceu depois: o commit das 5 tabelas gravou 4 packs **sem**
declaração e o teste passou a impedir a repetição (commit `8f16356`).

### F1 — Fechar a Revista Tormenta 20 (33 materiais, 1 série) — 🔄 parcial (passos 1–2 feitos em `875f9b5`)
1. ✅ Era **por série** (`classificarEraDoMaterial`), com teste próprio; 39 eras corrigidas no remap.
2. ✅ #1–#4 e #15 digeridas: 14 diários verbatim em 5 packs; catálogo em 20 `PROCESSADO` e 67 `SEM_CONTEUDO`.
3. ⛔ #5–#20: a auditoria cega + Playwright **exige autorização do dono** para atualizar o módulo no
   mundo Foundry de teste (`npm run validate:playwright:update`) — sistema compartilhado. Sem ela o
   passo não anda; autorar itens/tabelas/macros dessas edições depende dessa autorização.
3. #5–#20: auditoria cega + Playwright → `PUBLICADO`; depois autorar **itens, tabelas e macros** com o extrator novo.
4. #21–#33: já publicadas; conferir se falta algum dos cinco tipos e registrar veredito.

**Saída:** 33/33 com cinco vereditos; #1–#20 publicadas.

### F2 — Completar a Dragão Brasil (122 materiais)
1. **55 publicadas:** 45 só com diários → autorar atores/itens/tabelas/macros onde a fonte tem ficha (o mapa de candidatos já aponta 317 atores e 554 tabelas a triar).
2. **67 `SEM_CONTEUDO_T20`:** parecer por edição em `pendencias.md`, com a contagem de marcadores (`PM N`/`Pontos de Mana` como prova forte, nunca `Defesa` isolado). Edição com matéria T20 volta ao fluxo; edição de outro sistema vira `AUSENTE_NA_FONTE` justificado.
3. Caso especial: as 8 edições que voltaram por correção de gate (#176, #186, #189, #197, #203, #216, #219, #224) — reavaliar com a régua corrigida.

**Saída:** 122/122 com veredito; zero `SEM_CONTEUDO_T20` sem parecer.

### F3 — Livros T20 no modelo híbrido (22 materiais + 68 legado)
1. Para cada um dos 10 livros em colisão: rodar `audit-fichas-lote.js`, completar tabelas/macros/diários ausentes, registrar divergências que exigem revisão manual (nomes duplicados, delta > 10).
2. Os 4 sem colisão (Torre dos Pesadelos, Heróis de Arton, Livro Básico, Fúlgor compilado): decidir adaptar × declarar redundante.
3. Nada de depreciar pack legado (D1): o legado é base auditada, não lixo.

**Saída:** 22/22 com cinco vereditos; relatório de fidelidade por livro.

### F4 — Cenários compatíveis (5) e lacunas de `T20_valido`
1. Fechar os cinco tipos nos 5 cenários.
2. Conferir os 27 de `T20_valido` (22 livros + 5 cenários) contra a definição de completo — hoje o foco foi diário + magia.

### F5 — Fechamento e release

Gate de completude: `npm run vereditos -- --check` (falha enquanto houver tipo `PENDENTE`). A fila
com o tamanho de cada pendência está em `catalogo/vereditos.md` (coluna **marcadores** = páginas com
a assinatura do tipo na triagem), ordenada por material.

1. Regenerar `catalogo/CATALOGO.md` e `catalogo/fila-processamento.md` a partir do estado real (a fila atual é de 2026-12-05, 134 pendentes, e não reflete as 15 RT20 já processadas).
2. Relatório de completude: 195 materiais × 5 tipos, com veredito e prova.
3. `npm run ci:quality`, release, update no mundo de teste, gate de tela `--all`.

---

## 6. Guardas (aprendidas nas sessões anteriores)

- **Scripts de conteúdo não podem apontar para pack fixo**: `inject-fullgor26` e o teste retroativo
  da AVRL liam/escreviam `Ameacas_T20`/`Itens_T20`, esvaziados pela reorganização por publicação —
  o teste passou a falhar com `Cannot read properties of undefined`. Conteúdo novo mora no pack
  hierárquico da edição (`rt20-026-ameacas`, `-poderes`, `-diarios`, `-tabelas`).
- **Nunca** mover documento de pack sem levar os **subdocumentos embutidos**: o LevelDB guarda
  `!actors.items!<id>.<sub>`, `!actors.items.effects!<id>.<sub>.<sub>` e `!items.effects!<id>.<sub>`
  em chaves próprias. Mover só o principal deixou 1.818 órfãos na reorganização do Duelo e 28.965
  na primeira migração do legado. `scripts/limpar-subdocumentos-orfaos.js` audita e limpa.
- **Nunca** `git ls-files --others packs/ | xargs rm -f` antes do commit: apagou `MANIFEST` referenciados pelo `CURRENT` e deixou 207 packs ilegíveis (v2.7.15).
- **Nunca** casar ficha por nome: 131 nomes de ator repetem entre publicações; valor de referência só por `_id` do pack.
- **Nunca** `Defesa` como marcador exclusivo de T20 — Tormenta RPG também usa. Prova forte é mana.
- **Nunca** converter candidato heurístico em artefato: 4 "magias" da DB #112 eram feitiços citados em matéria de 3D&T.
- **Nome duplicado no acervo** (6 "Dame Lia", 2 "Kobold Patrulheiro") bloqueia correção automática: fica para revisão manual.
- **Legado inalterado** por `catalogo-init`; `LEGADO_REORGANIZADO` preservado (regressão já corrigida na v2.7.22).
- `.env` não se lê nem se escreve — credenciais vêm do ambiente.

---

## 7. Métricas de acompanhamento (medidas em `b95069f`)

| Métrica | Hoje (`catalogo/vereditos.md`) | Meta F5 |
|---|---:|---:|
| Materiais no escopo com cinco vereditos | **93 de 182** | 182 |
| Pendência por tipo (`PENDENTE`) | atores 54 · itens 82 · diários **0** · tabelas 54 · macros 0 | 0 |
| Fichas de ator parseáveis na fila (`catalogo/fila-medida.md`) | **343** em 33 materiais | virar ator com biografia de duas vozes |
| Páginas com tabela de item na fila | **530** | virar item (exige leitura de coluna) |
| Materiais `SEM_CONTEUDO_T20` sem parecer | **0** (67 com veredito `AUSENTE_NA_FONTE`) | 0 |
| Packs declarados × no disco | **314 × 314** (`npm run test:packs`) | iguais |
| Suíte de testes | **12 arquivos**, 12 verdes (+ AVRL retroativo isolado, 727/0) | verde |
| `npm run audit` | 347 (326 de imagem + IDs ≠16, pré-existentes) | 0 |

Leitura honesta da fila: **atores e itens não fecham por automação com as regras atuais**.
Atores porque o Gate B exige biografia de duas vozes (fala verbatim do PDF ou registrada em
`scripts/data/biografias-voz-e-reporte.json` + reporte de Grunk ≥80 caracteres); itens porque a
tabela vem achatada no texto do layout e exige alinhamento de colunas. Apertar a regra de item para
reduzir a fila reclassificaria 81 materiais como `AUSENTE_NA_FONTE` — falso, dado que 530 páginas
têm tabela de equipamento.

## 8. Próximas cinco ações (executáveis hoje)

1. **Autorização do dono** para `npm run validate:playwright:update` — destrava RT20 #5–#20
   (`PUBLICADO`), hoje os únicos 20 materiais `PROCESSADO_VALIDACAO_PENDENTE`.
2. **Autorar em lotes, com revisor:** 343 fichas de ator já parseadas (Duelo 53, Ameaças 50,
   Bestiário 40, Guia de NPCs 38) — cada uma exige escolha de fala verbatim + reporte de Grunk.
3. **Extrator de item por coluna** (530 páginas): usar a geometria do PDF (`extract-layout.py`) em
   vez do texto achatado; provar em Ameaças de Arton p. 396–400 e Heróis de Arton p. 220–226.
4. **Tabelas:** 20 materiais têm página com estrutura de tabela que o extrator ainda não fecha
   (formato de entrada diferente); medir cada um e estender a regra só com prova preservada.
5. **Fechamento:** `npm run ci:quality` + release + gate de tela `--all` (depende do item 1).

Itens concluídos do plano antigo: dedupe/registro do legado (F0), era por série e digests RT20 #1–#4
e #15 (F1), extrator de tabela com prova de rolagem (13 tabelas em 9 materiais + 5 nesta rodada),
validador por material (`scripts/lib/packs.js`), coerência packs × `module.json` com teste.
