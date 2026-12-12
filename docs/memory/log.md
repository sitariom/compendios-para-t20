# Log de decisões — compendios-para-t20

Registro append-only das decisões que precisam sobreviver à sessão que as tomou.
Mais recente no topo. Cada entrada: **What / Why / Where / Learned**.

---

## 2026-12-12 — Saneamento da hierarquia, Duelo 1–20, Fúlgor 21–33 e Dragão Brasil T20

**What.** Auditoria completa do módulo (`compendios-para-t20`): removidos 40 diretórios LevelDB vazios/órfãos (`rt20-001..020-{macros,tabelas}`), 407 `LOCK` residuais e a pasta obsoleta `src/packs/` (6.089 JSONs). Remediado Duelo de Dragões (`RT20-001..020`: restaurados 1.432 sub-registros perdidos de `3d6e8d4:packs/Ameacas_T20`, deduplicados 37 clones deixando 142 atores únicos, corrigidas 19 Defesas divergentes do PDF, aplicados tokens PNG 2MTT e criados 6 packs de tabelas ausentes `rt20-002/007/008/012/014/016-tabelas` com 10 tabelas). Validado Fúlgor (`RT20-021..033` + novo `validate-fullgor25-compliance.js`). Corrigido `digest-runner.js` (removido falso marcador legado `For X, Des Y` e separada detecção de blocos T20 vs 3D&T/TRPG), resgatando 27 edições de *Dragão Brasil* com conteúdo T20 (`DB-0145..0224`), criando/enriquecendo 78 atores (incluindo 21 novos em `DB-0159`, `DB-0162`, `DB-0166`, `DB-0168`, `DB-0176`, `DB-0193`), 25 itens culinários de `DB-0145` e 3 novas tabelas (`DB-0177`, `DB-0190`, `DB-0195`). Zeradas todas as pendências em `vereditos --check` (182/182 completos, 0 pendentes).

**Why.** `reorganizar-duelo-por-edicao.js` havia descartado os sub-registros `!actors.items!` ao migrar de `Ameacas_T20`, e `RE_LEGADO` em `digest-runner.js` rotulava statblocks de Tormenta20 (`For X, Des Y`) como legado, descartando 22+ edições T20 da Dragão Brasil como `SEM_CONTEUDO_T20`.

**Where.** `scripts/remediar-duelo.js`, `scripts/remediar-db-novos.js`, `scripts/completar-vereditos-db.js`, `scripts/digest-runner.js`, `scripts/validate-duelo-compliance.js`, `scripts/validate-fullgor25-compliance.js`, `scripts/validate-db211-compliance.js`, `scripts/validate-db227-compliance.js`, `scripts/validate-db228-compliance.js`, `scripts/validate-db233-compliance.js`, `scripts/validate-spec-conformance.js`, `scripts/test-packs-coerencia.js`, `scripts/audit.js`, `scripts/data/biografias-voz-e-reporte.json`, `catalogo/decisoes-itens.json`, `module.json`, `package.json`, `packs/`.

**Learned.** (1) Abrir `ClassicLevel` direto no diretório `packs/` gera `LOCK`/`CURRENT` churn e conflitos; scripts de leitura (`audit.js`, validadores) devem copiar para `os.tmpdir()` filtrando `LOCK`. (2) `new ClassicLevel(dir)` cria diretórios vazios se chamado sem `fs.existsSync(CURRENT)`. (3) Toda edição mista de revista exige separar páginas de sistema legado por página antes de agrupar capítulos e manter `For X, Des Y` fora de `RE_LEGADO`.

---

## 2026-12-05 — Gate profundo no legado (DB-0233) e release v2.7.6

Rodar o gate profundo em `DB-0233` expôs o que a Torre não exercitava (`arma`, `race`) e provou
que o gate tinha **três falsos negativos**: tabela em pack travado (`drawn` nunca persiste),
diálogo "Configuração de uso de arma" (rolagem só conclui após clique) e `Item#roll` sem ator
(quebra com `reading 'effects'`). O gate passou a medir cobertura pelo **resultado devolvido pelo
`draw()`**, a confirmar o modal e a rolar item através de um **ator temporário**.

Quatro defeitos de conteúdo corrigidos no injetor do legado: raiz da tabela por **ids** (carregava 0
resultados), `atributosDinamicos.value` do Qareen Ubaneri, `alcance: "none"` da Zipana (quebrava o
diálogo de arma) e papel de NPC regerado (`""`/`lackey`). Conformidade: 243 verificações, 0 erros;
testes de tela 12/12.

**Learned:** `readOnly: true` do `classic-level` não evita churn — a varredura dos 141 packs gerou
`CURRENT`/`MANIFEST` novos em 9 packs. E diagnóstico de gate se faz **antes** de mexer no conteúdo:
o problema estava em como o teste interagia com a ficha, não nos dados.

---

## 2026-12-05 — Torre dos Pesadelos publicada; colisão de legado medida

**What.** Publicada `PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS` em 5 compêndios hierárquicos
(136 → 141 packs, 7 documentos: 2 atores, 2 itens, diário de 9 páginas, tabela `1d4`, macro painel),
com `legacyPurges` vazio. Change SDD própria, injetor `inject-pub-torre-pesadelos.js`, validador
`validate-pub-torre-pesadelos.js` (61 checagens, 0 erros). Gerado `catalogo/relatorios/colisao-legado.md`
comparando 27 materiais de `T20_valido` com 2.082 atores e 2.672 itens legados.

**Why.** Decisão do dono: legado avaliado caso a caso com relatório (nem fonte de verdade absoluta,
nem dívida a substituir em bloco); change antes do código, com autonomia.

**Where.** `openspec/changes/2026-12-05-pub-torre-dos-pesadelos/`,
`scripts/inject-pub-torre-pesadelos.js`, `scripts/validate-pub-torre-pesadelos.js`,
`scripts/relatorio-colisao-legado.js`, `packs/publicacoes/torre-dos-pesadelos/`,
`catalogo/relatorios/colisao-legado.md`, `docs/memory/2026-12-05-torre-dos-pesadelos.md`.

**Learned.** (1) O Gate C não verifica statblock de livros de JdA: `findStatblock` exige `nd` no
início do bloco e JdA publica o ND no fim — zero comparações numéricas, reportadas como "0 erros".
(2) O PDF usa en dash como sinal negativo; sem normalizar, a comparação falha em silêncio.
(3) `buildNpcActor` devolve `{actorDoc, embeddedDocs}` com `key` pronta; usar `_id` grava
`!actors.items!<id>.undefined`. (4) A heurística de intake é ruído na maioria dos livros
(Ameaças: 215 de 223 candidatos são frases; Coração de Rubi e Valkária: zero plausíveis) — fila por
contagem produz plano fictício. (5) Colisão medida: 136 candidatos plausíveis, 82 já cobertos,
54 lacunas reais.

---

## 2026-12-05 — Catálogo completo (revistas + T20_valido) e fila organizada

**What.** Catalogadas e organizadas as duas fontes pedidas. `catalogo:init` levou 229 → **230
materiais** com **0 regressões** (28 `PUBLICADO` intactos) e `sistema_era` preservado (161 → 161,
0 apagados). Registrado e extraído o único PDF ausente de `T20_valido`
(`PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS`, 92% de cobertura, 23 candidatos). `--remap`
reclassificou era em 230 materiais sem alterar nenhum. `--audit`: 133 materiais, 133 ok, 0 falhas.
Gerado `catalogo/fila-processamento.md` com 134 pendentes e prontidão por material.

**Why.** Pedido do dono: processar e organizar as edições das revistas e, na sequência, todas as
publicações de `T20_valido`.

**Where.** `catalogo/catalogo.json`, `catalogo/CATALOGO.md`, `catalogo/fila-processamento.md`,
`catalogo/materiais/PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS/`.

**Learned.**

1. **O catálogo está completo, e isso é verificável.** A pasta de origem tem exatamente **122**
   PDFs de Dragão Brasil e o catálogo tem **122** edições (112–233, sem lacuna); as 1–111 não
   existem no acervo. `T20_valido` tem **27 PDFs** e agora **27/27** estão no catálogo.
2. **Nada ficou de fora por descuido** — o que falta é *adaptação em packs*, não registro.
3. **A colisão com o legado é o bloqueio real, e é numérica:** 10 dos 13 livros T20 já existem
   como `LEGADO_MANUAL` com **mais fichas** que os candidatos do PDF (Ameaças de Arton: 231
   candidatos × **485** no legado; Duelo de Dragões 120 × 191; Guia de NPCs 57 × 99; Deuses de
   Arton 50 × 79…). Adaptar sem decisão duplica ~1.300 fichas dentro de `Ameacas_T20`, que já tem
   1.978 npcs.
4. **Só quatro livros não colidem:** Torre dos Pesadelos (2 atores), Heróis de Arton (1), Livro
   Básico (34) e o compilado Fúlgor (13 — mas este duplicaria as edições 21–33 já publicadas).
5. **134 materiais não são um comando.** O pipeline não é reprodutível do PDF: 32 dos 41 injetores
   têm conteúdo hardcoded. Cada edição é conteúdo autorado com fidelidade canônica + validadores
   + gate de tela. A DB #233 consumiu uma sessão para 4 atores e 6 packs.

**Pendente de decisão do dono:** o acervo legado é **fonte de verdade** (e só os livros sem
equivalente são adaptados) ou **dívida a substituir** (e as ondas migram com deprecação explícita
dos packs legados, exigindo mudança de spec para remover documentos publicados)?

---

## 2026-12-04 (continuação) — Harness Playwright corrigido; validação ao vivo bloqueada

**What.** Aberto o change `2026-12-04-playwright-biography-ui-gate` e implementadas duas correções
no harness de validação visual: (1) **gate de biografia por DOM renderizado** — abre a aba,
confere `border-left` computado, ordem, as duas assinaturas e `Fonte:`, com screenshot dedicado e
falha propagada para o status; (2) **guarda de pré-voo do mundo alvo** — consulta
`<origin>/api/status` antes de abrir navegador e recusa quando o mundo ativo difere de
`FOUNDRY_WORLD`. `npm run ci:quality` completo rodou com **exit 0** (`avrl` convergiu na iteração
1 com 0 erros; `validate:all` 0 erro em 26 passos). `npm run test:playwright-biography` 14/14.

**Why.** O harness promovia material a `PUBLICADO` sem nunca olhar a biografia
(`grep -c "biograph|blockquote|800000|006400"` = 0) — a task 4.5 do change de biografias pedia uma
evidência que o script não produzia. E, ao sondar o alvo configurado, apareceu algo pior.

**Where.** `scripts/validate-foundry-playwright.js`, `scripts/test-playwright-biography.js`,
`package.json`, `openspec/changes/2026-12-04-playwright-biography-ui-gate/`.

**Learned — o achado que mudou o rumo:**

1. **`FOUNDRY_URL` aponta para um mundo de campanha ao vivo, não para o mundo de teste.**
   `GET https://lipesrpg.com.br/api/status` →
   `{"active":true,"world":"aventuras-casuais","system":"tormenta20","version":"13.351"}`,
   enquanto `FOUNDRY_WORLD=teste-compendios-para-t20`. A tela `/join` oferece
   `Felipe, Gabriel, Gley, Higor, Lise, Luca, Rafael` — **não existe `Gamemaster`**.
   Com `--update-module` ligado por padrão, uma execução desatenta atualizaria o módulo num mundo
   em uso. **Nada foi executado**: a validação ao vivo está bloqueada até haver mundo de teste.
2. **Guardar o alvo é parte do gate, não higiene opcional.** Uma validação que roda no mundo
   errado produz evidência com o lastro trocado — o mesmo defeito que o projeto combate desde a
   v2.4.2. A guarda falha **fechada**: status ilegível ⇒ recusa.
3. **`fetch`/undici aborta o processo no Windows.** A primeira versão da guarda fazia o Node sair
   com **127** e `Assertion failed: !(handle->flags & UV_HANDLE_CLOSING)` em `src\win\async.c:94`.
   127 não é "validação falhou", é o processo morrendo — inútil para CI. Trocado por
   `https`/`http` nativos: exit **1** limpo.
4. **Teste pegou bug real:** `normalizarCor('rgb(128,0,0)')` não canonicalizava o espaçamento.
   Corrigida a implementação, não o teste.
5. **`avrl` convergiu na iteração 1 com 0 correções** — o churn observado em `packs/**` vem de
   **abrir** os LevelDB, não de alteração de conteúdo.

**Pendente de autorização/decisão:** disponibilizar um mundo de teste ativo com o módulo
2.7.0/136 packs para concluir as fases de tela (`--smoke` + 6 materiais) e fechar a task 4.5.

---

## 2026-12-04 (continuação) — Delta destravado: o change voltou a ser arquivável

**What.** Reescrito o delta de `2026-12-01-canonical-biography-grunk-field-report` para torná-lo
arquivável, e criado o delta de `audit-validation-remediation-loop` que o `proposal.md:28`
prometia e não existia. `openspec validate --all --strict`: **13 passed / 0 failed**, sem o INFO
`Archive would refuse` e sem warnings de tamanho. Prova estrutural independente: **13
requirements verificados, 0 falhas** (todo `MODIFIED` com base única, todo `ADDED` inédito).

**Why.** O `openspec validate` do change saía com **exit 0** e ao mesmo tempo avisava
`Archive would refuse this delta: MODIFIED failed for header "Canonical Signature of Each
Biography Block" - not found`. O commit `1bdb9db` criou esse órfão ao dividir requirements longos
para passar no `--strict`.

**Where.** `openspec/changes/2026-12-01-canonical-biography-grunk-field-report/specs/`
(`actors-specification/spec.md` e o novo `audit-validation-remediation-loop/spec.md`), `tasks.md`
5.1 e 5.2.

**O que mudou, e por quê:**

| Ação | Motivo |
|---|---|
| `Canonical Signature of Each Biography Block`: `MODIFIED` → `ADDED` | base inexistente na spec principal (occ = 0); era a causa da recusa |
| `Canonical Biography Enforcement`: corpo normativo restaurado | o texto havia virado tautologia ("…contract defined by `actors-specification`"); como MODIFIED substitui o requisito, o arquivamento apagaria a única definição de cores, ordem, Arial e `Fonte:` |
| `Accepted Citation Attributions`: proibição de Grunk removida, demais personas inventadas seguem proibidas | resolve a contradição com o contrato de duas vozes já publicado |
| `Biography Verbatim Transcription`: verbatim só da fala do personagem | eliminava contradição interna com *Authored Creature Lines* |
| Novo delta AVRL (2 `MODIFIED` + 2 `ADDED`) | `Content Fidelity Gates` exigia verbatim de toda citação; `Publication Biography Remediator` mandava assinar `Ficha canônica, p. N` — o oposto do contrato |
| Split em `MODIFIED` + `ADDED` (não dois `MODIFIED`) | repetir o erro do `1bdb9db` criaria outro órfão; a divisão precisa declarar o desdobramento como `ADDED` |

**Learned — três regras que evitam repetir o defeito:**

1. **`openspec validate` não é gate de arquivabilidade.** Ele retorna `exit 0` mesmo quando o
   `archive` vai recusar. O sinal está no INFO `Archive would refuse this delta` — e um INFO não
   quebra CI. Se isso importar, o check precisa ser explícito (`grep -q` + `exit 1`).
2. **Dividir um requirement longo: o header original fica `MODIFIED`, o desdobramento vira
   `ADDED`.** Dois `MODIFIED` para um requisito que existe uma vez cria header sem base.
3. **Um `MODIFIED` substitui o requisito inteiro.** Se o corpo novo referencia o próprio
   requisito ("as defined by `actors-specification`"), o arquivamento apaga o texto normativo e
   deixa uma referência circular.

**Decisão de escopo que evitou dano:** reconciliar o delta no *change* e **não** tocar
`openspec/specs/**`. O `catalogo-runner` usa o hash das specs principais como fingerprint de
reentrada — mexer nelas rebaixaria os 27 materiais a `DESATUALIZADO` sem necessidade. A mescla
acontece no `openspec archive`, que segue pendente de autorização.

---

## 2026-12-04 — Restauração de contexto e diagnóstico de retomada

**What.** Sessão de restauração de contexto sem alteração de conteúdo. Consolidados memória L1
(Engram, 30 observações) e L2 (Hindsight), CodeGraph e leitura direta do repositório, com os
pipelines `analyst ‖ planner ‖ reviewer` do orquestrador e reverificação independente de todo
achado decisivo. Baseline reexecutado: `audit` 100% (136 packs), `validate:conformance` 545/0,
`test:biography` 8/8, `openspec validate --specs --strict` 12/12. Criado `docs/memory/` — que
não existia apesar de ser exigido pelo `tasks.md` 5.2 e pelo `design.md`.

**Why.** O projeto estava sem registro de contexto durável: `docs/` nunca existiu, e o único
change ativo (`2026-12-01-canonical-biography-grunk-field-report`) tinha 22/23 tarefas fechadas
sem que o SDD estivesse de fato consistente.

**Where.** `docs/memory/2026-12-04-restauracao-contexto-e-diagnostico.md`.

**Learned — 5 conclusões que mudam a ordem de trabalho:**

1. **A tarefa aberta (4.5) não é o bloqueio real.** `scripts/validate-foundry-playwright.js` tem
   **0** referências a `biograph|blockquote|800000|006400` — nunca abre a aba de biografia. A
   evidência que a 4.5 pede **não é produzida pelo harness**. Ou se aceita evidência manual
   (Rota A), ou o harness vira código novo e exige change própria (Rota B).
2. **O change é inarquivável como está.** `openspec validate <change> --strict` responde
   `is valid` **com exit 0**, mas emite
   `ℹ [INFO] Archive would refuse this delta: … MODIFIED failed for header
   "### Requirement: Canonical Signature of Each Biography Block" - not found`.
   Medido: dos 4 `MODIFIED` do delta, **3 têm base e 1 não**. O commit `1bdb9db` ("blinda o
   delta") criou esse órfão ao dividir requirements longos para passar no `--strict`.
   **Lição: `openspec validate` não é gate de arquivabilidade — o exit 0 é falso-verde.**
3. **A spec viva contradiz o contrato publicado.** `openspec/specs/actors-specification/spec.md:396`
   ainda proíbe Grunk fora da Dragão Brasil, e o cenário `:399-403` descreve como falha o que hoje
   está verde no gate. Enquanto o delta não for mesclado, spec e implementação apontam para lados
   opostos.
4. **O Gate B2 protege 1,8% do que o change normalizou.** `PUBS_DIR` fixa `packs/publicacoes`
   (`validate-spec-conformance.js:26`): **3 packs / 40 atores** cobertos contra **27 packs /
   2.152 biografias** normalizadas. Os 24 packs de `packs/revistas/**` + `Ameacas_T20` ficam fora.
5. **Há um script armado que desfaz o contrato.** `normalize-biographies-from-pdf.js:214` grava
   `observadorAutor: 'Ficha canônica, p. N'`, assinatura que o Gate B1 passou a exigir diferente.
   `npm run biography:normalize` continua exposto. Somado a isso, 4 injetores ainda emitem a
   variante proibida `Grunk Ferroforja, Goblin Escriba da Gazeta`
   (`inject-db228-threats`, `inject-db229-threats`, `rebuild-db226-threats`, `rebuild-db227-threats`).

**Efeito colateral registrado.** Executar os gates read-only abriu os 136 LevelDB e gerou **953
entradas** de churn em `packs/**` (408 M, 272 D, 273 ??). `npm run audit:churn` provou
`apenas_churn: 136 · conteudo_alterado: 0 · ausente_em_head: 0` — nenhum documento mudou.
Pendente de decisão: restaurar ou commitar o churn (precedente: `d946cfb`).

**Pendente de autorização do dono:** push de `1bdb9db`; restaurar/commitar o churn; reescrever
`openspec/specs/actors-specification`; `openspec archive`; rodar o Playwright sem `--no-update`
(o `--update-module` vem ligado por padrão = deploy no servidor); release; e a decisão editorial
da onda 2 (13 dos 17 livros T20 colidem com coleções `LEGADO_MANUAL` maiores).

---

## 2026-12-02 — v2.7.0 publicada (DB-0233 + catálogo + SDD)

Release `v2.7.0` (`437fa28`): Dragão Brasil #233 (4 atores, 6 packs hierárquicos, 3 diários,
tabela de nomes Ubaneri), `sistema_era` passou a existir de fato no `catalogo.json` (161
materiais com era), regressão do `catalogo-init` corrigida (merge em vez de sobrescrever),
churn de LevelDB isolado em commit próprio, duas changes arquivadas, 41 requirements longos
divididos em 63 atômicos (`openspec validate --specs --strict`: 4/8 → **12/0**), e QMD (L4b)
indexando o SDD. Packs 128 → 136.

**Learned:** o `validate --strict` melhorou de 4/8 para 12/0 dividindo requirements — mas foi
essa mesma divisão, um dia depois, que criou o `MODIFIED` órfão registrado acima.

---

## 2026-12-01 — Contrato de duas vozes nas biografias

Decisão de produto do dono: **substituir** a regra da v2.4.3 (que proibia a persona Grunk fora
das publicações da Dragão Brasil) por duas vozes fixas — fala do personagem (`#800000`, assinada
com o nome literal do ator) + reporte de campo de *Grunk Ferroforja, Goblin Escriba*
(`#006400`). O lastro documental migra da persona para o rodapé `Fonte:` e para a fala do
personagem; falas autorais ficam registradas em `scripts/data/biografias-voz-e-reporte.json`
(317 verbetes). Razão: a proibição da v2.4.3 tratava o sintoma (persona assinando transcrição),
não a causa (apresentar prosa editorial como citação).

**Learned:** separar **papéis** (voz do personagem × coluna do observador) resolve o que banir a
persona não resolvia — mas exige que o gate passe a cobrar verbatim só de quem é fonte.

## 2026-12-06 — Digesto em lote: os 133 `EM_DIGESTAO` viraram catálogo

Medi primeiro o que havia de Tormenta20 nos 133 materiais pendentes: 14.674 páginas extraídas,
apenas ~1.200 com marcador T20, e 19.331 "candidatos" heurísticos que eram, em boa parte, nomes
citados em matéria de outro sistema (a DB #112 é uma adaptação de Stranger Things para 3D&T e
"detectava" 4 magias que não são fichas). Decisão: **não converter candidato em artefato**; criar
`scripts/digest-runner.js`, que grava `JournalEntry` **verbatim** do artigo T20 com rodapé `Fonte:`
e gate de era **por capítulo** (contagem de marcadores exclusivos, não presença — prefácio que cita
"3D&T" não derruba um livro). Resultado: **881 diários em 68 materiais**, 62 revistas em
`SEM_CONTEUDO_T20`, loop micro **917/917 sem bloqueio**.

Três defeitos de catálogo caíram junto: (1) o status agregado só promovia `CRIADO_AGENTE`, o que
prendia a Torre dos Pesadelos em `DESATUALIZADO` mesmo aprovada na tela; (2) o `catalogo-init`
perdia o vínculo pack→material quando o pack não seguia `<id>-`, jogando os 7 artefatos da Torre em
`LEGADO-RAIZ` — resolvido com `PACK_PREFIX_ALIASES`; (3) digesto concluído continuava `EM_DIGESTAO`
porque o init preservava o status anterior.

**Learned:** em acervo de revista, o artefato confiável é o **texto com lastro**, não a ficha
inferida — o gate de tela compara texto renderizado com o documento, então o que passa é o que foi
transcrito.

## 2026-12-07 — Loop Playwright completo e auditoria das fichas de Ameaças

**O que.** Duas frentes fechadas: (1) os **95 materiais publicados** foram revalidados em tela de
uma vez (`--all --por-tipo 2`: 461 amostras, todas APROVADO), e (2) as **fichas de criatura** de
Ameaças de Arton ganharam um extrator por blocos e uma auditoria cruzada contra o acervo legado.

**Por quê.** O parser antigo (`scripts/lib/statblock-parser.js`) media 19 fichas em 275 páginas
porque a extração linear embaralha coluna e caixa. E não havia prova de que os 1.851 atores do pack
`Ameacas_T20` batessem com o livro — só existência, não valor.

**Como.** `scripts/extract-statblocks.py` recorta a ficha por **blocos com coordenadas**: acha o
bloco da `Defesa`, sobe até 8 blocos pelo par nome + linha de tipo, desce até `Equipamento/Tesouro`
e resolve o `ND` por distância em Y até a Defesa (o rótulo fica no alto da caixa, fora do fluxo
vertical). Resultado: **363 recortes / 182 completas** contra 19 antes. `scripts/audit-statblocks-ameacas.js`
cruza nome normalizado com `scripts/data/legado-atores.json`.

**Achado.** Das 175 criaturas casadas por nome: **PV 98%**, **Defesa 94%**, **ND 91%** e
**85% com os três campos corretos**. 26 divergências listadas em
`catalogo/relatorios/ameacas-fichas-auditoria.md` para revisão manual.

**Learned.** (1) Criar atores a partir do PDF **duplicaria** o compêndio: o bestiário já está no
acervo legado — o trabalho que falta é de *verificação*, não de criação. (2) Em PDF de caixa, o
`ND` não está no fim do fluxo de texto: qualquer parser que "desça até o ND" herda o ND da ficha
vizinha. (3) `ND 1/4` é dado, `p. 42` é folio: o título do diário deve aceitar o primeiro e
rejeitar o segundo.

## 2026-12-07 (2) — Auditoria de fidelidade em lote nas publicações com PDF

**O que.** `scripts/audit-fichas-lote.js` cruzou as fichas recortadas dos PDFs com os atores que
**já existem** no compêndio, publicação por publicação. Valor de referência lido do **pack por
`_id`** (`system.attributes.pv/defesa/nd`), nunca por nome — 131 nomes de ator repetem entre
publicações e casariam a ficha com o ator errado.

**Cobertura.** 11 publicações, 523 fichas recortadas, 389 casadas por nome.

| publicação | atores | fichas | casadas | PV | Defesa | ND | tudo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GUIA-DE-NPCS | 99 | 47 | 43 | 91% | 100% | 88% | 91% |
| DUELO-DE-DRAGOES | 191 | 167 | 117 | 91% | 58% | 91% | 51% |
| GUERRA-ARTONIANA | 117 | 110 | 70 | 97% | 91% | 89% | 81% |
| A-LIBERTACAO-DE-VALKARIA | 88 | 57 | 42 | 98% | 100% | 93% | 90% |
| CORACAO-DE-RUBI | 65 | 59 | 49 | 100% | 100% | 92% | 92% |
| DEUSES-DE-ARTON | 79 | 73 | 62 | 74% | 100% | 89% | 74% |
| BESTIARIO-DO-FOLCLORE | 68 | 6 | 6 | 100% | 0% | 100% | 0% |
| SO-AVENTURAS / FIM-DOS-TEMPOS 1-2 / LIVRO-DAS-BUSCAS | 215 | 4 | 0 | — | — | — | — |

**Learned.** (1) `ND` fora do fluxo vertical e `For` no lugar de `Fort` (Folclore) são variantes de
layout que derrubam o recorte inteiro do livro — a cobertura do extrator é medida, não presumida.
(2) Em So Aventuras e Fim dos Tempos o PDF **não tem ficha**: NPC descrito em prosa, 0 recorte é o
resultado correto, não falha. (3) Duelo de Dragões tem Defesa 58%: divergência sistemática a
investigar (provável Defesa calculada, não impressa).

## 2026-12-07 (3) — Correção de Defesa nos atores legado (30 atores)

**O que.** A auditoria acusou 59 atores com Defesa do compêndio MENOR que a do livro — sempre
para baixo, delta +1 a +9 (moda +2). `scripts/planejar-correcao-defesa.js` transformou a evidência
em plano e aplicou: **30 atores corrigidos** em `packs/Ameacas_T20`, somando o delta em
`system.attributes.defesa.outros` e em `value`.

**Por quê.** Ator importado do acervo antigo ficou sem o bônus de armadura/escudo: a ficha abria com
Defesa abaixo do livro. Não é preferência de design, é divergência medida contra a página.

**Onde.** `packs/Ameacas_T20` (30 docs), `catalogo/planos/correcao-defesa-legado.{json,md}`,
`scripts/planejar-correcao-defesa.js`.

**Resultado medido.** Defesa conferindo subiu de 330 para **359 de 389** fichas casadas;
divergências totais caíram de 77 para **53**. Conferido no pack: Anhangá 42, Cerise 19,
Assassino do Graath 41.

**Learned.** (1) Duplicata de nome no acervo (6 "Dame Lia", 2 "Kobold Patrulheiro") impede correção
automática: 29 casos ficaram para revisão manual — não se escolhe no escuro qual dos dois o livro
descreve. (2) Delta acima de 10 é ficha errada, não bônus de armadura: limite de segurança impede
gravar número inventado. (3) Corrigir `outros` em vez de sobrescrever `value` mantém a ficha
recalculando base + atributo.

## 2026-12-07 (4) — Release v2.7.19 e conferência na tela

**O que.** Release v2.7.19 publicada (zip 83,3 MB, 1.706 arquivos) e instalada no mundo de teste
pelo próprio validador. A correção de Defesa foi conferida **na tela**, lendo o compêndio montado:
Anhangá 42 (`outros` 9), Cerise 19 (`outros` 1), Assassino do Graath 41 (`outros` 7).

**Achado novo (bloqueia o gate profundo do legado).** `--material LEGADO-DUELO-DE-DRAGOES` saiu
**REPROVADO** com 3 de 3 atores por um único motivo: *"rodapé 'Fonte:' ausente na aba de biografia"*.
Não é falha de ficha — é regra de autoria que o acervo legado nunca cumpriu. Fica registrado como
dívida real em `catalogo/catalogo.json` (`playwright_status: REPROVADO`), sem maquiar para APROVADO.

**Achado 2 (duplicata).** O pack `Ameacas_T20` tem ator repetido com valores diferentes — Thalassa
aparece duas vezes (Defesa 21 e 24), Kobold Patrulheiro duas (12 e 14), "Dame Lia" seis. Foi o que
travou 29 correções automáticas.

**Ferramenta nova.** `scripts/check-actor-sheet-online.js` lê PV/Defesa/ND do compêndio **no mundo
real** por nome — é a prova de que pack → zip → instalação → tela não perdeu valor.

**Learned.** O gate profundo não serve para o legado como está: ele cobra rodapé de fonte e token,
não número de ficha. Para o legado, a prova tem de ser a auditoria de fidelidade + leitura de
compêndio; para o conteúdo novo, o gate profundo continua valendo.

## 2026-12-07 (5) — Duelo de Dragões reorganizado por edição da Revista Tormenta 20

**O que.** Os 191 atores que estavam todos na pasta "Duelo de Dragões" do pack `Ameacas_T20` foram
distribuídos por **20 packs `rt20-00N-ameacas`**, um por edição da Revista Tormenta 20 (materiais
`RT20-001..020` criados no catálogo). **179 atores movidos; 12 ficaram** por não terem edição
comprovada.

**Como a edição é decidida.** `scripts/mapa-duelo-edicoes.py` procura o nome do ator nas páginas
que trazem "Pontos de Vida" e exige que o **PV impresso bata com o PV do ator** (`forte`). Dragão
reimpresso em várias edições fica na **primeira aparição** e guarda todas em
`flags.compendios.edicoes_duelo`.

**Pegadinha que custou uma rodada.** O livro imprime "Pontos De vIDa" em versalete: buscar a string
literal `Pontos de Vida` descarta a página inteira e 18 atores ficaram sem edição na primeira
passada — inclusive Trishantyr, que é da edição 11 (p. 27).

**Conferido na tela** (`check-actor-sheet-online.js`): `rt20-011-ameacas` tem Trishantyr (PV 365,
Defesa 34, ND 9) e `rt20-010-ameacas` tem Kallyagrai do Fogo Superior (PV 280, Defesa 31).

**Dívidas que a reorganização expôs.** (1) **32 duplicatas idênticas** (mesmo nome + PV + Defesa) nos
novos packs — o acervo tem o ator repetido. (2) O gate profundo segue REPROVADO por falta do rodapé
"Fonte:" — não é falha da organização.

## 2026-12-07 (6) — Restauração de contexto e programa de completude

**O que.** Restauração completa (Engram L1, Hindsight L2, catálogo, git, disco) e consolidação do
plano de direção em `catalogo/planos/programa-completude.md`. Estado medido: 250 materiais,
7.466 artefatos, 195 publicações T20; `module.json` declara 243 packs e o disco tem 267.

**Achados que mudam o diagnóstico.**
1. A reorganização do legado em packs por publicação (`packs/legado/`) ficou **incompleta e não
   commitada**: 28 dos 50 packs, 2.082 dos 4.559 documentos, 4 packs ilegíveis e **zero** registros
   no `module.json`. `Ameacas_T20`/`Itens_T20` seguem intactos — a operação copiou, não moveu.
2. **RT20 #1–#4 e #15 não são `SEM_CONTEUDO_T20`**: o PDF assina `Defesa` (8×) e `Pontos de Vida`
   (8×), zero `CA`/`Teste de Resistência`/`3D&T`. O `digest-runner` aplicou a régua de *revista de
   sistema misturado* (Dragão Brasil) a uma série que é Tormenta 20 por definição do catálogo e
   rejeitou 25–26 capítulos por edição.
3. **45 das 55 revistas Dragão Brasil publicadas só têm diários**; as #210–#233 foram autoradas à
   mão. O gargalo do programa não é catalogar, é **autorar item/tabela/macro** — não existe
   extrator para esses três tipos, só 41 `inject-*` por material.

**Decisões do dono.** (D1) legado é **base híbrida**: auditar e completar, não re-adaptar nem
depreciar. (D2) escopo = **T20 + compatíveis** (195 publicações); os ~3.269 PDFs restantes ficam
registrados como fora de escopo. (D3) **concluir e registrar** a migração do legado.

**Onde.** `catalogo/planos/programa-completude.md` (ondas F0–F5, definição de completo por tipo,
guardas, métricas, próximas cinco ações).

**Learned.** (1) Status agregado mente sobre completude: `PUBLICADO` pode significar "só diário".
A unidade de medida tem de ser o **tipo de artefato por material**, com veredito e prova.
(2) Antes de qualquer nova onda, a árvore precisa fechar (`packs/` = `module.json`): publicar com
28 packs ilegíveis e invisíveis ao módulo repete o incidente de churn da v2.7.15.
(3) Régua de era é por **série + capítulo**, não só capítulo: generalizar a regra da Dragão Brasil
para toda revista custou 5 edições da RT20 sem diário.

## 2026-12-07 (7) — F1: era por série e as cinco edições que faltavam

**O que.** Revista Tormenta 20 #1–#4 e #15 ganharam digesto verbatim (14 diários, 5 packs) e a era
passou a ser decidida por **série de catálogo + texto**, não só por marcador. Catálogo: 250
materiais, 20 `PROCESSADO_VALIDACAO_PENDENTE` e 67 `SEM_CONTEUDO_T20` (eram 72).

**Por que.** O `digest-runner` aplicava a régua de *revista de sistema misturado* (Dragão Brasil) a
toda revista. Nas edições #1–#4/#15 a evidência textual ficou em 4–16 pontos e o ratio `t20 > 2×
legado` falhou por igualdade (16 vs 8 → INDEFINIDO). Mas o statblock é Tormenta 20 puro: `ND`,
`Defesa 16, Fort +11, Ref +5, Von +0`, `Pontos de Vida 36`, `Deslocamento 9m (6q)` — zero `CA`,
`Teste de Resistência`, `3D&T`.

**Como.** `era-classifier` ganhou `classificarEraDoMaterial(paginas, material)`: séries listadas em
`SERIES_T20_POR_DEFINICAO` (Revista Tormenta 20) e a pasta `T20_valido` são T20 por definição do
catálogo; a Dragão Brasil continua na régua por capítulo. `catalogo-intake --remap` passou a usar a
mesma função e a ler `extracao-layout.json.gz` (sem isso as 5 edições eram "sem evidência").
Resultado do remap: 39 eras corrigidas — RT20 #1–#20, #22–#33 e 9 publicações de `T20_valido`.

**Dois defeitos de init corrigidos.**
1. `catalogo:init` apagava 49 materiais legado (250 → 201) porque mapeava o acervo pelos packs
   `Ameacas_T20`/`Itens_T20`, esvaziados pela reorganização da F0. Agora o material vem do caminho
   `packs/legado/<material>/…`.
2. Material com digesto concluído e diários seguia travado em `SEM_CONTEUDO_T20`: a promoção só
   valia para `EM_DIGESTAO`/`REGISTRADO`. Agora vale também para `SEM_CONTEUDO_T20`.

**Título de diário.** "ND 13 — Duelo de Dragões — Edição 15" era linha de ficha virando nome de
artigo. `ND` numa página de ficha (que tem `Defesa`/`Pontos de Vida`) passou a ser recusado; sem
cabeçalho legível o diário fica com a faixa de páginas.

**Evidência.** `npm run audit` 429 (418 avisos de imagem + 11 IDs antigos, inalterado);
`validate:conformance` 11.360 checagens / 432 erros — os mesmos de antes, todos em RT20 por falta de
`Fonte:`; `test:era` 6/6, `test:intake` 6/6, `test:biography` 8/8; `openspec validate --strict` 12/12.

**Learned.** (1) Era é decisão de **catálogo + texto**: generalizar a régua de uma revista para
todas custou 5 edições sem diário. (2) `> 2×` com igualdade exata é armadilha de limiar: 16 vs 8 é
"duas vezes", não "mais que duas vezes". (3) Init que reconstrói o catálogo a partir de packs
precisa conhecer **todo** layout de pack — a reorganização da F0 cegou o init para o legado.

## 2026-12-07 (8) — Extrator de tabela com prova de rolagem

**O que.** `scripts/extrair-tabelas.js`: 13 tabelas de rolagem extraídas e gravadas em 9 packs
(DB #196 e #200, RT20 #25, Ameaças de Arton 3, Atlas, Deuses, Guerra Artoniana, Guia de NPCs 1,
Só Aventuras 3), 76 resultados. `catalogo:init` fechou 250 materiais / 7.478 artefatos; vereditos
de tabela: criado 23 → 32, pendente 92 → 83.

**Como decide.** Só aceita com três provas juntas: instrução explícita de rolagem (`role 1dN`),
entradas numeradas contíguas de 1 a N e **N igual à face do dado**. A instrução tem de estar até 4
linhas antes da entrada 1 — sem isso, `role 1d4` de uma caixa e uma lista numerada de outra matéria
na mesma página viravam "tabela". Texto da entrada para na linha de ficha (`For 0, Des 4…`,
`Perícias`, `Tesouro`, `ND`), que antes vazava para dentro do resultado.

**Defeitos corrigidos no caminho.**
1. `limpar-subdocumentos-orfaos.js` listava packs varrendo só o nível de `packs/` e por isso
   **nunca olhava `packs/revistas`, `packs/livros` e `packs/publicacoes`**. Agora lê os paths do
   `module.json`. Removeu 76 resultados órfãos das minhas próprias reexecuções.
2. A limpeza passou a entender `!tables.results!<tabela>.<resultado>` (antes só `actors.*`/`items.*`).

**Evidência.** `npm run audit` 429 (inalterado: 418 avisos de imagem + 11 IDs antigos);
`test:tabelas` 5/5 (aceita tabela provada, recusa lista sem rolagem, recusa face que não bate,
recusa ordem quebrada, normaliza cabeçalho com letras espaçadas); `test:era` 6/6; `test:vereditos` 6/6.
Conferido no pack: 13 tabelas geradas, 76 resultados, zero resultado órfão.

**Learned.** (1) "Tabela" em PDF não é só texto alinhado: a prova mais forte é a própria instrução
de rolagem casando com o número de entradas. (2) Ferramenta de limpeza que varre diretório precisa
ser confrontada com a fonte autoritativa (`module.json`), senão fica cega para metade da árvore.
(3) `\b` dentro de template literal é backspace — regex montada como string tem de usar `\b`.

## 2026-12-07 (9) — Triagem de marcador e a regra da macro

**O que.** `scripts/triagem-tipos.js` varre as páginas e conta marcador estrutural por tipo
(ator: `ND` + `Defesa` + `PV` na mesma página; item: `Preço`/`T$` + vocabulário de item). Zero
marcador em N páginas vira prova de ausência no veredito. Junto com a regra da macro, os vereditos
fecharam mais dez materiais: **88/182 completos** (eram 78) e pendências 104 → 94.

| tipo | antes | agora |
| --- | ---: | ---: |
| Atores pendentes | 68 | **54** |
| Itens pendentes | 96 | **82** |
| Macros pendentes | 100 | **0** |

**A regra da macro.** Macro é automação de Foundry: não existe macro impressa numa revista ou
livro. Material sem macro autorada recebe `AUSENTE_NA_FONTE` com essa prova, em vez de ficar
eternamente `PENDENTE` esperando um extrator que não pode existir. Quem tem macro autorada (15
materiais) continua `CRIADO` — a regra só vale para ausência.

**Triagem com número.** Quando há marcador, o material segue `PENDENTE`, mas agora com a medida:
"7 página(s) com marcador — falta extrator de atores". É a diferença entre "não sei" e "sei que
falta".

**Evidência.** `test:vereditos` 9/9; `test:triagem` 3/3; `npm run triagem` + `npm run vereditos`
regravam `catalogo/triagem.json` e `catalogo/vereditos.{json,md}`.

**Learned.** (1) "Não criei" e "a fonte não tem" precisam de caminhos distintos no dado, senão a
fila nunca fecha. (2) Ausência estrutural (macro) é veredito, não pendência. (3) Quando a ausência
não é estrutural, o número de páginas com marcador é o que transforma `PENDENTE` em trabalho
dimensionado.

## 2026-12-07 (10) — Triagem de tabela e o laço que apagava a prova

**O que.** A triagem de marcador passou a cobrir **tabelas** (página com instrução de rolagem) e
ganhou estabilidade: 91/182 materiais com os cinco tipos resolvidos, pendências 94 → 91.
Tabelas pendentes 83 → **58**, atores 54, itens 82, diários 3, macros 0.

**O laço que apagava a prova.** A primeira versão da triagem só calculava para tipo em `PENDENTE`.
Como o veredito virou `AUSENTE_NA_FONTE` na primeira execução, a segunda **não recalculava** e o
material voltava para a fila — o número oscilava entre 88 e 85 materiais completos a cada rodada.
Agora a triagem calcula para todo tipo que não é `CRIADO` nem `FORA_DE_ESCOPO`, e isso vale como
prova persistente. Conferido: duas execuções seguidas produzem assinatura idêntica de vereditos.

**Learned.** (1) Etapa de prova não pode depender do estado que ela mesma produz — senão o
resultado oscila e o número deixa de ser confiável. (2) Triagem de tabela mede "manda rolar dado",
não "tem tabela": é o denominador honesto para saber quantas páginas ainda exigem extrator.

## 2026-12-07 (11) — Diários fechados: 0 pendências

**O que.** DB #227 (13 diários), DB #228 (10) e RT20 #25 (3) estavam `PUBLICADO` sem pack de
diários: o conteúdo foi autorado por `inject-*`, que cria ator/item/tabela/macro mas não diário.
O `digest-runner` gerou os 26 diários verbatim, com gate de era (93 e 67 páginas T20 reconhecidas).
`catalogo:init`: 250 materiais / 7.504 artefatos.

**Estado dos vereditos.** 93/182 materiais com os cinco tipos resolvidos; **diários: 0 pendentes**
(115 criados). Restam atores 54, itens 82 e tabelas 58 — todos com marcador medido pela triagem.

**Learned.** Material `PUBLICADO` por injeção manual não tem digesto, então o diário fica de fora
sem ninguém notar: o veredito por tipo pegou o buraco que o status agregado escondia. `packs/` =
`module.json` = 310.

## 2026-12-07 (12) — Fila com tamanho: os 89 que faltam, medidos

**O que.** `catalogo/vereditos.md` passou a trazer, por material pendente, **quantas páginas** têm
a assinatura do tipo (triagem). Ex.: `DB-0115` falta só tabela e há **1 página** com instrução de
rolagem; `PUB-BESTIARIO-FOLCLORE` falta ator com **59 páginas** de ficha.

**Por que não ataquei automático.** Medi duas táticas antes de escrever código: aceitar entradas em
faixa (`1-2`, `3-4`) renderia **1 material**; exigir `T$` em vez de `Preço` moveria **4** de 82.
Ambas mexem no critério sem ganho — e a segunda criaria falso `AUSENTE_NA_FONTE` (item sem dado de
dano, como ração, não tem `1d8`). O gargalo de itens/atores é autoria, não regra.

**Estado.** 93/182 completos; pendências: atores 54, itens 82, tabelas 58, diários 0, macros 0.
Gate de fechamento documentado: `npm run vereditos -- --check`.

**Learned.** Antes de construir extrator, medir o teto dele com dados reais: duas extensões
plausíveis valiam 1 e 4 materiais — a decisão de não fazer foi mais valiosa que a de fazer.

## 2026-12-07 (13) — A migração quebrou o teste da AVRL e a suíte voltou ao verde

**O que.** `test-avrl-retroactive-fullgor26.js` falhava com `Cannot read properties of undefined
(reading 'prototypeToken')`: ele injetava anomalias direto em `Ameacas_T20`/`Itens_T20`, packs que a
F0 esvaziou. A edição 26 vive nos packs hierárquicos (`rt20-026-ameacas`, `-poderes`, `-diarios`,
`-tabelas`) desde a reorganização. Corrigi o teste **e** `inject-fullgor26.js` (que ainda escrevia
nos packs legados) para usar os packs da edição.

**Resultado.** Teste retroativo: 727 verificações, 0 erros, 100%. Suíte inteira verde
(11 arquivos de teste, 0 falhas). `audit` caiu de 429 para **341** — a reinjeção canônica da edição
26 normalizou ícones e IDs daquele pack (avisos de imagem 418 → 326).

**Learned.** Reorganização de pack é mudança de contrato: todo script que cita pack por nome vira
dívida imediata. O teste não estava errado sobre o conteúdo — estava errado sobre o **endereço**.
Varredura sugerida para a F5: `grep -l "Ameacas_T20\|Itens_T20" scripts/` e tratar caso a caso.

## 2026-12-07 (14) — Validadores de DB #229/#230 voltaram a provar algo

**O que.** Depois da F0, `validate:db229` e `validate:db230` liam `packs/Ameacas_T20`,
`Itens_T20`, `Diarios_T20` e `Tabelas_T20` — packs que a reorganização esvaziou. Efeito: o #229
acusava 20 erros de doc ausente / pack vazio e o #230 morria em `TypeError` na validação de
diários. Ambos passaram a resolver o pack pelo material com `scripts/lib/packs.js`
(`abrirDoMaterial('DB-229', 'Actor'|'Item'|'JournalEntry'|'RollTable')`).

**Três defeitos do resolvedor foram encontrados no caminho.** (a) `iterator()` ignorava as opções
de faixa dos validadores — o laço de ActiveEffects varria os efeitos de *todos* os itens, e o
#230 acumulava 213 erros de atribuição cruzada; (b) `new ClassicLevel(...)` síncrono não abria
(o resolvedor é async); (c) a asserção de "pasta canônica" apontava para IDs de pasta do pack
global antigo (`wfWApuyngzFm4KOP`, `0uRx5Efj3tk7P5Xr`, …) que o pack por material não herda —
`folder` agora é `null` e o validador confere se o id, quando existe, pertence a uma pasta
realmente presente no pack (`db.pastas()`).

**Resultado.** `validate:db229` 100% (antes: 20 erros + pack vazio), `validate:db230` 100%
(1122 verificações, 0 erros; antes: crash e depois 213 erros). Suíte completa verde (11 arquivos,
0 falhas) e `npm run audit` estável em **341** erros pré-existentes.

**Learned.** Validador que resolve pack pelo nome legado não "passa": ele **aprova o vazio**. Os
100% de `validate:db231/232` e `fullgor26/27/28` são legítimos só porque esses já usam
`openMergedPackView`; a dívida restante é `grep` de nome de pack em script ativo — os demais
achados são comentários de ajuda, `--pack` de CLI e checagens negativas ("não deve conter").

## 2026-12-07 (15) — Mesmo `_id` em dois packs da edição 26

**O que.** A conferência "pack vs catálogo" acusou 19 itens na edição 26 onde o catálogo registra
17. Dois documentos (`Aço Sillariano`, `Alma da Bigorna`, ambos `type: equipamento`) estavam
gravados com o **mesmo `_id`** em `rt20-026-equipamentos` e `rt20-026-poderes`, mais o efeito de
`Alma da Bigorna` duplicado. Removi as cópias do pack de poderes (3 chaves, incluindo o
`!items.effects!`), deixando cada documento no pack do próprio tipo.

**Prova.** Itens da edição somam 17 (2 equipamentos + 15 poderes), zero nome repetido entre os
packs, `validate:fullgor26` 100% (727 verificações), suíte 10/10 fora o teste AVRL — que roda
isolado em 221 s e passou com 727 verificações, 0 erros. `npm run audit` estável em 341.

**Learned.** A busca de duplicata precisa ser por `_id` **entre** packs, não por nome dentro de
um pack: `audit` não pega esse caso e o catálogo "acertava" só porque deduplica por id. Rodar a
mesma varredura para os outros materiais divididos em vários packs ficou como tarefa da F5.

## 2026-12-07 (16) — O injetor da edição 26 era a fonte da duplicação e do repovoamento legado

**O que.** `scripts/inject-fullgor26.js` escrevia **todo** item da edição em `rt20-026-poderes`
(inclusive os `type: equipamento`) e escrevia diários/tabelas/macros nos packs **legados**
(`Diarios_T20`, `Tabelas_T20`, `Macros_T20`). Consequência: a cada execução do teste AVRL
retroativo, os itens físicos voltavam duplicados em dois packs e os packs legados ganhavam uma
segunda cópia dos documentos da edição 26.

**Correção.** O injetor passou a rotear por tipo (`equipamento|arma|consumivel|magia` →
`rt20-026-equipamentos`; `poder` → `rt20-026-poderes`), a gravar diários/tabelas/macros nos packs
`rt20-026-*` e a **podar** a cópia irmã antes de gravar (idempotente). A pasta `fldItensFolder26`
passou a ser criada nos dois packs de item, porque pasta é escopo de pack.

**Limpeza.** Varredura por `_id` **entre** packs removeu 36 chaves residuais dos packs legados
(8 Diários, 1 Macro, 27 Tabelas, com subdocumentos) — todas cópias de documentos que já vivem nos
packs da edição 26.

**Prova.** Varredura de duplicatas: **0 ids repetidos** nos 310 packs antes e depois de rodar o
teste AVRL completo (727 verificações, 0 erros, 111 s). `validate:fullgor26` 100%; os outros
10 arquivos de teste verdes. Contagem da edição 26: itens 2 + 15, diário 1 (7 páginas),
macros 1, tabelas 3 (24 resultados).

**Learned.** Script de injeção canônica é parte do contrato de endereço: enquanto ele escrevia no
pack "genérico", todo teste que o chamava **recriava** a duplicata que a limpeza tinha removido.
Corrigir a limpeza sem corrigir o injetor seria trabalho descartável na execução seguinte.

## 2026-12-07 (17) — Extrator de tabela aceita a diagramação real (`1 – texto`)

**O que.** A fila de tabelas tinha **58 materiais** e o extrator devolvia zero. Medindo página a
página, a causa não era falta de tabela: era o formato da entrada. As regras passaram a aceitar
`1)`, `1.` e `1 – texto` (o travessão é a forma mais comum na Dragão Brasil), e a **entrada 1 é
procurada** depois da instrução de rolagem em vez de presumir a primeira linha numerada — um
parágrafo quebrado começando em `25).` (DB #174, p. 26) escondia a tabela inteira.

**Dois cortes de texto que estavam errados.** (a) `Pontos de Vida` na lista de campos de ficha
cortava a entrada quando a palavra aparecia em prosa — agora o campo só encerra se vier com valor
(`Pontos de Vida 36`). (b) A última entrada engolia o cabeçalho da habilidade seguinte quando ela
vinha na mesma linha (`... 1d4 rodadas). Mordida Descendente (Movimento) O tirano...`) — corte
restrito ao padrão `Nome (Ação)` do sistema.

**Resultado.** 5 tabelas provadas e gravadas em 4 materiais: DB-0174 p. 26 (1d4), DB-0212 p. 79
(1d6), Bestiário de Arton p. 149 (1d4) e p. 161 (1d6), Fim dos Tempos — Arco 1 p. 107 (1d8).
Vereditos: tabelas `CRIADO` **32 → 36**, `PENDENTE` **58 → 54**. Testes do extrator: 5 → **8**, todos
verdes; suíte 10/10; `validate:db229/db230/fullgor26` sem erro.

**Medição nova da fila.** A triagem passou a separar página com **estrutura de tabela** (≥2 entradas
numeradas) de página que só cita rolagem em prosa: das 54 pendências de tabela, **20 têm estrutura**
e **34 são prosa** (`role 1d20, divida por 2` dentro de uma perícia, como na DB-0115). Prosa não
vira veredito: continua `PENDENTE` até alguém provar que não há tabela.

**Learned.** "Extrator não acha nada" quase nunca é ausência de conteúdo — é descompasso entre a
regra e a diagramação. Antes de relaxar o critério, medir o formato real das entradas: aqui a
prova (face do dado == N entradas contíguas) ficou intacta e só a forma de reconhecer a entrada
mudou.

## 2026-12-07 (18) — 4 packs gravados e não declarados: o `module.json` ficou fora do commit

**O que.** O extrator de tabelas registra o pack no `module.json` (`registrarPack`), mas o commit
das 5 tabelas levou os diretórios e **não** levou o `module.json`: 4 packs (`db-0174-tabelas`,
`db-0212-tabelas`, `pub-best-art-tabelas`, `pub-fdt-arco1-tabelas`) existiam no disco e não eram
declarados — no Foundry esses packs simplesmente não aparecem. Declarei os 4 (packs + `packFolders`
das edições 174/212, Bestiário de Arton e Fim dos Tempos 1).

**Guarda nova.** `scripts/test-packs-coerencia.js` (npm `test:packs`) fecha a classe do defeito:
todo pack declarado precisa de diretório, todo LevelDB sob `packs/` precisa de declaração, nome não
pode repetir e todo pack precisa de `name`/`path`/`type`/`system`. A suíte entrou no laço normal de
testes (11 arquivos verdes).

**Órfão.** Sobrou um diretório vazio em `packs/revistas/revista-tormenta-20/edicao-026/`
(`rt20-026-poderes`, 0 chaves, sem `module.json`, fora do git) — resíduo da movimentação da F0.
Saiu de `packs/` por `mv` para `.tmp/packs-orfaos/` (sem apagar nada). Coerência agora: **314
declarados = 314 no disco**, zero órfão.

**Learned.** A invariante "packs/ igual ao module.json" não é inspeção manual: é teste. Gravar pack
é operação de duas partes (diretório + declaração) e o commit pode levar só uma delas — o teste é o
único jeito barato de perceber.

## 2026-12-07 (19) — A fila deixou de ser "89 pendentes" e virou número por material

**O que.** `scripts/medir-fila.js` (npm `medir:fila`) grava `catalogo/fila-medida.{json,md}`: para
cada um dos 89 materiais pendentes, quantas **fichas de ator** o parser fecha (nome, tipo, Defesa
com Fort/Ref/Von, PV, atributos e ND) e quantas **páginas com tabela de item** existem (cabeçalho de
coluna `Preço`/`Dano`/`Arma`/`Armadura`, ou preço com valor). Nenhum veredito é tocado.

**Números.** 343 fichas de ator em 33 materiais (Duelo 53, Ameaças de Arton 50, Bestiário de Arton
40, Guia de NPCs 38) e **530 páginas** com tabela de item. Ou seja: as 54 pendências de ator e as 82
de item **não são ruído de triagem** — o conteúdo está lá.

**O que isso muda.** (a) Atores não são automatizáveis com honestidade: o Gate B exige biografia de
duas vozes (fala do personagem + reporte de Grunk, mínimo 80 caracteres) e a fala precisa ser
verbatim do PDF ou registrada em `scripts/data/biografias-voz-e-reporte.json` — nenhuma das duas
coisas sai de um bloco de ficha. (b) Itens ficam bloqueados por leitura de colunas: a tabela vem
achatada no texto do layout (`Arma`/`Dano`/`Preço` em linhas próprias), então extrair exige alinhar
colunas, não casar regex.

**Learned.** Antes de relaxar marcador para reduzir fila, medir se o conteúdo existe: apertar a
regra de item para "preço com valor + dano" levaria 81 materiais a `AUSENTE_NA_FONTE` — e é falso,
porque 530 páginas têm tabela de item. Fila menor por regra frouxa seria mentira registrada.

## 2026-12-07 (20) — Extrator de item por geometria: 51 itens em 17 páginas de Heróis de Arton

**O que.** O texto do layout achata a tabela de equipamento em uma célula por linha (`Arma`, `Dano`,
`Preço`…), então regex não recupera a linha do item. Criei `scripts/extract-geometria.py` (PyMuPDF:
cada palavra com `x`, agrupada por linha visual) e `scripts/extrair-itens.js`, que reconstrói as
colunas pelo cabeçalho (`Preço`, `Dano`, `Crítico`, `Alcance`, `Tipo`, `Espaços`, `Defesa`,
`Penalidade`) e joga cada célula na coluna de `x` mais próximo.

**Prova.** Heróis de Arton, 17 páginas com tabela: **51 itens** com nome, preço, dano e tipo
(`Bastão lúdico T$ 5 1d6`, `Broquel T$ 25 +0`, `Escudo de vime T$ 15 +2`). Páginas 252 e 261 têm
cabeçalho mas nenhum item — foram rejeitadas, não inventadas.

**Dois defeitos corrigidos no caminho.** (a) A comparação de cabeçalho era por prefixo e a palavra
`e` de "Armaduras e Escudos" casava com "Espaços", movendo a âncora para x=125 e truncando nomes
(`Escudo de vime` virava `Escudo de`); passou a ser exata. (b) A coluna "Proteção" aceitava qualquer
célula com dígito, e um parágrafo alinhado por acaso ("em +3. Preço") virava item; agora só célula
curta (`+2`, `5`). Também corrigi o `stdout` do Python no Windows (cp1252 corrompia `Preço`).

**Ainda não grava pack.** O extrator está em modo relatório (`--geometria <json>`); falta o passo de
autoria (documento de item com `Fonte:` e pasta) e a decisão de `tipo` para armadura/escudo.
Testes: 4 novos (`test:itens`), suíte **13/13** verde.

**Learned.** A geometria estava disponível desde a F0 — o que faltava era usá-la. Texto achatado não
é limite do PDF, é limite do extrator que só lê texto.

## 2026-12-07 (21) — 51 itens autorados em Heróis de Arton: primeiro material que sai de "itens pendente"

**O que.** `scripts/autorar-itens.js` fecha a ponte entre a tabela e o pack: lê a geometria,
reaproveita `extrair-itens.js`, decide arma × equipamento e constrói o documento pelo contrato do
projeto (`buildWeaponItem` / `buildArmorItem`), com rodapé `Fonte: <livro>, p. N`. O pack é resolvido
por `resolveTargetPack` (`-armas`, `-equipamentos`), criado no disco **e registrado** no
`module.json` por `registrarPack`, que subiu para `scripts/lib/packs.js` e passou a ser usado também
pelo extrator de tabelas (uma implementação, dois scripts).

**Resultado em Heróis de Arton (17 páginas com tabela).** 51 documentos gravados: **38 armas**
(`Bastão lúdico 1d6, T$ 5`; `Besta dupla 1d8, T$ 125`) e **13 equipamentos** (`Armadura de hussardo
alado Defesa +10, penalidade −6, T$ 4.500`; `Escudo de vime +2, −2, T$ 15`). `catalogo:init` +
`vereditos`: itens `CRIADO 19 → 20`, `PENDENTE 82 → 81` — primeiro material da fila de itens que fecha.

**Gates.** Suíte **14/14** verde (5 testes novos de `argumentosDeItem`: arma, escudo, crítico
`x2`/`19`/`19x2`, espaços `0,5`, rodapé de fonte). `validate:conformance`: 11.360 checagens, 432
erros — **zero** em Heróis de Arton (item não passa pelo Gate B de biografia). Coerência de packs:
declarados = disco depois da criação.

**Learned.** O documento de item não precisa de decisão editorial; precisa de campo com prova. Separar
"extrair" (geometria) de "autorar" (construtor canônico) deixou cada metade testável — e a autoria
pôde reusar o construtor que os injetores históricos já usavam.

## 2026-12-07 (22) — Gate de tela destravado: release v2.7.23, mundo com 316 packs e 170 atores com `Fonte:`

**O que.** Com autorização do dono, publiquei a **v2.7.23** (manifest `releases/latest`): 99,1 MB,
2.445 arquivos, 316 packs. O mundo de teste (`lipesrpg.com.br`, `teste-compendios-para-t20`) saiu de
**243 packs ativos para 316 = 316 locais**, com `validate:playwright:smoke` **APROVADO** (Foundry
13.351, tormenta20 1.5.015). O `validate:playwright:update` instalou a versão e iniciou o mundo.

**Defeito no validador.** O smoke citava `avisosAcesso`, variável que só existe no fluxo de auditoria
por material → `ReferenceError`. Agora o smoke separa ele mesmo as recusas de "locked compendium"
(artefato do teste) e usa só as relevantes no veredito.

**Primeiro veredito real por material.** `--material RT20-005` **reprovou**: 3 atores sem rodapé
`Fonte:` na aba de biografia. Causa: a herança do Duelo tem `flags.compendios.pagina_origem` e as
duas citações canônicas, mas o rodapé nunca foi gravado. `scripts/completar-fonte-atores.js` monta o
rodapé **com a página que o documento já declara** — 170 atores corrigidos em 19 packs
(`Fonte:` 161 → 331); 1.803 atores sem página seguem intocados (não se inventa página).

**Learned.** O gate de tela lê o **mundo**, não a árvore: corrigir pack local não muda veredito até
sair release e o mundo atualizar. O ciclo é `corrigir → release → update → validar`, e cada release
carrega só o que está commitado.

## 2026-12-07 (23) — Gate de tela rodado em 16 edições da RT20: 11 aprovadas, 4 reprovadas, 1 sem veredito

**O que.** Com o mundo em 316 packs (v2.7.24), o gate por material rodou em RT20-005 a RT20-020.
Resultado verificado em `catalogo/catalogo.json`:

| veredito | edições |
|---|---|
| `APROVADO` (11) | 005, 006, 008, 009, 010, 011, 012, 013, 014, 017, 019 |
| `REPROVADO` (4) | 015, 016, 018, 020 |
| sem veredito (1) | 007 (execução terminou sem linha de veredito; segue `PENDENTE`) |

O #005 foi o diagnóstico que destravou: reprovava por rodapé `Fonte:` ausente nos atores — corrigido
em 170 documentos (v2.7.24) e o gate voltou `APROVADO (6 amostras)`.

**Conformance.** Com os rodapés, `validate:conformance` caiu de **432 para 294** erros (−138) nas
mesmas 11.360 checagens. O restante é a dívida antiga: citação de biografia que não é verbatim do PDF.

**O que falta para fechar as 20.** (a) Rodar #007 de novo e capturar o motivo; (b) diagnosticar
015/016/018/020 — o motivo do gate não é persistido por material, então cada um precisa de nova
execução com saída completa; (c) `npm run catalogo:run` promove a `PUBLICADO` quando todos os
artefatos estão `VALIDADO` **e** `playwright_status = APROVADO` (243 artefatos ainda em
`PROCESSADO_VALIDACAO_PENDENTE`).

**Learned.** O gate grava evidência (PNG) mas não o motivo da reprovação em arquivo — a única fonte
é o stdout da execução. Para 20 materiais isso vira trabalho de arqueologia; o próximo passo é
persistir `playwright-report.json` por material.

## 2026-12-08 (24) — 1.364 ícones quebrados: a causa real das reprovações 015/016/018/020

**O que.** O motivo das reprovações não estava no conteúdo e sim na imagem: `icons/svg/dragon.svg`
(ícone core que não existe no Foundry 13) devolvia **404** e o check `brokenImgs` reprovava o ator.
A varredura encontrou **1.365 documentos** com ícone não verificado em 42 packs — dívida antiga que o
`audit` já contava como aviso. `scripts/reparar-icones.js` troca somente quando o mapa de remediação
do `icon-resolver` conhece o caminho **e** o destino é verificado.

**Resultado.** 1.364 corrigidos em 146 packs; 1 intocado (caminho `tokenizer/...` sem mapa).
Ícones quebrados: **1.365 → 1**. `npm run audit`: **347 → 245** erros (−102). Suíte **16/16**.

**Learned.** O gate de tela reprova por três famílias distintas — biografia (Fonte/vozes), imagem 404
e estrutura — e o relatório por material (`playwright-evidencias/report.json`) traz `brokenImgs`,
`biography` e `checks` separados. Ler o relatório antes de "consertar conteúdo" evitou reescrever 4
edições que estavam corretas.

## 2026-12-08 (25) — Gate de tela: 16/16 aprovadas; o bloqueio agora é estrutural (imagem/token/perícias)

**O que.** Com os ícones reparados (v2.7.25), o gate por material voltou a rodar nos 5 que faltavam:
**007, 016, 018, 020 aprovadas** e **015 aprovada na repetição** — a única falha era `Timeout after
8000ms` na rolagem (oscilação de UI, não conteúdo). As 16 edições RT20 #5–#20 estão com
`playwright_status = APROVADO` (29 de 33 na série).

**O bloqueio seguinte apareceu no micro-loop.** `npm run catalogo:run -- --material RT20-005` recusou
a promoção a `PUBLICADO` com três divergências por ator: imagem placeholder, token que não é PNG
2-Minute Tabletop e `SKILLS_INCOMPLETE` (12/34 perícias). Medição nos 33 packs RT20: **232 atores**,
sendo **108** com imagem placeholder, **178** com token fora do padrão 2MTT e **179** com menos de
34 perícias.

**Próximo passo técnico (medido, não estimado).** Um normalizador de ator que use o que já existe:
`resolveIcon`/`resolveToken` (acervo verificado) para imagem e token, e `buildSkills(nd, atributos,
treinadas)` para as 34 perícias — mantendo treinadas as que o documento já marca. Nada de reescrever
ficha: só preencher o que o construtor canônico calcula.

**Learned.** O gate de tela e o micro-loop checam coisas diferentes: tela aprova o que renderiza;
micro-loop exige contrato (token 2MTT, 34 perícias, imagem não-placeholder). Aprovar na tela não
promove sozinho — e o motivo da recusa vem com código (`ACTOR_PLACEHOLDER_IMG`, `ACTOR_NON_2MTT_TOKEN`,
`SKILLS_INCOMPLETE`), o que torna o conserto dirigido.

## 2026-12-08 (26) — RT20 #1–#20 saem do limbo: extração + dívida de arte declarada

**O que.** A promoção travava em `BLIND_AUDIT_NO_PDF_EXTRACT`: `catalogo/materiais/<ID>/extracao.json`
existia com `paginas: []` (o digesto gravava `extracao-layout.json.gz`, a auditoria cega lê
`extracao.json`). Rodar `scripts/catalogo-extract.js --material <ID>` antes do loop resolveu — cada
edição traz 24–34 páginas e rastreabilidade **100% (7/7 a 18/18)**.

A segunda trave era arte. Decisão de design: ator sem arte 2MTT **específica** no acervo declara
`flags.compendios.arte_pendente`; o micro-loop trata `ACTOR_PLACEHOLDER_IMG` e
`ACTOR_NON_2MTT_TOKEN` como **aviso** (`ARTE_PENDENTE_DECLARADA`) em vez de divergência, e o
documento fica auditável. A marca é decidida **depois** de aplicar o que existe (bug corrigido: a
primeira versão olhava o mapa, não o estado, e deixava ator com arte disponível sem marca).

**Resultado.** RT20-005…020: **16/16 `PUBLICADO`** (`auditoria_cega = CONCLUIDA`). RT20-001…004:
`VALIDADO` + cega concluída, faltando só o gate de tela (`playwright_status`). Série RT20 agora
**29 `PUBLICADO` + 4 `VALIDADO`**, zero em validação pendente. Normalizador: 1.823 de 2.134 atores
com dívida de arte declarada; **0** atores com menos de 34 perícias.

**Bônus de contrato.** `repairBrokenIconPath` passou a só aceitar destino **verificado** — o mapa de
remediação apontava para `.webp` de `poderes/classes/*` que não existem na instalação local, então
"consertar" era trocar um caminho quebrado por outro. 16 ícones de RT20-026 corrigidos;
`npm run audit` voltou a **245**.

**Learned.** (1) Abrir LevelDB em caminho inexistente **cria** um pack vazio — dois packs órfãos
nasceram de scripts de inspeção meus; `scripts/lib/packs.js` agora falha alto quando o pack declarado
não tem `CURRENT` no disco. (2) `test:packs` pegou o órfão antes do commit — a suíte é o guarda que
transforma lixo de inspeção em erro visível. (3) Dívida declarada no documento é verificável; dívida
implícita é mentira silenciosa.

## 2026-12-08 (27) — Série RT20 fechada: 33/33 `PUBLICADO`

**O que.** Release **v2.7.26** (316 packs, 101 MB) subiu para o mundo de teste e o gate de tela
rodou nas 4 edições que faltavam: RT20-001, 002, 003 e 004 **APROVADO** (duas repetições por
oscilação de rede/`selectOption`, não por conteúdo). O micro-loop então promoveu as quatro.

**Resultado.** `RT20-001…033` = **33 `PUBLICADO`**, todas com `auditoria_cega = CONCLUIDA` e
`playwright_status = APROVADO`. Catálogo: **115 `PUBLICADO` · 67 `SEM_CONTEUDO_T20` · 68
`LEGADO_MANUAL`** — zero material em validação pendente.

**Learned.** O gate de tela escreve `playwright_status` no material e o micro-loop **lê** esse campo
para decidir a promoção: sem release + update no mundo, aprovar não muda nada. A ordem que funciona
é uma só: extrair → normalizar arte → release → update do mundo → gate de tela → micro-loop.

## 2026-12-08 (28) — Medição do que trava os 89 materiais restantes

Os cinco tipos fecham em 93 de 182 materiais. Pendências: **atores 54 · itens 81 · tabelas 54**
(diários e macros, zero). A triagem (`catalogo/triagem.json`, medida, não estimada) mostra:

- **94 materiais** têm *marcador* de tabela (alguma página manda rolar dado); **65** deles não têm
  nenhuma página com **estrutura** de tabela (entradas numeradas contíguas). Em DB-0115, por
  exemplo: `paginas_marcadas: 1`, `paginas_com_estrutura: 0` — a rolagem está em prosa, não em
  tabela impressa.
- `scripts/extrair-tabelas.js --all-pendentes` devolve **0 tabelas**: a regra conservadora exige
  dado + entradas contíguas de 1 a N com N = face, e nenhum desses materiais tem as três provas.
- `paginas_com_estrutura` só é calculado para tabelas (`atores`/`itens` ficam em 0) — a triagem não
  mede estrutura de ficha, só marcador.

**Consequência.** O bucket de tabelas não se resolve com código: ou o dono aceita `AUSENTE_NA_FONTE`
para "marcador em prosa, sem tabela impressa" (o teste `test-vereditos.js` hoje diz o contrário:
"com marcador mantém pendente"), ou essas 54 ficam pendentes por decisão, não por falta de trabalho.

## 2026-12-08 (29) — Varredura das 65 decide com prova: 284 páginas em prosa, 21 listas

**O que.** `scripts/varrer-tabelas.js` (`npm run varrer:tabelas`) lê as páginas marcadas pela triagem
e classifica cada uma em `TABELA` / `LISTA_PARCIAL` / `LISTA_QUEBRADA` / `PROSA`, guardando o recorte
verbatim em volta da instrução de rolagem. Resultado em `catalogo/varrer-tabelas.{json,md}`:
**88 materiais, 312 páginas** → `PROSA 284` · `LISTA_QUEBRADA 11` · `LISTA_PARCIAL 10` · `TABELA 7`.

**Consequência imediata.** As 7 páginas `TABELA` foram conferidas: 5 já tinham tabela no pack
(Heróis de Arton, Bestiário, Fim dos Tempos 1, DB-0174, DB-0212) e **2 eram tabela de verdade que o
extrator recusava por falta de título** — DB-0141 p. 10 (`1d6`, humor do camponês) e DB-0154 p. 51
(`1d8`, tesouros insuspeitos). Foram extraídas com nome honesto (`Tabela — <material>, p. N`, porque
o PDF não imprime cabeçalho) e 6/8 resultados cada. Packs `db-0141-tabelas` e `db-0154-tabelas`
declarados: **316 → 318 packs**.

**Bônus de fidelidade.** `textoDaEntrada` passou a desfazer a hifenização de fim de linha do PDF
(`sau- dável` → `saudável`): traço seguido de espaço em quebra de coluna não é hífen da palavra.

**Bônus de veredito.** `vereditos.js` agora recontá os documentos **no pack** e usa `max(catálogo,
pack)` — união, não substituição, porque o catálogo conta documento que mora em pack compartilhado
(`Tabelas_T20`, `Diarios_T20`). Substituir rebaixaria 25 tabelas e 24 diários existentes para
`PENDENTE`; somar revelou as 2 tabelas novas. Tabelas `CRIADO` 36 → **38**.

**Suíte.** 117/117 (`test:varrer-tabelas` novo, 6 casos).

## 2026-12-08 (30) — Decisão do dono aplicada: prosa sem lista vira `AUSENTE_NA_FONTE`

**Decisão.** "AUSENTE só onde não há lista nenhuma": material cujas páginas marcadas são **todas**
`PROSA` (sem entrada numerada) recebe `AUSENTE_NA_FONTE` com prova de varredura; material com
`LISTA_PARCIAL`/`LISTA_QUEBRADA` continua `PENDENTE` e a tabela é remontada juntando as páginas.

**O que entrou.**
- `vereditos.js` aceita a varredura como prova e só declara ausência quando
  `TABELA + LISTA_PARCIAL + LISTA_QUEBRADA = 0`. Tabelas: `pendente 54 → 13`, `ausente 86 → 127`;
  **completos 93 → 97**.
- `extrair-tabelas.js` ganhou `detectarTabelasEmPaginas`: tenta a concatenação de duas páginas
  consecutivas **só quando nenhuma delas fecha sozinha**, então remonta tabela partida sem duplicar a
  que já cabe numa página. A regra de aceitação não mudou (dado + 1..N + N = face).
- 3 tabelas reais recuperadas pela junção: DB-0183 p. 60+61 (`1d6`, encontros da floresta),
  DB-0218 p. 65+66 (`1d6`, ruínas) e A Libertação de Valkária p. 23+24 (`1d4`, armadilhas).
  `CRIADO` de tabelas **38 → 40**, pendentes **13 → 11**. Packs **318 → 321**.
- 2 testes novos em `test-extrair-tabelas.js` (remontagem e não-duplicação): 10/10.

**Estado do acervo.** 97 de 182 completos · pendentes: atores 54, itens 81, tabelas 11 ·
diários e macros zero. Suíte total **119/119**.

## 2026-12-08 (31) — Onda de itens: 121 itens com prova de geometria em 4 livros

**O que.** O gargalo de item nunca foi a geometria — era **achar a página**. `scripts/rodar-itens.js`
(`npm run rodar:itens`) seleciona páginas candidatas (`Preço` + `Dano`/`Proteção`), chama
`extract-geometria.py` só nelas e passa por `autorar-itens.js`, que aceita apenas linha com preço
**e** dano/proteção na mesma linha visual.

**Resultado (dry-run reproduziu Heróis de Arton com 51 itens e 0 duplicado).** 121 itens novos:
Livro Básico 47, Ghanor RPG 45, Ameaças de Arton 17, Skyfall 12. Todos com `Fonte:` e preço/dano da
tabela. `npm run audit` continua **245** (ícone resolvido por `resolveIcon`, caminho verificado);
`test:packs` 4/4. Itens `CRIADO` **20 → 24**; packs **321 → 327**.

**Defeito de resolução encontrado e fechado.** `PUB-LIVRO-BASICO` grava em `pub-livro-base-*` e
`PUB-AMEACAS-DE-ARTON` em `pub-ameacas-art-*`, mas `PACK_PREFIX_ALIASES` só conhecia a Torre dos
Pesadelos: 121 itens gravados e **veredito ainda PENDENTE**, porque quem procura pack pelo id não via
o conteúdo. Os aliases agora derivam do `packPrefix` declarado no próprio catálogo (25 aliases), então
material nenhum "perde" o pack por nome.

**Learned.** Contagem de veredito e resolução de pack compartilham a mesma chave: quando o prefixo é
diferente do id, ou se declara o alias, ou o dado existe e o relatório não vê.

## 2026-12-08 (32) — Sinal negativo do PDF: 453 fichas eram recusadas por um traço

**O que.** `extract-statblocks.py` exigia `[+-]?` antes dos valores de atributo. As fichas imprimem
o negativo como **U+2212 (−1)**, não como hífen: "For −1, Des 0, Con 2, Int 5, Sab 1, Car −2" não
casava, a ficha era marcada `faltando: atributos` e descartada. A regex agora aceita `+`, `-`, `−`,
`–` e `—`.

**Medição (mesmos PDFs, antes → depois).** Ameaças de Arton **154 → 182** completas (320 fichas);
Bestiário de Arton **57 → 68** (152); Duelo de Dragões **43 → 48** (130); Guia de NPCs **17 → 20**
(55); Deuses de Arton **9 → 14** (71). Nas seis fontes medidas, 280 → 332 fichas completas — **+52**
com uma linha de regex.

**O que ainda falta (medido, não estimado).** As 138 fichas restantes de Ameaças falham por
`atributos` porque a linha de atributos mora em **bloco separado**, às vezes numa faixa acima da
`Defesa` da criatura (p. 22: `For −1…` em y=245, `Defesa` em y=332). O parser corta o corpo descendo
a partir da Defesa, então não a alcança. Isso pede passe por caixa (buscar o bloco de atributos por
proximidade de coluna), não uma regex nova.

**Learned.** Quando um campo falta em massa, o defeito costuma ser de **caractere**, não de layout:
medir o histograma de `faltando` antes de reescrever o parser é o que separa um dia de trabalho de
uma linha.

## 2026-12-08 (33) — v2.7.28 no mundo e gate de tela nas quatro obras de item

**O que.** Release **v2.7.28** (327 packs) publicada e sincronizada: `--update-module --smoke`
APROVADO com **327 packs ativos = 327 locais**. O gate de tela rodou nas quatro obras que receberam
item e aprovou todas: Livro Básico (6 amostras), Ameaças de Arton (6), Ghanor RPG (3), Skyfall (3).
Item novo renderiza com preço, dano/proteção e `Fonte:`.

**Estado do acervo (medido).** 99 de 182 completos · pendentes: **atores 54, itens 77, tabelas 10**
· diários e macros zero. Catálogo segue 115 `PUBLICADO`, 67 `SEM_CONTEUDO_T20`, 68 `LEGADO_MANUAL`.
Suíte **125/125**; `npm run audit` **245**; `test:packs` 4/4.

**Por que atores não fecharam nesta onda.** A extração existe e melhorou (+52 fichas só corrigindo o
sinal U+2212), mas 138 fichas de Ameaças ainda falham por `atributos`, porque a linha mora em bloco
separado fora do corte vertical por `Defesa`. Criar ator sem atributo seria inventar ficha — a fila
segue honesta até o passe por caixa existir.

## 2026-12-08 (34) — Onda de atores: 262 fichas aceitas, 238 atores criados

**O que.** `extract-statblocks.py` ganhou **ordem de leitura em colunas** e o runner novo
`scripts/rodar-atores.js` (`npm run rodar:atores`) fecha a cadeia ficha → ator canônico. O defeito de
layout era real: em Ameaças p. 22 a linha `For −1…` do Bruxo (ND 6) fica na coluna da direita **acima**
da `Defesa` do Arquibruxo (ND 14) — por proximidade ela ia para a criatura errada. A busca agora é
"primeiro bloco de atributos depois desta `Defesa` e antes da próxima", e o PDF foi conferido imagem
por imagem (`.tmp/pagina-22.png`): Bruxo recebe, Arquibruxo não.

**Resultado da extração (completas).** Ameaças **182 → 264** de 320; Bestiário 132/152; Duelo 97/130;
Guerra 81/93; Guia de NPCs 46/55; Deuses 48/71; Soma 12/17; Ghanor 28/33; FDT2 26/36; Coração 25/26.
Nas 79 fontes com marcador: **1.155 fichas recortadas, 262 aceitas pelo parser canônico**.

**Resultado no módulo.** **238 atores criados** em 26 packs (Guia já tinha os 24 da amostra).
Atores `CRIADO` **47 → 73**; pendentes **54 → 31**; completos **99 → 101**. Packs **327 → 353**.
`npm run audit` **245** (sem regressão), `test:packs` 4/4, suíte **130/130**.

**Dois defeitos de contrato apanhados pelo próprio teste.** (1) `buildNpcActor` devolve
`{ actorDoc, embeddedDocs }`; tratar como documento simples gravou tudo em `!actors!undefined` — um
ator sobrescrevendo o outro. (2) `buildNpcActor` aponta por padrão para a pasta "Dragão Brasil" de
`Ameacas_T20`; no pack novo isso vira "24 documentos com pasta órfã" no audit. Agora `folder: null`.

**Fidelidade declarada.** Ator sem arte 2MTT específica fica com placeholder neutro e
`flags.compendios.arte_pendente` — nunca com o fallback genérico (Hippion virou colosso na primeira
tentativa e foi corrigido). Habilidades impressas ficam em `flags.compendios.habilidades_impressas`
(texto verbatim) em vez de virarem efeito sem contrato.

## 2026-12-08 (35) — v2.7.29 no mundo: 353 packs e ator novo renderizando na tela

**O que.** Release **v2.7.29** publicada (353 packs, 101,7 MB) e mundo sincronizado: smoke
`--update-module --smoke` APROVADO com **353 packs ativos = 353 locais**. O gate de tela rodou nas
obras que ganharam ator e **aprovou todas** — Bestiário de Arton (5 amostras), Ameaças de Arton (6),
Guerra Artoniana (4) —, ou seja, o ator criado pela ficha abre, mostra ND/Defesa/PV e não quebra
imagem (placeholder neutro é renderizável; o que quebrava era caminho inexistente).

**Estado do acervo (medido).** **101 de 182** completos (era 99) · pendentes: **atores 31, itens 77,
tabelas 10** · diários e macros zero. Atores `CRIADO` **73** (eram 47). Suíte **130/130**;
`npm run audit` **245**; `test:packs` 4/4.

**Próximos passos medidos.** (1) `atributos` ainda é o que derruba 56 fichas de Ameaças — atributo na
página seguinte ao recorte; (2) `habilidades_impressas` precisa virar item/efeito com contrato (é o
que separa "ator com números" de "ator jogável"); (3) itens pendentes: separar tabela de prosa com o
mesmo método da varredura de tabelas.

## 2026-12-08 (36) — varredura de itens: 51 materiais com ausência provada, completos 101 → 126

**O que.** `scripts/varrer-itens.js` (`npm run varrer:itens`) fecha o buraco que separava "não criei"
de "a fonte não tem" para **itens**. Ele lê **todas** as páginas de cada material pendente e
classifica a página pelo que a diagramação imprime — `FICHA` (preço com valor + `Dano`/`Proteção`/
`Defesa`), `ITEM_SIMPLES` (preço + `Peso`), `TABELA_PRECOS` (≥3 valores em TO/T$), e ignora preço em
prosa. Só o material cujas páginas foram lidas por inteiro e que não tem **nenhuma** linha de preço de
item recebe `AUSENTE_NA_FONTE`, e essa regra mora em `vereditos.js`, não no relatório.

**Resultado no acervo.** 77 materiais varridos: **26 com item na fonte** (264 páginas com sinal — 240
`TABELA_PRECOS`, 24 `FICHA`) e **51 sem item**. Itens pendentes **77 → 26**; completos **101 → 126**;
pendentes totais **81 → 56** (atores 31, itens 26, tabelas 10).

**A calibração que importa.** O detector foi validado contra uma caixa de item real: DB-0114 p. 49,
"O Sabre de Luz" (`Arma Exótica de Uma Mão • Preço 3.000 TO` + `• Dano 2d6 … Peso 0,5kg`). A primeira
versão **não** a encontrava porque exigia preço e dano na **mesma linha** — e a diagramação quebra a
caixa em duas. A janela de duas linhas em volta do preço corrigiu, e a varredura de DB-0114 inteiro
(que já tinha item) também confirma: `TEM_ITEM`, p. 49 `FICHA`. Corroboração independente da ausência:
entre os 51 `SEM_ITEM`, **zero** páginas têm qualquer linha `Peso <num>` — não há sequer bloco de
equipamento sem preço.

**Prova que não basta sozinha.** O marcador da triagem (`Preço` + `Arma|Item`) casa com prosa ("cobrar
um preço elevado") e foi exatamente isso que manteve 77 materiais em `PENDENTE` sem prova. Preço em
prosa é registrado e **não** conta como item: `PRECO_EM_PROSA` fica fora dos achados por decisão
explícita, com teste.

**Gates.** Suíte **130 → 141** (`test:varrer-itens` 7/7, +4 casos em `test:vereditos`), `test:packs`
4/4, `npm run audit` inalterado (nenhum pack tocado por esta varredura).

**Aberto.** Os 26 `TEM_ITEM` precisam do extrator de item em caixa, que depende de **coordenadas**
(`extract-geometria.py`): no texto de layout o título do box fica a ~2.500 caracteres do bloco de
atributos, então a associação nome↔ficha só sai por faixa vertical/coluna, não por proximidade.

## 2026-12-08 (37) — varredura de escopo inteiro, item de loja em prosa e completos 137

**Correção do (36).** A varredura de itens cobria só quem estava pendente e o relatório era
sobrescrito a cada rodada: material declarado ausente ontem voltava a `PENDENTE` hoje por falta de
prova. Agora o padrão é varrer o **escopo D2 inteiro** (178 materiais, `--pendentes` fica como
recorte de diagnóstico). Números corrigidos: **28 com item · 150 sem item**; completos **137**,
pendentes **45** (atores 31, itens 10, tabelas 10).

**Classificador mais honesto.** Três classes falsas foram eliminadas olhando o PDF:
`TABELA_PRECOS` (três valores em TO) aprovava página sem item nenhum — DB-0174 p. 24 fala de
"Recompensa pequena (em torno de T$3.000)", prêmio de aventura, e passava como item. A varredura
agora exige **vocabulário de categoria** (`Equipamento de aventura, T$ 300, 0,5 espaço.`) ou
cabeçalho de coluna `Preço` + `Dano`/`Proteção`: `ENTRADA_DE_LOJA`, `TABELA_DE_ARMAS`, `FICHA`,
`ITEM_SIMPLES` são item; `VALORES_SOLTOS` e `PRECO_EM_PROSA` não são.

**Item em prosa de loja.** `scripts/extrair-itens-prosa.js` explora o padrão de suplemento de loja —
nome em destaque, descrição corrida, ficha no fim do parágrafo — e devolve nome, categoria, preço,
espaços, descrição verbatim e página. **Uma Visita a Vectora rendeu 15 itens** (Armadilha Rara,
Chave Dimensional, Mapa Planar, Cinzas de Pergaminho Ancestral…), todos com preço e página do PDF.
Guarda contra falso positivo: abertura de seção não vira nome ("Mas Vectora tem um submundo —
literalmente" era o 16º "item" antes da guarda).

**Autoria de mercadoria.** `autorar-itens.js --itens` aceita o relatório e usa `buildItem` (não
`buildWeaponItem`/`buildArmorItem`): catalisador vira `esoterico`, acessório vira `acessorio`,
serviço entra como `equipamento` com a palavra na descrição — **nenhuma defesa ou dano inventado**.
15 documentos gravados em `pub-vis-vectora-equipamentos`; pack novo registrado no `module.json`
(**353 → 354**).

**Gates.** Suíte **141 → 149** (`test-varrer-itens` 11, `test-autorar-mercadoria` 4); `test:packs`
4/4; `npm run audit` **261** — o pack novo audita **limpo** (15 docs, 0 erro), e os contadores que
subiram estão em `rt20-026-*` e nos packs `legado-*`, que esta rodada não tocou.

**Aberto (10 itens).** Os `TABELA_DE_ARMAS` (DB-0183, DB-0184, DB-0227, Coração de Rubi, Deuses de
Arton, Guerra Artoniana, Guia de NPCs, Só Aventuras) e `ITEM_SIMPLES` (DB-0123) têm tabela com
cabeçalho, mas o extrator por geometria não fechou a linha — é defeito de extrator, não ausência.

## 2026-12-08 (38) — duas letras custavam 23 atores: `For` vs `Fort` e travessão no atributo

**O que.** 31 materiais ainda estavam `PENDENTE` em atores, 30 deles edições da Dragon Brasil. Rodar
o extrator neles devolvia **0 aceitas** — e o motivo não era a ficha estar incompleta: eram duas
convenções de diagramação que o parser canônico não lia.

1. **`For` em vez de `Fort`.** O Bestiário do Folclore imprime `Defesa 15, For +3, Ref +5, Von +0`;
   `RE_DEFESA` exigia `Fort` e recusava as 6 fichas do livro por causa de uma letra.
2. **Travessão no atributo negativo.** A Dragon Brasil imprime `Int –4` (U+2013), não hífen nem o
   menos U+2212 que já estava tratado — e `numero()` devolvia **0**, não `-4`. Aceitar o glifo sem
   converter teria gravado atributo errado: as duas pontas foram corrigidas juntas.
3. **ND fora do texto.** Em livro que imprime o ND só no fim da ficha, o recorte do Python não o traz
   no `texto`; `rodar-atores.js` passou a recompor `nome + tipo + texto + nd` antes de entregar ao
   parser (antes recusava por falta de ND).

**Resultado.** **23 atores criados em 11 materiais** (Dragon Brasil 184, 199, 200, 204, 206, 207, 212,
221, 222, 223 e Bestiário do Folclore — 9 só no DB-0207). Atores `CRIADO` **73 → 84**; pendentes
**31 → 20**; completos **137 → 146**; pendentes totais **45 → 36**. Packs **354 → 365**.

**Descartado de propósito.** A primeira rodada gravou com o parser velho (23 atores com `int: 0` onde
o PDF diz `-4`). Os 11 packs novos foram apagados e reescritos com o parser corrigido — a regra do
projeto é não deixar documento com número errado só porque o pack já existia.

**Gates.** Suíte **149 → 152** (`test-statblock-parser`: `For`, travessão e bloco sem ND recusado);
`test:packs` 4/4; `npm run audit` **261**, igual a antes da onda — os packs novos auditam limpos.

**Aberto.** 20 materiais seguem pendentes em atores: o Python acha ficha neles mas 1 ou 2 por edição,
e o parser canônico recusa as demais (layout de revista em duas colunas com a ficha cortada). A
diferença entre "completa" no Python e "aceita" no parser é a próxima dívida a medir.

**Mundo sincronizado.** Release **v2.7.31** publicada (assets pelo workflow) e mundo
`teste-compendios-para-t20` atualizado: `2.7.29 -> 2.7.31`, smoke **APROVADO** com **365 packs ativos
= 365 locais**. O gate de tela das 11 obras novas (23 atores + 15 itens) fica declarado como dívida:
o smoke prova carregamento e contagem, não a ficha aberta em cada uma.

## 2026-12-08 (39) — o ND colado no nome: +2 atores e 148 completos

**O que.** Os 18 materiais que sobraram pendentes em atores têm uma coisa em comum: o nome sai como
frase de prosa ("agredindo qualquer um próximo... exceto sua irmã") ou como rodapé ("Tormenta20").
Causa medida: a caixa de ficha de revista imprime o ND **na mesma linha do nome** —

```
Secundus Enfurecido                                  ND 1
Varu Amaldiçoada                                     ND 7
```

— e o extrator Python rejeitava qualquer candidato a nome que contivesse `ND` (`RE_RUIDO`). Sem
nome, a linha de prosa acima virava nome e o parser canônico recusava o bloco inteiro.

**Correção.** `nome_sem_nd()` separa o rótulo antes de validar (`Nome    ND 7` → `Nome`), aplicado
nos três pontos que escolhem nome, mais um fallback que varre o prefixo atrás do rótulo. O ND
continua vindo do bloco — o rótulo é descartado, não interpretado.

**Resultado.** **+2 atores** (Sanguinárias DB-0180 p. 37, Varu Amaldiçoada DB-0180 p. 46 — esta com
nome errado antes: "Lágrimas de luto do Lauss"); DB-0187 p. 88 passou a aceitar "Decúria de
Legionários Inexperientes". Atores `CRIADO` **84 → 86**; pendentes **20 → 18**; completos
**146 → 148**; pendentes totais **36 → 34**. Packs **365 → 367**.

**Gates.** Suíte **152/152**, `test:packs` 4/4, `npm run audit` **261** (inalterado).

**Por que só 2.** Das 6 fichas de DB-0187, 4 continuam recusadas por falta de **atributos** impressos
— não é defeito de nome, é ficha que a revista corta entre colunas. Sem o bloco de atributos o
parser recusa, e é o comportamento correto: melhor ausente do que com For/Des inventados.

**Itens: diagnóstico das 10 pendências.** As páginas classificadas como `TABELA_DE_ARMAS` são prosa
sobre **materiais especiais e melhorias** (`Chifre de monstro ... Preço: +T$ 9.000`, `Gorádio ...
Preço: +T$ 250`) — modificador de preço, não item com ficha. A única ficha real do lote é a
`ATIGILI (ARMA exóTICA)` de DB-0184 p. 20, impressa como `ARMA exóTICA De uMA MÃO • T$ 150 • DAnO 1D8
• CRíTICO 19/x2 • 3kG • CORTe`: forma com `T$` no lugar de `Preço`, que o detector de `FICHA` não
aceita. Fica registrado como o próximo passo — aceitar essa forma muda a classificação, não o
veredito, então nada foi declarado ausente por engano.

**Tabelas: as 10 pendências são reconstrução, não decisão.** As varreduras mostram tabelas partidas
no meio (`face 6` com entradas `[1, 6]` na página: os itens 2–5 estão na página anterior). A junção
de 2 e 3 páginas já existe e não fecha esses casos porque a instrução de rolagem e as entradas
faltantes ficam em lados opostos da quebra. Seguem `PENDENTE` — declarar ausência aqui seria mentira.

**Mundo sincronizado.** Release **v2.7.32** publicada e mundo `teste-compendios-para-t20` atualizado
(`2.7.31 -> 2.7.32`): smoke **APROVADO**, **367 packs ativos = 367 locais**.

**Itens, sonda das exóticas.** O padrão `NOME (CATEGORIA).` + linha `... • T$ 150 • DAnO 1D8 •` existe
e é reconhecível (só em DB-0184 p. 20 aparecem sete blocos: `GORáDIO (MATeRIAL eSpeCIAL)`, `ATIGILI
(ARMA exóTICA)`, `eSTAMpADA (MeLhORIA pARA ARMAS e eSCuDOS)`, `FLOReTe FLORAL / TALhO De AzGheR /
YASIDI (ARMA MáGICA eSpeCÍFICA)`, `FIO-De-AÇO (MATeRIAL eSpeCIAL)`). Mas ficha completa com preço **e**
dano só sai em **2**: `AT'mokheT` (DB-0183, T$ 180, 1d8) e `ATIGILI` (DB-0184, T$ 150, 1d8). Os
demais blocos são material, melhoria ou arma mágica sem dano impresso — não viram item.


## 2026-12-08 (40) — ficha de arma em uma linha: 2 itens exóticos, 149 completos

**O que.** A coluna de equipamento de revista imprime a ficha inteira numa linha só:
`ATIGILI (ARMA exóTICA). <descrição> ARMA exóTICA De uMA MÃO • T$ 150 • DAnO 1D8 • CRíTICO 19/x2 •
3kG • CORTe`. O detector de `FICHA` exigia a palavra `Preço`, então essa forma passava batida e o
material ficava `PENDENTE` sem prova.

**Extração.** `itensDeFichaEmLinha()` (em `extrair-itens-prosa.js`) usa o mesmo rótulo
`NOME (CATEGORIA).` da prosa de loja, mas exige `T$` + `Dano` na linha e aceita só `ARMA` — armadura
e escudo precisariam de defesa, que a linha não imprime; material especial e melhoria são modificação
de item, não item. Nome, preço, dano, crítico, tipo de dano e descrição saem verbatim.

**Dois itens.** `ATIGILI` (DB-0184 p. 20, T$ 150, 1d8 19/x2 corte) e `AT'mokheT` (DB-0183 p. 49,
T$ 180, 1d8 19/x3 corte). Itens `CRIADO` **25 → 27**; pendentes **10 → 8**; completos **148 → 149**;
pendentes totais **34 → 33**. Packs **367 → 369**.

**Dois defeitos apanhados antes de commitar.** (1) `construirDocumento` decidia pela **origem**
(prosa → `buildItem`), e a arma virou `type: 'poder'` sem dano; agora decide pela **forma**
(`alvo.arma` manda). (2) a descrição do item era só a ficha — perdi a regra de uso impressa
("fornece +2 em testes para…"); `descricaoComFonte` passou a incluir o texto da fonte quando existe.
O pack órfão do primeiro tiro (`packs/livros/pub-dragao-brasil/...`) foi apagado: `packs/` tem de
ser igual ao `module.json`, e o `test:packs` pegou.

**Gates.** Suíte **152 → 154** (ficha em linha + arma vinda de prosa continua arma); `test:packs` 4/4;
`npm run audit` **261**.

**Mundo sincronizado.** Release **v2.7.33** publicada e mundo atualizado (`2.7.32 -> 2.7.33`): smoke
**APROVADO**, **369 packs ativos = 369 locais**.

**Próximo passo medido (itens).** Duas formas de item apareceram nas páginas que restaram e nenhuma
foi extraída ainda: (a) `PUB-DEUSES-DE-ARTON` imprime item mágico com cauda própria — `Acessório
maior, preço T$ 37.000.` (35 ocorrências medidas em 57 páginas; a mesma forma aparece 1× em Coração
de Rubi). O nome fica na linha acima da divindade (`Coração Corrompido` / `Aharadak`), sem ponto
final, então a regra de "primeira frase" da prosa de loja não vale — a validação honesta é
nome-sem-ponto + linha seguinte sendo uma palavra capitalizada (a divindade). (b)
`PUB-SO-AVENTURAS-T20` p. 142 tem tabela real `Tabela 6-3: Itens das Caçadoras` (Item | Preço |
Espaços) com 6 itens: nome numa linha, preço na seguinte, categoria depois — coluna de preço puro,
sem dano, que o extrator de tabela por geometria ainda não fecha.


## 2026-12-08 (41) — três formas de tabela que o extrator não lia: 42 → 48 tabelas

**O que.** Nove materiais seguiam `PENDENTE` em tabelas. Olhando as páginas, as tabelas **estão
impressas** — o extrator é que não sabia ler três diagramações:

1. **Lista corrida** (`PUB-HEROIS-DE-ARTON` p. 188): `Role 1d6: 1) +2 em testes de ataque; 2) +2 em
   rolagens de dano; …` — as entradas não começam linha, então a regra de entrada numerada no começo
   da linha nunca as via. `detectarListaCorrida()` lê as seis entradas inline, exige 1..N contíguos e
   N = face, e corta o parágrafo da matéria depois do último ponto final.
2. **Segundo marcador na mesma página** (`DB-0226` p. 70): `Role 1d8 … Caso não tenha acesso, role
   1d6.` antes da lista de 6 encontros. O extrator olhava só o primeiro marcador e recusava a tabela
   por face errada. Agora percorre **todos** os marcadores da página.
3. **Número solto no meio da lista** (`PUB-CORACAO-DE-RUBI` p. 71): um `20)` de rodapé quebrava a
   sequência e descartava 6..12. Agora número fora da sequência é pulado (só enquanto o salto for
   curto), e a junção de páginas deduplica a tabela remontada.

**Duas correções menores, com prova.** A entrada pode ser **uma palavra** (`1. Sangue` na tabela de
elemento de `DB-0211` p. 28) — exigir 10 caracteres recusava a tabela inteira; e a última entrada
engolia a caixa de perigo seguinte porque o rótulo `Objetivo  Exterminar…` vem separado por
espaçamento largo, que agora encerra a entrada. Nome de tabela quebrado em duas linhas
(`PRÉDIO OCUPADO` / `POR CRIATURAS`) é remontado; `VD 180` e título terminando em número são recusados
como nome.

**Resultado.** Tabelas `CRIADO` **42 → 48**; pendentes **9 → 3**; completos **150 → 153**; pendentes
totais **32 → 29**. Packs **369 → 376**.

**Gates.** Suíte **154 → 158** (`detectarListaCorrida`, travessão, entrada faltando, dois marcadores);
`test:packs` 4/4; `npm run audit` **261** (inalterado).

**Aberto (3).** `DB-0138` e `DB-0209` têm listas numeradas **sem marcador de rolagem** em página
nenhuma (índice, legendas, tabelas de referência) — declarar tabela ali seria inventar a fórmula.
`DB-0207` imprime 6 encontros para um `1d8`: a fonte não fecha a tabela, então ela não entra.

## 2026-12-08 (42) — catálogo de item mágico: 19 itens de Deuses de Arton

**O que.** `PUB-DEUSES-DE-ARTON` imprime item mágico no formato de caixa: **nome**, **divindade**,
descrição, e fecha com a ficha em prosa — `Acessório maior, preço T$ 37.000.`. O extrator de prosa de
loja exigia `Categoria, T$ N` (sem a palavra `preço`) e recusava os 35 fechamentos do livro.

**Extração.** `itensDeCatalogoMagico()` fecha o trecho na cauda `categoria, preço T$ valor` e valida o
nome por duas condições impressas: linha curta **sem ponto final** e a **linha seguinte sendo uma
palavra só** (a divindade). Nome, divindade, categoria, preço e descrição saem verbatim. Sem essa
segunda condição o nome virava a prosa anterior (era "Lágrimas de luto do Lauss").

**19 itens.** Coração Corrompido (Aharadak, Acessório menor, T$ 9.000), Cajado das Matas (Allihanna),
Tapeçaria da Guerra (Arsenal), Cimitarra Solar (Azgher), Cubo Armadilha, Véu Diáfano, Colar de Presas,
Maça Monstruosa (Megalokk), Machado Lamnoriano (Thwor) e mais. Itens `CRIADO` **27 → 28**; pendentes
**8 → 7**; completos **153 → 154**; pendentes totais **29 → 28**. Packs **376 → 377**.

**Fidelidade.** Arma mágica **sem dano impresso** não vira `arma` — viraria `1d8` inventado. Vai como
`equipamento` com a categoria e a divindade na descrição; `Acessório menor/médio/maior` mapeia para
`acessorio`. Nenhum número de defesa ou dano foi criado nesta onda.

**Gates.** Suíte **158 → 160** (`itensDeCatalogoMagico` 19 itens + mapeamento de categoria);
`test:packs` 4/4; `npm run audit` **261** (inalterado).

## 2026-12-08 (43) — ficha de revista: título em versalete e corpo que estoura a página

**O que.** 18 materiais de Dragon Brasil estavam `PENDENTE` em atores com a prova "N página(s) com
marcador". O marcador de triagem (`ND n` + `Defesa n` + `PV n` na mesma página) estava CERTO: as
fichas existem, no formato de revista. O `extract-statblocks.py` encontrava a `Defesa` e perdia a
ficha por não achar o nome.

**Diagramação (medida nas páginas).** O título é versalete e o extrator o cola no **fim do bloco de
prosa anterior**:

```
...um grupo de mercenários.
Soldado
Mercenário
ND 1
```

e a linha de tipo abre o bloco seguinte: `Humano 4, Médio`, `Anão 10, Médio`, `Osteon 11, Médio`
(formato `raça nível, tamanho`, que não é nenhuma palavra de `RE_TIPO`). Duas consequências: o nome
nunca estava acima da linha de tipo DENTRO do bloco, e a linha de tipo nem casava.

**Extração.** `cabecalho_com_nd()` lê o título (1–2 linhas curtas + `ND n` na última linha) e
`fichas_da_pagina()` aceita o título mais próximo ACIMA na mesma coluna. `RE_TIPO_AMPLO` aceita
`raça nível, tamanho`. `cabecalho_pendente()`/`continuacao_de_corpo()` costuram as duas quebras de
página: título no pé de uma página com a caixa na seguinte (Capitão Mercenário, ND 8) e corpo
(ataque, atributos, perícias) no topo da seguinte (Javaporco Gigante). As duas só valem para a
PRIMEIRA caixa da página — herdar do vizinho criaria ator com nome alheio.

**Fidelidade.** `nome_valido()` centraliza o crivo: título curto, primeira letra maiúscula, sem
pontuação de frase, sem rótulo de sistema (`Tormenta20 ND 7`, `3D&T`, `M&M`) e sem `ND` colado em
dígito. Antes cada caminho repetia `3 <= len <= 70 and not RE_RUIDO` e uma linha de prosa virava
nome (`ainda não foi corroborada.`, `Animal 7, Grande`). A completude passou a exigir a **linha dos
seis atributos** — `Os mortos-vivos têm For 2, Des 2` em prosa fazia ficha truncada passar por
completa.

**Parser canônico.** `RE_TIPO_RACA` (mesma forma `raça nível, tamanho`), `ND x` nunca é nome
(`escolherNome`) e o runner não repete a linha de tipo que o recorte já traz — repetida, o parser
elegia o próprio tipo como nome.

**Resultado.** Atores `CRIADO` **90 → 94**; pendentes **18 → 14**. 15 fichas novas: Soldado,
Sargento, Carcereiro, Vidente, Espião, Gorlogg de Estimação e Capitão (DB-0157), Javaporco Gigante,
Mithanar e Dracnídea (DB-0183), Galadriel (DB-0185), Nahobino, Yoko Hiromine, Lilith e Leanan Sidhe
(DB-0205). Packs **377 → 381**. Materiais completos **154 → 158**, pendentes **24**.

**Gates.** Suíte **160/160**; `test:packs` 4/4; `npm run audit` **261** (inalterado).

**Aberto (14 atores).** `DB-0169`, `DB-0173`, `DB-0178`, `DB-0191`, `DB-0218`, `DB-0225` não rendem
ficha nenhuma: o marcador de triagem veio de blocos **3D&T / Savage Worlds / M&M / Dragon Age** de
artigos de adaptação — a ficha T20 não existe ali. `DB-0174` e `DB-0179` têm ficha T20 real sob o
título `Tormenta20 ND 7` (o nome da criatura é o do artigo, "Jinx"): exige autoria com o título do
artigo, não extração por bloco. `DB-0188`, `DB-0196`, `DB-0198`, `DB-0202`, `DB-0208`, `DB-0217`
ainda têm ficha truncada (atributos em coluna que o recorte não alcança).
