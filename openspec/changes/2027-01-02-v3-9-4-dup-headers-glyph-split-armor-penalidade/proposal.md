# Proposal: v3.9.4 — Cabeçalhos-Sombra Genéricos, Split de Glifos `. e ` & Penalidade de Armadura Negativa

## Why
A varredura 100% ao vivo da `v3.9.3` no Foundry VTT e a re-auditoria de PDFs/LevelDB expuseram quatro lacunas estruturais:
1. `2` cabeçalhos-sombra duplicados residuais em `PUB-BESTIARIO-DE-ARTON` (`Saqueador Pugilista`, `Vestígio da Encruzilhada`).
2. `19` habilidades secundárias fundidas no Bestiário devido a glifo PDF `. e [A-Z]` (`Catóblepa :: Olhar Letal`, `Vestígio da Encruzilhada :: Vislumbrar as Ramificações`), pontuação em título (`Anão Brigão :: Parô, Paró!`) e minúscula em `Hipogrifo de Nimb :: Sorte dos loucos`.
3. `13` armaduras/escudos (`11` em `PUB-HEROIS-DE-ARTON` + `2` em `PUB-DEUSES-DE-ARTON`) com `system.armadura.penalidade > 0`, divergindo da convenção negativa (`<= 0`) do *Livro Básico* / `tormenta20 1.5.015`.
4. Ausência de contadores em `audit:pdf` para glifos `. e `, cabeçalhos-sombra duplicados e ações fundidas em poderes embutidos.

## What Changes
- **Gate D31 (`scripts/lib/d29-universal-schema-rules.js`):** detector genérico de cabeçalho-sombra duplicado (2–3 palavras repetidas).
- **Gate D29 (`scripts/lib/d29-universal-schema-rules.js`):** bloqueio de `system.armadura.penalidade > 0` em `Item:equipamento` standalone.
- **Parser (`scripts/bestiario-de-arton/parse-bestiario-utils.js`):** remoção de glifo `. e (?=[A-ZÀ-Ú])` e suporte a `+[,!]?` em títulos de habilidades (sem usar `*`, prevenindo truncamentos como `O Hipogrifo de`).
- **`verified-fixes.json` (`128 → 130` chaves):** lores limpas para `Saqueador Pugilista` e `Vestígio da Encruzilhada`, mais `Sorte dos Loucos` em `Hipogrifo de Nimb`.
- **Builders:** `penalidade: penalidade > 0 ? -penalidade : penalidade` em `scripts/herois-de-arton/helpers.js` e `-4` em `Armadura do Julgamento` / `Armadura de Arsenal` (`scripts/deuses-de-arton/`).
- **`audit:pdf` v6 (`scripts/audit-pdf-completeness.js`):** contadores `dupShadowHeaders`, `dotEGlyphs` e `fusedPowerActions`.
- **OpenSpec:** Regra 55 em `openspec/config.yaml` e atualização dos specs `actors-specification`, `items-specification` e `audit-validation-remediation-loop`.
