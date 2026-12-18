# Design: Supplement Spells, Prose Hygiene, and ActiveEffect Enrichment

## Architecture Decisions
1. **Separar índice base (200) de overlay suplementar (`tormenta20-supplement-spells.json`)**:
   - `scripts/spell-library.js` preserva `isCanonicalSpell()` / índice principal dos 200 YAMLs do sistema Foundry, e adiciona um índice suplementar gerado a partir de efeitos/rolagens já auditados (como os de `legado-magias-itens`) + registros suplementares, mantendo uma única função de resolução sem duplicação de código.
2. **Parser de títulos multilinha sem índice prévio (`extrairTituloSuplemento`)**:
   - Quando `aceitarSuplemento = true`, títulos de 1 a 3 linhas são montados recuando linhas curtas (`<= 45` chars) que não sejam cabeçalhos de seção (`Nova Magia:`, `Novas magias Arcanas`, etc.) e parando imediatamente após qualquer linha que termine com pontuação sentencial (`.`, `!`, `?`, `;`, `:`) ou citação de círculo (`Requer \d`).
3. **Resiliência em `lerCampos` e OCR**:
   - Aumentar janela de leitura de cabeçalho de campos de 3 para 6 linhas (`PUB-GHANOR-RPG` p. 155) e aceitar espaço opcional dentro de `Dura\s*ç[ãa]o` (`DB-0233` p. 33).
4. **Aprimoramentos estruturados (`+X PM:`)**:
   - `extrairAprimoramentos(descricao)` converte blocos `+N PM:` / `Truque:` da descrição verbatim para `system.aprimoramentos` (conforme `items-specification` e `MAGIA FOUNDRY VTT JSON CREATOR.md`), gerando também `ActiveEffects` canônicos `BaseEffect`/`onuse` quando há bônus numéricos inequívocos (sem inventar números).
5. **Regras de `avrl-runner.js` e `varrer-itens.js`**:
   - Filtrar pontuação editorial em `nomeDeItemValido`.
   - Ampliar extrator determinístico de `BaseEffect` em `hookValidateAndRemediateItem` para bônus inequívocos em atributos, resistências, perícias e RD.
