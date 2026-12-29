# Tasks: Re-auditoria `PUB-ATLAS-DE-ARTON`, Gate D25 & `audit:pdf` v2

- [x] Re-auditar integralmente as 484 páginas de `PUB-ATLAS-DE-ARTON` (incluindo 40 páginas `<80` chars, menções a `T$`, `CD`, `Efeitos em Jogo`, `Treckod`, `Macarrão`, `Tatuagem` e todas as 66 Origens Regionais).
- [x] Corrigir `items-equipamentos.js` (`Assado Deheoni`, `Buquê de Thantalla`, `Treckod`, preço `Macarrão de Caravana` `T$ 5`, AE `Tatuagem Mística RM +2`).
- [x] Corrigir `items-origens.js` (7 Origens com ActiveEffects canônicos `pv.bonus.total = @nivel` / `2 + @nivel` e `tracos.resistencias.*.bonus`).
- [x] Atualizar links em `journals.js` (Cap. 2 e Cap. 5).
- [x] Criar `scripts/lib/d25-origin-rules.js` e integrar em `v3-pack-writer.js` e `validate-spec-conformance.js` (Gate D25).
- [x] Evoluir `scripts/audit-pdf-completeness.js` (v2: `slugMap`, `gameEffectPages`, `lowTextPages`).
- [x] Adicionar teste unitário do Gate D25 e asserções de alimentos/AEs em `scripts/test-v3-gates.js`.
- [x] Atualizar OpenSpec (`config.yaml` Regras 40–41, `publicacoes-t20-valido/spec.md`, `audit-validation-remediation-loop/spec.md`).
- [x] Reconstruir `PUB-ATLAS-DE-ARTON` (`node scripts/atlas-de-arton/build.js --apply`) e `PUB-LIVRO-BASICO` (corrigidos *Abascanto* e *Enfeite de elmo* capturados pelo Gate D25!).
- [x] Validar com `audit:pdf --strict`, `npm run ci:v3`, `openspec validate --specs`, `codegraph sync`, `qmd update` e salvar memória.
