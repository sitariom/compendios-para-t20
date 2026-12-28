# Compêndios para T20

Módulo de compêndios de alta fidelidade para o sistema **Tormenta20** (`1.5.015`) no **Foundry VTT** (`v12–v14`), construído com pipeline declarativo v3, **OpenSpec (Spec-Driven Development)**, validação automatizada **Gates D1–D21** e testes em interface real via **Playwright**.

- **Versão atual:** `v3.4.3`
- **Total de compêndios:** **108 packs LevelDB** (`43` publicações v3 · `9` revistas · `6` acervo geral · `50` acervo legado) — **9.988 documentos principais** (`56.311` registros LevelDB)
- **Qualidade verificada:** `68.080` checagens de conformidade (`0` erros · `5.985` links `@UUID`) · `41/41` testes unitários/estruturais (`npm run test:v3`) · `14/14` specs OpenSpec válidos

---

## 📦 Publicações Completas (Pipeline Declarativo v3)

| ID | Publicação | Prefixo | Packs | Conteúdo Principal |
|---|---|---|---:|---|
| `PUB-LIVRO-BASICO` | **Tormenta 20 — Livro Básico (JdA)** | `pub-livro-base-*` | 12 | 120 atores/perigos em 36 pastas por ND (paridade `Montaria`/`Familiar` em `Lobo`, `Gorlogg`, `Lobo-das-Cavernas`, `Grifo`, `Cascavel`), 17 raças com `grants`, 14 classes, **1.454 itens** (35 origens separadas, **820 poderes** incl. **60** retroativos de Devoção/Crenças/Obrigações dos 20 Deuses, 198 magias por círculo/escola), 29 tabelas, 4 diários completos (Perícias, Condições, Guia & Índice), 4 macros |
| `PUB-HEROIS-DE-ARTON` | **Tormenta 20 — Heróis de Arton (JdA)** | `pub-herois-art-*` | 13 | 5 NPCs (*Melhor Amigo* com traço `Parceiro Especial`) + 15 modelos `Actor:bases` (6 portes + 9 Domínios), 5 raças, 15 classes (*Treinador* + 14 variantes), **1.781 itens** (`Parceiro: Melhor Amigo`, 36 `Distinção:` × 36 `Marca da Distinção:`, 177 itens `comodo`/`mobilia` incl. 6 Tipos de Base e 105 itens de Domínio, Idades Variadas, 76 Encantos, 22 magias / `58` `onuse`), 44 tabelas, 5 diários, 7 macros |
| `PUB-DEUSES-DE-ARTON` | **Tormenta 20 — Deuses de Arton (JdA)** | `pub-deuses-art-*` | 10 | 76 NPCs (20 Avatares, 6 Aspectos, 10 Abissais, 12 Celestiais, 12 Fadas, 6 Gênios, 10 Gigantes; citações, reportes e CDs fiéis ao PDF) + 3 Perigos Complexos (ND 3/5/17), **794 itens standalone** (**Frade** + `Proteção Sagrada`/`Cólera Divina`, **36 Dogmas Fundamentalistas**, **120 poderes** de Devoção/Crenças/Obrigações/Clero, **36 Indumentárias**, **19 poderes** do subsistema de Deuses Menores, **18 poderes** `Parceiro:`/`Montaria:`/`Familiar:` espelhando as fichas, **22 Heranças Suraggel**, **78 Poderes Concedidos**, **23 `Distinção:` × 23 `Marca da Distinção:`** + **16** *Exegeta do Akzath* + **36** sub-poderes multi-uso, 35 Itens Litúrgicos, **30 artefatos/armas** extraídos de atores, 29 magias / `96` `onuse`), 12 tabelas, 7 diários, 8 macros |
| `PUB-VOZ-DAS-MARES` | **A Voz das Mares** | `pub-voz-mares-*` | 8 | 9 atores com tokens 2MTT, equipamentos, consumíveis, armas, tesouros, diário, 3 tabelas e macro |

Além das publicações v3, o módulo inclui:
- **Revistas (`packs/revistas/`):** `9` packs (`RT20-025`, com 9 atores, itens, diário, tabela e macro).
- **Acervo Geral:** `6` packs base (`Ameacas_T20`, `Itens_T20`, `Macros_T20`, `Tabelas_T20`, `Diarios_T20`, `Playlist_T20`).
- **Acervo Legado Organizado (`packs/legado/`):** `50` packs preservados por fonte (*Ameaças de Arton*, *Coração de Rubi*, *Guerra Artoniana*, *Dragão Brasil*, *Fim dos Tempos*, *Ghanor*, *Só Aventuras*, etc.).

---

## 🛠️ Instalação no Foundry VTT

No Foundry VTT, abra **Add-on Modules → Install Module** e cole a **Manifest URL**:

```
https://github.com/sitariom/compendios-para-t20/releases/latest/download/module.json
```

### Compatibilidade
- **Foundry VTT:** `v12` (mínimo) · `v13.351` (testado ao vivo via Playwright) · `v14` (verificado/máximo no manifesto)
- **Sistema:** `tormenta20` (`1.5.015`)

---

## 🏗️ Arquitetura & Garantia de Qualidade

O projeto segue **OpenSpec Spec-Driven Development (SDD)** (`openspec/config.yaml`, Regras 1–34) e uma suíte automatizada de **21 Quality Gates (`D1–D21`)**:

- **Pipeline declarativo v3:** `scripts/lib/v3-pack-writer.js` com IDs determinísticos (`detId`), pastas `!folders!` limitadas a **profundidade ≤ 3** (`CONST.FOLDER_MAX_DEPTH = 3`), tokens **2-Minute Tabletop** obrigatórios (`assets/tokens/`), zero `icons/svg/*` em itens v3 e travas fail-fast.
- **Regras de `ActiveEffects` (`tormenta20 1.5.015`):**
  - Atributos: `system.atributos.<atr>.bonus` (nunca `.value`).
  - Pools PV/PM: `system.attributes.(pv|pm).bonus.total` (nunca `.bonus` nu).
  - Itens de base/domínio (`comodo`/`mobilia`): `transfer: false` e `preco: 0` + `Não Ocupa Limite` para Tipos de Base.
- **Separação canônica & granularidade:** `Origem:` × poder exclusivo, `Distinção:` (0 efeitos + `@UUID`) × `Marca da Distinção:` independente, `Condição` × `Doença`, poderes multi-uso de Distinção desdobrados em itens arrastáveis independentes, artefatos/armas nomeados de atores extraídos como itens standalone e paridade bidirecional **Parceiro / Montaria / Familiar** (ficha ↔ poder independente).
- **Segurança LevelDB:** leituras sempre via `withReadOnlyPack()` (cópia em `os.tmpdir()` — Regra 13), nunca rotacionando arquivos em `packs/`.
- **Gates D1–D21 (`scripts/validate-spec-conformance.js`):** ND fracionário, perícia de ataque treinada, `chatFlavor` imersivo, biografia dupla voz (`≥ 180` chars, sem travessão no reporte), resolução de `@UUID` em diários (`5.985` links), `ActiveEffect.origin` UUID, integridade `onuse`, taxonomia de poderes, chaves oficiais, `grants` de raças, diários sem dump bruto, sincronismo `PUB-*` (`43` packs), `comodo`/`mobilia`, faixas de `RollTable`, `Distinção×Marca`, Bases/Domínios, Idades/SVG, `resistencia.{pericia,atributo}` em magias embutidas de NPCs, **Gate D19** (`attr.base === attr.value`, `cd > 0` para conjuradores e citações únicas entre NPCs), **Gate D20** (paridade bidirecional `Parceiro`/`Montaria`/`Familiar`) e **Gate D21** (`depth <= 3`, zero rolls `type: "ataque"` com soma dupla e `outros > -10` em perícias treinadas).

---

## 🧪 Comandos de Desenvolvimento e Validação

```bash
# Suíte completa v3 (testes unitários + auditoria LevelDB + Gates D1–D21)
npm run ci:v3

# Apenas testes unitários e estruturais (41 testes)
npm run test:v3

# Auditoria estrutural de todos os 108 packs
npm run audit

# Conformidade de spec (Gates A/A2/B/C/D1–D21)
npm run validate:conformance

# Reconstruir uma publicação declarativa (dry-run / aplicar)
node scripts/deuses-de-arton/build.js
node scripts/deuses-de-arton/build.js --apply
node scripts/herois-de-arton/build.js --apply
node scripts/livro-basico/build.js --apply

# Validar especificações OpenSpec
openspec validate --specs

# Validação ao vivo no Foundry VTT via Playwright
npm run validate:playwright:smoke
```

Consulte [CHANGELOG.md](CHANGELOG.md) para o histórico completo de versões e [openspec/config.yaml](openspec/config.yaml) para as 34 regras arquiteturais.
