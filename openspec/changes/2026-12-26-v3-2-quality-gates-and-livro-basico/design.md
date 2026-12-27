# Design: Gates D6–D8 & Evolução SDD v3.2

## Decisões Arquiteturais

### 1. Gate D6 — `ActiveEffect.origin` como UUID Canônico
- **Regra**: Em todo pack não-legado (`!packs/legado/*` e fora dos 6 packs raiz legados):
  - `!items.effects!<itemId>.<effId>` → `doc.origin === "Item.<itemId>"`
  - `!actors.items.effects!<actorId>.<itemId>.<effId>` → `doc.origin === "Actor.<actorId>.Item.<itemId>"`
- **Correção na origem**: já implementada em `scripts/lib/v3-pack-writer.js` (`assignDeterministicSubIds` e loop de itens standalone). Reconstruir `PUB-VOZ-DAS-MARES` e `RT20-025` elimina os únicos 52 resíduos fora de `PUB-LIVRO-BASICO`.
- **Por que não no `audit.js` legado?** O acervo legado (`packs/legado/*`, `Itens_T20`, `Ameacas_T20`) contém milhares de efeitos históricos com `origin: item.name` que não devem ser mutados sem necessidade.

### 2. Gate D7 — Integridade de Aprimoramentos (`onuse`) em Magias
- Aplicado a todo `Item` standalone `type: "magia"` em packs não-legado (e seus subdocumentos `!items.effects!<itemId>.*`).
- Checagens determinísticas (zero falsos positivos):
  1. `onuseEffects.length >= (item.system.aprimoramentos || []).length`
  2. Para cada efeito: `(ef.system?.onuse === true) === (ef.flags?.tormenta20?.onuse === true)`
  3. Para cada `onuse: true`: `flags.tormenta20.custo` deve ser string não-vazia (`"0"` para Truques/toggles)
  4. Em `ef.changes[]`: proibir chaves `system.attibutes.*`, `resistência` (com acento), `duracao === "in"`, `execucao === ""`, e `system.attributes.defesa.bonus === "0"` em `onuse: true`.

### 3. Gate D8 — Taxonomia de Poderes
- Aplicado a todo `Item` standalone `type: "poder"` em packs não-legado.
- `system.tipo` deve pertencer a `VALID_POWER_TYPES` (`ability`, `classe`, `concedido`, `geral`, `origem`, `racial`, `distincao`, `complicacao`).
- Quando `system.tipo === "geral"`, `system.subtipo` deve pertencer a `VALID_GENERAL_POWER_SUBTYPES` (`combate`, `concedido`, `tormenta`, `destino`, `magia`, `distincao`, `origem`, `parceiro`, `geral`).

### 4. Pastas Determinísticas (`!folders!`) e Proteção OneDrive
- O suporte a `folderPath`/`folderResolver` em `v3-pack-writer.js` ganha teste unitário em `scripts/test-v3-gates.js` garantindo estabilidade de IDs e hierarquia `parent -> child`.
- `scripts/test-catalogo-init.js` é adicionado ao `npm run test:v3` em `package.json`.

### 5. Rejeição de `cômodo`/`mobília` no Livro Básico JdA
- Registrado explicitamente em `publicacoes-t20-valido` que *Livro Básico (JdA)* não define regras de bases/domínios/cômodos/mobílias (pertencem a *Heróis de Arton* e *DB #211*), evitando reabertura de falsos gaps em auditorias futuras.
