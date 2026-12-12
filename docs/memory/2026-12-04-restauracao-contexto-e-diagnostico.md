# Restauração de Contexto e Diagnóstico — 2026-12-04

> **Documento de retomada.** Consolida memória (L1/L2), estado do git, SDD (OpenSpec),
> catálogo, código e gates, para permitir retomar o trabalho sem reanálise.
>
> **Método:** Engram (L1) + Hindsight (L2) + CodeGraph (L4a) + leitura direta do repositório
> + execução dos gates read-only. Pipelines do orquestrador: `analyst` ‖ `planner` ‖ `reviewer`,
> com reverificação independente de todo achado decisivo antes de ser registrado aqui.
>
> **Convenção deste documento:** cada afirmação traz evidência (`arquivo:linha`, comando ou
> contagem). Quando um achado veio de subagente, foi **reverificado** pelo orquestrador antes
> de entrar aqui — o texto não distingue origem porque tudo abaixo foi confirmado localmente.

---

## 1. Identidade do projeto

| Campo | Valor |
|---|---|
| Repositório | `C:/Users/simoe/OneDrive/Documentos/t20/compendios-para-t20` |
| Produto | Módulo de compêndios para **Foundry VTT**, sistema **Tormenta 20** |
| Versão | `package.json` = `module.json` = **2.7.0** |
| Packs | **136** declarados em `module.json` (137 LevelDB em disco — 1 órfão, §5.9) |
| Branch | `main`, **1 commit à frente** de `origin/main` |
| HEAD | `1bdb9db chore(openspec): fecha 5.3/5.4 e blinda o delta da change de biografias` |
| Tag mais recente | `v2.7.0` → `437fa28` |
| Distribuição | Manifest URL do GitHub Releases; workflow `Release Creation` dispara em tag `v*` |

**Composição dos 136 packs:** `Item` 44 · `Actor` 27 · `JournalEntry` 26 · `RollTable` 23 ·
`Macro` 15 · `Playlist` 1.

**Distribuição dos 27 packs `Actor`:** `packs/publicacoes/**` 3 · `packs/revistas/**` 23 ·
`packs/Ameacas_T20` 1 (legado). *Este número é central para o §5.1.*

---

## 2. Arquitetura real

### 2.1 Fluxo canônico

```
PDF (externo) ──► catalogo-intake ──► catalogo/materiais/<ID>/{extracao.json.gz, digest.md, …}
                                        └──► inject-*.js  (create-entry.js)
                                              └──► packs/**  (ClassicLevel)
                                                    └──► audit + validate-* + conformance
                                                          └──► catalogo.json ──► module.json ──► tag ──► Release
```

### 2.2 Camadas e autoridade

| Camada | Conteúdo | Versionada? | Autoridade |
|---|---|---|---|
| `packs/**` | LevelDB binário (`!actors!`, `!items!`, …) | **sim** (1.113 arquivos, `binary` em `.gitattributes`) | **fonte de verdade de fato** |
| `src/packs/**` | 6.061 JSON espelhando só os 6 packs legados | **não** — `src/` está no `.gitignore:20` | armadilha: parece fonte, é ignorada, cobre ~4% dos packs, **e é alvo de escrita** (`create-entry.js:2266`) |
| `catalogo/materiais/<ID>/` | extração, digest, mapa de artefatos, evidências | sim | trilha de auditoria |
| `catalogo/catalogo.json` | 229 materiais, máquina de estados | sim | relatório, **não gate** (`catalogo:run` não está em `validate:all` nem no CI) |
| `referencias_criacao_itens_atores_t20/` | 16 manuais de formato | sim | normativo para **schema**, silente sobre conteúdo |
| `openspec/specs/` | 12 capabilities | sim | normativo para **comportamento** |

### 2.3 Gates e o que cada um prova

| Gate | Escopo real | Verde significa |
|---|---|---|
| `npm run audit` | 136 packs declarados | integridade estrutural: `_id` 16 chars, namespace da chave == tipo, subdocumento órfão, compat v13/v14 |
| `npm run validate:conformance` | **só `packs/publicacoes/**`** (`validate-spec-conformance.js:26`) | A (magia×poder), A2 (CD), B1 (duas vozes), B2 (verbatim), C/C2 (statblock) |
| `npm run validate:fidelity` | fichas monitoradas | PDF × pack — **comparando contra as mesmas constantes do remedeiador** (`validate-threat-sheet-fidelity.js:22` importa de `avrl-runner.js`) |
| `npm run avrl` | todos os packs | **escreve por padrão** (`avrl-runner.js:1312` `const fix = options.fix !== false`) e é o **1º passo de `ci:quality`** |
| `openspec validate --specs --strict` | 12 specs | forma dos specs, **não** se o delta é arquivável (§5.2) |
| CI (`.github/workflows/main.yml`) | — | **só** zipa e publica em tag. Nenhum teste, nenhum gate |

---

## 3. Baseline medido nesta sessão

| Verificação | Resultado |
|---|---|
| `npm run audit` | ✅ **100% de integridade** (136 packs) |
| `npm run validate:conformance` | ✅ **545 checagens, 0 erros** — 5 publicações, **40 atores** |
| `npm run test:biography` | ✅ **8/8** |
| `openspec validate --specs --strict` | ✅ **12 passed, 0 failed** |
| `openspec validate <change> --strict` | ⚠️ **`is valid`** + INFO `Archive would refuse this delta` (exit 0) |
| `git status` no início | ✅ limpo |

**Leitura correta deste baseline:** o projeto está **verde nos gates que existem** e
**vermelho na cobertura** — o gate de biografia cobre 40 de 2.152 biografias (§5.1).

---

## 4. SDD: estado do OpenSpec

- **12 capabilities** em `openspec/specs/` — todas passam `--strict`.
- **26 changes arquivadas** em `openspec/changes/archive/`.
- **1 change ativo:** `2026-12-01-canonical-biography-grunk-field-report`
  (*Voz do Personagem + Reporte de Campo de Grunk*), com proposal, design, tasks e delta spec.
- **Tarefas:** 22/23 concluídas. Única aberta: **4.5** (Playwright amostral).

### O que o change decidiu (decisão de produto do dono)

Substituir a regra da `v2.4.3` — que **proibia** a persona *Grunk Ferroforja* fora das
publicações da Dragão Brasil — por um contrato de **duas vozes fixas**:

| Bloco | Cor | Papel | Assinatura exigida |
|---|---|---|---|
| 1 | `#800000` | fala do **próprio personagem** (1ª pessoa) | `— <Nome literal do ator>` |
| 2 | `#006400` | **reporte de campo** da *Gazeta do Reinado* | `— Grunk Ferroforja, Goblin Escriba` |

O lastro documental sai da persona e migra para o rodapé `Fonte:` e para a fala do personagem.
Falas autorais (quando o PDF não traz fala) ficam registradas em
`scripts/data/biografias-voz-e-reporte.json` — **317 verbetes**, allowlist versionada do Gate B2.

Escopo declarado: 2.152 biografias normalizadas em 126 packs; 316 verbetes com conteúdo autoral novo.

---

## 5. Diagnóstico — achados verificados

> **Status ao final desta sessão:** `5.2` (delta inarquivável) e `5.13` (churn) foram
> **resolvidos**; `5.9` (LevelDB órfão) desapareceu como efeito da limpeza. `5.1`, `5.3`,
> `5.4`, `5.5`, `5.7` e `5.8` continuam abertos e são o trabalho da retomada.

### P0 — bloqueiam a retomada

**5.1 · O Gate B2 cobre 1,8% das biografias que o change normalizou**

`validate-spec-conformance.js:26` fixa `PUBS_DIR = packs/publicacoes`. O laço de biografia
(`:468-480`) itera só esses diretórios. Medido:

| Escopo | Packs `Actor` | Atores com biografia |
|---|---:|---:|
| Coberto pelo gate (`packs/publicacoes/**`) | **3** | **40** |
| **Fora** do gate (`packs/revistas/**` 23 + `Ameacas_T20` 1) | **24** | ~2.112 |
| Total declarado pelo change | 27 | 2.152 |

Consequência: `tasks.md` 4.2 afirma "conformance 0 erros com os novos gates" — verdadeiro, mas
sobre 1,8% do alvo. E o `proposal.md:33` promete cobertura "em todas as publicações".

**5.2 · [RESOLVIDO] O change não podia ser arquivado, e o validador não avisava com exit code**

```
$ npx openspec validate 2026-12-01-canonical-biography-grunk-field-report --strict
Change '2026-12-01-canonical-biography-grunk-field-report' is valid
ℹ [INFO] actors-specification/spec.md: Archive would refuse this delta:
   actors-specification MODIFIED failed for header
   "### Requirement: Canonical Signature of Each Biography Block" - not found
EXIT=0
```

Causa medida: o delta declara **4 MODIFIED**, e só **3 têm base** na spec principal:

| MODIFIED | Base em `openspec/specs/actors-specification/spec.md` |
|---|---|
| Canonical Biography Enforcement for Every Publication | 1 ✅ |
| **Canonical Signature of Each Biography Block** | **0 ❌** |
| Biography Verbatim Transcription | 1 ✅ |
| Accepted Citation Attributions | 1 ✅ |

O commit `1bdb9db` ("blinda o delta") dividiu requirements longos para passar o `--strict` e,
no mesmo movimento, **criou o órfão que torna o change inarquivável**. O `exit 0` é um
falso-verde: o CI nunca vai pegar isso sem um `grep` explícito.

**Correção aplicada em 2026-12-04.** O delta foi reescrito com o procedimento correto:

| Ação | Efeito |
|---|---|
| `Canonical Signature of Each Biography Block` → de `MODIFIED` para `ADDED` | o órfão deixa de existir |
| `Canonical Biography Enforcement` → corpo normativo restaurado (cores, ordem, Arial, `Fonte:`) | o arquivamento não apaga mais a definição do contrato |
| `Accepted Citation Attributions` → remove só a proibição de Grunk, mantendo a proibição para outras personas inventadas | resolve a contradição com o contrato publicado |
| `Biography Verbatim Transcription` → verbatim só da fala do personagem | elimina a contradição interna com *Authored Creature Lines* |
| Novo delta `audit-validation-remediation-loop` (2 `MODIFIED` + 2 `ADDED`) | cumpre o que o `proposal.md:28` prometia e não existia |

Verificação final: `openspec validate --all --strict` → **13 passed, 0 failed**, sem o INFO
`Archive would refuse`, e sem warnings de tamanho. Prova estrutural independente (todo `MODIFIED`
com base única, todo `ADDED` inédito): **13 requirements verificados, 0 falhas**.

**5.3 · A spec viva contradiz o contrato publicado (e o gate aprova o que a spec proíbe)**

`openspec/specs/actors-specification/spec.md:396` ainda diz:

> "Invented personas — including the project's *Grunk Ferroforja* chronicler **outside the
> Dragão Brasil publications where he actually appears — MUST NOT sign a citation**."

E o cenário seguinte (`:399-403`) define como **falha** exatamente o que hoje está publicado e
verde: Grunk assinando em publicação que não o contém. Enquanto o delta não for mesclado,
**a spec autoritativa manda reprovar o que o gate aprova**.

**5.4 · `npm run biography:normalize` desfaz o contrato de duas vozes**

`scripts/normalize-biographies-from-pdf.js:214` grava
`observadorAutor: 'Ficha canônica, p. N'` no bloco `#006400` — exatamente a assinatura que o
Gate B1 passou a exigir diferente. O script continua exposto (`package.json:52`). Rodá-lo
reverte as biografias cobertas para `Ficha canônica` e o `validate:conformance` fica vermelho.
**É um script que destrói o contrato vigente e está a um comando de distância.**

**5.5 · 4 injetores ainda emitem a variante de assinatura proibida**

```
scripts/inject-db228-threats.js
scripts/inject-db229-threats.js
scripts/rebuild-db226-threats.js
scripts/rebuild-db227-threats.js
```
Todos contêm `Grunk Ferroforja, Goblin Escriba da Gazeta`. Reexecutar qualquer um reintroduz a
falha que o change diz ter eliminado.

### P1 — dívida estrutural

**5.6 · `validate:all` tem buracos medidos**

| Item | Medição |
|---|---|
| `validate:fullgor33` | **2 ocorrências** — roda duas vezes |
| `validate:db227`, `db228`, `db229`, `db230` | **0 ocorrências** — nunca são executados no agregado |
| `validate:playwright`, `catalogo:run` | fora do agregado (por desenho) |

→ DB #227 a #230 podem regredir sem que nenhum gate coletivo perceba.

**5.7 · O harness Playwright não sabe verificar biografia — a task 4.5 não pode ser satisfeita por ele**

```
grep -c "biograph\|blockquote\|800000\|006400" scripts/validate-foundry-playwright.js  →  0
```

O check de ator abre a ficha, mede imagens quebradas, rola iniciativa e alterna efeito — **nunca
abre a aba de biografia**. Logo, um `report.json` APROVADO prova que a ficha abre; **não** prova
que as duas blockquotes renderizam. A task 4.5, como está escrita, exige evidência que o script
não produz.

**5.8 · A evidência Playwright viva é de 5 releases atrás**

`catalogo/playwright-smoke.json`: `2026-11-28`, módulo **2.2.0**, **82 packs**, Foundry `13.351`.
Real: **2.7.0**, **136 packs**, e `module.json` declara `verified 14` — versão nunca exercitada
ao vivo. A amostra valida **1** documento.

**5.9 · 1 LevelDB órfão** — `packs/publicacoes/ghanor-so-aventuras/pub-ghanor-ameacas`
(0 atores, ausente de `module.json`). Invisível ao `audit.js`, que descobre packs pelo
`module.json`; visível só numa varredura de `CURRENT`. Resíduo de rename.

**5.10 · `src/` é a maior armadilha do repositório** — 6.061 arquivos, **0 rastreados**
(`.gitignore:20`), espelhando só os 6 packs legados, e **é alvo de escrita** por hooks de
`create-entry.js:2266`. 130 dos 136 packs não têm espelho. Parece fonte de verdade e não é.

**5.11 · `docs/` nunca existiu, e o SDD o referencia como se existisse**

`test -d docs` → não existe. Mas `tasks.md:5.2` está `[x]` afirmando "nota de decisão em
`docs/memory/`", e `design.md` usa o mesmo caminho como mitigação de risco. Era o único registro
durável da reversão da regra v2.4.3. **Este documento é a primeira nota a existir ali.**

**5.12 · Inconsistências de conteúdo entre artefatos**

| Fonte | Diz | Realidade |
|---|---|---|
| `proposal.md`, `tasks.md` | 316 verbetes autorais | `biografias-voz-e-reporte.json` → **317** |
| `proposal.md` | 148 testemunhos dobrados | `CHANGELOG.md` → **198** |
| `README.md` | Foundry "v12 verificado, v13 máximo" | `module.json` → `min 12 / verified 14 / max 14` |
| `catalogo.json.resumo` | `materiais_em_digestao: 134` | contagem real de `EM_DIGESTAO` → **133** |
| `catalogo.json` | 68 materiais sem `sistema_era` | campo **ausente**, não `null` |

### P2 — higiene

**5.13 · Churn de LevelDB voltou a sujar a árvore.** Ver §7 — causado pela própria sessão.
Comprovado como `APENAS_CHURN` nos 136 packs (0 conteúdo alterado).

**5.14 · `audit:churn` compara comprimento de JSON** (`audit-pack-churn.js:55`), então um
documento editado com o mesmo tamanho passa como `APENAS_CHURN`. A prova de não-regressão do
`design.md` é mais fraca do que o texto sugere.

**5.15 · Validação auto-referente** — `validate:fidelity` e `catalogo-runner` importam as tabelas
de valores esperados de `avrl-runner.js`, o mesmo módulo que **corrige** os packs. Um erro nas
constantes fica invisível para os dois lados.

**5.16 · Cobertura de teste** — 3 suítes `node --test` (22 asserts) para 136 packs. Sem teste
para os Gates A/A2/C/C2, `audit.js`, `icon-resolver`, `avrl`. `buildCanonicalBiography`
(`scripts/create-entry.js:1503`, 28 chamadores) não tem teste direto — só as regras puras de
`checkBiography` são testadas.

### O que está sólido — crédito devido

- `audit` 100% em 136 packs; `conformance` 545/0; 8/8 no contrato de biografia.
- O normalizador `normalize-biography-grunk.js` é genuinamente **idempotente** (só grava quando difere)
  e o parsing é tolerante (`&mdash;`, `&quot;`, `<br>`).
- A **separação churn × conteúdo** nos commits recentes é exemplar: `9e76766` (DB-0233) e
  `cfaf4a3` (DB-0211) tocam só os packs da edição; `d946cfb` é 100% LevelDB, 0 conteúdo.
- `openspec validate --specs --strict`: 12/12 sem warnings — a divisão de requirements longos
  do `9d4a4b5` e do `1bdb9db` funcionou como pretendido (o problema do `1bdb9db` é outro, §5.2).

---

## 6. Funil do catálogo e backlog

### 6.1 Estado dos 229 materiais

| Status | Qtd | Significado |
|---|---:|---|
| `EM_DIGESTAO` | **133** | PDF extraído, digesto pronto, **nenhum pack escrito** |
| `LEGADO_MANUAL` | **68** | acervo pré-catálogo, estado terminal |
| `PUBLICADO` | **22** | `VALIDADO` + Playwright `APROVADO` |
| `VALIDADO` | **5** | passou nos gates, Playwright pendente |
| `EM_AUDITORIA_CEGA` | **1** | só o gate estrutural |

`sistema_era`: `T20` 77 · `INDEFINIDO` 80 · `TORMENTA_RPG_3.5` 4 · ausente 68.

### 6.2 Backlog verificado — 6 Playwright + 1 auditoria cega

| Material | Status | Auditoria cega | Playwright |
|---|---|---|---|
| `DB-0210` | `VALIDADO` | `CONCLUIDA` | `PENDENTE` |
| `DB-0211` | `EM_AUDITORIA_CEGA` | **`PENDENTE`** | `PENDENTE` |
| `DB-0233` | `VALIDADO` | `CONCLUIDA` | `PENDENTE` |
| `PUB-VOZ-DAS-MARES` | `VALIDADO` | `CONCLUIDA` | `PENDENTE` |
| `PUB-FAQ-123` | `VALIDADO` | `CONCLUIDA` | `PENDENTE` |
| `PUB-ENCARTES-MUNDOS-DEUSES` | `VALIDADO` | `CONCLUIDA` | `PENDENTE` |

> `DB-0211` é a **pendência herdada**: packs, injetor e validador já commitados
> (`validate:db211` 289/0), mas auditoria cega e Playwright em aberto.

### 6.3 Risco estratégico antes da onda 2

64 dos 133 `EM_DIGESTAO` são T20 prontos. Mas **13 dos 17 livros T20 já existem como
`LEGADO_MANUAL` com mais atores do que os candidatos** — p.ex. `AMEACAS-DE-ARTON`: 231
candidatos × **485** no legado; `DUELO-DE-DRAGOES`: 120 × **191**. Adaptar sem decidir se o
legado é fonte de verdade ou dívida a substituir **duplica ~1.500 fichas**. É decisão de produto,
não técnica.

---

## 7. Efeito colateral desta sessão: churn de LevelDB

**Fato:** a árvore estava limpa no início da sessão e passou a ter **953 entradas** de status ao
executar os gates read-only (`npm run audit`, `npm run validate:conformance`, `npm run test:biography`).

```
953 total  =  408 M  +  272 D  +  273 ??
100% sob packs/**, 0 fora de packs/
```

São arquivos de compactação do LevelDB (`CURRENT`, `LOG`, `LOG.old`, `MANIFEST-*`, `*.ldb`):
abrir o banco reescreve e remove esses arquivos mesmo em leitura. Como `packs/**` está marcado
`binary` em `.gitattributes`, o diff é ilegível — é exatamente o problema que o commit `d946cfb`
existe para conter.

**Isto não é dano de conteúdo.** Confirmado por `npm run audit:churn`, que compara HEAD × árvore
documento a documento:

```json
"resumo": { "apenas_churn": 136, "conteudo_alterado": 0, "ausente_em_head": 0 }
```

Os **136 packs** foram classificados `APENAS_CHURN` (`identical: true` em todos). Nenhum documento
de compêndio foi criado, editado ou perdido.

**Resolvido em 2026-12-04** (com autorização do dono): `git restore packs/` devolveu os 680
arquivos rastreados e os 278 arquivos de compactação não rastreados foram removidos por lista
explícita (`git ls-files --others --exclude-standard packs/`), **nunca** por `git clean -fd`.
Resultado: `git status` limpo fora de `docs/`.

Verificação de integridade feita **sem reabrir os bancos** (abrir re-diria a árvore): para os
136 packs, o `MANIFEST` apontado por `CURRENT` existe em disco — **136 checados, 0 quebrados**.
Efeito colateral positivo: a contagem de packs passou a bater exatamente com `module.json`
(**136 = 136**), porque o LevelDB órfão da §5.9 perdeu o `CURRENT` e deixou de ser um pack.

---

## 8. O que exige autorização explícita do dono

| # | Ação | Blast radius | Status |
|---|---|---|---|
| A1 | `git push origin main` | publica `1bdb9db` + os commits desta sessão no GitHub | pendente |
| A2 | Higiene da árvore de packs | 953 arquivos binários | ✅ autorizado e executado (§7) |
| A3 | Reescrever `openspec/specs/actors-specification` | inverte a regra da v2.4.3 e **muda o fingerprint** de reentrada do catálogo | **não executado de propósito**: o delta foi reconciliado no *change*; `openspec/specs/**` segue intocado, então **o fingerprint não mudou** e nenhum material foi rebaixado |
| A4 | `openspec archive <change>` | mescla o delta na spec principal; praticamente irreversível | pendente — agora é possível |
| A5 | Rodar `validate-foundry-playwright.js` **sem** `--no-update` | `--update-module` vem **ligado por padrão**: instala o módulo no servidor Foundry = **deploy** | pendente |
| A6 | Bump + tag + release | publica artefatos; Foundry passa a oferecer update | pendente |
| A7 | Ondas de adaptação (onda 2) | exige change nova; decisão editorial sobre o legado | pendente |

---

## 9. Plano de retomada

### Bloco 0 — higiene · ✅ CONCLUÍDO em 2026-12-04
1. `git status` medido: 953 entradas, 100% em `packs/`.
2. `npm run audit:churn` → `apenas_churn: 136, conteudo_alterado: 0`.
3. `git restore packs/` + remoção dos 278 órfãos não rastreados por lista explícita.
   Resultado: árvore limpa, 136/136 `CURRENT` íntegros, contagem == `module.json`.

### Bloco 1 — destravar o SDD · ✅ CONCLUÍDO em 2026-12-04
4. Delta reescrito e arquivável (§5.2). Feito:
   - `Canonical Signature of Each Biography Block` movido de `MODIFIED` para `ADDED`;
   - corpo normativo de `Canonical Biography Enforcement` restaurado;
   - `Accepted Citation Attributions` com a exceção de Grunk explícita, proibição mantida
     para outras personas inventadas;
   - `Biography Verbatim Transcription` scopeado à fala do personagem;
   - delta de `audit-validation-remediation-loop` criado (o que o `proposal.md:28` prometia).
5. `openspec validate --all --strict` → **13 passed, 0 failed**, sem INFO de recusa.
6. `tasks.md` 5.1 e 5.2 corrigidos para refletir a realidade.

### Bloco 2 — fechar a task 4.5 (a única aberta)
7. Decidir a rota:
   - **Rota A (sem código):** abrir um ator no Foundry, aba Biografia, capturar as duas
     blockquotes, salvar em `catalogo/materiais/DB-0210/playwright-evidencias/`. Fecha a 4.5
     como "confirmar render". **Recomendada para destravar.**
   - **Rota B (com código):** adicionar check de biografia ao harness — **exige change nova**,
     porque o change ativo cobre conteúdo de biografia, não o harness.
8. `DB-0210` é a amostra de menor custo (2 atores, contrato limpo).

### Bloco 3 — estender o gate (o conserto estrutural)
9. Estender o Gate B1/B2 de `packs/publicacoes` para os 27 packs `Actor` — ou, no mínimo,
   `packs/revistas/**` + `Ameacas_T20` como baseline separado — com contagem por pack.
   Sem isso, todo o trabalho de 2.152 biografias continua sem rede de segurança.
10. Neutralizar `npm run biography:normalize` (renomear para `biography:legacy-pdf` ou exigir
    `--material` explícito) e migrar os 4 injetores da §5.5.

### Bloco 4 — fechar a fila de materiais
11. `node scripts/catalogo-runner.js --material DB-0211 --blind-audit` → depois `validate:db211` (289/0).
12. Playwright, com o módulo 2.7.0 e `--no-update`: `DB-0210` (fecha 4.5), `DB-0211`, `DB-0233`,
    `PUB-VOZ-DAS-MARES`, `PUB-FAQ-123`, `PUB-ENCARTES-MUNDOS-DEUSES`.
13. `openspec archive` do change → `openspec list` vazio.

### Bloco 5 — decisões que só o dono toma
14. Política de re-selo dos 22 `PUBLICADO` após a reescrita de biografias.
15. Onda 2 × legado (§6.3).

---

## 10. Como retomar em uma linha

> O SDD está **destravado** (delta arquivável, `validate --all --strict` 13/0) e a árvore está
> **limpa**; o que resta é **provar o contrato ao vivo** (4.5) e **fechar a rede de segurança**
> (`5.1`: estender o Gate B2 dos 3 packs de `publicacoes` para os 27 packs `Actor`).

**Ordem correta:** 4.5 → estender o gate → fila de 6 Playwright → `openspec archive` → decisões
de produto.

---

## 11. Referências

- `openspec/changes/2026-12-01-canonical-biography-grunk-field-report/{proposal,design,tasks}.md`
- `openspec/specs/actors-specification/spec.md:366-403`
- `scripts/validate-spec-conformance.js:26, 168-268, 468-480`
- `scripts/normalize-biography-grunk.js`, `scripts/data/biografias-voz-e-reporte.json`
- `scripts/create-entry.js:1503` (`buildCanonicalBiography`)
- `scripts/audit-pack-churn.js:55`
- `catalogo/catalogo.json`, `catalogo/CATALOGO.md`, `catalogo/playwright-smoke.json`
- `CHANGELOG.md` v2.7.0
- Memória L1 (Engram): observação *"Restauração de contexto 2026-12-01"* e as 30 observações do projeto.
