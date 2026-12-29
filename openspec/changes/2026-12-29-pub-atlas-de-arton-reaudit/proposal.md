# Proposal: Re-auditoria `PUB-ATLAS-DE-ARTON`, Gate D25 e `audit:pdf` v2

## Contexto
A re-auditoria exaustiva das 484 páginas de `Tormenta_20_JdA_Atlas_de_Arton.pdf` (`extracao.json.gz`, varrendo `T$`, `CD`, `Efeitos em Jogo`, `Preço: T$`, `treckod`, `tatuagem`, `Benefício.` e páginas com `<80` chars) revelou lacunas reais que os gates D1–D24 e o `audit:pdf` v1 não detectavam.

## Achados corrigidos
1. **3 alimentos ausentes em `pub-atlas-art-consumiveis`** (`1 → 4`): *Assado Deheoni* (T$ 10, p. 464), *Buquê de Thantalla* (T$ 150, p. 464) e *Treckod* (T$ 50, p. 254).
2. **Preço corrigido de *Macarrão de Caravana***: `T$ 2 → T$ 5` (p. 464) + texto de efeito mecânico completo.
3. **ActiveEffect ausente em *Tatuagem Mística (Resistência a Magia +2)*** (`changes: [] → system.tracos.resistencias.magia.bonus = 2`).
4. **7 Origens Regionais sem ActiveEffects canônicos (`tormenta20 1.5.015`)**: *Bandoleiro da Fortaleza* (`medo +5`), *Cativo das Fadas* (`magia +2`, `pv @nivel`), *Guardião Glacial* (`frio +5`), *Insurgente Tapistano* (`pv 2 + @nivel`), *Querido Filho* (`frio +5`, `trevas +5`), *Recruta da Fênix* (`pv @nivel`, `fogo +5`) e *Turista da Academia* (`magia +2`).
5. **Diários atualizados**: links `@UUID` para *Assado Deheoni*, *Buquê de Thantalla* (Cap. 5) e *Treckod* (Cap. 2 — Sckharshantallas).

## Evolução de SDD, Pipeline e Gates
- **Fonte única `scripts/lib/d25-origin-rules.js` (Gate D25 / Regra 41)** compartilhada entre `v3-pack-writer.js` e `validate-spec-conformance.js`.
- **`scripts/audit-pdf-completeness.js` v2**: adiciona `PUB-ATLAS-DE-ARTON` ao `slugMap` explícito e varre quadros fora do apêndice (`Efeitos em Jogo`, `Em termos de jogo`, `Preço: T$`, `teste estendido`, `perigo complexo`) e páginas `<80` chars.
- **OpenSpec**: Regra 40 atualizada, Regra 41 adicionada, specs `publicacoes-t20-valido` e `audit-validation-remediation-loop` atualizadas com cenários BDD.
