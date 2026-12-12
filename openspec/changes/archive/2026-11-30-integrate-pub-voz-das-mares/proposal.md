# Proposal: Integração & Revalidação Canônica de A Voz das Marés (`PUB-VOZ-DAS-MARES`)

## Why
`Tormenta_20_JdA_A_Voz_das_Mares.pdf` (Kit Introdutório de Tormenta20, 20 páginas) é a 1ª publicação de `T20_valido`. Seus 8 atores pré-existentes em `Ameacas_T20` (`LEGADO-VOZ-DAS-MARES`) apresentam placeholders (`mystery-man.svg`), ícones `icons/svg/*` não verificados, 29/34 perícias e equipamentos ausentes (como *balas x10* e *Símbolo Sagrado de Oceano*), além da ausência do perigo complexo *Sala de Mangue*, itens/tesouros da aventura, diário, tabelas e macro interativa.

## What Changes
- Baixar 8 tokens PNG RGBA transparentes de 2-Minute Tabletop em `assets/tokens/` para os 8 atores existentes.
- Revalidar os 8 atores preservando seus `_id`s canônicos (34/34 perícias com `nobr` em `int`, `defesa.base = value - des`, equipamentos instanciados com `equipado: false`, subitens com ícones de `valid-system-icons.json`, `BaseEffect`) e criar o perigo complexo `Sala de Mangue (ND 1)`.
- Criar os packs hierárquicos segregados `packs/publicacoes/a-voz-das-mares/pub-voz-mares-*` (`ameacas`, `armas`, `equipamentos`, `consumiveis`, `tesouros`, `diarios`, `tabelas`, `macros`), registrar em `module.json` (`Livros & Aventuras (T20 JdA)` → `A Voz das Marés`), remover as cópias antigas de `Ameacas_T20` via `legacy-revalidator.js` e reescrever eventuais `@UUID`s.
- Adicionar `validate-pub-voz-mares-compliance.js`, registrar `validate:pub:voz-mares` em `package.json` (`validate:all`) e certificar 100% PDF traceability + blind audit DataModel v13/v14.
