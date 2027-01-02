# Compêndios para T20

Módulo de compêndios de alta fidelidade para o sistema **Tormenta20** (`1.5.015`) no **Foundry VTT** (`v12–v14`), construído com pipeline declarativo v3, **OpenSpec (Spec-Driven Development)**, validação automatizada **Gates D1–D27** e testes em interface real via **Playwright**.

- **Versão atual:** `v3.8.1`
- **Total de compêndios:** **139 packs LevelDB** (`74` publicações v3 · `9` revistas · `6` acervo geral · `50` acervo legado)
- **Qualidade verificada:** `129.868` checagens de conformidade (`0` erros · `8.188` links `@UUID`) · `50/50` testes unitários/estruturais (`npm run test:v3`) · `14/14` specs OpenSpec válidos · `919` tokens PNG oficiais em `assets/tokens/2mtt/`

---

## 📦 Publicações Completas (Pipeline Declarativo v3)

| ID | Publicação | Prefixo | Packs | Conteúdo Principal |
|---|---|---|---:|---|
| `PUB-LIVRO-BASICO` | **Tormenta 20 — Livro Básico (JdA)** | `pub-livro-base-*` | 12 | 120 atores/perigos organizados em **84 pastas `Categoria → ND`** (12 categorias raiz, profundidade `2 <= 3`; paridade `Montaria`/`Familiar` em `Lobo`, `Gorlogg`, `Lobo-das-Cavernas`, `Grifo`, `Cascavel`; 100% tokens `2mtt/` + retratos oficiais do sistema), 17 raças com `grants`, 14 classes, **1.454 itens** (35 origens separadas, **820 poderes** incl. **60** retroativos de Devoção/Crenças/Obrigações dos 20 Deuses, 198 magias por círculo/escola), 29 tabelas, 4 diários completos (Perícias, Condições, Guia & Índice), 4 macros |
| `PUB-HEROIS-DE-ARTON` | **Tormenta 20 — Heróis de Arton (JdA)** | `pub-herois-art-*` | 13 | 5 NPCs (*Melhor Amigo* com traço `Parceiro Especial`) + 15 modelos `Actor:bases` (6 portes + 9 Domínios), 5 raças, 15 classes (*Treinador* + 14 variantes), **1.781 itens** (`Parceiro: Melhor Amigo`, 36 `Distinção:` × 36 `Marca da Distinção:`, 177 itens `comodo`/`mobilia` incl. 6 Tipos de Base e 105 itens de Domínio, Idades Variadas, 76 Encantos, 22 magias / `58` `onuse`), 44 tabelas, 5 diários, 7 macros |
| `PUB-DEUSES-DE-ARTON` | **Tormenta 20 — Deuses de Arton (JdA)** | `pub-deuses-art-*` | 10 | 76 NPCs (20 Avatares, 6 Aspectos, 10 Abissais, 12 Celestiais, 12 Fadas, 6 Gênios, 10 Gigantes; citações, reportes e CDs fiéis ao PDF) + 3 Perigos Complexos (ND 3/5/17), **794 itens standalone** (**Frade** + `Proteção Sagrada`/`Cólera Divina`, **36 Dogmas Fundamentalistas**, **120 poderes** de Devoção/Crenças/Obrigações/Clero, **36 Indumentárias**, **19 poderes** do subsistema de Deuses Menores, **18 poderes** `Parceiro:`/`Montaria:`/`Familiar:` espelhando as fichas, **22 Heranças Suraggel**, **78 Poderes Concedidos**, **23 `Distinção:` × 23 `Marca da Distinção:`** + **16** *Exegeta do Akzath* + **36** sub-poderes multi-uso, 35 Itens Litúrgicos, **30 artefatos/armas** extraídos de atores, 29 magias / `96` `onuse`), 12 tabelas, 7 diários, 8 macros |
| `PUB-AMEACAS-DE-ARTON` | **Tormenta 20 — Ameaças de Arton (JdA)** | `pub-ameacas-art-*` | 11 | **492 atores/perigos** (`436` NPCs de `ND ?` a `ND S+`, incl. `9` criados direto do PDF [*Slark*, *Cavaleiro Finntroll*, *Coletor de Arsenal*, *Coruja Druida*, *Finntroll Senhor de Estábulo*, *Enxame de Estirges*, *Górgona Matriarca*, *Oxxdon* ND 2 e *Avatar de Kallyadranoch* ND S] + `159` overrides PDF-verificados de defesa/PV/PM/saves/perícias + `56` Hazards incl. *Vagalhão Kobold*, `0` duplicatas, `Sombreiro` corrigido, **492/492 tokens `2mtt/` quadrados novos** e **354 pastas `Categoria → ND`** [35 categorias raiz do Sumário/Perigos], `0` `detalhes.movimento` redundante), **450 itens standalone** (`92` itens de Bazar/Mágicos/Artefatos/Materiais/Recursos, **9 magias** incl. **`Conjurar Monstro (Ameaças de Arton)`** [14 `onuse`] e **`Conjurar Mortos-vivos (Ameaças de Arton)`** [7 `onuse`] + `Aprimoramentos: Conjurar Mortos-vivos`, `29` `Item:race` + `187` poderes raciais, `69` `Parceiro:`/`Montaria:`/`Familiar:` com `200` efeitos por nível, `63` poderes de doenças/maldições/fenômenos rubros/dádivas/regras), `32` tabelas (incl. `18` `1d210` Apêndice D), `6` diários (`1.585` links `@UUID`), `8` macros |
| `PUB-ATLAS-DE-ARTON` | **Tormenta 20 — Atlas de Arton (JdA)** | `pub-atlas-art-*` | 9 | Gazetteer integral (484 págs., 0 NPCs, 0 magias novas): **5 perigos ambientais/regionais** (`Actor:hazard`, `Perigos Regionais → ND X`, 100% PNGs quadrados `2mtt/`), **79 poderes** (**66 Origens Regionais** únicas em `Origens Regionais → <Região>` com paridade 1-a-1 à `Tabela: Origens Regionais` p. 473 e ActiveEffects canônicos `@nivel`/RD/RM, **6** `Parceiro: Alikunhá`, **4** parceiros regionais, **3** regras em quadro), **14 itens standalone** (*Ferramenta Agrícola*, 3 *Tatuagem Mística* incl. `RM +2`, *Aparato Mágico*, *Lupa*, *Títulos de Terras Expirados*, *Fragmento de Estandarte*, *Tatuagem de Tripulação*, *Macarrão de Caravana* T$ 5, *Assado Deheoni* T$ 10, *Buquê de Thantalla* T$ 150, *Treckod* T$ 50, *Fardo de Madeira Tollon*), **6** RollTables contínuas `1..max`, **7** diários cartográficos (incl. *O Vigintílogo* completo e *Calendário Artoniano*, 100% links `@UUID`) e **5** macros Foundry v13 |
| `PUB-BESTIARIO-DE-ARTON` | **Tormenta 20 — Bestiário de Arton (JdA)** | `pub-best-art-*` | 11 | Bestiário integral (194 págs. + *Baú Secreto* pp. 1–4 + **10/10 correções da Errata p. 190**, 3ª re-auditoria PDF × packs): **183 atores** (`1.899` chaves LevelDB; **181** NPCs Apêndice B de `ND 1/4` a `ND S` + *Ankhenaten Chefe Final* + `Briga de Taverna` `Actor:hazard`), `movement.{walk,fly,...}.{base,bonus}` canônico, perícias Regra 4, **577+** poderes atômicos (`0` blobs, `0` dumps `Magias`, trait `Conjuração`, `(Habilidade)` Gate D1, `rolls[]` `1d20+X` de manobra), magias embutidas (`spell-library.js`, Gate D18), **135** fichas com resistências estruturadas/`ic`, **280** armas (**97** multi-hit `x2`–`x4`, `tipo`, `empunhadura: "uma"`, `0` `'ataque-a-distancia'`), **182/182** citações e reportes de Grunk autorais únicos (0 templates, 0 travessão), **34** overrides PDF-verificados (0 swaps de 2 colunas), pastas `Categoria → ND`, 100% PNGs quadrados `2mtt/`, **148 itens standalone** (**7** `Item:race`, **103** poderes / `178` chaves LevelDB incl. **26/26 `Parceiro:`** c/ ActiveEffects por nível, **2** magias [*Megalon*, *Conjurar Noggs*], **3** armas [`uma`, `corpo-a-corpo`], **3** equipamentos [*Amuleto de Neruíte* + 2 *Mercadorias Falsificadas* `equipado: false`], **7** consumíveis c/ `rolls[]`, **23** tesouros/reagentes), **10** RollTables, **7** diários (`360` `@UUID`) e **7** macros Foundry v13 |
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

O projeto segue **OpenSpec Spec-Driven Development (SDD)** (`openspec/config.yaml`, Regras 1–45) e uma suíte automatizada de **27 Quality Gates (`D1–D27 v2`)**:

- **Pipeline declarativo v3:** `scripts/lib/v3-pack-writer.js` com IDs determinísticos (`detId`), pastas `!folders!` limitadas a **profundidade ≤ 3** (`CONST.FOLDER_MAX_DEPTH = 3`), tokens **2-Minute Tabletop** obrigatórios (`assets/tokens/2mtt/` — **919 PNGs**), zero `icons/svg/*` em itens v3 e travas fail-fast.
- **Regras de `ActiveEffects` (`tormenta20 1.5.015`):**
  - Atributos: `system.atributos.<atr>.bonus` (nunca `.value`).
  - Pools PV/PM: `system.attributes.(pv|pm).bonus.total` (nunca `.bonus` nu).
  - Itens de base/domínio (`comodo`/`mobilia`): `transfer: false` e `preco: 0` + `Não Ocupa Limite` para Tipos de Base.
- **Separação canônica & granularidade:** `Origem:` × poder exclusivo, `Distinção:` (0 efeitos + `@UUID`) × `Marca da Distinção:` independente, `Condição` × `Doença`, poderes multi-uso de Distinção desdobrados em itens arrastáveis independentes, artefatos/armas nomeados de atores extraídos como itens standalone e paridade bidirecional **Parceiro / Montaria / Familiar** (ficha ↔ poder independente).
- **Segurança LevelDB:** leituras sempre via `withReadOnlyPack()` (cópia em `os.tmpdir()` — Regra 13), nunca rotacionando arquivos em `packs/`.
- **Gates D1–D27 (`scripts/validate-spec-conformance.js` + `scripts/lib/d24-token-rules.js` + `scripts/lib/d25-origin-rules.js` + `scripts/lib/d26-hygiene-rules.js` + `scripts/lib/d27-actor-fidelity-rules.js`):** ND fracionário, perícia de ataque treinada, `chatFlavor` imersivo, biografia dupla voz (`≥ 180` chars, sem travessão no reporte), resolução de `@UUID` em diários (`8.188` links), `ActiveEffect.origin` UUID, integridade `onuse`, taxonomia de poderes, chaves oficiais, `grants` de raças (`atributosDinamicos.description`), diários sem dump bruto, sincronismo `PUB-*` (`74` packs), `comodo`/`mobilia`, faixas de `RollTable`, `Distinção×Marca`, Bases/Domínios, Idades/SVG, `resistencia.{pericia,atributo}` em magias embutidas de NPCs, **Gate D19** (`attr.base === attr.value`, `cd > 0` para conjuradores e citações únicas entre NPCs), **Gate D20** (paridade bidirecional `Parceiro`/`Montaria`/`Familiar`), **Gate D21** (`depth <= 3`, zero rolls `type: "ataque"` com soma dupla e `outros > -10` em perícias treinadas), **Gate D22** (`checkV3NpcSaveSanity`), **Gate D23** (`checkV3NoDuplicateActors`), **Gate D24** (`checkV3ActorTokenHygiene` + `scripts/lib/d24-token-rules.js`: 100% PNGs quadrados `2mtt/`, zero incompatibilidades nome×token e pastas `Categoria → ND` sem `Atores` genérico), **Gate D25** (`checkV3OriginEffects` + `scripts/lib/d25-origin-rules.js`: ActiveEffects canônicos de `+1 PV/nível`, RD e RM, trava global anti-crash `res.bonus` e Defesa condicional `disabled: true`), **Gate D26** (`checkV3D26Hygiene` + `scripts/lib/d26-hygiene-rules.js`: nomes de arma sem conjunções/pontuação iniciais, zero palavras duplicadas por errata/legenda-sombra do PDF, ícones verificados em `Item`/`RollTable`/`Macro` e NPCs multiforma com armas embutidas) e **Gate D27** (`checkPackD27Fidelity` + `scripts/lib/d27-actor-fidelity-rules.js`: bloqueia `equipamento.tipo: "arma"` globalmente e, em modo estrito, blobs de habilidades, citações/notas genéricas, resistências não estruturadas, `proposito: "ataque-a-distancia"` e `custo > 0` com `execucao: "passive"`).

---

## 🧪 Comandos de Desenvolvimento e Validação

```bash
# Suíte completa v3 (testes unitários + auditoria LevelDB + Gates D1–D27 v2)
npm run ci:v3

# Apenas testes unitários e estruturais (50 testes)
npm run test:v3

# Auditoria estrutural de todos os 139 packs
npm run audit

# Auditoria reutilizável de completude de PDF v4 (sidebars +X PM, reagentes, itens, parentéticos, multiforma, 2-col invertidas, armas xN, Errata, D24/D27)
npm run audit:pdf -- --material PUB-BESTIARIO-DE-ARTON --strict

# Conformidade de spec (Gates A/A2/B/C/D1–D27 v2)
npm run validate:conformance

# Reconstruir uma publicação declarativa (dry-run / aplicar)
node scripts/bestiario-de-arton/build.js
node scripts/bestiario-de-arton/build.js --apply
node scripts/atlas-de-arton/build.js --apply
node scripts/ameacas-de-arton/build.js --apply
node scripts/deuses-de-arton/build.js --apply
node scripts/herois-de-arton/build.js --apply
node scripts/livro-basico/build.js --apply

# Validar especificações OpenSpec
openspec validate --specs

# Validação ao vivo no Foundry VTT via Playwright
npm run validate:playwright:smoke
```

Consulte [CHANGELOG.md](CHANGELOG.md) para o histórico completo de versões e [openspec/config.yaml](openspec/config.yaml) para as 43 regras arquiteturais.
