# Tasks: Resistência de Magia Canônica e Citações Ancoradas na Fonte

## 1. Resistência de magia e CD

- [x] 1.1 Remover a inferência de `pericia`/`atributo` a partir do texto da resistência em `buildSpellItem` (`scripts/create-entry.js`).
- [x] 1.2 Aplicar default canônico de atributo de conjuração por tradição (`arc`→`int`, `div`→`sab`).
- [x] 1.3 Fazer `makeSpell` falhar quando `description`/`resistencia` citarem `CD <n>` (`scripts/inject-pub-ghanor-so-aventuras.js`).
- [x] 1.4 Transcrever os 8 bullets de magia verbatim do PDF (`scripts/data/ghanor-magias-verbatim.json`).
- [x] 1.5 Gate C2: exigir `attributes.cd >= CD declarada` quando o PDF traz a linha `Magias ... (CD nn`; não opinar sem ela (a CD da ficha cobre habilidades do statblock).

## 2. Citações ancoradas na fonte

- [x] 2.1 Tornar `observadorAutor`/`citacaoAutor` parâmetros obrigatórios de `buildCanonicalBiography` (sem persona default).
- [x] 2.2 Extrair citações verbatim dos 22 NPCs de Ghanor (`scripts/data/ghanor-biografias.json`) com página da citação e página do verbete.
- [x] 2.3 Reancorar as citações no texto do PDF (script de snap) para garantir 100% verbatim.
- [x] 2.4 Criar `scripts/normalize-biographies-from-pdf.js` (`npm run biography:normalize`) e aplicar em `PUB-VOZ-DAS-MARES` e `PUB-COLECAO-ARTON-ENCARTES`.
- [x] 2.5 Remover a persona “Grunk Ferroforja” das publicações onde ela não existe.

## 3. Gates

- [x] 3.1 Gate A2: `resistencia.pericia` vazia, `atributo` de conjuração, `txt`/descrição sem CD, `txt` igual ao índice canônico quando existir.
- [x] 3.2 Gate B2: corpo das blockquotes verbatim no PDF e autoria com lastro no material.
- [x] 3.3 Gate C2: `attributes.cd` confrontada com o PDF (0 quando ausente).
- [x] 3.4 Endurecer `validate-pub-ghanor-so-aventuras-compliance.js` com os mesmos invariantes (476 checagens).
- [x] 3.5 `npm run validate:conformance` verde nas 5 publicações (647 checagens, 0 erros).

## 4. Documentação e dados

- [x] 4.1 Delta em `openspec/specs/items-specification`, `actors-specification` e `audit-validation-remediation-loop`.
- [x] 4.2 `CHANGELOG.md` com a versão 2.4.3.
- [x] 4.3 Catálogo: `validacao.md` e `pendencias.md` de `PUB-GHANOR-SO-AVENTURAS` atualizados.
- [x] 4.4 Release `v2.4.3` (commit, PR, tag, validação Playwright) — PRs #45/#46 mergeados, tag `v2.4.3` publicada (local e `origin`), Playwright ao vivo APROVADO (32 amostras).
