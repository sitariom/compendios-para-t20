# Tasks: Gate de Biografia por Tela no Harness Playwright

## Fase 0 — Medição (concluída)

- [x] 0.1 Confirmar o furo: `grep -c "biograph\|blockquote\|800000\|006400"` em `scripts/validate-foundry-playwright.js` → **0**.
- [x] 0.2 Confirmar o efeito: `report.json` `APROVADO` grava `playwright_status` e promove a `PUBLICADO` (`validate-foundry-playwright.js:695-696`).
- [x] 0.3 Mapear o ponto de extensão: `validateMaterialInPage` (`:550`) renderiza com `doc.sheet.render(true)` e fotografa a aba padrão.

## Fase 1 — Implementação do check de biografia

- [x] 1.1 `inspectBiographyTab(page, uuid)`: renderiza, ativa a aba de biografia em cascata (`[data-tab]` → texto → reconsulta), lê os `blockquote`, colhe `border-left` computado, texto, corpo e assinatura.
- [x] 1.2 `evaluateBiographyContract`: contagem == 2, cores `rgb(128,0,0)`/`rgb(0,100,0)` na ordem, assinatura 1 == `actor.name`, assinatura 2 == `Grunk Ferroforja, Goblin Escriba`, reporte ≥ 80 caracteres.
- [x] 1.3 Falha explícita com motivo (`aba de biografia inacessível`, `border-left divergente`, `reporte assinado ...`, `menos de 80 caracteres`).
- [x] 1.4 Integrado em `validateMaterialInPage` para amostras de `Actor`, propagando para `ok` da amostra e para `allOk`.
- [x] 1.5 Screenshot dedicado `<Tipo>_<id>_biografia.png`, com reposição da aba original antes do screenshot padrão.
- [x] 1.6 Relatório: campo `biography` por amostra e `biography_summary` agregado (verificados/aprovados/reprovados/falhas).
- [x] 1.7 Verificação de `Fonte:` na aba (feita na integração, junto do contrato).

## Fase 2 — Guarda de pré-voo do mundo alvo (nascida da investigação)

- [x] 2.1 `fetchServerStatus(url)`: lê `<origin>/api/status` com `https`/`http` nativos.
- [x] 2.2 `evaluateWorldGuard(status, { expectedWorld, allowMismatch })`: regra pura, falha fechada.
- [x] 2.3 `assertTargetWorld` chamado **antes** de abrir navegador; aborta sem gravar evidência e sem promover material.
- [x] 2.4 CLI `--allow-world-mismatch` como único override consciente.
- [x] 2.5 Descartar `fetch`/undici: no Windows o processo **abortava com assertiva do libuv** e saía 127 em vez de 1. Trocado por `https` nativo; exit agora é 1.
- [x] 2.6 Prova real: com `FOUNDRY_URL` de produção servindo `aventuras-casuais`, o gate recusa e **não** abre navegador.

## Fase 3 — Teste sem servidor

- [x] 3.1 Regras puras exportadas (`evaluateBiographyContract`, `evaluateWorldGuard`, `normalizarCor`, `normalizarAssinatura`).
- [x] 3.2 `scripts/test-playwright-biography.js` com `node --test`: **14 casos**, cobrindo contrato válido, cor trocada, assinatura variante, fala de terceiro, aba inacessível, contagem 3, reporte curto, normalização de cor/assinatura e as 5 decisões da guarda.
- [x] 3.3 `npm run test:playwright-biography` no `package.json`. Resultado: **14/14**.
- [x] 3.4 `--plan-only` continua funcionando sem servidor (DB-0210 → 5 amostras, 2 atores).

## Fase 4 — Validação ao vivo (via tela) — CONCLUÍDA em 2026-12-04

- [x] 4.1 `npm run validate:playwright:smoke` no mundo `teste-compendios-para-t20`: **APROVADO** — Foundry 13.351, tormenta20 1.5.015, módulo **2.7.0**, **136 packs ativos = 136 locais**.
- [x] 4.2 `--material DB-0210 --no-update`: **APROVADO** (5 amostras, 2 atores com biografia 2/2). Evidência: `Actor_fld210Capanga001_biografia.png` mostrando o bloco `#800000` assinado `— Capanga`, o `#006400` assinado `— Grunk Ferroforja, Goblin Escriba`, parágrafo Arial e `Fonte: Dragão Brasil #210, p. 68`.
- [x] 4.3 `PUB-VOZ-DAS-MARES` **APROVADO** (23 amostras, 9 atores 9/9) · `PUB-FAQ-123` **APROVADO** (2) · `PUB-ENCARTES-MUNDOS-DOS-DEUSES` **APROVADO** (2).
- [x] 4.4 `DB-0211` **APROVADO** (16 amostras, 8 atores 8/8) · `DB-0233` **APROVADO** (13 amostras, 4 atores 4/4).
- [x] 4.5 Tarefa 4.5 do change de biografias fechada com a evidência de 4.2.
- [x] 4.6 `catalogo-runner --material DB-0211 --blind-audit`: **9/9 validados**, 0 bloqueados, 0 escalonados.

**Resultado agregado do catálogo:** 22 → **28** materiais em `PUBLICADO/APROVADO`; fila de `VALIDADO`/`EM_AUDITORIA_CEGA` **zerada**. 23 biografias verificadas na tela, 0 reprovadas.

## Fase 5 — Loop de auditoria (local, sem servidor)
- [x] 5.1 `npm run ci:quality` completo — **exit 0**: `avrl` + `validate:all` (26 passos).
- [x] 5.2 `validate:all` com 0 erro em todos os validadores: audit 100%, fidelity, 5 validadores de publicação, 13 de Fulgör, DB-210 (82/0), DB-211 (289/0), DB-231 (909/0), DB-232 (1203/0), DB-233 (242/0), conformance (545/0).
- [ ] 5.3 `npm run audit:churn` para separar churn de conteúdo e higienizar a árvore.

## Fase 6 — Fechamento

- [ ] 6.1 `openspec validate --all --strict` sem warning.
- [ ] 6.2 `CHANGELOG.md` e nota em `docs/memory/`.
- [ ] 6.3 Persistir decisão em Engram/Hindsight e foco em Mnemosyne.

## Fase 7 — Correções descobertas na execução ao vivo (2026-12-04)

- [x] 7.1 `page.waitForFunction(fn, { timeout })` passava as opções como **arg**: o timeout real era o default de 30 s e o mundo (136 packs) estourava. Corrigido para `waitForFunction(fn, null, { timeout: 180000 })` nas 2 ocorrências.
- [x] 7.2 A aba de biografia **não existe com esse nome** neste sistema: as abas reais são `statblock`, `ficha`, `journal`, `efeitos`. O seletor por nome nunca casava; e `querySelectorAll` achava blockquotes de abas ocultas. Corrigido: a coleta exige elemento **visível** (`getBoundingClientRect`) e percorre as abas até achar a que mostra a biografia — na prática, `journal`.
- [x] 7.3 `hazard` não tem biografia de `npc`: a `Sala de Mangue (Perigo Complexo ND 1)` reprovava por "elemento da ficha indisponível". Alinhado ao gate Node (`checkBiography` ignora `type !== 'npc'`): o check de tela registra `nao_aplicavel` em vez de falhar.
- [x] 7.4 `rollOk: false` não dizia **por quê**. Adicionado `rollErro` por amostra e o timeout da rolagem subiu de 4 s para 8 s.
- [x] 7.5 Verificação decisiva de mundo movida para **depois** do join (`assertJoinedWorld`), lendo `game.world.id`: o pré-voo sozinho recusaria um fluxo que legitimamente troca de mundo.
