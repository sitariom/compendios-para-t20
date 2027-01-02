# Compêndios para T20

Módulo de compêndios de alta fidelidade para o sistema **Tormenta20** (`1.5.015`) no **Foundry VTT** (`v12–v14`), construído com pipeline declarativo v3, **Extração PDF Universal ciente de colunas**, **OpenSpec (Spec-Driven Development)**, validação automatizada **Gates D1–D31** e testes profundos em interface real via **Playwright**.

- **Versão atual:** `v3.10.0`
- **Total de compêndios:** **148 packs LevelDB** (`83` publicações v3 · `9` revistas · `6` acervo geral · `50` acervo legado)
- **Acervo v3 (`8` publicações `PUB-*` · `2.280` páginas re-extraídas):** **1.009 atores/perigos**, **4.790 itens standalone** (`261` magias / `751` efeitos `onuse` integrais), **43 diários**, **145 tabelas**, **46 macros**, **6.166 efeitos**, **22.542 chaves LevelDB**
- **Qualidade verificada:** `142.279` checagens de conformidade (`0` erros · `8.452` links `@UUID`) · `58/58` testes unitários/estruturais (`npm run test:v3`) · `31/31` testes de tela/biografia · `15/15` specs OpenSpec válidos · `audit:pdf` v7 (`0` erros) · `919` tokens PNG oficiais em `assets/tokens/2mtt/`

---

## 📦 Publicações Completas (Pipeline Declarativo v3)

| ID | Publicação | Prefixo | Packs | Conteúdo Principal |
|---|---|---|---:|---|
| `PUB-LIVRO-BASICO` | **Tormenta 20 — Livro Básico (JdA)** | `pub-livro-base-*` | 12 | 120 atores/perigos organizados em **84 pastas `Categoria → ND`** (12 categorias raiz, profundidade `2 <= 3`; paridade `Montaria`/`Familiar` em `Lobo`, `Gorlogg`, `Lobo-das-Cavernas`, `Grifo`, `Cascavel`; 100% tokens `2mtt/` + retratos oficiais do sistema), 17 raças com `grants`, 14 classes, **1.454 itens** (35 origens separadas, **820 poderes** incl. **60** retroativos de Devoção/Crenças/Obrigações dos 20 Deuses, 198 magias por círculo/escola), 29 tabelas, 4 diários completos (Perícias, Condições, Guia & Índice), 4 macros |
| `PUB-HEROIS-DE-ARTON` | **Tormenta 20 — Heróis de Arton (JdA)** | `pub-herois-art-*` | 13 | 5 NPCs (*Melhor Amigo* com traço `Parceiro Especial`) + 15 modelos `Actor:bases` (6 portes + 9 Domínios), 5 raças, 15 classes (*Treinador* + 14 variantes), **1.781 itens** (`Parceiro: Melhor Amigo`, 36 `Distinção:` × 36 `Marca da Distinção:`, 177 itens `comodo`/`mobilia` incl. 6 Tipos de Base e 105 itens de Domínio, Idades Variadas, 76 Encantos, 22 magias / `64` `onuse`), 44 tabelas, 5 diários, 7 macros |
| `PUB-DEUSES-DE-ARTON` | **Tormenta 20 — Deuses de Arton (JdA)** | `pub-deuses-art-*` | 10 | 76 NPCs (20 Avatares, 6 Aspectos, 10 Abissais, 12 Celestiais, 12 Fadas, 6 Gênios, 10 Gigantes; citações, reportes e CDs fiéis ao PDF) + 3 Perigos Complexos (ND 3/5/17), **794 itens standalone** (**Frade** + `Proteção Sagrada`/`Cólera Divina`, **36 Dogmas Fundamentalistas**, **120 poderes** de Devoção/Crenças/Obrigações/Clero, **36 Indumentárias**, **19 poderes** do subsistema de Deuses Menores, **18 poderes** `Parceiro:`/`Montaria:`/`Familiar:` espelhando as fichas, **22 Heranças Suraggel**, **78 Poderes Concedidos**, **23 `Distinção:` × 23 `Marca da Distinção:`** + **16** *Exegeta do Akzath* + **36** sub-poderes multi-uso, 35 Itens Litúrgicos, **30 artefatos/armas** extraídos de atores, 29 magias / `96` `onuse`), 12 tabelas, 7 diários, 8 macros |
| `PUB-AMEACAS-DE-ARTON` | **Tormenta 20 — Ameaças de Arton (JdA)** | `pub-ameacas-art-*` | 11 | **492 atores/perigos** (`436` NPCs de `ND ?` a `ND S+`, incl. `9` criados direto do PDF [*Slark*, *Cavaleiro Finntroll*, *Coletor de Arsenal*, *Coruja Druida*, *Finntroll Senhor de Estábulo*, *Enxame de Estirges*, *Górgona Matriarca*, *Oxxdon* ND 2 e *Avatar de Kallyadranoch* ND S] + `159` overrides PDF-verificados de defesa/PV/PM/saves/perícias + `56` Hazards incl. *Vagalhão Kobold*, `0` duplicatas, `Sombreiro` corrigido, **492/492 tokens `2mtt/` quadrados novos** e **354 pastas `Categoria → ND`** [35 categorias raiz do Sumário/Perigos], `0` `detalhes.movimento` redundante), **450 itens standalone** (`92` itens de Bazar/Mágicos/Artefatos/Materiais/Recursos, **9 magias** incl. **`Conjurar Monstro (Ameaças de Arton)`** [14 `onuse`] e **`Conjurar Mortos-vivos (Ameaças de Arton)`** [7 `onuse`] + `Aprimoramentos: Conjurar Mortos-vivos`, `29` `Item:race` + `187` poderes raciais, `69` `Parceiro:`/`Montaria:`/`Familiar:` com `200` efeitos por nível, `63` poderes de doenças/maldições/fenômenos rubros/dádivas/regras), `32` tabelas (incl. `18` `1d210` Apêndice D), `6` diários (`1.585` links `@UUID`), `8` macros |
| `PUB-ATLAS-DE-ARTON` | **Tormenta 20 — Atlas de Arton (JdA)** | `pub-atlas-art-*` | 9 | Gazetteer integral (484 págs., 0 NPCs, 0 magias novas): **5 perigos ambientais/regionais** (`Actor:hazard`, `Perigos Regionais → ND X`, 100% PNGs quadrados `2mtt/`), **80 poderes** (**66 Origens Regionais** únicas em `Origens Regionais → <Região>` com paridade 1-a-1 à `Tabela: Origens Regionais` p. 473 e ActiveEffects canônicos `@nivel`/RD/RM, **6** `Parceiro: Alikunhá`, **4** parceiros regionais, **3** regras em quadro e **`Presente de Wynlla`** [Poder de Magia, PDF p. 113]), **14 itens standalone** (*Ferramenta Agrícola*, 3 *Tatuagem Mística* incl. `RM +2`, *Aparato Mágico*, *Lupa*, *Títulos de Terras Expirados*, *Fragmento de Estandarte*, *Tatuagem de Tripulação*, *Macarrão de Caravana* T$ 5, *Assado Deheoni* T$ 10, *Buquê de Thantalla* T$ 150, *Treckod* T$ 50, *Fardo de Madeira Tollon*), **6** RollTables contínuas `1..max`, **7** diários cartográficos (incl. *O Vigintílogo* completo e *Calendário Artoniano*, 100% links `@UUID`) e **5** macros Foundry v13 |
| `PUB-BESTIARIO-DE-ARTON` | **Tormenta 20 — Bestiário de Arton (JdA)** | `pub-best-art-*` | 11 | Bestiário integral (194 págs. + *Baú Secreto* pp. 1–4 + **10/10 correções da Errata p. 190/194**, 7ª re-auditoria PDF × packs): **187 atores** (`2.094` chaves LevelDB; `181` NPCs Apêndice B de `ND 1/4` a `ND S` + **4 Mestres do Pesadelo nomeados** + `Mestre do Pesadelo` genérico + *Judara* + *Rhayrachay* + *Ankhenaten Chefe Final* + `Briga de Taverna` `Actor:hazard`; `Príncipe Centauro`, `Roca`, `Veleiro de Piratas Condenados` e `O Profano` reconstruídos/auditados do PDF; **4** `detalhes.tesouro` com milhares completos `T$ 1.000`/`4.000`/`2.560`/`3.000`; **`19` biografias adicionais** corrigidas incl. `Mestre da Feitiçaria Rubra`, `Falso Vidente`, `Anão Brigão`, `Ceifeiro Sombrio`, `Limpa-Túneis`, `Saqueador Pugilista` e `Vestígio da Encruzilhada`; **`+19` poderes atômicos separados** incl. `Catóblepa :: Olhar Letal`, `Anão Brigão :: Parô, Paró!`, `Vestígio da Encruzilhada :: Vislumbrar as Ramificações` e `Hipogrifo de Nimb :: Sorte dos Loucos`), **0** vazamentos estatísticos ou de regras (`dupShadowHeaders: 0`, `dotEGlyphs: 0`, **Gate D31 v3**), sub-poderes atômicos multi-opção, `movement` canônico, perícias Regra 4, magias embutidas (`spell-library.js`, Gate D18), resistências estruturadas/`ic`, **187/187** vozes únicas, pastas `Categoria → ND`, 100% PNGs quadrados `2mtt/`, **154 itens standalone** (**7** `Item:race` com **25/25** `grants` verificados no Gate D10 v2, **108** poderes incl. **26/26 `Parceiro:`** c/ AEs, `Calor Natural` [`disabled: true`, nota `ofi0..ofi9`] e `Resiliência Sombria`, **2** magias integrais [*Megalon*, *Conjurar Noggs*], **3** armas, **3** equipamentos `equipado: false`, **7** consumíveis c/ `rolls[]`, **24** tesouros/reagentes incl. **`Ninho de Roca`**), **12** RollTables (`Encontro Aleatório — Bestiário de Arton` **`1d186`** com 100% dos NPCs, *Ninho de Rocas: Habitantes* `1d8` e *Tesouro* `1d6`), **7** diários e **7** macros Foundry v13 (`2.663` chaves LevelDB / `624` efeitos) |
| `PUB-GUIA-DE-NPCS` | **Tormenta 20 — Guia de NPCs (JdA)** | `pub-guia-npcs-*` | 9 | Suplemento integral (83 págs. PDF, score `97.6%`, 2ª re-auditoria PDF × legado): **97 atores** (`93/93` de *Criaturas por ND* p. 80 — *Lendas de Arton*, *Bônus: Goblin do Cantinho*, *Povo de Arton* [Plebe, Templo, Lei, Crime, Corte, Mercenários] e *Mascotes & Parceiros* de `ND 1/4` a `ND S+` — + **4 lacaios/invocações explícitos** [*Guarda-Costas de Elite*, *Sapo de Batalha*, *Capanga da Irmandade*, *Capanga (Mercador Desonesto)*], `465` itens embutidos+standalone, `smallCapsLeaks: 0`, `dupShadowHeaders: 0`, `dotEGlyphs: 0`, 100% tokens quadrados `2mtt/`, pastas `Categoria → ND`), **43 itens standalone** (**4 Poderes Concedidos** de deuses menores [*Investida Tempestade*, *Liberdade Irrestrita*, *Ginete Altivo*, *Salto Anurídeo*], **8 `Parceiro:`/`Montaria:`** c/ AEs [Gate D20, incl. *Rainha Euphana*], **6 *Truques Mercenários***, magia **`Preparação de Batalha`** [Universal 2, Convocação, `onuse` `+1 PM` integral], **13 armas** [incl. *Pistola-Tambor* base `T$ 2.100`, *Presuntador*, *Kum’shrak*, *Carthalkan*, *O Artefato de Cross*, *Avir*], **9 equipamentos/artefatos** [`equipado: false`, `penalidade <= 0`], **2 tesouros/reagentes** [*Rubi da Virtude de Megalokk*, *Fragmentos de Runas*]), **7** RollTables contínuas (`1d97` completo, Lendas, Povo, Truques, Mercador Desonesto, Rajada Prismática, Parceiros), **6** diários (`251` links `@UUID`) e **6** macros Foundry v13 (`1.344` chaves LevelDB / `461` efeitos) |
| `PUB-VOZ-DAS-MARES` | **A Voz das Mares** | `pub-voz-mares-*` | 8 | 9 atores com tokens 2MTT, `detalhes.source` preenchido, `detalhes.movimento` limpo (vírgula decimal segura), equipamentos (`equipado: false`), consumíveis, armas, tesouros, diário, 3 tabelas e macro |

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

O projeto segue **OpenSpec Spec-Driven Development (SDD)** (`openspec/config.yaml`, **Regras 1–57**, **15 specs**) e uma suíte automatizada de **32 Quality Gates (`D1–D32`)**:

- **Extração PDF Universal (`scripts/extract-pdf-universal.py`):** PyMuPDF (`fitz`) ciente de **1, 2 e 3 colunas** por bandas horizontais, preservando `lead` tipográfico e gerando `relatorio_extracao` (`completeness_score`, `low_text_pages`, `swapped_raw_pages`, `detected_statblocks`, `detected_tables`, `detected_items`, `detected_sidebars`). Todas as 7 publicações (`2.197` páginas) possuem `extracao-universal.json.gz`.
- **Pipeline declarativo v3:** `scripts/lib/v3-pack-writer.js` com IDs determinísticos (`detId`), pastas `!folders!` limitadas a **profundidade ≤ 3** (`CONST.FOLDER_MAX_DEPTH = 3`), tokens **2-Minute Tabletop** obrigatórios (`assets/tokens/2mtt/` — **919 PNGs**), zero `icons/svg/*` em itens v3, `system.detalhes.source` automático, limpeza de `detalhes.movimento` (preservando vírgula decimal), inferência automática de `rolls[]` em consumíveis/poderes embutidos (`inferDamageAndHealRolls`) e travas fail-fast em write-time.
- **Regras de `ActiveEffects` (`tormenta20 1.5.015`):**
  - Atributos: `system.atributos.<atr>.bonus` (nunca `.value`).
  - Pools PV/PM: `system.attributes.(pv|pm).bonus.total` (nunca `.bonus` nu).
  - Itens de base/domínio (`comodo`/`mobilia`): `transfer: false` e `preco: 0` + `Não Ocupa Limite` para Tipos de Base.
- **Separação canônica & granularidade:** `Origem:` × poder exclusivo, `Distinção:` (0 efeitos + `@UUID`) × `Marca da Distinção:` independente, `Condição` × `Doença`, poderes multi-uso de Distinção desdobrados em itens arrastáveis independentes, artefatos/armas nomeados de atores extraídos como itens standalone e paridade bidirecional **Parceiro / Montaria / Familiar** (ficha ↔ poder independente).
- **Segurança LevelDB:** leituras sempre via `withReadOnlyPack()` (cópia em `os.tmpdir()` — Regra 13), nunca rotacionando arquivos em `packs/`.
- **Gates D1–D31 (`scripts/validate-spec-conformance.js` + `scripts/lib/d24-token-rules.js` + `scripts/lib/d25-origin-rules.js` + `scripts/lib/d26-hygiene-rules.js` + `scripts/lib/d27-actor-fidelity-rules.js` + `scripts/lib/d29-universal-schema-rules.js`):** ND fracionário, perícia de ataque treinada, `chatFlavor` imersivo, biografia dupla voz (`≥ 180` chars, sem travessão no reporte), resolução de `@UUID` em diários (`8.201` links), `ActiveEffect.origin` UUID, integridade `onuse`, taxonomia de poderes, chaves oficiais, `grants` de raças (**Gate D10 v2**: validação write-time + cross-pack de existência real de cada UUID em `*-poderes`), diários sem dump bruto, sincronismo `PUB-*` (`74` packs), `comodo`/`mobilia`, faixas de `RollTable`, `Distinção×Marca`, Bases/Domínios, Idades/SVG, `resistencia.{pericia,atributo}` em magias embutidas, **Gate D19–D24** (atributos, CD, parceiros, profundidade/rolls, saves, duplicatas, tokens 2MTT), **Gate D25 v2** (origens/RD/RM + anti-crash `res.bonus` também em `!actors.items.effects!`), **Gate D26** (armas/palavras duplicadas/ícones/multiforma), **Gate D27** (fidelidade profunda, blobs, movimento objeto, `equipado=false`), **Gate D28** (zero vazamento estatístico na biografia, sub-poderes multi-opção e títulos limpos), **Gate D29** (contrato universal multi-tipo em **`strict: true` global** nas 7 publicações), **Gate D30** (texto integral de magias + `system.aprimoramentos[]` + `e.description` em todos os efeitos `onuse` + bloqueio de `flags.tormenta20.tormenta20` aninhado + `source` em NPCs + `rolls[]` em consumíveis com dados acionáveis) e **Gate D31 v3** (zero biografias boilerplate, zero vazamentos de habilidades/parceiros/tags/cabeçalhos adjacentes ou duplicados, zero fragmentos de regra/PM/dados/CD/ações/descontos em biografias — sincronizado com `BIO_STAT_LEAK_RX` no parser —, zero `detalhes.tesouro` truncado, zero statblock vazado em `sentidos.custom` e zero rodapé/statblock em poderes embutidos `!actors.items!`).
- **Auditoria profunda em interface real (`scripts/lib/screen-audit.js` + `scripts/validate-foundry-playwright.js`):** `evaluateUniversalLiveIntegrity()`, amostragem de `['arma', 'equipamento', 'magia', 'poder']` por ator e verificação de `packFolders` no `--smoke`.

---

## 🧪 Comandos de Desenvolvimento e Validação

```bash
# Suíte completa v3 (testes unitários + auditoria LevelDB + Gates D1–D31)
npm run ci:v3

# Apenas testes unitários e estruturais (57 testes)
npm run test:v3

# Testes de contrato de tela e biografia (31 testes)
node --test scripts/test-screen-audit.js scripts/test-playwright-biography.js

# Auditoria estrutural de todos os 148 packs
npm run audit

# Auditoria reutilizável de completude de PDF (v7: extracao-universal.json.gz, smallCapsLeaks, tracoEspecial, dupShadowHeaders, dotEGlyphs, fusedPowerActions, D24/D27/D31/D32)
npm run audit:pdf -- --material PUB-GUIA-DE-NPCS --strict

# Sincronizar catálogo a partir das extrações universais e packs
node scripts/sync-catalogo-universal.js --apply

# Conformidade de spec (Gates A/A2/B/C/D1–D31)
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

Consulte [CHANGELOG.md](CHANGELOG.md) para o histórico completo de versões e [openspec/config.yaml](openspec/config.yaml) para as 57 regras arquiteturais.
