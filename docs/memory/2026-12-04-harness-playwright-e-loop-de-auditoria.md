# Harness Playwright e Loop de Auditoria — 2026-12-04

> Complemento de `2026-12-04-restauracao-contexto-e-diagnostico.md`. Registra a correção do
> harness de validação visual, o resultado do loop de auditoria completo e o bloqueio encontrado
> na validação ao vivo.
>
> Change SDD: `2026-12-04-playwright-biography-ui-gate`.

---

## 1. O defeito que motivou a correção

O harness `scripts/validate-foundry-playwright.js` é o único caminho para exercitar o módulo num
mundo Foundry real, e ele decide a promoção a `PUBLICADO` (`validate-playwright.js:695-696`).
Duas falhas medidas:

**1.1 · Ele nunca olhava a biografia.**

```
grep -c "biograph\|blockquote\|800000\|006400" scripts/validate-foundry-playwright.js  →  0
```

Renderizava a ficha, media imagens quebradas, rolava iniciativa, alternava `ActiveEffect` e
fotografava a **aba padrão**. Um `APROVADO` provava que a ficha abre — não que o contrato de
duas vozes chega à tela. A tarefa 4.5 do change de biografias pedia exatamente essa evidência e
**não podia** ser cumprida pelo script.

**1.2 · Ele entrava em qualquer mundo que o servidor estivesse servindo.**

Sem guarda de alvo, `FOUNDRY_URL` decide onde a validação acontece — e `--update-module` vem
**ligado por padrão** (`FOUNDRY_AUTO_UPDATE ?? 'true'`).

---

## 2. O bloqueio encontrado (e por que nada foi validado ao vivo)

Sondagem do alvo configurado, sem escrever nada:

```json
GET https://lipesrpg.com.br/api/status
{"active":true,"version":"13.351","world":"aventuras-casuais",
 "system":"tormenta20","systemVersion":"1.5.015","users":0}
```

| Configuração | Valor |
|---|---|
| `FOUNDRY_URL` | definida (aponta para `lipesrpg.com.br`) |
| `FOUNDRY_WORLD` | `teste-compendios-para-t20` |
| `FOUNDRY_USER` | `Gamemaster` |
| `FOUNDRY_ADMIN_PASSWORD` | definida |
| Mundo **realmente ativo** | **`aventuras-casuais`** — título *"Arena de Al-Gazara"* |

A tela `/join` desse mundo oferece: `Felipe`, `Gabriel`, `Gley`, `Higor`, `Lise`, `Luca`,
`Rafael` — **não existe `Gamemaster`**. É um mundo de campanha ao vivo, não o mundo de teste.

Consequência: rodar o harness ali seria validar contra o alvo errado, gravar `APROVADO` de um
mundo que não é o de teste e — com `--update-module` no default — **atualizar o módulo num mundo
de campanha em uso**. **Nada disso foi executado.** A validação ao vivo segue pendente até
existir um mundo de teste ativo.

---

## 3. Correções aplicadas

### 3.1 · Gate de biografia por DOM renderizado

Novo `inspectBiographyTab(page, uuid)` abre a ficha, ativa a aba de biografia em cascata
(`[data-tab]` que casa `/biograf|biograph|bio/i` → botão por texto → reconsulta), e colhe do DOM:
`border-left` **computado**, texto, corpo e assinatura (último `span`, com fallback para a última
linha).

Novo `evaluateBiographyContract({ actorName, blocks })` — regra **pura**, testável sem servidor:

| Verificação | Regra |
|---|---|
| contagem | exatamente 2 `blockquote` |
| ordem e cor | 1º `rgb(128, 0, 0)`, 2º `rgb(0, 100, 0)` |
| assinatura 1 | igual ao `actor.name` do documento |
| assinatura 2 | `Grunk Ferroforja, Goblin Escriba` |
| corpo do reporte | ≥ 80 caracteres |
| rodapé | `Fonte:` presente na aba |

A falha propaga para `ok` da amostra, para `allOk` e portanto para o status — um material com
biografia fora do contrato **não é promovido**.

Evidência dupla por ator: `<Tipo>_<id>.png` (aba padrão, comportamento preservado) e
`<Tipo>_<id>_biografia.png`, com reposição da aba original antes do screenshot padrão.

### 3.2 · Guarda de pré-voo do mundo alvo

`fetchServerStatus(url)` lê `<origin>/api/status`; `evaluateWorldGuard` decide:

| Situação | Decisão |
|---|---|
| mundo ativo ≠ `FOUNDRY_WORLD` | **recusa** |
| mundo ativo = `FOUNDRY_WORLD` | prossegue |
| `active: false` | prossegue (o fluxo inicia o mundo a partir de `/setup`) |
| status ilegível | **recusa** (falha fechada) |
| `--allow-world-mismatch` | prossegue, registrando o override |

Chamada **antes** de abrir navegador: ao recusar, nenhuma evidência é escrita e nenhum material é
promovido ou rebaixado.

### 3.3 · Bug de plataforma encontrado no caminho

A primeira versão usava `fetch`/undici. No Windows o processo **abortava** no shutdown:

```
Assertion failed: !(handle->flags & UV_HANDLE_CLOSING), file src\win\async.c, line 94
EXIT REAL = 127
```

127 não é "falha de validação" — é o processo morrendo. Trocado por `https`/`http` nativos com
guarda de conclusão única. Resultado: **exit 1 limpo**, mensagem clara.

### 3.4 · Prova de que a guarda funciona

```
$ node scripts/validate-foundry-playwright.js --material DB-0210 --no-update
❌ [guarda de mundo] o servidor está servindo o mundo "aventuras-casuais",
   mas FOUNDRY_WORLD pede "teste-compendios-para-t20". Nada foi executado:
   nenhum navegador aberto, nenhuma evidência gravada, nenhum material promovido.
EXIT REAL = 1
```

Evidência de `DB-0210` permaneceu `PLAN_ONLY` — não foi sobrescrita.

### 3.5 · Testes

`npm run test:playwright-biography` → **14/14** (`scripts/test-playwright-biography.js`):
contrato válido, cor trocada, assinatura variante, fala de terceiro, aba inacessível, contagem 3,
reporte curto, normalização de cor (`hex`, `rgb` com e sem espaço) e de assinatura, mais as
5 decisões da guarda de mundo.

Um teste **pegou um bug real**: `normalizarCor('rgb(128,0,0)')` devolvia `rgb(128,0,0)` em vez de
`rgb(128, 0, 0)` — o motor varia o espaçamento. Corrigida a implementação, não o teste.

---

## 4. Loop de auditoria completo — resultado

`npm run ci:quality` (= `avrl` + `validate:all`): **exit 0**.

| Etapa | Resultado |
|---|---|
| `avrl` | **convergência na iteração 1** — 0 erros, 0 correções |
| `audit` | 100% de integridade |
| `validate:fidelity` | 0 erros |
| 5 validadores de publicação | 0 erros |
| 13 validadores Fulgör (21–33) | 0 erros |
| `DB-0210` | **82 / 0** |
| `DB-0211` | **289 / 0** |
| `DB-0231` | **909 / 0** |
| `DB-0232` | **1203 / 0** |
| `DB-0233` | **242 / 0** |
| `validate:conformance` | **545 / 0** (5 publicações, 40 atores) |

Observação mantida do diagnóstico anterior: `validate:all` roda `validate:fullgor33` **duas
vezes** e **não** executa `db227`, `db228`, `db229`, `db230`.

---

## 5. O que falta para concluir

1. **Um mundo de teste ativo** com o módulo **2.7.0 / 136 packs**. Sem ele, as fases de tela
   seguem bloqueadas: `--smoke`, `DB-0210` (fecha a 4.5 do change de biografias), `DB-0211`,
   `DB-0233`, `PUB-VOZ-DAS-MARES`, `PUB-FAQ-123`, `PUB-ENCARTES-MUNDOS-DEUSES`.
2. **Não** apontar `FOUNDRY_URL` para o servidor de campanha: a guarda agora recusa, e o override
   existiria para casos conscientes, não para contornar a falta de um mundo de teste.
3. Depois da validação ao vivo: `openspec archive` dos dois changes, `CHANGELOG`, e a fila de
   materiais.

### Comandos, na ordem, quando houver mundo de teste

```bash
npm run validate:playwright:smoke                 # confere módulo 2.7.0 e 136 packs
node scripts/validate-foundry-playwright.js --material DB-0210 --no-update
node scripts/validate-foundry-playwright.js --material DB-0211 --no-update
node scripts/validate-foundry-playwright.js --material DB-0233 --no-update
node scripts/validate-foundry-playwright.js --material PUB-VOZ-DAS-MARES --no-update
node scripts/validate-foundry-playwright.js --material PUB-FAQ-123 --no-update
node scripts/validate-foundry-playwright.js --material PUB-ENCARTES-MUNDOS-DEUSES --no-update
```

`--no-update` é deliberado em todas: sem ele, `--update-module` instala o módulo no servidor.
Depois de 4.5 validada, a tarefa do change de biografias pode ser fechada.
