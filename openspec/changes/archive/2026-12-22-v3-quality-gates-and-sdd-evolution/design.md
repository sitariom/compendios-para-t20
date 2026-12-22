# Design: Arquitetura de Qualidade v3.x (Zero Regressão para os 180 PDFs Restantes)

## Decisões Técnicas
1. **Separação de Contrato `chatFlavor` (Standalone vs Embutido em NPC)**:
   - Itens standalone de regra (`packs/*-poderes`, `packs/*-magias`, exceto quando houver citação explícita no PDF) mantêm `chatFlavor` vazio — zero lore inventado em regras de jogador.
   - Subdocumentos de combate/habilidade embutidos em NPC (`!actors.items!`, tipos `arma`, `poder`, `magia`) exigem fala ou onomatopeia em `<blockquote>` + ação narrativa limpa (proibindo eco do nome do item e `</p>. `).
2. **Prevenção em Três Camadas (Fail-Fast)**:
   - **Camada 1 — Autoria/Build (`scripts/lib/v3-pack-writer.js`)**: `requireImmersiveFlavor` e `requireFullJournalLinks` ativos por padrão (`!== false`), `_id` sempre determinístico (`detId()`), ND fracionário, perícia de ataque `treinado: true`.
   - **Camada 2 — Auditoria Estrutural & Conformidade (`scripts/audit.js`, `scripts/validate-spec-conformance.js`)**: Gates D1 (ND fracionário), D2 (perícia de ataque treinada), D3 (`chatFlavor` de NPC), D4 (biografia imersiva `>= 180` chars) e D5 (integridade local de todos `@UUID[Compendium.compendios-para-t20.*]` em diários não-legado).
   - **Camada 3 — Testes & Live Foundry (`npm run test:v3`, `npm run ci:v3`, Playwright)**: suítes `node --test` rápidas + smoke/verificação ao vivo de `fromUuid()` e deltas de `ActiveEffect`.
3. **Segurança LevelDB Read-Only**:
   - Nenhum script de auditoria ou leitura abre `ClassicLevel` diretamente em `packs/`; sempre copia para `os.tmpdir()` filtrando `LOCK`.
4. **Comportamento Real Tormenta20 v1.5.015 para Armaduras/Escudos em NPC**:
   - Equipar armadura/escudo sem `ActiveEffect` em `type: "npc"` não altera Defesa/PDA automaticamente (`12 → 12`, `pda: 0`). Itens standalone de armadura/escudo e melhorias numéricas devem sempre carregar `BaseEffect` em `!items.effects!`.
