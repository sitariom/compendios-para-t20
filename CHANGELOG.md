# Changelog

## v3.10.0 - 2027-01-02

- **Nova publicação integral `PUB-GUIA-DE-NPCS` (*Tormenta 20 — Guia de NPCs, JdA*), 2ª re-auditoria PDF × legado, normalizador small-caps universal (`scripts/lib/smallcaps-normalizer.js`), **Gate D32**, **`audit:pdf` v7** e **Regras 56–57** (OpenSpec/SDD)**:
  - **`PUB-GUIA-DE-NPCS` (`9` packs `pub-guia-npcs-*`, `1.344` chaves LevelDB, `461` efeitos · módulo `139 → 148` packs):**
    - **`pub-guia-npcs-ameacas` (`97` atores, `1.029` chaves):** todas as **`93/93`** fichas de *Criaturas por ND* (p. 80 / PDF p. 82: *Lendas de Arton*, *Bônus: Goblin do Cantinho*, *Povo de Arton* [Plebe, Templo, Lei, Crime, Corte, Mercenários] e *Mascotes & Parceiros* de `ND 1/4` a `ND S+`) + **`4` lacaios/invocações explícitos** encontrados no diff contra o acervo legado (`Guarda-Costas de Elite` p. 19, `Sapo de Batalha` p. 23, `Capanga da Irmandade` p. 42, `Capanga (Mercador Desonesto)` p. 73). 100% PNGs quadrados `2mtt/`, pastas `<Categoria> → ND X`, `movement` canônico, perícias Regra 4, dupla voz `#800000`/`#006400` sem travessão, zero `smallCapsLeaks`, zero `dupShadowHeaders` e zero `dotEGlyphs`.
    - **`pub-guia-npcs-poderes` (`18` poderes):** **4 Poderes Concedidos** de deuses menores com nomes oficiais verificados (*Investida Tempestade* [Benthos], *Liberdade Irrestrita* [Gwen], *Ginete Altivo* [Hippion], *Salto Anurídeo* [Inghlblhpholtsgt]), **8 `Parceiro:`/`Montaria:`** c/ ActiveEffects (Gate D20, incl. *Rainha Euphana* oculto após `Tesouro`) e **6 *Truques Mercenários*** (p. 79).
    - **`pub-guia-npcs-magias` (`1` magia):** **`Preparação de Batalha`** (Universal 2, Convocação, texto integral + `system.aprimoramentos[]` + `onuse` `+1 PM` com `description` completa — Gates D7/D30).
    - **`pub-guia-npcs-armas` (`13` armas):** *Cajado de Batalha*, *Kum’shrak*, *Maça de Guerra*, *Machado de Lenha*, *Balestra Explosiva*, **`Pistola-Tambor`** base (`T$ 2.100`, 4 munições, p. 19), *Pistola-tambor de Von Krauser*, *Punhal Escarlate*, *Báculo da Fé*, *Avir*, *Presuntador*, *Carthalkan, a Espada Cristalina*, *O Artefato de Cross*.
    - **`pub-guia-npcs-equipamentos` (`9` itens):** *Braceletes das Escamas*, *Face Dracônica*, *Armadura de Khalmyr*, *Batina Consagrada*, *Armadura de Crânio Negro*, *Anel da Felicidade de Vallen*, *Coroa de Madeira e Vinhas*, *Coroa Imperial*, *Gemas Eternas* (`equipado: false`, `penalidade <= 0`).
    - **`pub-guia-npcs-tesouros` (`2` itens):** *Rubi da Virtude de Megalokk* e *Fragmentos de Runas* (CD 21, `T$ 200`).
    - **`pub-guia-npcs-tabelas` (`7` tabelas contínuas `1..max`), `diarios` (`6` diários, `251` links `@UUID`) e `macros` (`6` macros Foundry v13-safe).**
  - **Auto-evolução universal (`scripts/lib/smallcaps-normalizer.js`, **Gate D32**, **`audit:pdf` v7**):** normalizador universal para PDFs small-caps sem espaços (corrigindo `Von tade` → `Vontade`, `Defesa s do Templo` → `Defesas do Templo`, `DuroDe`, lookbehind Unicode-safe para `À DIstâncIa`, atributos com en-dash `–`, e cabeçalhos corridos `Povo de Arton`/`Lendas de Arton` em `detalhes.movimento`), null-guards seguros em `splitAtomicAbilities()` (`parse-bestiario-utils.js`), **Gate D32** em `d29-universal-schema-rules.js` (`SMALLCAPS_LEAK_RX` *case-sensitive*), e **`audit:pdf` v7** reportando `smallCapsLeaks` e `tracoEspecial`.
  - **OpenSpec & SDD (`Regras 56–57`):** novas changes `2027-01-02-pub-guia-de-npcs` e `2027-01-02-v3-10-0-guia-npcs-reaudit-and-gate-d32`, specs atualizados (`universal-extraction-pipeline`, `publicacoes-t20-valido`, `audit-validation-remediation-loop`), `sync-catalogo-universal.js` e testes em `scripts/test-v3-gates.js`.
  - **Verificação:** `npm run ci:v3` (**`142.279` checagens | `0` erros** · `test:v3`: **`58/58`** · `audit`: **`148` packs / `100%`** · `Gate D5`: **`8.452`** `@UUID` · `Gate D12`: **`83`** packs `PUB-*`), `audit:pdf` v7 `--strict` (`PUB-GUIA-DE-NPCS`: **exit `0`**, `D24/D27/D31/D32: 0`, `smallCapsLeaks: 0`, `dupShadowHeaders: 0`, `dotEGlyphs: 0`), `openspec validate --specs` (**`15/15`**).

## v3.9.5 - 2027-01-02

- **Cobertura integral da tabela `Encontro Aleatório — Bestiário de Arton` (`1d100 → 1d186`), sincronização real de `catalogo/catalogo.json` e verificação exaustiva pré-release:**
  - **`PUB-BESTIARIO-DE-ARTON` (`pub-best-art-tabelas`: `206 → 292` chaves):** removida a limitação `npcs.slice(0, 100)` em `scripts/bestiario-de-arton/tables.js`, incluindo **100% dos `186` NPCs** do Bestiário (de `ND 1/4` a `ND S`, incl. *Ankhenaten Chefe Final* e os *4 Mestres do Pesadelo* nomeados) na tabela `Encontro Aleatório — Bestiário de Arton`.
  - **Sincronização real do catálogo (`scripts/sync-catalogo-universal.js --apply`):** `catalogo/catalogo.json` atualizado com as contagens verificadas direto dos 74 packs LevelDB (`21.198` chaves totais, `5.705` efeitos, `PUB-BESTIARIO-DE-ARTON`: `2.663` chaves / `624` efeitos) e métricas de `extracao-universal.json.gz`.
  - **Validação local completa:** `npm run ci:v3` (**`133.836` checagens | `0` erros** · `test:v3`: **`57/57`** · `audit`: **`139` packs / `100%`** · `Gate D5`: **`8.201`** `@UUID` · `Gate D12`: **`74`** packs `PUB-*`), `audit:pdf` v6 `--strict` (**`exit 0`** · `issues D24/D27/D31: 0` · `dupShadowHeaders: 0` · `dotEGlyphs: 0` · `fusedPowerActions: 3` [apenas as 3 `Parte:` modulares de *Judara*]), `test-screen-audit + test-playwright-biography` (**`31/31`**).

## v3.9.4 - 2027-01-02

- **Cabeçalhos-sombra genéricos (**Gate D31**), limpeza de glifos `. e [A-Z]` + **`+19` poderes atômicos** no Bestiário, **`system.armadura.penalidade <= 0`** (**Gate D29**), **`audit:pdf` v6** e **Regra 55** (OpenSpec/SDD)**:
  - **`PUB-BESTIARIO-DE-ARTON` — `2` cabeçalhos-sombra duplicados corrigidos (`verified-fixes.json`: `130` chaves):** `Saqueador Pugilista` (PDF p. 157, removido `"Salamandra plebeia Salamandra plebeia"`) e `Vestígio da Encruzilhada` (PDF pp. 170–171, removido quadro lateral e `"Vestígio da Vestígio da encruzilhada"`).
  - **`PUB-BESTIARIO-DE-ARTON` — `19` habilidades atômicas separadas (`pub-best-art-ameacas`: `2.075 → 2.094` chaves, `1.360 → 1.379` itens):** `splitAtomicAbilities()` (`scripts/bestiario-de-arton/parse-bestiario-utils.js`) agora remove o glifo de fonte PDF `([.!?])\s+e\s+(?=[A-ZÀ-Ú])` → `$1 ` e aceita `+[,!]?` em tokens de título (mantendo `+` para nunca truncar artigos isolados como `O`), separando **`Catóblepa :: Olhar Letal`**, **`Anão Brigão :: Parô, Paró!`**, **`Vestígio da Encruzilhada :: Vislumbrar as Ramificações`**, **`Hipogrifo de Nimb :: Sorte dos Loucos`** (corrigida em `verified-fixes.json`) e mais `15` habilidades.
  - **`PUB-HEROIS-DE-ARTON` (`11` itens) e `PUB-DEUSES-DE-ARTON` (`2` itens) — `system.armadura.penalidade <= 0`:** corrigida `makeArmorEntry()` em `scripts/herois-de-arton/helpers.js` (`penalidade: penalidade > 0 ? -penalidade : penalidade`) e `penalidade: -4` em `Armadura do Julgamento` e `Armadura de Arsenal` (`POS_PENALIDADE_COUNT: 0` em todas as `7` publicações `PUB-*`).
  - **Gates endurecidos & `audit:pdf` v6:** `scripts/lib/d29-universal-schema-rules.js` agora bloqueia cabeçalho-sombra duplicado genérico (2–3 palavras repetidas, Gate D31) e `system.armadura.penalidade > 0` (Gate D29). `scripts/audit-pdf-completeness.js` (`v6`) passa a reportar `dupShadowHeaders`, `dotEGlyphs` e `fusedPowerActions`.
  - **OpenSpec & Regressões (`Regra 55`):** nova change `openspec/changes/2027-01-02-v3-9-4-dup-headers-glyph-split-armor-penalidade/`, specs atualizados (`actors-specification`, `items-specification`, `audit-validation-remediation-loop`) e regressões em `scripts/test-v3-gates.js`.
  - **Verificação:** `validate-spec-conformance.js` (**`133.836` checagens | `0` erros** · `Gate D5`: **`8.201`** `@UUID` · `Gate D12`: **`74`** packs `PUB-*`), `npm run test:v3` (**`57/57`**), `node scripts/audit.js` (**`100%` / `139` packs**), `audit:pdf` v6 `--strict` (**`issues D24/D27/D31: 0 | dupShadowHeaders: 0 | dotEGlyphs: 0 | fusedPowerActions: 3`** [apenas as 3 `Parte:` modulares de *Judara*]), `openspec validate --specs` (**`15/15`**), `codegraph sync` (**`8`** arquivos / **`113`** nós), `qmd update` (**`10/10`** coleções).

## v3.9.3 - 2027-01-02

- **Auditoria brutal de todas as `794` biografias de NPCs nas `7` publicações `PUB-*`, correção das `17` biografias irregulares/caudas finais de `PUB-BESTIARIO-DE-ARTON`, **Gate D31 v3** (regras/PM/dados/CD/ações/descontos/cabeçalhos duplicados), sincronismo do parser `BIO_STAT_LEAK_RX` e **Regra 54** (OpenSpec/SDD)**:
  - **`PUB-BESTIARIO-DE-ARTON` — `14` biografias com vazamento de regras/statblock corrigidas verbatim do PDF (`verified-fixes.json`: `128` chaves):** `Mestre da Feitiçaria Rubra`, `Falso Vidente`, `Vulto Rastejante`, `Salamandra Guerreira`, `Guardião de Palha`, `Devolvido Predador`, `Empalhado Serviçal`, `Catóblepa`, `Vampiro Caçador da Neve`, `Lobisomem Bárbaro`, `Elfo-do-Gelo Campeão da Neve`, `Inumano General`, `Pileus Colosso (estágio um)` e `Mantícora Zumbi`.
  - **`PUB-BESTIARIO-DE-ARTON` — `3` caudas finais de fronteira/legenda-sombra corrigidas:** `Anão Brigão`, `Ceifeiro Sombrio` e `Limpa-Túneis` (`BESTIARIO BIO BOUNDARY/RULE HITS: 0`).
  - **Gate D31 v3 (`scripts/lib/d29-universal-schema-rules.js`):** endurecido para bloquear marcadores `•`, `\b\d+\s*PM\b`, `\b\d+d\d+(?:\s*[+\-]\s*\d+)?\b`, `pontos de dano` (plural — evitando falso positivo em *Enxame de Estirges* `"Cada ponto de dano..."`), `\bCD\s+\d+\b`, `\((?:Livre|Reação|Padrão|Completa|Movimento)[,)\s]`, `vendidos com`, `\d+% de desconto`, `Pontos de Vida.\s*\d`, cabeçalhos duplicados (`Falsa vidente Falsa vidente`, `Grifo celestial Grifo celestial`) e fragmentos de regra (`Mestre: seu deslocamento`, `Se falhar, pelas próximas`, `Se houver uma parede ou outro`, `Se acumular uma penalidade`).
  - **Parser sincronizado (`scripts/bestiario-de-arton/parse-bestiario-utils.js`):** `BIO_STAT_LEAK_RX` alinhado exatamente com o Gate D31 v3.
  - **OpenSpec, SDD & Regressões (`Regra 54`):** nova change `openspec/changes/2027-01-02-v3-9-3-gate-d31-v3-bio-rule-leaks/`, specs atualizados (`actors-specification`, `audit-validation-remediation-loop`) e testes de regressão em `scripts/test-v3-gates.js` (`Mestre Rubro Teste` + `Falso Vidente Teste`).
  - **Verificação:** `validate-spec-conformance.js` (**`133.741` checagens | `0` erros** · `Gate D5`: **`8.201`** `@UUID` · `Gate D12`: **`74`** packs `PUB-*`), `npm run test:v3` (**`57/57`**), `openspec validate --specs` (**`15/15`**), `BESTIARIO BIO BOUNDARY/RULE HITS: 0`, `codegraph sync` (**`4`** arquivos / **`51`** nós), `qmd update` (**`10/10`** coleções).

## v3.9.2 - 2027-01-02

- **Correção dos 3 bugs reais mapeados na varredura 100% ao vivo + local (`v3.9.1`), **Gate D25 v2** (`!actors.items.effects!`), **Gate D31 v2** (`sentidos.custom` + poderes embutidos `!actors.items!`), endurecimento do parser contra rodapés PDF e **Regra 53** (OpenSpec/SDD)**:
  - **`PUB-AMEACAS-DE-ARTON` — `Ceratops Chefe da Tribo :: Determinação Primal` (crash `res.bonus is not iterable`):** migrado `system.tracos.resistencias.magia.bonus` → `system.modificadores.pericias.resistencia` em `scripts/ameacas-de-arton/actors-shared.js` (`sanitizeEffectChanges()`).
  - **Gate D25 v2 (`scripts/validate-spec-conformance.js`, `scripts/lib/v3-pack-writer.js`):** estendido para validar **também `!actors.items.effects!`** contra chaves inexistentes em `system.tracos.resistencias.*` (`+2.290` novas checagens no `ci:v3`).
  - **`PUB-BESTIARIO-DE-ARTON` — `Príncipe Centauro` (`sentidos.custom`):** limpo de `2.323` chars (statblock vazado de *Protetor das Matas*) para **`"visão no escuro"`**.
  - **`PUB-BESTIARIO-DE-ARTON` — `8` poderes embutidos com rodapé/próxima criatura (`Quimera Zumbi` ×2, `Entessombra Broto`, `Corcel das Trevas` ×2, `Drachnir`, `Grifo Celestial`, `Saedius Caecilianus`, `Couatl das Trevas`):** `abilitiesRaw` limpo em `verified-fixes.json` (preservando todas as habilidades reais e removendo `3` sub-poderes lixo: `Entessombra`, `Drachnir`, `Grifilho`), e `splitAtomicAbilities()` (`scripts/bestiario-de-arton/parse-bestiario-utils.js`) endurecido para remover rodapés `"NN Criaturas [NN]"` e `"(e) ND X NN Criaturas"` na raiz.
  - **Gate D31 v2 (`scripts/lib/d29-universal-schema-rules.js`):** agora bloqueia vazamentos de statblock em `system.attributes.sentidos.custom` e vazamentos de rodapé/statblock em `description.value` de poderes embutidos `!actors.items!`.
  - **OpenSpec & Auditoria (`Regra 53`):** nova change `openspec/changes/2027-01-02-v3-9-2-subdoc-effects-senses-embedded-leaks/`, specs atualizados (`actors-specification`, `audit-validation-remediation-loop`), regressões adicionadas em `scripts/test-v3-gates.js`. Confirmado via `audit:pdf` v5 que **`Adaga da Tormenta`** e **`Ingredientes para Soro Supremo`** já existem em `pub-ameacas-art-ameacas`, e **`rt20-025-ameacas`** possui `0` ocorrências.
  - **Verificação:** `npm run ci:v3` (**`133.741` checagens | `0` erros** · `test:v3`: **`57/57`** · `audit`: **`139`** packs / `0` erros), `openspec validate --specs` (**`15/15`**), `audit:pdf` v5 (**`0`** issues D24/D27 em Bestiário e Ameaças), re-varredura local 100% (**`0`** bugs reais nos `74` packs v3), `codegraph sync` (**`7`** arquivos / **`190`** nós), `qmd update` (**`10/10`** coleções).

## v3.9.1 - 2027-01-02

- **Integridade Cross-Pack de Raças (**Gate D10 v2**), Higiene Narrativa & Tesouros (**Gate D31**), `audit:pdf` v5, reconstrução de `Príncipe Centauro`/`Roca`/`Ninho de Roca`/`Veleiro`/`O Profano` e 2 correções pós-Playwright `v3.9.0` (Regras 51–52)**:
  - **Raças × Poderes Raciais (`58/58` auditadas — `0` UUIDs quebrados):** corrigida a causa raiz em `scripts/bestiario-de-arton/items-racas.js` (`detId('${MATERIAL_ID}:Item:${pName}')` → `:item:poder:`), restaurando **25/25** vínculos `grants[].choices[].uuid` das 7 raças do Bestiário (*Elfo-do-Gelo*, *Khelk’kar*, *Vampiro*, *Manotauro*, *Lâmia*, *Drigg*, *Salamandra*).
  - **`Príncipe Centauro` (PDF pp. 139–140) reconstruído integralmente:** `int: 0`, `car: 1`, `pv: 790`, `pm: 78`, `defesa: 53` (`base: 51`), perícias completas (`ades: 20`, `atle: 20`, `fort: 30`, `inic: 16`, `inti: 15`, `luta: 46`, `perc: 20`, `refl: 16`, `reli: 20`, `sobr: 22`, `vont: 24`), `Equipamento`, `Tesouro: Nenhum.`, `Medo de Altura`, `Conjuração` e as **6 magias** (*Coluna de Chamas*, *Comunhão com a Natureza*, *Concentração de Combate*, *Curar Ferimentos*, *Pele de Pedra*, *Primor Atlético*), além da lore narrativa completa da p. 139.
  - **`Roca` & `Ninho de Roca` (PDF pp. 149/152–153):** biografia boilerplate da `Roca` substituída pela lore verbatim; criado o item standalone `Item:tesouro` **`Ninho de Roca`** (`pub-best-art-tesouros`: `23 → 24` itens / `27` chaves) e **2 RollTables** (`Ninho de Rocas: Habitantes` `1d8` e `Ninho de Rocas: Tesouro` `1d6`; `pub-best-art-tabelas`: `10 → 12` tabelas / `206` chaves).
  - **2ª Re-auditoria do PDF (`194` pp., `10` páginas de continuação / 2-col invertidas + `912` atores dos `7` `PUB-*`):**
    - **`Veleiro de Piratas Condenados` (PDF p. 125):** atributos corrigidos (`for: 0, des: 2, con: 3, int: 3, sab: 4, car: 6`, `defesa.base: 46`, `Intimidação +21`, `Pilotagem +25`, `Canhão +41 (4d12+15 trevas mais 4d12+15 frio, 19/x3, alcance longo)`).
    - **`O Profano` (PDF p. 127):** corrigidos `inic: 17`, `perc: 21`, atributos (`for: 0, des: 1, con: 4, int: 4, sab: 3, car: 8`), `defesa.base: 62`, `Intimidação +26`, `Pilotagem +30`, `Dois canhões +55` e resistências canônicas (removido `RD 20` ausente no PDF).
    - **4 `detalhes.tesouro` truncados em ponto de milhar (`parse-pdf.js`):** corrigido regex `[^.]+\.` → `(?:[^.]|\.(?=\d))+\.` e restaurados `Pistoleiro Mecânico` (`T$ 1.000`), `Campeão de Mitral` (`T$ 4.000`), `Lagarto-de-Megalon` (`T$ 2.560`) e `Mecanófago` (`T$ 3.000`). Confirmados apenas `Ankthyr` e `Roca` com `Tesouro Especial / veja ...` nos 912 atores.
  - **Biografias limpas (`+80` criaturas do Bestiário, `verified-fixes.json`: `114` entradas):** eliminados todos os textos boilerplate e vazamentos de habilidades/parceiros/tags/cabeçalhos adjacentes.
  - **2 ajustes pós-Playwright ao vivo `v3.9.0`:**
    - `Essência de mana` (`PUB-LIVRO-BASICO`): regex em `inferDamageAndHealRolls()` corrigida para gerar **`curapm`** em vez de `curapv`.
    - `Calor Natural` (`Salamandra`, `PUB-BESTIARIO-DE-ARTON`): `ActiveEffect` marcado como `disabled: true` com nota indicando o slot `ofi0..ofi9` do personagem (evitando a chave genérica `ofic`).
  - **OpenSpec, SDD & Gates (`Regras 51–52`):** nova change `openspec/changes/2027-01-02-v3-9-1-race-grants-bio-integrity-continuations/`, **Gate D10 v2** (write-time em `v3-pack-writer.js` + cross-pack em `validate-spec-conformance.js`), **Gate D31** (boilerplate, vazamentos de habilidades/parceiros/cabeçalhos e `detalhes.tesouro` truncado em `d29-universal-schema-rules.js`), **`audit:pdf` v5** (`specialTreasures`) e regressões em `test-v3-gates.js`.
  - **Verificação:** `npm run ci:v3` (**`131.451` checagens | `0` erros** · `test:v3`: **`56/56`** · `audit`: **`139`** packs / `0` erros · `Gate D5`: **`8.201`** `@UUID`), `audit:pdf` v5 (**`exit 0`**), `openspec validate --specs` (**`15/15`**), `codegraph sync` (**`45`** arquivos / **`773`** nós), `qmd update` (**`10/10`** coleções).

## v3.9.0 - 2027-01-02

- **Extração PDF Universal ciente de colunas, saneamento global das 7 publicações `PUB-*` (`2.197` páginas / `74` packs v3 / `21.114` chaves), **Gates D28–D30** (`strict: true` global), correção integral de magias (`Conjurar Noggs`, `Megalon`, `544` `onuse` do *Livro Básico*), rolagens automáticas, **`Presente de Wynlla`** (*Atlas de Arton*, PDF p. 113) e **Regras 46–50** (OpenSpec/SDD)**:
  - **Extração Universal (`scripts/extract-pdf-universal.py`):** PyMuPDF (`fitz`) com reconstrução de bandas horizontais para **1, 2 e 3 colunas**, `lead` tipográfico, filtro de marcas d'água e números de página seguro para tabelas, e geração automática de `relatorio_extracao` (`completeness_score`, `low_text_pages`, `swapped_raw_pages`, `swapped_layout_pages`, `detected_statblocks`, `detected_tables`, `detected_items`, `detected_sidebars`). Wired em `scripts/catalogo-extract.js`; **7/7 PDFs (`2.197` páginas)** re-extraídos em `catalogo/materiais/<PUB-ID>/extracao-universal.json.gz` e sincronizados em `catalogo/catalogo.json` via `scripts/sync-catalogo-universal.js`.
  - **Endurecimento pós-`v3.8.1` de `PUB-BESTIARIO-DE-ARTON` (`183 → 187` atores, `1.899 → 2.113` chaves, Gate D28 / Regra 46):** zero vazamentos estatísticos em biografias, sub-poderes atômicos para habilidades multi-opção (*Múltiplas Caudas*, *Pesadelo Primordial* + 4 *Natureza do Pesadelo*), **4 Mestres do Pesadelo nomeados** (*Arquean*, *Zulfahar*, *Daennya*, *Tolzir*) + `Mestre do Pesadelo` genérico, *Judara*, *Rhayrachay*, *Rodrocentar*, *Ankhenaten* `Emanação` separada e 8 correções de parser/lore. Verificado que `Decúria Condenada`/`Centurião Condenado` (PDF p. 110) já existem no pack como `Decúria Retornada`/`Centurião Retornado`.
  - **Saneamento Global & Gate D29 em `strict: true` (Regras 47–48):** criada fonte única `scripts/lib/d29-universal-schema-rules.js` (write-time em `v3-pack-writer.js` e pós-build em `validate-spec-conformance.js`) cobrindo `npc`, `hazard`, `arma`, `equipamento`, `consumivel`, `tesouro`, `magia`, `poder`, `classe`, `race`, `comodo` e `mobilia`. Todos os **173** achados iniciais zerados (`equipado: false` em equipamentos, `inferPowerExecucao()` em poderes com `custo > 0`, `ActiveEffects` em `Parceiro:`, `proposito` válido, 5 `Magias` → `Conjuração`, *Avatar de Hyninn Hyninn*, 0 SVGs em itens/macros/cabeçalhos de tabela).
  - **Completude Operacional & Rolagens Automáticas (Regra 49):**
    - `system.detalhes.source` preenchido em **138** atores (`0` ausentes em todas as 7 publicações);
    - `stripRedundantSpeedText()` (`scripts/lib/d24-token-rules.js`) corrigido para preservar vírgula decimal (`/,(?!\d)\s*/`, corrigindo `Lacedon Lacerado`), limpando **154** `detalhes.movimento` redundantes (preservadas apenas 3 regras especiais legítimas em *Deuses de Arton*: *Avatar de Nimb*, *Gigante Máximo*, *Gigante Real*);
    - criado `inferDamageAndHealRolls()` (`curapv`, `curapm`, `perda`, `dano`, `formula`; ignora `Parceiro:`, durações, invocações e reduções de queda), adicionando rolagens acionáveis em **44 consumíveis** e **1.048 poderes embutidos** (`0` pendências);
    - `scripts/audit-pdf-completeness.js` atualizado para priorizar `extracao-universal.json.gz` (eliminando o ponto cego de `PUB-VOZ-DAS-MARES`) e detectar automaticamente cabeçalhos `Nova Magia:`.
  - **Revisão Integral de Magias, Itens & Gate D30 (Regra 50):**
    - **`Conjurar Noggs` (*Bestiário*, PDF p. 130):** restauradas as 2 frases finais omitidas, adicionado bloco de aprimoramentos em `description.value`, preenchido `system.aprimoramentos[]`, texto verbatim nos 2 efeitos `onuse` e `flags.tormenta20.aumenta: true` no `+2 PM` (+ correção de aninhamento `flags.tormenta20.tormenta20`).
    - **`Megalon` (*Bestiário*, PDF p. 121 + Errata p. 190/194):** texto integral + `system.aprimoramentos[]` + rolagem `1d12` + 2 `ActiveEffects` aplicáveis (`Alvo: For +4/RD 5`, `Parceiro: Def +2`) e `changes[]` nos aprimoramentos numéricos.
    - **`PUB-LIVRO-BASICO`:** preenchida `e.description` integral em todos os **544** efeitos `onuse`; `aumenta: true` em *Toque do Horizonte* (*Heróis*) e *Toque de Megalokk* (*Deuses*, + `RD 5`). Total: **260 magias | 744 efeitos `onuse` | 0 descrições vazias | 0 erros D29+D30**.
    - **`ActiveEffects` adicionados sem dupla contagem:** `Calor Natural`, `Resiliência Sombria` (*Bestiário*), `Manto da Aranha`, `Faixas do Pugilista`, `Robe do Arquimago` (*Livro Básico*), `Arsenal do Oceano`, `Sangue Orc`, `Feroz` (*Ameaças*).
    - **Item ausente encontrado na re-auditoria dos 7 PDFs:** **`Presente de Wynlla`** (*Poder de Magia*, `PUB-ATLAS-DE-ARTON`, PDF p. 113) adicionado em `pub-atlas-art-poderes` (`79 → 80` poderes, `93 → 94` itens) e linkado nos diários.
  - **Auditoria Profunda Playwright (`screen-audit.js` + `validate-foundry-playwright.js`):** adicionado `evaluateUniversalLiveIntegrity()`, amostragem de `['arma','equipamento','magia','poder']` e validação de `packFolders` no `--smoke`.
  - **OpenSpec & Verificações:** nova change `openspec/changes/2027-01-02-v3-9-0-universal-sdd-gates-d29-d30/`, novo spec `openspec/specs/universal-extraction-pipeline/spec.md`, specs atualizados (`actors-specification`, `items-specification`, `audit-validation-remediation-loop`, `publicacoes-t20-valido`) e **Regras 46–50**. **`npm run ci:v3`**: **`131.258` checagens | `0` erros** (`test:v3`: **54/54**, `Gate D5`: **8.198** `@UUID`), `test-screen-audit + test-playwright-biography`: **31/31**, `audit:pdf --strict`: **7/7**, `openspec validate --specs`: **15/15**.

## v3.8.1 - 2027-01-01

- **Reconstrução profunda pós-`v3.8.0` de *Tormenta 20 — Bestiário de Arton (JdA)* (`PUB-BESTIARIO-DE-ARTON`), 3ª re-auditoria exaustiva das 194 páginas do PDF, **Gate D27 v2**, **`audit:pdf` v4** e **Regra 45** (OpenSpec/SDD)**:
  - **182/182 vozes e reportes de campo realmente únicos (`scripts/bestiario-de-arton/actor-voices.js`):** eliminados os 166 templates Mad-Libs (`RATIONAL_TEMPLATES`, `GRUNK_ANGLES`, `SOUND_PREFIXES`, `ACTION_TAILS_BY_TYPE`) que restavam na `v3.8.0`. Cada um dos 182 NPCs agora possui citação/onomatopeia autoral (`#800000`) e reporte específico de *Grunk Ferroforja, Goblin Escriba* (`#006400`), com **0** duplicatas, **0** travessões e **0** termos meta-RPG.
  - **Movimento canônico `tormenta20 1.5.015` (`scripts/bestiario-de-arton/parse-bestiario-utils.js`, `actors-bestiario.js`):** `parseMovementObject()` substitui o overwrite plano `{ walk: 9 }` pelo schema oficial `{ walk: { base, bonus: [] }, burrow, climb, fly, swim, hover, unit: 'm', tags: [] }` (com trava fail-fast em `v3-pack-writer.js` e Gate D27 v2).
  - **Ataques multi-hit (`x2`–`x4`), `tipo` e `empunhadura`:** `parseAttacksCanonical()` agora captura multiplicadores `(?:x(\d+)\s*)?` antes de `+atk` (preservando **97 armas multi-ataque** em vez de descartar `x2`/`x3`/`x4` em 35 armas), grava `system.tipo` (`corpo-a-corpo`/`distancia`) e `empunhadura: 'uma'` (tanto nas armas embutidas quanto nas 3 armas standalone em `pub-best-art-armas`).
  - **Habilidades atômicas limpas & zero dumps `Magias` (`splitAtomicAbilities()`):** eliminados **15** dumps brutos `"Magias"` (agora resumidos em trait `Conjuração`), eliminados lixos de cabeçalho (`Deslocamento`, `Corpo a Corpo`, `Médio`, `Até`), restaurada **`Congelar as Trevas`** (*Bhargaal*) via `as/os/ao/às` na regex de título, corrigido `leakCut` para exigir os 6 atributos completos (restaurando **`Magia Acelerada`** e **`Veneno`** no *Vulto Rastejante*), preservadas habilidades próprias homônimas a magias com sufixo **`(Habilidade)`** (*Rogar Maldição (Habilidade)* na *Fera-da-Desgraça*, *Teia*, *Controlar Plantas*, *Comunhão com a Natureza* — Gate D1 limpo) e gerados `rolls[]` de manobra (`type: 'formula'`, `1d20+X`) para *Agarrar Aprimorado* e similares.
  - **3ª re-auditoria PDF × packs (`verified-fixes.json`: `27 → 34` overrides):** corrigidos todos os swaps de PDF em 2 colunas e fichas com `abLen=0` (*Megapeia* que vazava *Nagah Pugilista*, *Príncipe Centauro*, *Vampiro Príncipe da Noite*, *Enxame Taturana*, *Drigg Artesão*, *Aspecto de Sszzaas*, *Ginete do Pavor*, *Manotauro Selvagem*, *Mantícora Zumbi*, *Legionário Retornado*, *Decúria Retornada*, *Centurião Retornado*, *Pileus Mago (estágio três)* e *Vulto Rastejante*). `pub-best-art-ameacas` expandido para **`1.899` chaves LevelDB** (`1.035` itens embutidos).
  - **Itens standalone (`pub-best-art-poderes`: `127 → 178` chaves LevelDB):** **26/26 `Parceiro:`** com **ActiveEffects por nível** (`disabled: true, transfer: true`; antes 21 tinham 0 AEs), `execucao` ativa em *Fontes de Poder* (`full`), *Emanações* (`free`) e *Partes Modulares* (`action`/`move`/`reaction`/`full`), e `equipado: false` em *Armadura de Papelão* e *Ferramenta de Brinquedo*.
  - **Evolução de SDD, Pipeline & Auditoria (`Gate D27 v2`, `audit:pdf` v4, Regra 45):**
    - `scripts/lib/d27-actor-fidelity-rules.js`: agora bloqueia `movement.walk` plano, `empunhadura: "uma-mao"`, `equipado: true` em equipamento de compêndio, poderes lixo/truncados, templates Mad-Libs de voz/reporte e `Parceiro:` sem ActiveEffects.
    - `scripts/audit-pdf-completeness.js` **v4**: detecta automaticamente páginas 2-colunas invertidas (`For/Des/Con` antes de `Defesa` — **14** páginas reportadas no Bestiário), conta armas multi-ataque `xN` antes de `+atk` (**45** no PDF) e executa `checkPackD27Fidelity()` no modo `--strict`.
    - `openspec/config.yaml` (Regra **45**), `openspec/specs/actors-specification/spec.md`, `openspec/specs/audit-validation-remediation-loop/spec.md`, `openspec/specs/publicacoes-t20-valido/spec.md`, `openspec/changes/2026-12-30-pub-bestiario-de-arton/` e `scripts/test-v3-gates.js`.
  - **Verificação:** `npm run ci:v3` (**exit 0**: `test:v3` **50/50**, `audit` **100%** em **139** packs, `validate:conformance` **129.868 checagens / 0 erros**, Gate D5 **8.188 links `@UUID`**, Gate D12 **74/74 packs `PUB-*`**), `audit:pdf --strict` v4 (**exit 0**, `0` issues D24/D27), `openspec validate --specs` (**14/14**).

## v3.8.0 - 2026-12-31

- **Reconstrução canônica integral de *Tormenta 20 — Bestiário de Arton (JdA)* (`PUB-BESTIARIO-DE-ARTON`), correção de 8 vazamentos de statblock no parser, hierarquia `packFolders` alinhada, **Gate D27** e Regra 44 (OpenSpec/SDD)**:
  - **Correção estrutural dos 182 NPCs (`pub-best-art-ameacas`: `786 → 1.822` chaves LevelDB, `183` atores):**
    - **Perícias (Regra 4):** recalculadas todas as 34 perícias via `outros = target - meionivel - atr - (treinado ? treino : 0)`, eliminando desvios sistemáticos (ex.: *Lobisomem Bárbaro*: `fort 17/outros 8`, `refl 11/outros 6`).
    - **Ataques & Armas (`279` armas embutidas):** reconstruídas via `buildWeaponAttack()` com `bonusDano`, `extraDano`, `ataques` (`Duas`/`Três`/`Quatro`), `criticoM`/`criticoX` e `proposito` canônico (`corpo-a-corpo`, `disparo`, `arremesso` — **0** `'ataque-a-distancia'`).
    - **Habilidades atômicas (`577` `Item:poder`, `0` blobs):** eliminados os 176 blobs `"Habilidades de <Nome>"`, cada habilidade agora é um item atômico com `execucao`, `custo`, `cd`, `resistencia` e `rolls[]`.
    - **Magias embutidas canônicas (`122` `Item:magia`, `540` ActiveEffects/`onuse`):** clonadas via `scripts/spell-library.js` com Gate D18 limpo (zero `CD \d+`), ícones `.webp` verificados e ActiveEffects persistidos em `!actors.items.effects!` (`origin: Actor.<id>.Item.<spellId>`).
    - **Resistências & Imunidades estruturadas (`135` NPCs):** parseadas para as 13 chaves oficiais de `system.tracos.resistencias` + `ic.value` (corrigido regex `/,|e/i` → `/,|\be\b/i`, `(?:dano\s+de\s+)?` e vulnerabilidade a veneno → `perda.vulnerabilidade`).
    - **Citações, notas e lore (`182/182` vozes únicas):** criados `scripts/bestiario-de-arton/actor-voices.js` (182 falas/onomatopeias únicas `#800000` + 182 notas de campo únicas de *Grunk Ferroforja, Goblin Escriba* `#006400`, zero travessão) e `extractCompleteLore()` (lore completa re-extraída do PDF sem dump de statblock, sem cortes no meio de palavra e sem duplicação de legenda-sombra).
    - **Correção de 8 vazamentos de statblock em `parsed-creatures.json` (`verified-fixes.json` + `replaceSkills: true`):** restaurados direto do PDF os blocos completos de *Bhargaal* (p. 39), *Bugbear Conquistador* (p. 41), *Canifado* (p. 43), *Fera-da-Desgraça* (p. 83), *Alto Ceifeiro Sombrio* (p. 50), *Pesadelo Polivalente* (p. 148), *Entessombra* (p. 77) e *Ankhenaten, a Rainha de Antylia* (pp. 107–108).
  - **Itens standalone (`pub-best-art-*`):** *Arma Quebradiça (Mercadoria Falsificada)* movida para `pub-best-art-armas` (`2→3`, `equipamentos: 4→3`), `equipado`/`equipado2` adicionados em *Amuleto de Neruíte*, `rolls[]` adicionados em *Veneno Ósseo* e *Bomba Óssea*, e `execucao` corrigida nos 10 poderes raciais com `custo > 0` que estavam como `'passive'`.
  - **Organização de pastas:** `module.json` `packFolders` reordenado para espelhar `pub-ameacas-art-*` (`ameacas, armas, equipamentos, consumiveis, tesouros, magias, poderes, racas, diarios, tabelas, macros`) e criado **`scripts/unify-foundry-folders.js`** (Playwright) para sincronizar `core.compendiumConfiguration` ao vivo no Foundry e remover pastas órfãs vazias.
  - **Evolução de SDD & Pipeline (**Gate D27**, Regra 44):** criado **`scripts/lib/d27-actor-fidelity-rules.js`** integrado a `validate-spec-conformance.js` (bloqueia globalmente `equipamento.tipo === 'arma'`, e em modo estrito `PUB-BESTIARIO-DE-ARTON` bloqueia blobs de habilidades, citações/notas genéricas, resistências não estruturadas, `proposito: 'ataque-a-distancia'` e `custo > 0` com `execucao: 'passive'`); atualizados `openspec/config.yaml` (Regra 44), `openspec/specs/audit-validation-remediation-loop/spec.md`, `openspec/specs/publicacoes-t20-valido/spec.md` e `scripts/test-v3-gates.js`.
  - **Verificação:** `test:v3` (**50/50**), `audit` (**100%** em **139** packs), `audit:pdf --strict` (**exit 0**, `0` issues D24), `validate:conformance` (**129.387 checagens, 0 erros**, Gate D5 **8.188 links `@UUID`**, Gate D12 **74/74 packs `PUB-*`**), `openspec validate --specs` (**14/14**).

## v3.7.0 - 2026-12-30

- **Processamento integral de *Tormenta 20 — Bestiário de Arton (JdA)* (`PUB-BESTIARIO-DE-ARTON`), *Baú Secreto dos Monstros*, 10/10 correções da *Errata* (p. 190), duas rodadas de re-auditoria exaustiva das 194 páginas, **Gate D26**, `audit:pdf` v3 e evolução OpenSpec/SDD (Regras 42–43)**:
  - **`PUB-BESTIARIO-DE-ARTON` (`packs/publicacoes/bestiario-de-arton/pub-best-art-*`, 11 novos packs, `module.json`: `128 → 139` packs, `11.447` docs raiz, `64.935` chaves LevelDB)**:
    - **`pub-best-art-ameacas` (`183` atores, `786` chaves LevelDB):** `181` NPCs do Apêndice B (`ND 1/4` a `ND S`, incl. overrides PDF-verificados — *Rodrocentar* corrigido para `6d20+90 mais 8d8 impacto` + *Âmbar dourado*, *Lobisomem Bárbaro* e *Lobisomem Fidalgo* com ataques multiforma explícitos e perícias exatas, *Saedius Caecilianus* com `gládio certeiro` dedupado) + **`Ankhenaten (Chefe Final — Mestra da Fonte)`** (PV `1520` / PM `171`, *Baú Secreto* p. 1) + **`Briga de Taverna`** (`Actor:hazard`, p. 130). Pastas `<Categoria> → ND X` (profundidade `2 <= 3`), 100% PNGs quadrados `assets/tokens/2mtt/*.png` sob Gate D24 estrito, **0** armas com prefixo `E `/`Ou `/`Mais ` (115 corrigidas) e **0** duplicações de legenda-sombra do PDF (37 limpas via `sanitizeText()`).
    - **`pub-best-art-racas` (`7` `Item:race`):** 5 da *Tabela A-1* (*Elfo-do-Gelo*, *Lâmia*, *Manotauro* [Errata `Sab -1`], *Salamandra*, *Vampiro* [Errata `+1 em dois atributos exceto Con`]) + *Drigg* e *Khelk’kar* (*Baú Secreto* p. 2), com `atributosDinamicos` e `grants[].choices[].uuid`.
    - **`pub-best-art-poderes` (`103` poderes, `0` SVG):** `47` traços/poderes raciais (incl. **11** *Bênçãos Vampíricas*, **9** poderes de raça [*Alma da Fornalha* p. 151 + 8 *Baú Secreto* p. 3] e **2** chassis de Golem [*Palha*, *Topiaria*]), **26** parceiros/engenhômatos/familiares da *Tabela A-2* (Errata: *Chacal* = `Montaria (Pequeno)`), **22** poderes de *Chefes Finais* (**6** *Fontes de Poder*, **4** *Emanações*, **12** *Partes do Vilão Modular*) e **8** poderes de *Licantropia / Lobisomem* (*Controlar Licantropia* Poder de Destino + 5 habilidades + 2 formas, pp. 109–111).
    - **`pub-best-art-magias` (`2`), `armas` (`2`), `equipamentos` (`4`), `consumiveis` (`7`), `tesouros` (`23`):** *Megalon* (Transmutação, Errata p. 190, 4 `onuse`), *Conjurar Noggs* (Convocação, 2 `onuse` + `rolls[]`), *Machado de Lenha* (p. 71), *Gládio* (p. 105), *Amuleto de Neruíte* (p. 147, Acessório Maior com AE ativo `RD psíquico 20`), 3+2 *Mercadorias Falsificadas* (p. 129), *Veneno Ósseo*, *Bomba Óssea*, *Mel de Abelha-Grifo*, *Língua Amaldiçoada*, *Pena de Fênix*, *Carapaça de Ankthyr*, *Osso Entalhado*, *Cera de Abelha-Grifo* e 20 reagentes extraíveis / larva.
    - **`pub-best-art-tabelas` (`10` RollTables contínuas `1..max`), `pub-best-art-diarios` (`7` diários com 100% `@UUID` — `8.188` links no Gate D5 global) e `pub-best-art-macros` (`7` macros assíncronas Foundry v13-safe incl. *Teste de Licantropia* e *Gerador de Quimera Zumbi*).**
  - **Higiene de ícones:** corrigidos 5 caminhos não verificados em `scripts/bestiario-de-arton/helpers.js` e adicionado `safeIcon()` em `tables.js`.
  - **Todas as 10 correções da Errata oficial (p. 190) aplicadas:** *Grifilho*→Animal, *Khelk’kar*→Monstro (`khelk’kar`), *Lâmias*→Monstro (`lâmia`), *Saedius Caecilianus*→gládio certeiro, *Manotauro*→Sab `-1`, *Megalon*→Transmutação, *Nogg*→Construto, *Salamandras*→Espírito (`salamandra`), *Vampiro*→`+1 em dois atributos (exceto Con)` e *Chacal*→Montaria (Pequeno).
  - **Evolução de SDD, Pipeline & Auditoria (`Gate D26`, `audit:pdf` v3, Regras 42–43):**
    - Criada fonte única **`scripts/lib/d26-hygiene-rules.js`** (Gate D26) integrada a `validate-spec-conformance.js`: bloqueia globalmente nomes de arma com conjunções/pontuação iniciais ou espaços duplos, e em modo estrito (`PUB-BESTIARIO-DE-ARTON`) bloqueia palavras duplicadas por errata/legenda-sombra, ícones não verificados/SVG em `Item`/`RollTable`/`Macro` e NPCs multiforma sem armas embutidas.
    - Evoluído **`scripts/audit-pdf-completeness.js` v3**: varre `CD X para extrair`, itens com tipo+`T$`/`espaço`, definições parentéticas `(Poder de ...)`/`(Material Especial)`/`(Veneno)`/`(Catalisador)`/`(Acessório)`, `Corpo a Corpo Conforme`, `Errata:`, `Baú Secreto`, `Personagens <Tipo>` e `Tabela N:` de dígito único.
    - Atualizados `openspec/config.yaml` (Regras **42–43**), `openspec/specs/audit-validation-remediation-loop/spec.md`, `openspec/specs/publicacoes-t20-valido/spec.md`, `scripts/test-v3-gates.js` e `README.md`.
  - **Verificação:** `test:v3` (**49/49**), `audit` (**100%** em **139** packs), `audit:pdf --strict` (**0 issues D24**), `validate:conformance` (**124.276 checagens, 0 erros**, Gate D5 **8.188 links `@UUID`**, Gate D12 **74/74 packs `PUB-*`**), `openspec validate --specs` (**14/14**).

## v3.6.1 - 2026-12-29

- **Hotfix crítico `tormenta20 1.5.015` encontrado no teste ao vivo via Playwright — eliminação de crash `res.bonus is not iterable` em 16 efeitos de 4 publicações + endurecimento global do Gate D25**:
  - **Causa raiz (confirmada por probe ao vivo no Foundry `13.351` + `tormenta20 1.5.015`):** `actor.system.tracos.resistencias` possui apenas **13 chaves válidas** com `bonus: Array` (`dano`, `perda`, `acido`, `corte`, `eletricidade`, `essencia`, `fogo`, `frio`, `impacto`, `luz`, `psiquico`, `perfuracao`, `trevas`). As chaves inexistentes `magia`, `medo` e `mental` gravam um número escalar em `res.bonus` e derrubam `ActorT20._safePrepareData()` com `TypeError: res.bonus is not iterable`, impedindo a aplicação de *todos* os demais efeitos do ator!
  - **Correção em todos os 4 livros afetados (16 ocorrências → `0`):** migrados para `system.modificadores.pericias.resistencia` (`mode: 2`, `disabled: true`):
    - **`PUB-ATLAS-DE-ARTON`:** *Bandoleiro da Fortaleza*, *Cativo das Fadas* (separado em `+1 PV/nível` e `RM +2`), *Turista da Academia* e *Tatuagem Mística (Resistência a Magia +2)*.
    - **`PUB-LIVRO-BASICO`:** *Encanto de Armadura: Abascanto*, *Enfeite de elmo*, *Superstição* e *Convencido*.
    - **`PUB-DEUSES-DE-ARTON`:** *Patuá*.
    - **`PUB-HEROIS-DE-ARTON`:** *Covarde*, *Expurgo de Wynna*, *Vigilante do Calabouço*, *Resiliência de Wynlla*, *Postura de Combate: Quebra-Magia* e *Explicação Científica*.
  - **Gate D25 endurecido globalmente (`scripts/lib/d25-origin-rules.js`, `v3-pack-writer.js`, `validate-spec-conformance.js`, `test-v3-gates.js`):** agora bloqueia qualquer chave fora das 13 válidas em `system.tracos.resistencias.*` em **todos** os packs `PUB-*`.

## v3.6.0 - 2026-12-29

- **Processamento integral de *Tormenta 20 — Atlas de Arton (JdA)* (`PUB-ATLAS-DE-ARTON`), re-auditoria exaustiva das 484 páginas, correções retroativas em `PUB-LIVRO-BASICO`, **Gate D25**, `audit:pdf` v2 e evolução OpenSpec/SDD (Regras 40–41)**:
  - **`PUB-ATLAS-DE-ARTON` (`packs/publicacoes/atlas-de-arton/pub-atlas-art-*`, 9 novos packs, `module.json`: `119 → 128` packs, `116` docs raiz, `349` chaves LevelDB)**:
    - **`pub-atlas-art-ameacas` (`5` perigos ambientais/regionais `Actor:hazard`):** *Área de Caos Arcano* (ND 6), *Campo de Restrição de Vectora* (ND 5), *Fiscalização da Milícia de Vectora* (ND 3), *Extração de Madeira Tollon* (ND 8) e *Campo de Energia Positiva de Galrasia* (ND 5), organizados em `Perigos Regionais → ND X` (profundidade `2 <= 3`), 100% PNGs quadrados `assets/tokens/2mtt/*.png` sob Gate D24 estrito. (O PDF possui `0` statblocks de NPC e `0` magias novas.)
    - **`pub-atlas-art-poderes` (`79` poderes, `148` chaves LevelDB, `0` SVG):** **66 Origens Regionais** únicas em `Origens Regionais → <Região>` (paridade 1-a-1 com `Tabela: Origens Regionais` p. 473; *Amazona de Hippion* unificada em *Deheon* citando *Namalkah*), incluindo ActiveEffects canônicos (`tormenta20 1.5.015`: `@nivel` em `pv.bonus.total` e `system.tracos.resistencias.*.bonus`) em *Bandoleiro da Fortaleza* (`medo +5`), *Cativo das Fadas* (`magia +2`, `pv @nivel`), *Guardião Glacial* (`frio +5`), *Insurgente Tapistano* (`pv 2 + @nivel`), *Querido Filho* (`frio +5`, `trevas +5`), *Recruta da Fênix* (`pv @nivel`, `fogo +5`) e *Turista da Academia* (`magia +2`); **6** `Parceiro: Alikunhá (<Elemento>)`; **4** parceiros regionais (*Irmão Cavalo*, *Kami Incorpóreo*, *Animal Convocado*, *Povo Comum*); **3** regras em quadro (*Encontrando-se Consigo Mesmo*, *Por um Punhado de Tibares*, *Personagens Puristas*).
    - **`pub-atlas-art-armas` (`1`), `equipamentos` (`8`), `consumiveis` (`4`) e `tesouros` (`1`) — `14` itens standalone:** *Ferramenta Agrícola*, 3 *Tatuagem Mística* (corrigido AE `RM +2`), *Aparato Mágico*, *Lupa*, *Títulos de Terras Expirados*, *Fragmento de Estandarte*, *Tatuagem de Tripulação*, *Macarrão de Caravana* (preço corrigido `T$ 2 → T$ 5` + efeito em jogo), *Assado Deheoni* (`T$ 10`), *Buquê de Thantalla* (`T$ 150`), *Treckod* (`T$ 50`, p. 254) e *Fardo de Madeira Tollon*.
    - **`pub-atlas-art-tabelas` (`6` RollTables contínuas `1..max`), `pub-atlas-art-diarios` (`7` diários cartográficos incl. *O Vigintílogo* completo, *Calendário Artoniano* e *Índice Completo* 100% `@UUID`, typo `rarely → raramente` corrigido) e `pub-atlas-art-macros` (`5` macros assíncronas Foundry v13).**
  - **Correções retroativas capturadas pelo Gate D25 em `PUB-LIVRO-BASICO`**:
    - *Encanto de Armadura: Abascanto* (`scripts/livro-basico/items-aprimoramentos.js`): adicionado AE ausente `system.tracos.resistencias.magia.bonus = 5`.
    - *Enfeite de elmo* (`scripts/livro-basico/items-equipamento.js`): corrigida chave errada `system.modificadores.pericias.resistencia` → `system.tracos.resistencias.medo.bonus = 2`.
  - **Evolução de SDD, Pipeline & Auditoria (`D25`, `audit:pdf` v2, Regras 40–41)**:
    - Criada fonte única **`scripts/lib/d25-origin-rules.js`** (Gate D25) compartilhada entre `v3-pack-writer.js` (*write-time*) e `validate-spec-conformance.js` (pós-build), garantindo ActiveEffects de `+1 PV/nível`, RD e RM em Origens e Equipamentos e Defesa condicional `disabled: true`.
    - `PUB-ATLAS-DE-ARTON` incluído em `D24_STRICT_MATERIALS` (`scripts/lib/d24-token-rules.js`).
    - Evoluído **`scripts/audit-pdf-completeness.js` v2** (`PUB-ATLAS-DE-ARTON` explícito no `slugMap`, detecção de quadros `Efeitos em Jogo`/`Em termos de jogo`/`Preço: T$`/`teste estendido`/`perigo complexo` e páginas `<80` chars — reportou automaticamente `PDF p.171`, `p.280`, `p.466` e `40` páginas `<80` chars).
    - `openspec/config.yaml` (Regras **40–41**), specs `publicacoes-t20-valido` e `audit-validation-remediation-loop`, changes `2026-12-29-pub-atlas-de-arton` e `2026-12-29-pub-atlas-de-arton-reaudit`.
  - **Verificação:** `test:v3` (**47/47**), `audit` (**100%** em **128** packs / **11.092** docs raiz / **63.729** chaves LevelDB), `audit:pdf --strict` (**0 issues**), `validate:conformance` (**111.371 checagens, 0 erros**, Gate D5 **7.828 links `@UUID`**, Gate D12 **63/63 packs `PUB-*`**), `openspec validate --specs` (**14/14**).

## v3.5.1 - 2026-12-29

- **Revisão integral de tokens 2-Minute Tabletop (`492/492` substituídos), reorganização `Categoria → ND` em `PUB-AMEACAS-DE-ARTON` e retroativamente em `PUB-LIVRO-BASICO`, versões expandidas de `Conjurar Monstro` e `Conjurar Mortos-vivos`, **Gate D24**, `npm run audit:pdf` e evolução OpenSpec/SDD (Regras 38–39)**:
  - **Tokens 2MTT oficiais novos (`assets/tokens/2mtt/`, `919` PNGs):** baixados **153 novos tokens PNG CC BY-NC 4.0** de `tools.2minutetabletop.com` (dragões cromáticos/metálicos/orientais `lungdragon.png`, cavalos, unicórnio, camelo, elefante, mamute, rinoceronte, leão, tigre, hiena, gnoll, bulette, quimera, mantícora, mímico, otyugh, hidra, kraken, água-viva, sapo gigante, morcego, estirge, harpia, cocatriz, dinossauros, gárgula, hobgoblin, bugbear, goblin, kobold, orc, samurai, ninja, oni, tengu, kappa, naga, treant, cubo gelatinoso, lich, múmia, sereia, pistoleiro, tarrasque, polvo, espada voadora), removidos 4 arquivos de humor/decoração e criado `scripts/ameacas-de-arton/actor-tokens.js` descartando **100%** dos tokens legados/raiz/distorcidos (`492/492` em `2mtt/`, `non-2mtt: 0 | bad-aspect: 0 | missing-file: 0 | img!=tok: 0`).
  - **Pastas `Categoria → ND` (profundidade `2 <= 3`):**
    - `PUB-AMEACAS-DE-ARTON`: criado `scripts/ameacas-de-arton/actor-categories.js` — **354 pastas** em **35 categorias** (30 do Sumário do Cap. 1 + `Doenças`, `Maldições`, `Fenômenos Rubros`, `Novos Perigos`, `Perigos Complexos`) subdivididas por `ND X`.
    - `PUB-LIVRO-BASICO` (retroativo): atualizado `scripts/livro-basico/build.js` (`ACTOR_CATEGORY_MAP`) — **84 pastas** em **12 categorias** (`Animais`, `Construtos`, `Dragões`, `Duyshidakk`, `Ermos & Monstros`, `Humanoides & Bandidos`, `Mortos-Vivos`, `Perigos`, `Perigos Complexos`, `Puristas`, `Tormenta & Cultos`, `Trolls`) subdivididas por `ND X`, mantendo os 83 retratos oficiais `systems/tormenta20/icons/ameacas/*.png` pareados com tokens 2MTT.
  - **Magias expandidas em `pub-ameacas-art-magias` (`7 → 9` magias / `448 → 450` itens standalone):**
    - **`Conjurar Monstro (Ameaças de Arton)`:** texto base integral + `12` aprimoramentos do Livro Básico (p. 185) + `2` aprimoramentos de kobolds (*Ameaças de Arton*, p. 181) = **`14` efeitos `onuse`**.
    - **`Conjurar Mortos-vivos (Ameaças de Arton)`:** texto base integral + `3` aprimoramentos do Livro Básico (p. 186) + *Soterrados*, *Fúrias de Tauron*, *Guerreiros Perpétuos* e *Zumbis Peçonha* (*Ameaças de Arton*, p. 405) = **`7` efeitos `onuse`**.
    - `scripts/ameacas-de-arton/journals.js` atualizado para referenciar ambas.
  - **Correções de causa raiz & re-auditoria completa das 436 páginas:**
    - `scripts/create-entry.js`: `buildHazardActor()` passa a aceitar `tokenImg` além de `tokenTexture` (evita fallback silencioso para `resolveToken()`).
    - `scripts/lib/d24-token-rules.js`: fonte única de verdade compartilhada entre `v3-pack-writer.js` (*write-time*) e `validate-spec-conformance.js` (pós-build) + `stripRedundantSpeedText()` limpando `9m (6q)` redundante nos **104 NPCs legados** de `PUB-AMEACAS-DE-ARTON` (0 residuais).
    - Novo auditor reutilizável `scripts/audit-pdf-completeness.js` (`npm run audit:pdf`): confirmou apenas 2 sidebars `+X PM:` fora do capítulo de magias (p. 181 e p. 405 — ambas cobertas) e todas as 14 `Tabela X-Y`/`A-D`.
  - **OpenSpec / SDD & Testes:** `openspec/config.yaml` (Regras **35, 38 e 39**), specs `publicacoes-t20-valido`, `actors-specification` e `audit-validation-remediation-loop` atualizados com cenários BDD, change `2026-12-29-v3-5-1-tokens-pastas-conjurar`, `test:v3` (**44/44 → 45/45**), `audit:pdf --strict` (**0 issues D24, 0 `"Atores"`, 0 movimento redundante**), `ci:v3` (**109.209 checagens, 0 erros**, Gate D5 **7.570 links**, Gate D12 **54/54 packs**), `openspec validate --specs` (**14/14**).

## v3.5.0 - 2026-12-28

- **Processamento integral de *Tormenta 20 — Ameaças de Arton (JdA)* (`PUB-AMEACAS-DE-ARTON`), duas rodadas de re-auditoria completa das 436 páginas, Gates **D22–D23** e evolução OpenSpec/SDD (Regras 35–37)**:
  - **`PUB-AMEACAS-DE-ARTON` (`packs/publicacoes/ameacas-de-arton/pub-ameacas-art-*`, 11 novos packs, `module.json`: `108 → 119` packs)**:
    - **`pub-ameacas-art-ameacas` (`492` atores/perigos, `5.155` chaves LevelDB):** `436` NPCs de `ND ?` a `ND S+` (incluindo **`9` criados direto do PDF**: *Slark*, *Cavaleiro Finntroll*, *Coletor de Arsenal*, *Coruja Druida*, *Finntroll Senhor de Estábulo*, *Enxame de Estirges*, *Górgona Matriarca*, **`Oxxdon` ND 2** e **`Avatar de Kallyadranoch` ND S**) + **`56` Hazards** (incl. *Vagalhão Kobold* ND 17 movido para `Actor:hazard`), **`159` overrides PDF-verificados** (`verified-pdf-stats.json` com suporte a `def`, `pv`, `pm`, saves e perícias — incl. *Sckhar*, *Arquilich Ferren Asloth*, todos os **4 Totens**, *Voracis Caçadora/Rainha*, *Homem-Piranha* trio, *Pteros*, *Ceratops*, *Governador Corrupto*, *Meio-Orcs*, *Mercenário de Aslothia*, *Chacal-Zumbi*, *Aquin'ne*, *Pakk*, *Terrier*, *Mímico*, *Harpia Saqueadora*, *Tigre-de-Hyninn Primordial* e *Dragão Jovem do Ocaso*), duplicatas *Brawar* (`xG6Z7w4AOzIgZKWW`) e *Enxame Estirge* (`YRSLqOq97tx5P30Y`) removidas, typos *Goblin de Sombrero* / *Líder Goblin de Sombrero* renomeados para ***Sombreiro*** com tokens 2MTT de goblin, `Voo (Habilidade)` desambiguado, magias canônicas sincronizadas via `spell-library.js`, `0` SVG e `maxDepth: 2`.
    - **Bazar Monstruoso, Magias, Raças, Parceiros & Poderes (`448` itens standalone):** `20` armas/armaduras (`Tabela 3-1`/`3-2` + *Espada de Coral*), `30` equipamentos, `24` consumíveis, `18` tesouros (melhorias, materiais especiais, recursos naturais, `Encanto: Lancinante Revisado`), `7` novas magias (`onuse` + `rolls[]`) + `Aprimoramentos: Conjurar Mortos-vivos`, **`29` `Item:race`** com `atributosDinamicos.description` e `grants[].choices[].uuid` + **`187` poderes raciais**, **`69` `Parceiro:`/`Montaria:`/`Familiar:`** (`200` `ActiveEffects` por nível `disabled: true, transfer: true`, Gate D20 limpo) e **`63` poderes** de doenças/maldições/fenômenos rubros/dádivas/regras.
    - **`pub-ameacas-art-tabelas`:** **`32` RollTables contínuas** (incl. `18` tabelas de encontros `1d210` do Apêndice D).
    - **`pub-ameacas-art-diarios`:** **`6` diários temáticos** interligados (**`1.581` links `@UUID`**, Gate D5 limpo).
    - **`pub-ameacas-art-macros`:** **`8` macros** assíncronas Foundry v13-safe (`DialogV2` + fallback `Dialog`).
  - **Hardening SDD/CI — Gates D22–D23 (`scripts/validate-spec-conformance.js`, `scripts/lib/v3-pack-writer.js`, `scripts/test-v3-gates.js`)**:
    - **Gate D22 endurecido (`checkV3NpcSaveSanity`):** bloqueia NPCs `ND >= 4` com todos os 3 saves zerados **e** NPCs `ND >= 2` (`PV > 1`) com `>= 2` saves zerados (`!treinado && outros === 0`), isentando lacaios invocados `PV === 1` (*Ninhada de Kobolds*). Trava fail-fast de `Item:race` (`atributosDinamicos.description` e `grants[].choices`) em `v3-pack-writer.js` e correção de `parseStatblock()` (ignora cláusulas `tem For/Des...`).
    - **Novo Gate D23 (`checkV3NoDuplicateActors`):** bloqueia nomes normalizados duplicados e duplicatas semânticas de preposição/plural compartilhando `ND`, `PV` e `Defesa` (também aplicado em `v3-pack-writer.js`).
    - **`test:v3`:** `41/41 → 44/44` (novos testes unitários para Gate D22 parcial/exceção `PV 1`, Gate D23 e integração completa de `PUB-AMEACAS-DE-ARTON`).
  - **OpenSpec / SDD & Documentação:** `openspec/config.yaml` (Regras **35–37**), 3 specs atualizados com cenários BDD (`publicacoes-t20-valido`, `actors-specification`, `audit-validation-remediation-loop`), change `2026-12-28-v3-5-0-ameacas-de-arton-gate-d22`, `README.md` atualizado (**119 packs**, **10.974 docs principais**, **63.005 registros LevelDB**, Gates **D1–D23**, Regras **1–37**).
  - **Validações:** `openspec validate --specs` (**14/14**), `qmd update` (**10/10**), `codegraph sync` (atualizado), `audit` (**100% / 0 erros**), `validate-spec-conformance.js --material PUB-AMEACAS-DE-ARTON` (**39.955 checagens, 0 erros**, Gate D5 **1.581 links**, Gate D12 **11/11 packs**), rodada global `ci:v3` (**108.401 checagens**, zero erros em todas as outras 4 publicações v3 + `RT20-025`).

## v3.4.3 - 2026-12-28

- **Correção de pastas ocultas (`FOLDER_MAX_DEPTH = 3`), eliminação de rolls dobrados (`Gigante Máximo` `Agarrar 140 → 75`), restauração de perícias secundárias em 33 NPCs, **Gate D21** e evolução OpenSpec/SDD (Regra 34)**:
  - **Hierarquia de pastas ≤ 3 em todos os livros (`244` documentos visíveis novamente na árvore do compêndio)**:
    - **`PUB-DEUSES-DE-ARTON` (`15` pastas / `175` docs):** `items-deuses-devocao.js`, `items-deuses-menores-sistema.js`, `items-fundamentalistas.js` e `journals.js` (`folderPath?.[2] → [1]`).
    - **`PUB-LIVRO-BASICO` (`3` pastas / `60` docs):** `items-deuses-devocao.js`, `build.js`.
    - **`PUB-HEROIS-DE-ARTON` (`6` pastas / `9` docs):** `items-idades.js`, `build.js`.
    - Auditoria pós-rebuild (`audit-folders-depth.js`): **0 pastas acima de profundidade 3** em todos os **108 packs**.
  - **Eliminação de soma dupla em ataques/manobras (`scripts/deuses-de-arton/actors-shared.js`)**:
    - Convertidos para `type: "formula"` (`1d20+<bônus>`) todos os rolls que tinham `type: "ataque"` com `parts[1][0]` vazio (evita soma automática de `@luta` no `tormenta20 1.5.015`): *Gigante Máximo* `Agarrar (Braço)` (`140 → 75`), *Avatar de Azgher* `Escaramuça Vigilante` (`116 → 58`), *Avatar de Arsenal* `Extinção` (`98 → 49`), *Avatar de Hyninn* `Roubar Essência` (`88 → 38`), *Yazzu* `Turbilhão` (`54 → 29`), *Fado* `Derrubar e Desarmar` (`1d20+29`) e *Avatar de Allihanna* `[Arsenal] Tentáculo/Mordida` (ataque `luta +54` + manobras `formula 1d20+59`).
  - **Perícias secundárias & flags `treinado: true` fiéis ao PDF (`scripts/deuses-de-arton/verified-extra-skills.json`, `actors-shared.js`)**:
    - Restaurados todos os **33 NPCs** de *Deuses de Arton* que tinham `outros` corrompidos (`-5` a `-35`) do legado (ex.: *Avatar de Khalmyr* `cava: 24, conh: 30, dipl: 38, guer: 34, intu: 40, inve: 34, nobr: 34, reli: 40`) e removidas flags `treinado: true` indevidas. `badOut <= -10: 0` e `badAtk: 0` em todos os 4 livros v3.
  - **Gate D21, Travas Fail-Fast & OpenSpec / SDD**:
    - `scripts/validate-spec-conformance.js`: novo **Gate D21 (`checkV3FolderMaxDepthAndAttackRolls`)** bloqueando profundidade `> 3`, rolls `type: "ataque"` com `parts[1]` vazio e bônus não-zero, e perícias treinadas de NPC com `outros <= -10`.
    - `scripts/lib/v3-pack-writer.js`: travas fail-fast correspondentes em `ensureFolderPath()` e `validateSpec()`.
    - `scripts/test-v3-gates.js`: teste unitário do Gate D21 (`test:v3`: `40/40 → 41/41`).
    - `openspec/config.yaml` (Regra **34**), 4 specs atualizados com cenários BDD (`leveldb-packaging`, `actors-specification`, `audit-validation-remediation-loop`, `publicacoes-t20-valido`) e change `2026-12-28-v3-4-3-gate-d21-depth-rolls-skills`.
  - **Documentação & Validações**: `README.md` atualizado (`9.988` docs principais, `56.311` registros LevelDB, Gates **D1–D21**, Regras **1–34**); `openspec validate --specs` (**14/14**), `qmd update` (**10/10**), `npm run ci:v3` (**41/41** testes · `audit` **100%** · **68.080 checagens, 0 erros**, Gate D5 **5.985 links, 0 erros**, Gate D12 **43/43** packs).

## v3.4.2 - 2026-12-27

- **Paridade bidirecional **Parceiro / Montaria / Familiar** nas 3 publicações v3, **Gate D20** e evolução OpenSpec/SDD (Regra 33)**:
  - **`PUB-DEUSES-DE-ARTON` (`scripts/deuses-de-arton/items-parceiros.js`, `build.js`, `journals.js`)**:
    - Criados **18 poderes standalone** espelhando as 18 fichas com traços `Parceiro`/`Montaria`/`Familiar` (`1` Familiar: `Diabrete`; `4` Montarias: `Aspecto de Lin-Wu`, `Gamo Celestial`, `Pégaso`, `Pégaso de Khalmyr`; `13` Parceiros: `Aspecto de Allihanna/Kallyadranoch/Khalmyr/Marah/Valkaria`, `Pilly`, `Luminar`, `Dragonete`, `Yazzu`, `Jairuan`, `Gizzehi`, `Allaraz`, `Kemooz`), com `ActiveEffects` por nível (`disabled: true`, `transfer: true`, chaves oficiais) e links no diário *Bestiário Divino & Perigos* (`776 → 794` itens standalone; `pub-deuses-art-poderes`: `759 → 818` chaves). *Dabbus (Gênio das Trevas)* permanece excluído conforme PDF (p. 304).
  - **`PUB-LIVRO-BASICO` (`scripts/livro-basico/actors-part{1,3}.js`)**:
    - Embutidos os traços correspondentes aos poderes standalone já existentes em **5 NPCs**: `Lobo` (`Montaria (Lobo)`), `Gorlogg` (`Montaria (Gorlogg)`), `Lobo-das-Cavernas` (`Montaria (Lobo-das-Cavernas)`), `Grifo` (`Montaria (Grifo)`) e `Cascavel` (`Familiar (Cobra)`). `pub-livro-base-ameacas`: `867 → 872` chaves.
  - **`PUB-HEROIS-DE-ARTON` (`scripts/herois-de-arton/actors.js`, `items-poderes-gerais.js`, `journals.js`)**:
    - Adicionado `Parceiro Especial (Melhor Amigo)` nos **5 NPCs *Melhor Amigo*** (*Animal*, *Construto*, *Espírito*, *Monstro*, *Morto-Vivo*) e criado/linkado o poder standalone **`Parceiro: Melhor Amigo`** (`['Geral', 'Geral', 'Parceiros']`; `1.780 → 1.781` itens standalone).
  - **Gate D20, Testes & OpenSpec / SDD**:
    - `scripts/validate-spec-conformance.js`: novo **Gate D20 (`checkV3PartnerBidirectionalParity`)** garantindo que todo traço embutido `Parceiro`/`Montaria`/`Familiar` em `*-ameacas` possua poder standalone `geral/geral` correspondente em `*-poderes`.
    - `scripts/test-v3-gates.js`: teste unitário do Gate D20 (`test:v3`: `39/39 → 40/40`).
    - `openspec/config.yaml` (Regra **33**), 3 specs atualizados com cenários BDD (`actors-specification`, `audit-validation-remediation-loop`, `publicacoes-t20-valido`) e change `2026-12-27-v3-4-2-gate-d20-partners-parity`.
  - **Documentação & Validações**: `README.md` atualizado com métricas reais (**9.988** documentos principais, **56.311** registros LevelDB, Gates **D1–D20**, Regras **1–33**); `openspec validate --specs` (**14/14**), `qmd update` (**10/10**), `npm run ci:v3` (**40/40** testes · `audit` **100%** · **66.368 checagens, 0 erros**, Gate D5 **5.988 links, 0 erros**, Gate D12 **43/43** packs).

## v3.4.1 - 2026-12-27

- **Correções integrais de atores (`PUB-DEUSES-DE-ARTON`), taxonomia divina & Deuses Menores, poderes multi-uso, artefatos standalone, retroatividade em `PUB-LIVRO-BASICO`, Gate D19 e evolução OpenSpec/SDD (Regras 30–32)**:
  - **Fidelidade de todos os 76 NPCs (`scripts/deuses-de-arton/actors-shared.js`, `scripts/data/biografias-voz-e-reporte.json`)**:
    - Corrigidos os 8 NPCs legados com `atributos.<atr>.base !== value` (`Aucharai`, `Eiradaan Guardião`, `Eiradaan Nobre`, `Lamashtu, Rainha dos Massacres`, `Sátiro Arqueiro`, `Sílfide Encantadora`, `Sílfide Travessa`, `Velha Bruxa`) → `0` divergências nos 76 NPCs.
    - Recalculados `defesa`, `cd`, `nd`, `pv/pm`, `pericias` e ataques exatos do PDF (ex.: *Lamashtu* Def `65` / CD `51` / 6 armas `+58`, *Abahddon* Def `64` / CD `51` / *Kazidhaan* `+64`, *Avatar de Khalmyr* Def `66` / CD `52` / perícias `22/32/30/22/38/58/58`, *Avatar de Arsenal* Ref `17` / CD `47`, *Allaraz* CD `40`, *Gizzehi* CD `35`, *Aspecto de Lin-Wu* CD `20`, *Gigante Máximo* `Tapa +65` / CD `55`, *Avatar de Nimb* ND `S+` / CD `55`).
    - Reescritas **76/76 citações únicas** (`#800000`), **76 descrições reais do PDF** (≥ 180 chars, sem templates/citações coladas na biografia) e **76/76 reportes únicos** de Grunk (`#006400`, zero travessão).
  - **Novos módulos `PUB-DEUSES-DE-ARTON` (`519 → 776` itens standalone em `pub-deuses-art-*`)**:
    - `scripts/deuses-de-arton/items-deuses-devocao.js`: **120 poderes** de Devoção, Crenças & Objetivos, Obrigações & Restrições e clero (20 Deuses Maiores, 3 Deuses Menores em destaque [`Gwendolynn`, `Mauziell`, `Tibar`], 5 Deuses Antigos/Depostos [`Glórienn`, `Keenn`, `Ragnar`, `Tauron`, `Tilliann`], 21 Sacerdotes, 6 Druidas e 9 Paladinos).
    - `scripts/deuses-de-arton/items-indumentarias.js`: **36 `equipamento` (`vestuario`)** de Indumentária litúrgica (21 Sacerdotes, 6 Druidas, 9 Paladinos) com 36 `ActiveEffects` situacionais.
    - `scripts/deuses-de-arton/items-deuses-menores-sistema.js`: **19 poderes** do subsistema de Deuses Menores (5 Naturezas, 5 Status Divinos 1–5, 5 Papéis & Culto incl. `Guardião Divino (Deus Menor)` desambiguado da magia canônica, 4 Parceiros Divinos; 8 `ActiveEffects`).
    - `scripts/deuses-de-arton/items-artefatos-atores.js`: **30 itens standalone** extraídos de atores (13 *Artefatos Divinos* incl. *Armadura de Arsenal*, *Martelo dos Trovões*, *Belo Presente (Adaga)* + 17 *Arsenal dos Avatares* incl. *Kazidhaan* e 6 armas de *Lamashtu*; 9 `ActiveEffects`).
    - `scripts/deuses-de-arton/items-distincoes-1.js`: *Exegeta do Akzath* desdobrado em **16 poderes independentes** (`Círculo Externo` ×8 + `Círculo Interno` ×8) com links `@UUID`.
    - `scripts/deuses-de-arton/items-distincoes-subpoderes.js`: **36 sub-poderes independentes** extraídos dos 5 poderes de Distinção multi-opção restantes (`Cabriolas de Bobo` ×8, `Forma Monstruosa` ×11, `Informantes` ×6, `Pose de Combate` ×7, `Barganha Planar` ×4; 3 `ActiveEffects`).
    - Auditoria e enriquecimento de `ActiveEffects` em `items-{equipamentos,liturgicos-artefatos,poderes-concedidos,distincoes-2}.js` (`89 → 119`, +30 efeitos; correção de `Penas do Predador Primal` para `walk.bonus`).
  - **Retroativo em `PUB-LIVRO-BASICO` (`scripts/livro-basico/items-deuses-devocao.js`, `build.js`, `journals.js`)**:
    - **60 poderes** (`Devoção:`, `Crenças & Objetivos:`, `Obrigações & Restrições:` dos 20 Deuses Maiores) linkados no diário *4. Deuses do Panteão (20 Deuses)* (`pub-livro-base-poderes`: `760 → 820` poderes, `47 → 51` pastas; `1.454` itens standalone no livro).
  - **Gate D19, Travas Fail-Fast & OpenSpec / SDD**:
    - `scripts/validate-spec-conformance.js`: **Gate D19 (`checkV3ActorAttrAndCdIntegrity`)** bloqueando `attr.base !== attr.value`, conjuradores com `cd <= 0` e citações duplicadas entre NPCs.
    - `scripts/lib/v3-pack-writer.js`: travas fail-fast correspondentes durante a gravação dos packs.
    - `scripts/test-v3-gates.js`: teste do Gate D19 + atualização de contagem de pastas de `PUB-LIVRO-BASICO` (`47 → 51`).
    - `openspec/config.yaml` (Regras **30–32**), 3 specs atualizados com cenários BDD (`actors-specification`, `audit-validation-remediation-loop`, `publicacoes-t20-valido`) e change `2026-12-27-v3-4-1-gate-d19-actors-and-deities`.
  - **Documentação & Validações**: `README.md` atualizado com os números reais (`9.969` docs principais / `56.240` registros LevelDB, Gates D1–D19, Regras 1–32); `openspec validate --specs` (**14/14**), `qmd update` (**10/10**), `npm run ci:v3` (**39/39** testes · `audit` **100%** · **66.020 checagens, 0 erros**, Gate D5 **5.969 links, 0 erros**, Gate D12 **43/43** packs).

## v3.4.0 - 2026-12-27

- **Processamento integral de *Tormenta 20 — Deuses de Arton (JdA)* (`PUB-DEUSES-DE-ARTON`), re-auditoria completa das 324 páginas, Gate D18 e atualização do `README.md`**:
  - **`PUB-DEUSES-DE-ARTON` (`packs/publicacoes/deuses-de-arton/pub-deuses-art-*`, 10 packs, `module.json`: `98 → 108` packs)**:
    - **79 atores/perigos (`pub-deuses-art-ameacas`, 1.131 docs):** 20 Avatares, 6 Aspectos, 10 Abissais, 12 Celestiais, 12 Fadas, 6 Gênios, 10 Gigantes e 3 Perigos Complexos completos (*Vento Abrasador* ND 3, *Pântano Amaldiçoado* ND 5, *Cataclismo* ND 17). Todos com tokens 2MTT PNG verificados, biografias dupla voz registradas em `scripts/data/biografias-voz-e-reporte.json` (+76 registros), `chatFlavor` em `<blockquote>`, perícias de ataque treinadas, zero `CD <n>` e `resistencia.{pericia,atributo,txt}` alinhados ao `tormenta20 1.5.015`.
    - **519 itens standalone**:
      - `pub-deuses-art-classes` & `pub-deuses-art-poderes`: nova classe **Frade** (`Tabela 1-1`), 35 habilidades/poderes + **`Proteção Sagrada`** e **`Cólera Divina`** standalone, 3 *Linhagem Abençoada*, **22 Heranças Planares de Suraggel**, 20 *Autoridades Eclesiásticas*, **36 Dogmas Fundamentalistas** (`21` Sacerdotes, `6` Druidas, `9` Paladinos), 16 *Dádivas de Deuses Menores*, **78 Poderes Concedidos únicos** (`75` `Tabela 1-2` + `3` Deuses Menores) e **23 `Distinção:` × 23 `Marca da Distinção:`** separadas + **115 poderes** (Gate D15).
      - `pub-deuses-art-equipamentos`, `pub-deuses-art-consumiveis`, `pub-deuses-art-armas`: 100% da `Tabela 1-3` (`70` itens), `Tabela 1-4` (`5` Melhorias), **35 Itens Litúrgicos** e **6 Artefatos Divinos** (*A Armadura Risonha*, *O Cálice dos Deuses*, *Holy Avenger*, *Rhumnam, a Espada-Pistola*, *A Toga do Reitor*, *A Coroa da União Púrpura*).
      - `pub-deuses-art-magias`: **29 magias** (`26` Divinas, `3` Universais) e **96 aprimoramentos `onuse: true`** com `rolls[]` de dano.
    - **`pub-deuses-art-tabelas`:** **12 RollTables** válidas (`1..max`, zero lacunas/sobreposições).
    - **`pub-deuses-art-diarios`:** **7 diários** interligados (paleta dourado-sacro/carmesim RGBA, `t20-hub-nav`, rodapés `← →`).
    - **`pub-deuses-art-macros`:** **8 macros** assíncronas Foundry v13-safe.
  - **Desambiguação canônica:** renomeadas `Proteção Divina (Sumo-Sacerdote)` e `Teletransporte (Habilidade Planar)` para evitar colisão com magias canônicas do `tormenta20`.
  - **Correção Regra 13:** `scripts/deuses-de-arton/actors-shared.js` migrado para `withReadOnlyPack()` (zero mutação em `packs/legado/`).
  - **OpenSpec / SDD & Gate D18 (`openspec/`, `scripts/lib/v3-pack-writer.js`, `scripts/validate-spec-conformance.js`, `scripts/test-v3-gates.js`)**:
    - Regras **29–30** em `openspec/config.yaml`, specs atualizadas (`publicacoes-t20-valido`, `items-specification`, `audit-validation-remediation-loop`) e change `2026-12-27-pub-deuses-de-arton-and-gate-d18`.
    - Travas fail-fast em `v3-pack-writer.js` (`resistencia.pericia === ""`, `resistencia.atributo ∈ {int,sab,car}`, travessão `—` proibido na 2ª blockquote) e **Gate D18 (`checkV3NpcSpellResistencia`)**.
    - +2 testes em `scripts/test-v3-gates.js` (Gate D18, guarda estática da Regra 13 e integridade estrutural de `PUB-DEUSES-DE-ARTON`).
  - **Documentação:** `README.md` completamente reescrito para refletir o estado real do projeto (`108` packs, 4 livros JdA v3, Foundry v12–v14, Gates D1–D18, comandos e arquitetura).
  - **Validações:** `openspec validate --specs` (**14/14**), `npm run ci:v3` (**38/38** testes · `audit` **100%** · **62.177 checagens, 0 erros**, Gate D5 **5.583/5.583 `@UUID`**), `qmd update` (**10/10 coleções**).

## v3.3.3 - 2026-12-27

- **Correção crítica de `ActiveEffects` de PV/PM (`tormenta20 1.5.015`) detectada via Playwright ao vivo**:
  - **Causa raiz:** em `tormenta20 1.5.015`, `system.attributes.pv.bonus` e `system.attributes.pm.bonus` são objetos `{ nivel, nivelPar, nivelImpar, total }` (arrays), não números. Usar `mode: 2` na chave nua convertia o objeto em string e quebrava `ActorT20.prepareData()` (`Cannot read properties of undefined (reading 'reduce')`), zerando PV e PM da ficha.
  - **Correção (16 arquivos / 48 ocorrências):** migradas 100% das chaves `system.attributes.(pv|pm).bonus` para `system.attributes.(pv|pm).bonus.total` em `PUB-HEROIS-DE-ARTON` (`34` ocorrências) e `PUB-LIVRO-BASICO` (`14` ocorrências). Validado ao vivo no Foundry (`pv: 115 → 118 → 138`, `pm: 60 → 65 → 75`, 0 erros).
  - **Prevenção permanente:** endurecidos **Gate D9** (`BARE_POOL_BONUS_KEY_RE` em `scripts/validate-spec-conformance.js`), trava fail-fast em `scripts/lib/v3-pack-writer.js`, teste unitário em `scripts/test-v3-gates.js` e Regra 28 em `openspec/config.yaml`.

## v3.3.2 - 2026-12-27

- **Evolução SDD / OpenSpec, travas fail-fast em `v3-pack-writer.js`, Gates D15–D17 e correção de 7 ícones SVG em `PUB-LIVRO-BASICO`**:
  - **OpenSpec / SDD (`openspec/`):** adicionadas **Regras 25–28** em `openspec/config.yaml`, atualizadas `publicacoes-t20-valido`, `items-specification` e `audit-validation-remediation-loop`, e registrada a change `2026-12-27-v3-3-1-gates-d15-d17-and-sdd-sync`.
  - **Pipeline (`scripts/lib/v3-pack-writer.js`):** travas fail-fast para `system.atributos.<atr>.value` em `ActiveEffects`, ícones `icons/svg/*` em itens v3 standalone e resumos `Distinção:` com efeitos ou sem `data-linked-marca`.
  - **Conformidade (`scripts/validate-spec-conformance.js`):** adicionados **Gate D15** (`checkV3DistinctionSeparation`), **Gate D16** (`checkV3BaseAndDomainCoverage`) e **Gate D17** (`checkV3AgesAndIcons`).
  - **Testes (`scripts/test-v3-gates.js`):** adicionados 3 testes unitários cobrindo Gates D15–D17 e travas de `v3-pack-writer.js` (`test:v3`: **36/36**).
  - **Correção Gate D17 em `PUB-LIVRO-BASICO` (`scripts/livro-basico/{items-equipamento,items-magicos}.js`, `pub-livro-base-*`):** substituídos os 7 ícones `icons/svg/*` detectados (`Pergaminho Mágico`, `Magia de 1º/2º/3º círculo`, `Estadia comum/confortável/luxuosa`) por `.webp` verificados do sistema.
  - **Re-auditoria PDF × Packs (`PUB-HEROIS-DE-ARTON`):** 332 páginas / 56 `Tabela X-Y` verificadas com 100% de paridade (`openspec validate --specs` **14/14**, `validate-spec-conformance` **0 erros** em `PUB-VOZ-DAS-MARES`, `PUB-HEROIS-DE-ARTON` e `PUB-LIVRO-BASICO`).

## v3.3.1 - 2026-12-27

- **Evolução estrutural de `PUB-HEROIS-DE-ARTON` (Bases, Domínios, Distinções, Idades Variadas, ActiveEffects & ícones), migração `.value → .bonus` em `PUB-LIVRO-BASICO` e endurecimento do Gate D9**:
  - **Bases & Domínios (`scripts/herois-de-arton/{actors,items-bases,items-dominios}.js`, `pub-herois-art-ameacas`, `pub-herois-art-bases`)**:
    - Os **6 Tipos de Base** (`Centro de Poder`, `Empreendimento`, `Esconderijo`, `Fortificação`, `Móvel`, `Residência`) foram movidos de `Actor:bases` para `Item:comodo` (`preco: 0`, pasta `['Bases', 'Tipos de Base']`, tag `Não Ocupa Limite`, `transfer: false`).
    - Criados **9 modelos de Domínio** (`Actor:bases`, `['Domínios', 'Modelos']`: Nível 0–7 + `Domínio Místico`).
    - Criados/migrados **105 `Item:comodo` de Domínio** em `pub-herois-art-bases` (`80` Construções, `7` Unidades Militares, `9` Terrenos, `4` Cortes, `5` Popularidades), totalizando **177/177** itens (`152` `comodo` + `25` `mobilia`) com ActiveEffects (`transfer: false`, Gate D13).
  - **Separação Distinção × Marca da Distinção (`items-distincoes-1.js`, `items-distincoes-2.js`, `build.js`)**:
    - **36 `Distinção: <Nome>`** (lore + admissão, **0** efeitos, link `@UUID` `data-linked-marca="true"`) separadas de **36 poderes independentes `Marca da Distinção: <Nome>`** em `['Geral', 'Distinção', 'Marcas']`.
  - **Idades Variadas (`scripts/herois-de-arton/items-idades.js`)**:
    - Criados **7 poderes gerais de Faixa Etária** (`Criança` a `Ancião`) + **9 traços individuais** (`Idade: <Nome>`) em `['Geral', 'Geral', 'Idades Variadas']`, somando às **19 Complicações de Idade**.
  - **Revisão de ActiveEffects e ícones em `PUB-HEROIS-DE-ARTON` (`items-magicos.js`, `items-encantos.js`, `items-equipamentos.js`, `items-opcionais.js`, `power-effects-extra.js`, `power-enrichment.js`)**:
    - Corrigido bug em `magicWeapon`/`magicArmor` que descartava `opts.effects`/`opts.extraEffects` e adicionados **+39 novos ActiveEffects** (`armas`, `equipamentos`, `consumiveis`, `tesouros`, `poderes`) + `changes` situacionais em `Oficina`, `Docas` e `Arena Clandestina`.
    - Total em `pub-herois-art-*`: **1.780 itens**, **846** com ActiveEffects, **725** com `changes`, **0** ícones SVG.
    - As **22 Complicações de Classe** passaram a usar ícones oficiais de classe (`ataque-especial.webp`: `24 → 2`); **15 pratos e poderes culinários** diversificados (`prato-aventureiro.webp`: `21 → 4`); complicações de idade diversificadas (`caveira-maldita.webp`: `52 → 1`).
  - **Migração `system.atributos.<atr>.value` → `.bonus` & Gate D9 (`scripts/validate-spec-conformance.js`, `scripts/test-v3-gates.js`)**:
    - Migradas **30 linhas na origem / 43 ocorrências nos packs LevelDB** (`6` em `PUB-HEROIS-DE-ARTON` + `37` em `PUB-LIVRO-BASICO`), deixando **0** chaves `.value` em todos os **32 packs não-legado**.
    - Gate D9 evoluído (`RAW_ATTR_VALUE_KEY_RE`) para bloquear `system.atributos.(for|des|con|int|sab|car).value` em ActiveEffects de qualquer pack não-legado.
  - **Correção em `scripts/lib/v3-pack-writer.js`**: preserva `title: p.title ?? p.name` ao normalizar páginas de diários.
  - **Validações**: `test:v3` (**33/33**), `validate-spec-conformance` (**47.634 checagens / 0 erros**, Gate D5 **4.787/4.787 `@UUID`**, Gate D12 **33/33** packs).

## v3.3.0 - 2026-12-27

- **Adaptação integral de *Tormenta 20 — Heróis de Arton (JdA)* (`PUB-HEROIS-DE-ARTON`), auditoria completa das 332 páginas e evolução SDD / Gates D12–D14**:
  - **`PUB-HEROIS-DE-ARTON` (`packs/publicacoes/herois-de-arton/pub-herois-art-*`, 13 packs, `module.json`: `85 → 98` packs)**:
    - **17 atores/bases** (`pub-herois-art-ameacas`): 5 NPCs *O Melhor Amigo* (`ND 1/2`, biografia dupla voz com `Grunk Ferroforja, Goblin Escriba`, tokens 2MTT PNG) e 12 modelos `Actor:bases` (6 portes `Mínima`–`Suprema` + 6 tipos reais: `Centro de Poder`, `Empreendimento`, `Esconderijo`, `Fortificação`, `Móvel`, `Residência`).
    - **5 novas raças** (`pub-herois-art-racas`, atributos + `atributosDinamicos` + `system.grants` vinculando **39 poderes raciais** via `@UUID`) e **15 classes** (`pub-herois-art-classes`: *Treinador* + 14 classes variantes).
    - **1.704 itens únicos** com **480+ `ActiveEffects`** (`BaseEffect`, chaves oficiais `tormenta20` `1.5.015`):
      - `pub-herois-art-poderes`: 30 `Origem: <Nome>` + 30 poderes exclusivos (`Geral / Origem`), 115 poderes/habilidades raciais (76/76 Tabela 1-22 + *Ginete de Javali*, **22 Tabus de Duendes**, *Valentia Inata*), 295 poderes das 14 classes básicas (+7 *Golpe Pessoal*), 156 poderes de *Treinador* (22 Truques) e variantes, 78 poderes gerais/grupo, 36 *Distinções* + 191 poderes, 54 *Complicações*, 19 *Complicações de Idade*, 2 poderes de *Culinária Avançada* (*Ás da Cozinha*, *Bom de Garfo*), 7 *Objetivos Heroicos*, 9 *Papéis no Grupo*, 80 *Construções* e 7 *Unidades Militares*.
      - `pub-herois-art-armas`, `pub-herois-art-equipamentos`, `pub-herois-art-consumiveis`, `pub-herois-art-tesouros`: equipamentos/armas/armaduras/melhorias/capangas/veículos, **76 Novos Encantos Mágicos**, Culinária Avançada (20 ingredientes + 27 pratos), itens mágicos (Tabelas 3-9 a 3-12), itens inteligentes, 32 itens amaldiçoados e 8 artefatos.
      - `pub-herois-art-bases`: **41/41 Cômodos** (`Item:comodo`, Tabela 3-7) e **25/25 Mobílias** (`Item:mobilia`, Tabela 3-8) com efeitos `transfer: false`.
      - `pub-herois-art-magias`: **22 magias** (18 Arcanas, 4 Universais) organizadas por Círculo → Escola, **58 aprimoramentos `onuse`**, `rolls[]` em *Ossos de Adamante* e zero `CD <n>`.
    - **`pub-herois-art-diarios`**: **5 diários / 27 páginas** (`t20-hub-nav`, rodapés `← →`, grades `t20-index-grid`, Tabela 3-6 corrigida, Tabelas 4-2/4-9/4-12, *Exploração de Masmorras*, *Combate Avançado*, *Idades Variadas*, *Tempero Especial*, sidebars do Cap. 1 e zero dumps brutos).
    - **`pub-herois-art-tabelas`**: **44 tabelas roláveis** (incl. *Templo do Conflito Eterno*, zero lacunas/sobreposições).
    - **`pub-herois-art-macros`**: **7 macros** Foundry v13-safe (`async try/catch`).
  - **OpenSpec / SDD & Gates D12–D14 (`openspec/`, `scripts/lib/v3-pack-writer.js`, `scripts/validate-spec-conformance.js`, `scripts/test-v3-gates.js`)**:
    - Regras **21–24** em `openspec/config.yaml`, specs atualizadas (`publicacoes-t20-valido`, `items-specification`, `audit-validation-remediation-loop`) e change `2026-12-27-v3-3-0-herois-de-arton-and-gates-d12-d14`.
    - Travas fail-fast em `v3-pack-writer.js` (colisão de nome entre tipos, magia com dano em prosa sem `rolls[]`, reticências ASCII `...` finais).
    - Novos **Gates D12–D14**: `checkV3PackPrefixSync`, `checkV3BaseItems` e `checkV3RollTableIntegrity`.
    - Validações: `openspec validate --specs` (**14/14**), `npm run test:v3` (**33/33**), `npm run audit` (**0 erros**, 98 packs), `npm run validate:conformance` (**45.791 checagens / 0 erros**, Gate D5 **4.593/4.593 `@UUID`**, Gate D12 **33/33** packs), `catalogo-init.js` (**8.948** artefatos).

## v3.2.1 - 2026-12-27

- **Evolução estrutural de `PUB-LIVRO-BASICO` (pastas de atores por ND, separação de origens, raças com `grants`, 2 novos diários completos e revisão geral dos 4 diários), chaves oficiais `tormenta20` `1.5.015`, `screen-audit.js` e Gates D9–D11**:
  - **Atores em pastas hierárquicas por ND (`scripts/livro-basico/build.js`, `pub-livro-base-ameacas`)**:
    - **36 `!folders!`** (`867` entradas): `Atores` (19 subpastas de ND), `Perigos` (10 subpastas de ND / `Sem ND`) e `Perigos Complexos` (4 subpastas de ND).
  - **Separação de Origens × Poderes Exclusivos (`scripts/livro-basico/items-racas-classes.js`, `build.js`, `pub-livro-base-poderes`)**:
    - **35 `Origem: <Nome>`** (`Geral / Geral / Origens`, `tags: ['Origem']`) linkadas via `@UUID` a **35 poderes exclusivos de origem** (`Geral / Origem`, `subtipo: "origem"`, detentores dos **9 `ActiveEffects`**).
    - `pub-livro-base-poderes`: **760 poderes** em **47 `!folders!`**.
  - **Raças com atributos oficiais e vínculos `grants` (`scripts/livro-basico/helpers.js`, `items-racas-classes.js`, `build.js`, `pub-livro-base-racas`)**:
    - Todas as **17 raças** preenchidas com `system.atributos`, `system.atributosDinamicos`, `system.skills` e `system.grants` vinculando **55/55 poderes raciais** via `@UUID` (verificado contra o DataModel ao vivo do `tormenta20` `1.5.015`).
  - **Revisão completa e 2 novos diários (`scripts/livro-basico/{journal-theme,journals,journal-pericias,journal-condicoes}.js`, `pub-livro-base-diarios`)**:
    - **`Livro Básico (JdA) — Guia de Referência do Mestre & Jogador`** (6 páginas estruturadas, zero dumps brutos, tabela verificada dos **20 Deuses de Arton**, melhorias/materiais/encantos, atitudes/parceiros/doenças e 29 tabelas categorizadas).
    - **`Livro Básico (JdA) — Índice Completo de Compêndios`** (11 páginas em grade multi-colunas espelhando `!folders!`, eliminando a página única de 77k chars).
    - **`Livro Básico (JdA) — Guia Completo de Perícias e Usos`** (7 páginas cobrindo **29/29 perícias**, todos os usos, CDs e especializações de Ofício).
    - **`Livro Básico (JdA) — Guia Completo de Condições`** (5 páginas cobrindo **35/35 condições**, cadeias de agravamento e **70 links `@UUID`**).
    - Barra de navegação cruzada `t20-hub-nav` + rodapé `← →` em **29/29 páginas** (`0` dumps brutos, Gate D5 **1.812/1.812 `@UUID`** em `PUB-LIVRO-BASICO`).
  - **Chaves oficiais `ActiveEffect` & Playwright `screen-audit.js`**:
    - Zero chaves obsoletas `system.modificadores.pericias.atr.*` ou `modificadores.atributos.(mentais|fisicos)` em `scripts/livro-basico/*.js`; migradas para `system.modificadores.atributos.{int,sab,car|for,des,con}` + `system.pericias.<skill>.condi` (`mode: 3`) e `system.pericias.<skill>.outros`.
    - `scripts/lib/screen-audit.js`: confirma `AbilityUseDialog` (`.window-app`/`.application`, `"Usar Habilidade"`/`"Lançar Magia"`, `data-action="use"`) e ignora `<input>` desabilitado computado `atributosDinamicos.description`.
  - **OpenSpec / SDD & Gates D9–D11 (`openspec/`, `scripts/validate-spec-conformance.js`, `scripts/test-v3-gates.js`)**:
    - Regras **18–20** em `openspec/config.yaml`, `journals-specification` e `audit-validation-remediation-loop` atualizados e change `2026-12-27-v3-2-1-gates-d9-d11-and-journals`.
    - Novos **Gates D9–D11** (`checkV3EffectKeys`, `checkV3RaceGrants`, `checkV3JournalQuality`).
    - Validações: `openspec validate --specs` (**14/14**), `npm run test:v3` (**28/28**), `npm run audit` (**0 erros**), `npm run validate:conformance` (**33.636 checagens / 0 erros**, Gate D5 **1.939/1.939 `@UUID`**), `codegraph sync` OK, `qmd update` OK.

## v3.2.0 - 2026-12-26

- **Adaptação integral de *Tormenta 20 — Jogo do Ano (Livro Básico)* (`PUB-LIVRO-BASICO`), organização hierárquica `!folders!`, correção de origens/efeitos `onuse` e evolução SDD / Gates D6–D8**:
  - **`PUB-LIVRO-BASICO` (`packs/publicacoes/livro-basico/pub-livro-base-*`, 12 packs, `module.json`: `73 → 85` packs)**:
    - **1.514 documentos raiz**, **1.517 `ActiveEffects`** (`BaseEffect`), **91 pastas `!folders!`**:
      - `pub-livro-base-ameacas`: **120 atores** (80 NPCs, 3 variantes de Troll, 23 Armadilhas, 10 Perigos Simples/Ambientais, 4 Perigos Complexos; observador canônico `Grunk Ferroforja, Goblin Escriba`; mortos-vivos sem mente com `int: -5`).
      - `pub-livro-base-armas` (**58**), `pub-livro-base-consumiveis` (**82**), `pub-livro-base-equipamentos` (**254**), `pub-livro-base-tesouros` (**11**): armas, munições, armaduras/escudos, equipamento geral, venenos, itens mágicos, artefatos, melhorias, materiais especiais e encantos.
      - `pub-livro-base-racas` (**17** raças) e `pub-livro-base-classes` (**14** classes).
      - `pub-livro-base-poderes`: **725 poderes** em **46 pastas `!folders!`** (`racial` 55, `classe` 402, `geral` 268 com `combate` 40, `concedido` 72, `destino` 20, `magia` 8, `tormenta` 22 e `geral` 106 separando `Condições` 35, `Doenças` 8, `Familiares` 10, `Montarias` 6, `Origens` 35 e `Parceiros` 12).
      - `pub-livro-base-magias`: **198 magias** em **45 pastas `!folders!`** (`1º`–`5º Círculo` × 8 escolas), **516 aprimoramentos**, **713 `BaseEffects`** (**544** `onuse: true` + **169** base/duração), `0` `CD <n>`, `0` custos vazios e `0` origens inválidas.
      - `pub-livro-base-diarios` (**2 diários / 12 páginas**, 100% links `@UUID`), `pub-livro-base-tabelas` (**29 tabelas / 473 resultados**) e `pub-livro-base-macros` (**4 macros** v13-safe com `async try/catch`).
    - Scripts modulares declarativos em `scripts/livro-basico/`.
    - **138/138 tokens 2-Minute Tabletop PNG** sincronizados com `tamanho` (`126` únicos) e **100%** dos ícones/retratos verificados em `systems/tormenta20/` (`0` placeholders / `0` `icons/svg/*`).
  - **Correções estruturais de `ActiveEffect.origin` e `onuse` (`scripts/lib/v3-pack-writer.js`, `scripts/livro-basico/items-magias.js`)**:
    - `v3-pack-writer.js` agora suporta `!folders!` determinísticas (`folderPath`/`folderResolver`) e reescreve `ef.origin` como UUID Foundry v13 (`Item.<id>` / `Actor.<id>.Item.<id>`).
    - Reconstruídos `PUB-VOZ-DAS-MARES` (`18/18`) e `RT20-025` (`34/34`) zerando origens antigas em **100%** dos packs não-legado (`1.569/1.569` válidas).
    - Corrigidos em `items-magias.js`: `15` `custo`s vazios → `"0"`, efeito base morto de *Alterar Destino*, *Armadura Arcana* (`+0` → `+5`), *Armamento da Natureza* (`execucao: ""` → `"movimento"`), typos (`system.attibutes.movement.walk`, `resistência`, `duracao: "in"`, `"ação padrão"`), `6` variantes `onuse` mutuamente exclusivas padronizadas como `disabled: true`, e **31** aprimoramentos mecânicos enriquecidos com `changes` determinísticos.
  - **Evolução OpenSpec / SDD & Gates D6–D8 (`openspec/`, `scripts/validate-spec-conformance.js`, `scripts/test-v3-gates.js`, `package.json`)**:
    - Regras 14–17 em `openspec/config.yaml`, 4 specs evoluídas (`items-specification`, `leveldb-packaging`, `publicacoes-t20-valido`, `audit-validation-remediation-loop`) e change `2026-12-26-v3-2-quality-gates-and-livro-basico`.
    - Novos **Gates D6–D8** (`origin` UUID, integridade `onuse` de magias, taxonomia de poderes) e testes unitários (+4 em `test-v3-gates.js` + `test-catalogo-init.js` em `test:v3`).
    - Atalho `npm run validate:pub:livro-basico`.
  - **Validações**: `openspec validate --specs` (**14/14**), `npm run test:v3` (**25/25**), `npm run audit` (**0 erros**), `npm run validate:conformance` (**30.741 checagens / 0 erros**, Gate D5 **1.639/1.639 `@UUID`**).

## v3.1.1 - 2026-12-26

- **Aprovação do piloto `PUB-VOZ-DAS-MARES`, endurecimento do Gate D5, reconciliação do catálogo e segurança LevelDB (Regra 13)**:
  - **Gate D5 (`scripts/validate-spec-conformance.js`, `scripts/test-v3-gates.js`)**:
    - Valida existência do pack de destino e compatibilidade `targetMeta.type === targetType` em links `@UUID` de diários não-legado, suporta `--material <ID>` e corrige typo do limite de log (`> 400`).
    - Novo teste unitário cobrindo incompatibilidade de tipo em `@UUID` (`test:v3`: **16/16 pass**).
  - **Reconciliação do catálogo e proteção contra metadados zerados (`scripts/catalogo-init.js`, `scripts/test-catalogo-init.js`, `catalogo/`)**:
    - Materiais pré-reset sem packs no disco retornam à fila (`REGISTRADO`), zerando falsos pendentes (`230` materiais: `2` `PUBLICADO`, `68` `LEGADO_MANUAL`, `160` `REGISTRADO`, `0` pendentes).
    - Adicionado `isPassingV3PlaywrightReport()` promovendo `PUB-VOZ-DAS-MARES` e `RT20-025` a `PUBLICADO`/`CONCLUIDA`/`APROVADO`.
    - Adicionado `mergePdfStat(prev, st)` para impedir que respostas `0` bytes / data stub de arquivos OneDrive sobrescrevam `tamanho_bytes` e `modificado_em` válidos; restaurados os metadados reais dos 160 PDFs (`zeroed: 0`, `badDate: 0`).
  - **Segurança LevelDB Read-Only / Regra 13 (`scripts/pack-discovery.js` + utilitários)**:
    - `openMergedPackView()` e novo helper compartilhado `withReadOnlyPack()` copiam packs para `os.tmpdir()` (filtrando `LOCK`) com limpeza em `finally`.
    - Migrados `scripts/stats.js`, `scripts/search.js`, `scripts/diff-pack-content.js`, `scripts/audit-pack-churn.js` e `scripts/unpack.js` (**0** churn em `packs/`).
  - **Evidências Playwright `v3.1.0` (`catalogo/materiais/{PUB-VOZ-DAS-MARES,RT20-025}/playwright-evidencias/v3-full-report.json`, `catalogo/playwright-smoke.{json,png}`)**:
    - Aprovação oficial de `PUB-VOZ-DAS-MARES` (`0` erros, `0` pageErrors, `0` links quebrados, `69/69` mídias HTTP 200).

## v3.1.0 - 2026-12-22

- **Evolução do OpenSpec/SDD, Gates D1–D5, defaults do `v3-pack-writer.js` e suíte `test:v3` / `ci:v3`**:
  - **OpenSpec / SDD (`openspec/config.yaml`, 4 specs evoluídas + change arquivada `2026-12-22-v3-quality-gates-and-sdd-evolution`)**:
    - Adicionadas regras arquiteturais 8–13 (ND fracionário `< 1`, contrato de ataques NPC, IDs determinísticos, contrato dual de `chatFlavor`, biografias e diários auto-suficientes com `@UUID`, segurança LevelDB read-only via `os.tmpdir()`).
    - Resolvidas contradições antigas entre specs e gates vivos (`chatFlavor` standalone vs embutido em NPC, assinatura `SIGN_OBSERVADOR`).
    - Validado com `openspec validate --specs` (**14/14 pass**) e reindexado em QMD (`qmd update`).
  - **Pipeline declarativo (`scripts/lib/v3-pack-writer.js`)**:
    - `requireFullJournalLinks` e `requireImmersiveFlavor` agora são ativos por padrão (`!== false`) para impedir regressões nos próximos 180 PDFs.
  - **Auditorias e Gates globais (`scripts/audit.js`, `scripts/validate-spec-conformance.js`)**:
    - `audit.js`: trava de ND decimal `< 1` e verificação estrita de imagens para `rt20-*` (isento apenas `legado-*`).
    - `validate-spec-conformance.js`: novos **Gates D1–D5** cobrindo ND fracionário, perícia de ataque treinada em NPC, `chatFlavor` imersivo sem eco/`</p>. `, biografia `>= 180` chars e integridade local de todos `@UUID` em diários não-legado (**14.592 checagens / 0 erros**, **127/127 links `@UUID`**).
  - **Testes automatizados (`scripts/test-v3-gates.js`, `package.json`)**:
    - Adicionados `npm run test:v3` (**15/15 pass**) e `npm run ci:v3`.

## v3.0.2 - 2026-12-22

- **Citações e ações imersivas ao rolar armas, poderes e magias (`chatFlavor`)**:
  - `buildWeaponAttack()`, `buildSpecialPower()` e `buildSpellItem()` em `scripts/create-entry.js` agora compartilham um formato limpo de cartão (`<blockquote>` com fala ou onomatopeia + `<p>` com ação narrativa), eliminando a repetição do nome do item (`"Socão!"`, `"Tridente!"`) e o ponto duplicado (`</p>. Golpe com...`).
  - Adicionado `requireImmersiveFlavor: true` em `scripts/lib/v3-pack-writer.js` bloqueando qualquer item de NPC (`arma`, `poder`, `magia`) sem fala/onomatopeia em `<blockquote>`, repetindo apenas o nome do item, ou com `</p>. `, além de exigir biografia descritiva rica (`>= 180` caracteres fora das blockquotes e `Fonte:`).
  - Autoradas falas/onomatopeias e ações narrativas individuais para **100%** das armas, poderes e magias dos 15 NPCs de `PUB-VOZ-DAS-MARES` e `RT20-025`.
- **Biografias imersivas na aba `Diário` dos atores**:
  - `buildCanonicalBiography()` agora aceita múltiplos parágrafos (`\n\n`).
  - Reescritas as descrições de background, origem, motivação e papel em Arton dos 15 NPCs pilotos com base no texto oficial dos PDFs (sem listar apenas itens/poderes).

## v3.0.1 - 2026-12-22

- **Correção de ND fracionário (`ND 1/2`, `ND 1/4`)**:
  - Adicionados `normalizeNd()` e `parseNdNumeric()` em `scripts/create-entry.js` (e usados em `buildNpcActor()` e `buildHazardActor()`) para garantir que todo ND menor que 1 seja armazenado como fração (`1/2`, `1/4`, `1/6`, `1/8`, etc.), nunca como decimal (`0.5`, `0.25`).
  - Adicionado invariante em `scripts/lib/v3-pack-writer.js` rejeitando qualquer ND decimal `< 1` (`/^0[.,]\d+$/`).
  - Atualizados os 6 atores de `PUB-VOZ-DAS-MARES` (`Capanga de Deenar`, `Seguidor de Nerites`, `Kobold Patrulheiro`, `Lacedon Lacerado` → `1/2`; `Gali-gali`, `Minotauro Agiota` → `1/4`).
  - Adicionada suíte `scripts/test-normalize-nd.js`.
- **Correção de bônus de ataque, dano, críticos e ataques múltiplos em ameaças (`buildWeaponAttack`)**:
  - Corrigido bug silencioso em `scripts/create-entry.js` onde `buildWeaponAttack()` ignorava os parâmetros `skill`, `bonusDano`, `extraDano`, `criticoM`, `criticoX`, `ataqueBonusDiff` e `qtd` (fazendo `Canceronte Filhote`, por exemplo, rolar `1d20+4 (1d8)` em vez de `1d20+10 (1d8+4)`).
  - Atualizadas todas as fichas de `PUB-VOZ-DAS-MARES` e `RT20-025` com as perícias exatas de ataque (`luta`/`pont`) conferidas contra os PDFs originais e `ataques: 2` onde aplicável.
  - Adicionado invariante em `scripts/lib/v3-pack-writer.js` exigindo que toda arma de NPC tenha a perícia correspondente (`luta`/`pont`) marcada como `treinado: true` no ator.
  - Adicionada suíte `scripts/test-weapon-attack.js`.
- **Diários de aventura completos e totalmente linkados (`@UUID`)**:
  - Adicionado resolvedor e verificador de links `{{actor|item|table|macro|journal:Nome|Label}}` → `@UUID[Compendium.compendios-para-t20.<pack>.<DocType>.<id>]{Label}` em `scripts/lib/v3-pack-writer.js` com `requireFullJournalLinks: true` (falha se houver referência quebrada ou documento não linkado).
  - Reescritos os diários de `PUB-VOZ-DAS-MARES` (`scripts/pilots/journals/pub-voz-das-mares-journal.js`, 8 páginas) e `RT20-025` (`scripts/pilots/journals/rt20-025-journal.js`, 8 páginas) cobrindo integralmente narrações, notas secretas do Mestre (`<section class="secret">`), diálogos/Q&A, CDs, encontros, perigos complexos, rolagens inline (`[[/r ...]]`), epílogo/ganchos e **Índice Completo do Mestre** com links diretos para 100% dos atores, itens, tabelas e macros.
- **Conformidade de biografia dos pilotos (`validate:conformance`)**:
  - Registradas as citações dos 15 atores NPC dos pilotos em `scripts/data/biografias-voz-e-reporte.json`.

## v3.0.0 - 2026-12-21

- **Reset limpo da base processada + nova arquitetura declarativa `v3.0.0` + 2 pilotos verificados (`PUB-VOZ-DAS-MARES` e `RT20-025`)**:
  - **Backup e limpeza de escopo**:
    - Backup completo preservado na tag git `archive-pre-reset-v2.10.1` (`41e3331`).
    - Removidos os **510 packs** processados anteriormente (`packs/livros`, `packs/publicacoes`, `packs/revistas`) e o estado antigo de `catalogo/`.
    - Preservados integralmente os **6 packs raiz** + **50 packs de `packs/legado/*`** (**56 packs**, `5.558` artefatos manuais).
  - **Correções de causa-raiz (`scripts/create-entry.js`, `scripts/lib/v3-pack-writer.js`)**:
    - `buildHazardActor()` agora respeita `tokenTexture` em vez de cair no hash aleatório de `resolveToken()`.
    - `buildSpecialPower()` não inventa mais `chatFlavor` artificial (`"Habilidade especial ativada!"`).
    - Novo validador/gravador declarativo `scripts/lib/v3-pack-writer.js` bloqueando placeholders, ícones não verificados, tokens inexistentes, `ActiveEffects`/subdocumentos inline, `defesa.base + des !== defesa.value`, `< 34` perícias, `CD <n>` em magias e macros sem `async try/catch`.
  - **Pilotos reconstruídos diretamente dos PDFs originais (`73` packs totais no `module.json`)**:
    - **`PUB-VOZ-DAS-MARES` (`scripts/pilots/pub-voz-das-mares.js`)**: `9` atores (`8` NPC + `1` hazard, `32` itens embutidos, `9` `ActiveEffects`), `20` itens standalone (`9` `ActiveEffects`), `3` tabelas, `1` diário e `1` macro.
    - **`RT20-025` (`scripts/pilots/rt20-025.js`)**: `9` atores (`7` NPC + `2` hazards, `45` itens embutidos incl. `7` magias e `18` poderes, `25` `ActiveEffects`), `16` itens standalone (`9` `ActiveEffects`, antes `0`), `1` tabela, `1` diário e `1` macro.
    - Todos os tokens 2MTT PNG conferidos semanticamente (ex.: `Selisse` → `warforgedsoldier.png`, `Golem de Tharun-Kel` → `irongolem.png`, `Ceret'th` → `stormelemental.png`, `Thorgan` → `dwarffighter2.png`).
  - **Validações**: `test:packs` **6/6 pass**, `audit` **100% (0 erros)**, `validate:conformance` **14.333 checagens / 0 erros**.

## v2.10.1 - 2026-12-21

- **Fechamento da validação Playwright v2.10.0, higiene de pastas/títulos/macros e prevenção de churn LevelDB**:
  - **Validação Playwright ao vivo no Foundry v13.351 (`teste-compendios-para-t20`)**:
    - `DB-0227`: reexecutado após desconexão transitória → **`APROVADO` (12/12 amostras, 0 erros)**.
    - `RT20-025`: **`APROVADO` (13/13 amostras, 0 erros)**, incluindo a nova macro `rt20-025-macros`.
    - Execução ao vivo de todas as **41 macros não-legado** (`27 pub-*-macros`, `13 rt20-021..033-macros` e `db-0211-macros`): **41/41 aprovadas, 0 falhas**.
  - **Promoção de catálogo e arquivamento OpenSpec (`catalogo/catalogo.json`, `catalogo/CATALOGO.md`)**:
    - Promovidos `DB-0141` e `DB-0150, 0151, 0152, 0155, 0158, 0163, 0165, 0167` para `PUBLICADO` / `auditoria_cega: CONCLUIDA` / `playwright_status: APROVADO` (**`153/153` `CRIADO_AGENTE` completos, `0` `PROCESSADO_VALIDACAO_PENDENTE`**).
    - Arquivada a change `openspec/changes/archive/2026-12-21-complete-macros-reorg-and-consistency`.
  - **Correções de consistência e higiene**:
    - **Normalização de títulos de diários (`scripts/normalizar-titulos-diarios.js`, `scripts/test-normalizar-titulos-diarios.js`)**: corrigidos rubricas espaçadas da Dragão Brasil, 27 títulos de `pub-atlas-art-diarios`, 4 títulos de `db-0228-diarios` e o título truncado de `pub-ameacas-art-diarios:2cDb5fF820xKh1Tn` (`"ND  —"` → `"Apêndices A–C: Raças, Parceiros & Índices de Criaturas — Ameaças de Arton, p. 414–423"`).
    - **Limpeza de pastas vazias órfãs (`scripts/reparar-pastas-orfas.js --limpar-vazias`, `scripts/test-reparar-pastas-orfas.js`)**: removidas **171** pastas vazias órfãs dos packs raiz (`Ameacas_T20`: 76, `Itens_T20`: 92, `Diarios_T20`: 1, `Macros_T20`: 1, `Tabelas_T20`: 1), mantendo 100% dos documentos intactos.
    - **Hardening de macros não-legado (`scripts/normalizar-macros-async.js`, `scripts/test-normalizar-macros-async.js`)**: 15 macros anteriores (`pub-faq-123`, `pub-torre-pesadelos`, `pub-voz-mares`, `rt20-021..024`, `rt20-026..033`) envolvidas em `(async () => { try { ... } catch (err) { ... } })()`, atingindo 41/41 em conformidade com `macros-specification`.
    - **Prevenção de churn LevelDB em leitura (`scripts/catalogo-init.js`, `scripts/reparar-pastas-orfas.js`, `scripts/validate-foundry-playwright.js`)**: leituras de inspeção/dry-run agora copiam o pack para diretório temporário em vez de abrir `packs/` em RW.
    - **Hardening de timeout no Playwright (`scripts/lib/screen-audit.js`)**: timeouts de `draw`/`delete` de tabelas elevados de `8s` para `20s`.

## v2.10.0 - 2026-12-19

- **Reorganização de packs raiz, consistência de catálogo e cobertura completa de packs `*-macros` (`540 -> 566` packs)**:
  - **Reorganização de órfãos da raiz (`scripts/reorganizar-restos-raiz.js`, `scripts/test-reorganizar-restos-raiz.js`)**:
    - `Expurgo Onírico` (`DB-0226` pp. 72–73, `ND 4`) reconstruído canonicamente em `db-0226-ameacas` (`_id: Ju7GOVk38BMGXdoY`) e entrada órfã `!actors!M651AaJZPfJ4EQEz` removida de `Ameacas_T20`.
    - `3` diários + `27` subdocumentos `!journal.pages!` (`DB-0227` e `DB-0228`) migrados de `Diarios_T20` para `db-0227-diarios` e `db-0228-diarios`, com UUIDs de atores reescritos para `db-0228-ameacas`.
    - Tabela duplicada `TbCorridaBrut230` (`7` chaves) removida de `Tabelas_T20` (mantida canonicamente em `db-0230-tabelas`).
  - **Cobertura integral de Macros (`scripts/criar-macros-publicacoes.js`, `scripts/test-criar-macros-publicacoes.js`)**:
    - Criados `26` novos packs `*-macros` registrados em `module.json` (`packs` + `packFolders`): `rt20-025-macros` (*Campeões e Condenados — Rastreador & Testes*), `db-0211-macros` e `pub-herois-art-macros` (*Painel de Base, Cômodos & Mobílias*), e `23` painéis/buscadores `pub-*-macros`. Removido diretório vazio órfão `db-0211-bases`.
  - **Reconciliação de catálogo (`scripts/catalogo-init.js`, `scripts/test-catalogo-init.js`) & Playwright (`scripts/validate-foundry-playwright.js`, `scripts/lib/screen-audit.js`)**:
    - `catalogo-init.js` passa a vincular packs `db-*`/`rt20-*` declarados no `module.json` (`db-0141-tabelas` associado a `DB-0141`) e a promover para `PUBLICADO` edições já aprovadas (`DB-0197`, `DB-0203`).
    - Harness Playwright endurecido com retry em `fromUuid` (`25s` × 2) e espera estendida para `_render(true)` (`20s`) em fichas AppV1.
    - Conformidade e integridade: `npm run audit:churn` com `0` `APENAS_CHURN`, `validate:conformance` (`48.723` checagens, `0` erros), `vereditos --check` (`182/182` completos, `0` pendentes).

## v2.9.0 - 2026-12-18

- **Conclusão integral das extrações T20, Perigos Complexos, Bases/Cômodos/Mobílias e fechamento de fila (`182/182` completos, `0` pendentes)**:
  - **Extrator de Bases, Cômodos e Mobílias (`scripts/extrair-bases-comodos.js`, `scripts/test-extrair-bases-comodos.js`)**:
    - `PUB-HEROIS-DE-ARTON` (pp. 246–253): `41` cômodos, `25` mobílias (`pub-herois-art-bases`) e `6` arquétipos `Actor:bases` (`pub-herois-art-ameacas`).
    - `DB-0211` (pp. 69–75): `25` cômodos, `10` mobílias (`db-0211-bases`) e `Torre dos Libertadores` (`porte: "gra"`, `16` cômodos, segurança `17`, com seus 4 cômodos iniciais embutidos via `!actors.items!` em `db-0211-ameacas`).
  - **Extrator de Perigos Complexos (`scripts/extrair-perigos.js`, `scripts/test-extrair-perigos.js`)**:
    - `96` perigos complexos extraídos (`75` novos `Actor:hazard` gravados em `*-ameacas`) across `PUB-*`, `DB-0156+` e `RT20-*`, preservando `nd: ""` em desafios sem selo de ND no PDF.
  - **Extrações complementares de publicações e revistas (`scripts/extrair-publicacoes-avancado.js`, `scripts/digest-runner.js`, `scripts/extract-runner.js`, `scripts/extrair-poderes.js`, `scripts/extrair-racas-classes.js`)**:
    - `PUB-ATLAS-DE-ARTON` (origens regionais), `PUB-GUIA-DE-DEUSES-MENORES` (poderes concedidos), `PUB-LIVRO-BASICO` (Cap. 8: tabelas `1d100`, armas/armaduras, poções, acessórios), `PUB-HEROIS-DE-ARTON` (itens mágicos específicos), `PUB-AMEACAS-DE-ARTON` (materiais, parceiros, poderes), `PUB-A-LIBERTACAO-DE-VALKARIA`, `PUB-SKYFALL-RPG` e encartes/aventuras.
    - Reclassificação e extração das revistas `Dragão Brasil` (`DB-0158`, `DB-0163` com `Alucard` ND 16 + `29` itens esotéricos, `DB-0167` com 5 itens forjados + 4 diários, `DB-0177`, `DB-0181`, `DB-0182`, `DB-0191`, `DB-0199`, `DB-0203`, `DB-0211`, `DB-0219`, `DB-0223`, `DB-0233`) e `RT20-006` (*Naidora* + poderes).
  - **Conformidade & Integridade**:
    - `audit.js` reforçado contra objetos inline em `RollTable.results[]` (`WqmjeRDrbznqWDxe` normalizado em `!tables.results!`), `module.json` unificado (`540` packs, `13.014` artefatos indexados), `validate-spec-conformance.js` (`48.722` checagens, `0` erros) e `vereditos --check` zerado (`182/182` completos, `0` pendentes).

## v2.8.1 - 2026-12-13

- **Normalização de rolagens `type: "ataque"` para compatibilidade com Foundry VTT (`scripts/reparar-ataque-rolls.js`, `scripts/validate-spec-conformance.js`)**:
  - Detectado na validação Playwright de `RT20-016` (*Mestre Assassino → Mão na Boca*): `ItemT20.getAttackToHit()` lançava `Cannot read properties of undefined (reading 'value')` quando bônus numéricos ou aliases (`"pontaria"`, `"ponta"`) ocupavam `parts[1][0]` (slot reservado à perícia).
  - Reparadas 68 rolagens em Duelo de Dragões (`RT20-010`, `012`, `014`, `015`, `016`, `017`, `018`, `019`) e acervo legado, garantindo o formato canônico `[["1d20","",""], [pericia,"",""], [bonus,"",""]]`.
  - Adicionado invariante automático de `validateAtaqueRoll` no gate `validate:conformance` e suíte `scripts/test-ataque-rolls.js`.

## v2.8.0 - 2026-12-12

- **Reorganização hierárquica e limpeza estrutural de packs (`packs/`, `module.json`, `scripts/test-packs-coerencia.js`)**:
  - Removidos 40 diretórios LevelDB órfãos, arquivos residuais `LOCK` e o diretório obsoleto `src/packs/`.
  - Padronizados todos os compêndios com validação estrita (`npm run test:packs`: 6/6 suítes aprovadas) e conformidade OpenSpec (`14/14` specs válidas).
- **Duelo de Dragões completo (`RT20-001`..`RT20-020`) (`scripts/remediar-duelo.js`, `scripts/validate-duelo-compliance.js`)**:
  - Restauradas 1.432 subchaves (`!actors.items!`, `!actors.effects!`, `!actors.items.effects!`), deduplicados clones (142 atores canônicos e 1.286 subitens validados), corrigidas 19 defesas e mapeados tokens 2MTT (`assets/tokens/*.png`).
  - Criados 6 packs de tabelas de rolagem (`rt20-002/007/008/012/014/016-tabelas`, 10 tabelas). Verificação: 970 checagens, 0 erros (`npm run validate:duelo`).
- **Fúlgor dos Deuses completo (`RT20-021`..`RT20-033`) (`scripts/validate-fullgor25-compliance.js`, `package.json`)**:
  - Cobertura validada para todas as edições `validate:fullgor21..33`, incluindo novo validador dedicado para `RT20-025` (41 checagens, 0 erros).
- **Dragão Brasil T20 (`DB-0112`..`DB-0233`) (`scripts/digest-runner.js`, `scripts/remediar-db-novos.js`, `scripts/completar-vereditos-db.js`)**:
  - Corrigido falso positivo de `RE_LEGADO` e separação por página; resgatadas 27 edições (`DB-0145`..`DB-0224`) e enriquecidos 78 atores com 232 subitens, biografias canônicas em duas vozes (`scripts/data/biografias-voz-e-reporte.json`), 25 itens culinários (`DB-0145`) e 3 packs de tabelas (`DB-0177`, `DB-0190`, `DB-0195`).
  - Fila de vereditos e conformidade zeradas: `182/182` completos e `0` pendentes (`npm run vereditos -- --check` e `npm run validate:all`).

## v2.4.4 - em preparação

- **Playwright passa a validar itens embutidos nas fichas (`scripts/validate-foundry-playwright.js`)**:
  - O plano de amostragem abria **todos os atores** mas apenas **um item por subtipo de pack** — as 8 magias de `PUB-GHANOR-SO-AVENTURAS` (itens embutidos em *Elegast* e *Zort-Wert*, chaves `!actors.items!`) **nunca eram abertas** no Foundry. Foi por essa fenda que passaram o campo de CD errado e as citações inventadas da v2.4.2.
  - `embeddedSamplesFromPacks()` lê os packs da publicação e acrescenta à amostra **todas as magias** e **um poder por ator**. Ghanor passou de **32 para 60 amostras** (27 atores + 8 magias + 21 poderes + 1 arma + 1 equipamento + 1 diário + 1 tabela).
  - Reexecução: **APROVADO em 60 amostras**, 0 erros de console/página/network/UI, todas as 8 magias renderizadas sem imagem quebrada.

## v2.4.3 - 2026-11-30

- **Resistência de magia canônica e citações ancoradas na fonte (`scripts/create-entry.js`, `scripts/inject-pub-ghanor-so-aventuras.js`, `scripts/normalize-biographies-from-pdf.js`, `scripts/validate-spec-conformance.js`)**:
  - **CD de magia com valor errado (Zort-Wert)**: `buildSpellItem` **inferia** `system.resistencia.atributo` do texto da resistência (`Vontade`→`sab`, `Fortitude`→`con`, `Reflexos`→`des`). Em Tormenta20 esse campo é o **atributo de conjuração do lançador** (quem define a CD) e `resistencia.pericia` fica vazio — agora a inferência foi removida e o default é por tradição (`arc`→`int`, `div`→`sab`). As 8 magias da publicação passaram de `pericia: fort|vont|refl` + `atributo: sab|con|des` para `pericia: ""` + `atributo: int`, com `txt` canônico do índice do sistema (*Vontade parcial*, *Fortitude reduz à metade*).
  - **CD não mora no texto da magia**: `makeSpell` aborta se a descrição/resistência citarem `CD <n>`; a CD pertence ao ator. Os 8 bullets foram transcritos **verbatim** do PDF (`scripts/data/ghanor-magias-verbatim.json`) — antes carregavam `CD 24` inserido à mão e uma frase inventada ("Conjurada com o aprimoramento de necromancia").
  - **CD verificada onde o PDF a declara**: o gate C2 passou a exigir `attributes.cd >= CD` declarada na linha `Magias ... (CD nn` (*Elegast* 19, *Zort-Wert* 22). Nas demais fichas o gate não opina: a CD também cobre habilidades do statblock (*Fortitude CD 13* do Lacedon, *Fort CD 22* do Shatrur, *Fortitude CD 45* do Verme da Areia) e continua curada por `validate:fidelity` — uma tentativa de zerar essas CDs foi revertida por apagar valores legítimos.
  - **Citação de personagem que não existe**: as 22 biografias atribuíam a segunda blockquote a *Grunk Ferroforja, Goblin Escriba* — persona **ausente** d'*A Lenda de Ghanor* (varredura do PDF: “Grunk”/“Ferroforja” não ocorrem) — e parte das citações era paráfrase inventada. Agora as biografias vêm de `scripts/data/ghanor-biografias.json`, com texto **verbatim** do PDF, página onde o trecho realmente está e atribuição à própria publicação (`A Lenda de Ghanor — Só Aventuras, p. N`) ou à `Ficha canônica, p. N`. `buildCanonicalBiography` deixou de ter persona default e **exige** `observadorAutor`.
  - **Mesmo defeito em publicações anteriores**: `PUB-VOZ-DAS-MARES` (8 NPCs) e `PUB-COLECAO-ARTON-ENCARTES` (4 NPCs) tinham citações inventadas assinadas pela mesma persona e CD não declarada (Lacedon 13, Nerites 14, Shatrur 22). Novo remediador `scripts/normalize-biographies-from-pdf.js` (`npm run biography:normalize`) reconstrói as biografias a partir do `extracao.json`, preserva o parágrafo descritivo, alinha `attributes.cd` e é idempotente.
  - **Gates novos** em `validate:conformance`: **A2** (resistência canônica + proibição de CD em `txt`/descrição), **B2** (citação verbatim no PDF + atribuição com lastro no material) e **C2** (`attributes.cd` confrontada com o PDF). `validate:pub:ghanor-so-aventuras` ganhou os mesmos invariantes.
  - **Verificação**: `validate:conformance` **647 checagens / 0 erros** nas 5 publicações; `validate:pub:ghanor-so-aventuras` **476 / 0**; `ci:quality` verde.
  - **OpenSpec**: change `openspec/changes/fix-spell-resistance-and-grounded-citations` (proposal, design, tasks e deltas em `items-specification`, `actors-specification` e `audit-validation-remediation-loop`).

## v2.4.2 - 2026-11-30

- **Gate de Conformidade de Spec + remediação de `PUB-GHANOR-SO-AVENTURAS` (`scripts/validate-spec-conformance.js`, `scripts/spell-library.js`, `scripts/data/tormenta20-spells.json`, `scripts/create-entry.js`, `scripts/avrl-runner.js`)**:
  - **Classificação magia × poder (Gate A)**: 8 itens que são magias canônicas do Tormenta20 estavam gravados como `poder` — 4 em *Elegast* (*Armadura Arcana*, *Bola de Fogo*, *Explosão de Chamas*, *Primor Atlético*) e 4 em *Zort-Wert* (*Amedrontar\**, *Armadura Arcana*, *Crânio Voador\**, *Toque Vampírico\**), ambos com a linha `Magias — ... lança magias como um mago de 5º nível` no PDF. Agora são `type: "magia"` com `SpellData` canônico (círculo, tradição, escola, alcance, alvo, área, duração, resistência e `rolls`), custo em PM do statblock (2/5/3/4 e 7/7/6/6) e texto verbatim do PDF (pp. 72-73).
  - **Biblioteca canônica de magias**: novo `scripts/spell-library.js` lê o export do sistema Tormenta20 (`packs/_source/magias`, 200 magias indexadas) e materializa o índice vendorizado `scripts/data/tormenta20-spells.json` — o gate não depende de caminho externo nem de rede; `npm run spells:index` regenera.
  - **Biografias canônicas (Gate B)**: as 27 biografias da publicação passaram ao contrato de `actors-specification` via novo `buildCanonicalBiography()` — blockquote da criatura (`#800000`), blockquote do observador Grunk Ferroforja (`#006400`), parágrafo descritivo Arial com o nome em vermelho e rodapé `Fonte: <publicação>, p. N` com o texto do PDF. As 8 biografias de *A Voz das Marés* e as 4 de *Coleção Arton — Encartes* receberam o rodapé de fonte ausente (`npm run biography:footers`).
  - **Fidelidade de statblock (Gate C)**: parser do `extracao.json` confronta `Defesa`, `PV`, `PM`, seis atributos, `Iniciativa`, `Percepção`, `Fort`, `Ref` e `Von` de cada criatura com o bloco do PDF; divergências viram erro nomeado com a página de origem.
  - **Loop de auditoria evoluído**: `npm run validate:conformance` encadeado em `validate:all` (e portanto em `ci:quality`); o `avrl-runner` ganhou o hook `poder→magia` que reconverte automaticamente itens cujo nome seja magia canônica e reentra o loop.
  - **Auto-remediação comprovada no legado**: ao rodar o loop, o hook converteu 4 itens de `packs/Itens_T20` que estavam como `poder` — *Arma Espiritual* (1º con), *Sonho* (4º adv), *Desejo* (5º tra) e *Proteção Divina* (1º abj) — para `magia` com `SpellData` canônico.
  - **Higiene de packs LevelDB (`scripts/audit-pack-churn.js`, `scripts/diff-pack-content.js`)**: novos `npm run audit:churn` (compara o conteúdo lógico de cada pack alterado com o HEAD via worktree destacado e classifica `APENAS_CHURN` × `CONTEUDO_ALTERADO`) e `npm run diff:pack <pack>` (lista `_id`s adicionados, removidos e alterados entre HEAD e working tree). Resultado da varredura: 107 dos 111 packs alterados eram só churn de compactação e foram restaurados ao HEAD, deixando no commit apenas os 4 packs com conteúdo real.
  - **Catálogo ciente de itens embutidos (`scripts/catalogo-init.js`)**: `scanAllPacks()` passou a contar as chaves `!actors.items!` e o catálogo ganhou `contagem.magias_embutidas` (Ghanor: 8 magias embutidas em Elegast e Zort-Wert) — antes a lacuna que originou o bug era invisível para o catálogo.
  - **Verificação**: `validate:conformance` 435 checagens / 0 erros nas 5 publicações; `validate:pub:ghanor-so-aventuras` 378 checagens / 0 erros (22 NPCs, 5 perigos, 8 magias); `validate:fidelity` 3188 / 0; `ci:quality` 909 checagens / 0 erros com AVRL convergindo na iteração #1.
  - **OpenSpec**: change `openspec/changes/enforce-spec-conformance-gates` (proposal, design, tasks e deltas em `items-specification`, `actors-specification` e `audit-validation-remediation-loop`).

## v2.4.1 - 2026-11-30

- **Correção do teste de ataque (`_id` em `rolls[].parts[1][0]`) e hardening do motor de revalidação (`scripts/create-entry.js`, `scripts/legacy-revalidator.js`, `scripts/inject-pub-colecao-arton-encartes.js`)**:
  - **Bug raiz (`PUB-COLECAO-ARTON-ENCARTES`)**: a arma *Escudo Pesado* de *Shatrur* gravava o **total numérico** (`21`) no slot reservado à **perícia** do teste de ataque. O Tormenta20 executa `actor.system.pericias[key].value` sem guarda em `ItemT20.getAttackToHit` (`_prepareLabels` → `prepareFinalAttributes` → `ActorT20.prepareData`), então `pericias['21']` era `undefined` e o `prepareData` do ator inteiro falhava com `Cannot read properties of undefined (reading 'value')` — o erro de console que reprovava a publicação no gate Playwright.
  - **`normalizeSkillKey()` em `scripts/create-entry.js`**: nova salvaguarda central que garante perícia canônica (34 perícias de `ALL_SKILLS`) em `rolls[].parts[1][0]`, convertendo aliases legados (`pontaria`/`ponta` → `pont`) e totais numéricos para a perícia padrão (`luta` em corpo a corpo, `pont` em armas a distância). `normalizeRolls()` agora aceita `{ skill }` e só atua no slot 1 de rolagens de ataque.
  - **`scripts/legacy-revalidator.js`**: a normalização de `sys.rolls` deixou de truncar `parts` para 2 elementos (perdia o bônus fixo `parts[2]`) e passa a delegar ao `normalizeRolls` com a perícia derivada do alcance da arma.
  - **`scripts/inject-pub-colecao-arton-encartes.js`**: arma *Escudo Pesado* reescrita com `parts: [['1d20','',''],['luta','','']]` — o `+21` vem da perícia *Luta* de Shatrur, idêntico ao valor do PDF.
  - **Revalidação**: `validate:pub:colecao-arton-encartes` (114 verificações, 0 erros), `validate:all` (0 erros), `ci:quality` (AVRL convergindo na iteração #1) e `validate:fidelity` (3.164 verificações, 0 erros). Pack `pub-col-arton-ameacas` regenerado (23 documentos).

## v2.4.0 - 2026-11-28

- **Publicações `T20_valido` #2–#5 — Migração Legada, Revalidação e Compêndios Hierárquicos (`104` packs declarados em `module.json`)**:
  - **`PUB-FAQ-123` — Tormenta 20 FAQ 1.2 (`packs/publicacoes/faq-123/pub-faq-123-*`, `scripts/inject-pub-faq-123.js`, `scripts/validate-pub-faq-123-compliance.js`)**:
    - Diário completo estruturado com 10 capítulos cobrindo integralmente as 68 páginas de esclarecimentos e erratas do Supremo Tribunal Regreiro, acompanhado de macro interativa de busca rápida (`Buscador Rápido: Dúvidas Frequentes`).
  - **`PUB-COLECAO-ARTON-ENCARTES` — Coleção Arton: Encartes (`packs/publicacoes/colecao-arton-encartes/pub-col-arton-*`, `scripts/inject-pub-colecao-arton-encartes.js`, `scripts/validate-pub-colecao-arton-encartes-compliance.js`)**:
    - Migrados e revalidados os **4 atores legados** de `Ameacas_T20/Ameaças de Arton / Encarte` (*Shatrur* ND 6 com *Couro Batido Reforçado* e `Escudo Pesado` restaurado, *Orc do Rosnado* ND —, *Soldado* ND 1, *Guardião* ND 3) com tokens PNG 2MTT distintos em `assets/tokens/` e remoção limpa da pasta vazia em `Ameacas_T20`.
    - Migrados, revalidados e deduplicados os **11 preparados alquímicos do *Empório Purpúrea*** originalmente dispersos em `Itens_T20/Consumível` (consolidando a duplicata `77CAlj6vSwNj19TQ` em `Vx8uenRWQ1woKlPt`), com `ativacao.custo = 0`, rolagens de PM (`1d4`/`2d4`/`3d4`) e `ActiveEffect`s canônicos (`BaseEffect`), removendo os 12 registros antigos de `Itens_T20`.
    - Diário compilado de 8 páginas cobrindo integralmente as 16 páginas do PDF (Corte de Shivara, Exército do Reinado, Heráldica, Noite das Máscaras, Triunphus, Shatrur, Empório Purpúrea e Procurados Puristas) e 3 tabelas de rolagem.
  - **`PUB-GHANOR-SO-AVENTURAS` — A Lenda de Ghanor: Só Aventuras (`packs/publicacoes/ghanor-so-aventuras/pub-gha-av-*`, `scripts/inject-pub-ghanor-so-aventuras.js`, `scripts/validate-pub-ghanor-so-aventuras-compliance.js`)**:
    - Nova série **`Cenários Compatíveis (T20 JdA)`** em `module.json` com **22 ameaças e NPCs** (de *Alceu* e *Makrônanos* a *Verme da Areia ND 18*, *Turba* e *Pelotão*) dotados de tokens 2MTT PNG distintos e **5 perigos complexos** (`hazard`).
    - 4 armas especiais (*A Misericórdia de São Bernardo*, *Paradoxo*, *Pactífice*, *Harmonia Marcial*), 5 equipamentos/trajes (*O Sino de Býtovenn*, *Giornea Prieno*, *Zimarra Falsteri*, *Farsetto Mediusano*, *Brunea Banhada a Ouro*), 7 parceiros e *Tatuagens de Marujo*, diário em 6 capítulos (115 páginas) e 3 tabelas de rolagem.
  - **`PUB-ENCARTES-MUNDOS-DOS-DEUSES` — Encartes Mundos dos Deuses (`packs/publicacoes/encartes-mundos-deuses/pub-enc-deuses-*`, `scripts/inject-pub-encartes-mundos-deuses.js`, `scripts/validate-pub-encartes-mundos-deuses-compliance.js`)**:
    - Diário completo com 21 páginas cobrindo as 42 páginas do encarte (Símbolos Sagrados do Panteão + 20 dossiês dos Mundos Divinos) e tabela `1d20` *Destino Planar*.
  - **Qualidade & Catálogo Cumulativo (`6.192` artefatos totais, `381` criados pelo agente, `5.811` legado remanescente)**:
    - Hardening de `scripts/legacy-revalidator.js` (pareamento por `_id + type` e deduplicação de `actor.items`), `openspec validate --specs` (11/11), AVRL convergindo em Iteração #1 (`0` erros), `validate:all` (`0` erros) e DataModels v13+v14 100% aprovados em todas as publicações processadas.

## v2.3.0 - 2026-11-28

- **Arquitetura de Publicações `T20_valido` & 1ª Publicação: *A Voz das Marés* (`PUB-VOZ-DAS-MARES`, `scripts/legacy-revalidator.js`, `scripts/inject-pub-voz-mares.js`, `scripts/validate-pub-voz-mares-compliance.js`)**:
  - **Descoberta e Revalidação Legada (`scripts/catalogo-init.js`, `scripts/legacy-revalidator.js`, `openspec/specs/publicacoes-t20-valido/spec.md`)**:
    - Registradas as **26 publicações individuais** de `T20_valido` no catálogo cumulativo sem disparo de download *cloud-only* do OneDrive.
    - Criado motor compartilhado de revalidação e migração determinística (`legacy-revalidator.js`), preservando `_id`s canônicos, corrigindo esquemas v13/v14 (`BaseEffect`, `duracao`, `34/34` perícias, ícones de `valid-system-icons.json`, `equipado: false`), substituindo tokens por 2-Minute Tabletop PNG e expurgando cópias antigas dos packs legados raiz após migração verificada.
  - **A Voz das Marés (`packs/publicacoes/a-voz-das-mares/pub-voz-mares-*`, `90` packs declarados em `module.json`)**:
    - **`pub-voz-mares-ameacas`**: migrados e revalidados os **8 atores legados** (*Minotauro Agiota*, *Lacedon Lacerado* com `Int -5`, *Canceronte Filhote*, *Seguidor de Nerites*, *Nerites* com *Símbolo Sagrado de Oceano*, *Kobold Patrulheiro* com *Balas x10*, *Gali-Gali*, *Capanga de Deenar*) com tokens 2MTT em `assets/tokens/` (e removidos de `Ameacas_T20`), além do perigo complexo inédito *Sala de Mangue (Perigo Complexo ND 1)*.
    - **`pub-voz-mares-armas`, `equipamentos`, `consumiveis`, `tesouros`**: 15 itens segregados por subtipo (*Espada Longa*, *Espada Longa Certeira*, *Lança*, *Lança Certeira*, *Cota de Malha*, *Couraça*, *Couraça Reforçada*, *Voz das Marés*, *Dado de Nimb*, *Bálsamo Restaurador*, *Essência de Mana*, *Óleo de Baleia*, *Poção de Curar Ferimentos*, *Braceletes de Ouro*, *Pérola Negra*).
    - **`pub-voz-mares-diarios`, `tabelas` & `macros`**: diário completo de 6 páginas com links `@UUID`, 3 tabelas (`Tabela 1-1`, `Tabela 1-2`, `Tabela 2-1`) e macro interativa *Rastreador: Teste Estendido, Sala de Mangue & Ar Molhado*.
  - **Qualidade & Catálogo (`6.138` artefatos totais, `311` processados pelo agente)**: AVRL convergindo na Iteração #1 (`0` erros), `validate:fidelity` (`2.840/0`), `validate:pub:voz-mares` (`159/0`), rastreabilidade PDF **100% (`29/29`)** e auditoria cega DataModel v13+v14 **29/29 aprovados**.

## v2.2.0 - 2026-11-28

- **Revista Tormenta 20 — Fúlgor dos Deuses, Edições 30, 31 e 32 (`RT20-030`, `RT20-031`, `RT20-032`)**:
  - **`RT20-030` — Edição 30: Guerra e Paz (`packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-30/rt20-030-*`, `scripts/inject-fullgor30.js`, `scripts/validate-fullgor30-compliance.js`)**:
    - **`rt20-030-ameacas`**: *Elanor Lúmen-Velho* (ND 8), *Dalíria de Marah* (ND 8), *Devoto de Marah Fullgori* (ND 6), *Coral Branco* (ND 10, `int: -5`, `movement.walk.base: 0`) e 3 perigos complexos (*Vidência de Cinzas*, *Julgamento dos Mansos*, *O Nada em Expansão*), com tokens PNG transparentes 2-Minute Tabletop em `assets/tokens/`.
    - **`rt20-030-equipamentos` & `rt20-030-poderes`**: *Estilhas Cristalinas do Fullgor (Edição 30)*, parceiros *Elanor Lúmen-Velho* e *Dalíria de Marah*, *Favor da Dama Branca*, *Favor da Donzela Deslumbrante* e *Sentença de Valkaria*.
    - **`rt20-030-diarios`, `rt20-030-tabelas` & `rt20-030-macros`**: diário completo de 7 páginas, 3 tabelas de rolagem e macro interativa *Rastreador: Prova das Mãos Vazias, Coral Branco & Sentença*.
  - **`RT20-031` — Edição 31: Pecados do Pai (`packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-31/rt20-031-*`, `scripts/inject-fullgor31.js`, `scripts/validate-fullgor31-compliance.js`)**:
    - **`rt20-031-ameacas`**: *Isco do Fullgor* (ND 11), *Jardineiro Dourado* (ND 11), *Lisandra Deturpada* (ND 13) e 5 perigos complexos (*Rastros da Caça*, *Natureza Deturpada*, *Enxame Fullgori*, *Santuário em Sofrimento*, *Correntes Invisíveis*), com tokens 2MTT em `assets/tokens/`.
    - **`rt20-031-equipamentos` & `rt20-031-poderes`**: *Estilhas Cristalinas do Fullgor (Edição 31)*, *Parceira: Lisandra de Allihanna (Gratidão Plena — Mestre Tripla)* e *Vínculo de Greenleaf: Bênção de Lisandra*.
    - **`rt20-031-diarios`, `rt20-031-tabelas` & `rt20-031-macros`**: diário de 7 páginas, 3 tabelas e macro interativa *Rastreador: Pontos de Deturpação & Casulos de Lisandra*.
  - **`RT20-032` — Edição 32: Como um Deus (`packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-32/rt20-032-*`, `scripts/inject-fullgor32.js`, `scripts/validate-fullgor32-compliance.js`)**:
    - **`rt20-032-ameacas`**: *Turba Enfurecida* (ND 10), *Vigia da Devolução* (ND 7), *Lysenne de Eucharion* (ND 10), *Eucharion do Fullgor* (ND 13) e 2 perigos complexos (*Graças Recebidas*, *Turbulência em Santa Graça*), com tokens 2MTT em `assets/tokens/`.
    - **`rt20-032-equipamentos` & `rt20-032-poderes`**: artefato *Pingente da Gratidão Pura*, *Estilhas Cristalinas do Fullgor (Edição 32)*, poder concedido *Dívida Sagrada* e *Parceira: Lysenne de Eucharion*.
    - **`rt20-032-diarios`, `rt20-032-tabelas` & `rt20-032-macros`**: diário de 7 páginas, 3 tabelas e macro interativa *Rastreador: Dispersar Turba, Procissão da Dívida & Gratidão Final*.
  - **Qualidade & Catálogo Cumulativo (`82` packs declarados em `module.json`, `6.117` artefatos totais)**: AVRL convergindo em 1 iteração (`0` erros), `validate:fidelity` (`2.648` verificações, `0` erros), `validate:fullgor30` (`216/0`), `validate:fullgor31` (`196/0`), `validate:fullgor32` (`231/0`) e rastreabilidade PDF 100% em `RT20-030..032`.

## v2.1.0 - 2026-11-28

- **Revista Tormenta 20 — Fúlgor dos Deuses, Edição 29: Dor Profunda (`RT20-029`, `scripts/inject-fullgor29.js`, `scripts/validate-fullgor29-compliance.js`)**:
  - Criados diretamente nos **6 novos compêndios hierárquicos** (`packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-29/rt20-029-*`, totalizando **64 packs** declarados em `module.json`):
    - **`rt20-029-ameacas`**: *Guardião do Lamento Abissal* (ND 9, Monstro Enorme `3x3`, 560 PV, Defesa 33, Templo consagrado e 4 ações de arena), *Namasqall Abandonado* (ND 9, Espírito Elemental Colossal `4x4`, 550 PV, Defesa 37, Maremoto CD 31), *Viagem ao Fundo do Mar (ND 9)* (`hazard`) e *Portal do Templo do Oceano: Respeito das Marés (ND 9)* (`hazard`), com tokens PNG transparentes 2-Minute Tabletop em `assets/tokens/`.
    - **`rt20-029-equipamentos` & `rt20-029-poderes`**: relíquia *Búzio da Maré Furiosa (Búzio da Maré Eterna)*, *Estilhas Cristalinas de Mynath*, *Parceira: Liriavel Cintilara (Campanha Dor Profunda)* (`+2 Conh/Dipl/Mist` via ActiveEffect + formas de combate) e *Parceiro: "Thalgrimm" Sangue de Ferro (Médico Veterano)*.
    - **`rt20-029-diarios`**: diário completo *Fúlgor dos Deuses — Edição 29: Dor Profunda* com 7 páginas e referências `@UUID` cruzadas (incluindo vínculo ao *Pamgra* em `Ameacas_T20`).
    - **`rt20-029-tabelas` & `rt20-029-macros`**: 3 tabelas de rolagem (`1d10` Frases do Guardião, `1d4` Ações de Arena do Templo, `1d18` Provocações por Estágio de Mynath) e macro interativa v12–v14 *Rastreador: Combate contra Mynath & Regras Subaquáticas (Edição 29)*.
  - Validação completa com **100% de rastreabilidade PDF** (22 páginas, 13/13 artefatos), DataModels `Tormenta20` v13+v14 (`validados=13, bloqueados=0`) e 0 colisões/@UUID quebrados.

## v2.0.1 - 2026-11-27

- **Correções em Tempo Real (Playwright Foundry v13 + `Tormenta20` v1.5.015)**:
  - **Fix de Preparação de Dados (`Actor.gq8KNocnMur230AA` — *Nócnam Mur*)**: corrigido `system.alcance` de `"m"` para `"spec"` na arma *Quatro Tentáculos-Cauda* (`scripts/create-entry.js`, `scripts/avrl-runner.js`, `scripts/audit.js`), evitando crash `TypeError: Cannot read properties of undefined (reading 'value')` em `ItemT20._prepareLabels()` (pois `WeaponData` não possui `system.range`).
  - **Saneamento de 151 Ícones Quebrados (404) para Acervo Verificado do Sistema**: adicionada lista canônica `scripts/valid-system-icons.json` (`790` ícones `systems/tormenta20/icons/...` validados ao vivo via Playwright) + `BROKEN_ICON_REMEDIATION_MAP` e guardas `isVerifiedIconPath`/`repairBrokenIconPath` em `scripts/icon-resolver.js`, `scripts/avrl-runner.js` e `scripts/audit.js`, remediando atores, subitens, ActiveEffects, tabelas e macros nos 52 packs hierárquicos.
  - **Validador Playwright em Lote & Roteamento `/auth`/`/join`/`/setup`**: adicionado suporte a `--all` (`npm run validate:playwright:all`), detecção explícita de `SETUP.InstallSuccess`, fallback inteligente para retorno de `/join` ao `/setup` durante auto-update e ignorância de `<img src="">` vazios do template Tormenta20.

## v2.0.0 - 2026-11-27

- **Organização Hierárquica de Compêndios (58 Packs) + Fúlgor dos Deuses #28 + Compatibilidade Foundry v12–v14 + Catálogo Cumulativo v2**:
  - **Compêndios Hierárquicos por Publicação (`scripts/migrate-hierarchical-packs.js`, `module.json`, `scripts/pack-discovery.js`)**:
    - Migrados **220** documentos criados pelo agente (11 edições: `DB-0226..0232` e `RT20-025..028`) para **52** novos packs LevelDB sob `packs/revistas/<publicacao>/.../<subtipo>`, organizados em `packFolders` de até 3 níveis (`Revista Tormenta 20 -> Fúlgor dos Deuses -> Edição NN` e `Dragão Brasil -> Edição NNN`), preservando **5.835** documentos do acervo legado manual nos 6 packs raiz (`Ameacas_T20`, `Itens_T20`, `Macros_T20`, `Tabelas_T20`, `Diarios_T20`, `Playlist_T20`).
    - Reescritos **121** links `@UUID` internos durante a migração sem colisões e sem referências quebradas.
    - Descoberta dinâmica de packs via `discoverPacksFromModuleJson` e `openMergedPackView` em `scripts/audit.js`, `scripts/avrl-runner.js`, `scripts/stats.js`, `scripts/search.js`, `scripts/pack.js`, `scripts/unpack.js` e validadores `validate-*.js`.
  - **Fúlgor dos Deuses — Edição 28: Aço e Arcano (`scripts/inject-fullgor28.js`, `scripts/validate-fullgor28-compliance.js`)**:
    - Adicionados *Liriavel, Forma de Quimera*, *Rashid, Fullgori*, *Templo do Saber em Mutação* (`hazard`), tokens 2MTT em `assets/tokens/`, parceiros/recompensas, diário completo (7 páginas), 3 tabelas de rolagem e macro interativo de urgência/eventos.
  - **Catálogo Cumulativo v2 & Auditoria Cega (`scripts/catalogo-init.js`, `scripts/catalogo-extract.js`, `scripts/catalogo-runner.js`)**:
    - Catalogação de **203** materiais e **6.055** artefatos (`44.053` registros LevelDB no total), extração de 11 PDFs processados via PyMuPDF e auditoria cega 1-por-1 validando DataModels de `Tormenta20` v13 (`1.5.015`) e v14 (`1.6.7`) com **220/220** documentos aprovados.
    - Removidas referências legadas `/home/orange/...` em favor de caminhos Windows/relativos.
  - **Compatibilidade Foundry v12–v14 & Automação Playwright (`module.json`, `scripts/validate-foundry-playwright.js`)**:
    - Atualizado `compatibility` em `module.json` (`minimum: "12"`, `verified: "14"`, `maximum: "14"`).
    - Configurado Playwright (`playwright` devDependency, `.env.example`, `.gitignore`) com autenticação automática (`/auth` → `/setup` → atualização automática do módulo via `updatePackage` / `updateAll` → `/join` `Gamemaster` → validação in-world `--smoke` e por `--material`), além de exclusões de `.env*`, `.playwright-mcp/`, `catalogo/`, `.pi/` e `openspec/` no empacotamento (`module.zip`).

## v1.10.4 - 2026-11-21

- **Revisão Retroativa Integral (DB #226–#232 & Fúlgor #25–#27) e Sincronização Canônica de Equipamentos**:
  - **Fidelidade de Equipamentos & Instanciação Automática de Itens (`scripts/create-entry.js`, `scripts/avrl-runner.js`)**:
    - Adicionados `EQUIPMENT_CATALOG`, `parseEquipmentLine`, `buildNpcEquipmentItem` e `syncActorEquipmentItems` em `scripts/create-entry.js`.
    - Calibrada a linha `system.detalhes.equipamento` contra os PDFs oficiais (`DB-227.pdf`, `DB-230.pdf`, `Dragao_Brasil_231.pdf`, `DB-232.pdf`, `RT20-25.pdf`, `RT20-26.pdf`, `RT20-27.pdf`) via `MONITORED_EQUIPAMENTOS` em `scripts/avrl-runner.js`.
    - Instanciados automaticamente no ator (`!actors.items!`) todos os equipamentos físicos faltantes (armaduras, escudos, ferramentas, esotéricos, trajes, munições e consumíveis com quantidades exatas `qtd`), sempre com `equipado: false` em `equipamento` de NPCs para não duplicar Defesa/PDA em `prepareDefense` e `prepareSkills`.
    - Corrigida normalização `normName` para hifens (cobrindo *Asmithar Martelo-Mudo*, *Cassiella semi-fullgori*, *Tigre-de-Hyninn Deturpado*, etc.).
  - **Saneamento Retroativo Completo (90 Atores e 134 Itens de DB #226–#232 e Fúlgor #25+)**:
    - Expandido o escopo do AVRL para todos os atores e itens das DBs #226–#232 e toda a pasta `Fullgor dos Deuses` (`n591wfGB7keSNe7I`).
    - Extraídos efeitos inline remanescentes (*Tyrant*, *MVyBvkSfAQJKrgjn*), expurgados 18 subdocumentos `!actors.items.effects!` órfãos no *Tyrant*, normalizados `BaseEffect` e chaves de modificadores (*Rotsheel*, *Passos Precisos* como `onuse` `criticoM`, *Machado de Tyrondir*, *Arsenal/Dança da Areia*, *Esquiva II*, *Costas Largas II*, *Âncora Naufragista*, *Bomba de Tinta*, *Sadismo*, *Perdição*, *Escuridão*, etc.).
    - Migrados 16 IDs de efeito da DB #227 contendo `-`/`_` para IDs alfanuméricos estritos de 16 caracteres (`/^[a-zA-Z0-9]{16}$/`).
    - Preenchidas as 34 perícias em 25 atores pré-26 de `Fullgor dos Deuses`, resolvidas 22 imagens `mystery-man.svg` de ficha e 19 ícones de sub-itens, corrigida Nobreza (`nobr`) para `int`, e adicionados `dinheiro` e `resources`.
  - **Auditoria, Fidelidade & OpenSpec SDD**:
    - `scripts/audit.js` agora proíbe objetos inline em `items[]`/`effects[]` e verifica órfãos de 3 níveis em `!actors.items.effects!`.
    - `scripts/validate-threat-sheet-fidelity.js` ampliado para **1.728 verificações (0 erros)** cobrindo `detalhes.equipamento`, itens reais embutidos e `equipado === false`.
    - Atualizadas `openspec/specs/actors-specification/spec.md` e `openspec/specs/audit-validation-remediation-loop/spec.md` (10/10 specs aprovadas).

## v1.10.3 - 2026-11-21

- **Alinhamento Completo AVRL, DataModel Tormenta20, DocumentIdField (16 chars) e Versionamento das Referências T20**:
  - **Conformidade Estrita com o Sistema Tormenta20 (`gitlab.com/vizael/Tormenta20`) e `referencias_criacao_itens_atores_t20/`**:
    - Corrigida a ordem de mesclagem em `scripts/create-entry.js` (`buildItem`) para que normalizadores canônicos (`execucao`, `duracao.units`, `alcance`, `range.units`, `RollData`, `poder.tipo`, `arma.equipado`) nunca sejam sobrescritos por valores legados em português.
    - Corrigida a perícia Nobreza (`nobr`) para atributo `'int'` (Tormenta20 JdA), além das flags `st`, `pda` e `size` em `ALL_SKILLS`, e inclusão completa de `dinheiro` e `resources` em `buildNpcActor`.
    - Padronizados todos os `ActiveEffects` para o schema oficial `BaseEffect` (`type: "base"`, `img`, `system.identifier`, `targets`, `abilityUse`, `aura`, `upgrade`) e remapeadas chaves legadas (`system.modificadores.ataque.geral`, `system.modificadores.dano.cac`, `system.modificadores.pericias.geral`, `system.modificadores.pericias.resistencia`, `system.tracos.resistencias.dano.bonus`).
  - **Motor Iterativo AVRL & Auditoria Estrita (`scripts/avrl-runner.js`, `scripts/audit.js`)**:
    - Expandido o escopo estrito de normalização para todo conteúdo criado e adaptado (`gq8*`, `fld*`, `STRICT_ACTOR_IDS`, pastas/fontes monitoradas), calibração oficial de `cd` (`MONITORED_CDS`), dimensões de token 2MTT sincronizadas com o tamanho, `RollData.type` em `ataque|dano|formula` (cura via `dano` + `curapv`) e tipos de dano sem acentos.
    - Corrigido gerador `effAuto` para gerar IDs estritos de 16 caracteres, adicionado expurgo global de subdocumentos órfãos em todos os 6 compêndios e validação obrigatória de 16 caracteres (`DocumentIdField`) e zero órfãos no `scripts/audit.js`.
  - **Saneamento de IDs e Validadores (DB #231, DB #232, Fúlgor #26 e #27)**:
    - Corrigidos IDs fora de 16 caracteres em itens, tabelas, resultados, páginas de diário e efeitos nas suítes de injeção e validação, com revalidação total (`npm run ci:quality`: AVRL convergindo na Iteração #1 com 0 erros e 0 correções; `audit`, `validate:fidelity`, `validate:fullgor27`, `validate:fullgor26`, `validate:db232`, `validate:db231`, `test-all-document-types.js` e `test-avrl-retroactive-fullgor26.js` 100% aprovados).
  - **OpenSpec SDD & Referências Versionadas**:
    - Atualizada a spec `openspec/specs/audit-validation-remediation-loop/spec.md` (10/10 specs aprovadas em `openspec validate --all`) e versionado o diretório `referencias_criacao_itens_atores_t20/` (16 guias oficiais de criação de atores e itens T20 para Foundry VTT).

## v1.10.2 - 2026-11-10

- **Hotfix Definitivo: Resolução do ID de Pasta de Macros (`fldFolderMacro26`) e Validação Estrita de Schemas**:
  - **Correção de ID de Pasta em Macros_T20**: Substituído o ID de pasta de 17 caracteres `fldMacrosFolder26` pelo ID canônico estrito de 16 caracteres `fldFolderMacro26` (`/^[a-zA-Z0-9]{16}$/`), sanando o erro `DataModelValidationError: Folder [fldMacrosFolder26] validation errors: _id: must be a valid 16-character alphanumeric ID` e permitindo a inicialização fluida e limpa do mundo no Foundry VTT v12 e v13.
  - **Blindagem no Validador de Integridade (`scripts/audit.js`)**: Incorporada checagem obrigatória no Pass 1 de auditoria garantindo que o `_id` de todas as pastas em todos os 6 compêndios possua exatamente 16 caracteres alfanuméricos.
  - **Consolidação dos Pacotes Distribuíveis**: Geração do `module.zip` (51.5 MB) e `module.json` finais atualizados.

## v1.10.1 - 2026-11-10

- **Hotfix Crítico: Correção do DataModel de Pastas no Foundry VTT (`_stats.lastModifiedBy`)**:
  - **Validação de DocumentIdField em Pastas e Documentos**: Corrigido o valor de `_stats.lastModifiedBy` em todas as pastas (`fldItensFolder26`, `fldDiariosFold26`, `fldTabelasFold26`, `fldMacrosFolder26`) e documentos de todos os compêndios para o ID canônico estrito de 16 caracteres alfanuméricos (`kL8nfmJOQTqjeU2x`), eliminando a string inválida de 17 caracteres que causava `DataModelValidationError: Folder [fldItensFolder26] validation errors: _stats: lastModifiedBy: must be a valid 16-character alphanumeric ID` e travava o carregamento do mundo no Foundry VTT v12/v13.
  - **Blindagem do Loop AVRL e Audit**: Integrada a checagem obrigatória no validador `scripts/audit.js` e a auto-remediação de IDs de estatísticas no motor iterativo `scripts/avrl-runner.js`.

## v1.10.0 - 2026-11-10

- **Release Oficial v1.10.0 — Campanha Fúlgor dos Deuses (Edições 26 e 27), Motor Iterativo AVRL e Hooks de Ciclo de Vida**:
  - **Fúlgor dos Deuses — Edição 26: Forja da Vingança**:
    - **Ameaças Canônicas (`packs/Ameacas_T20`)**: Calibração e saneamento rigoroso de 6 ameaças: *Asmithar Martelo-Mudo (ND 9)*, *Xellmaras, a Ladra Acorrentada (ND 6)*, *Gangue de Hyninn Deturpada (ND 4)*, *Sacerdote de Hyninn Deturpado (ND 4)* com 3 magias individuais, *Tigre-de-Hyninn Deturpado (ND 6)* e *Aço Selvagem (ND 6)*. Todos com tokens 2MTT transparentes de 512x512, defesa dinâmica (`defesa.base = valor - des`), 34 perícias calibradas, texto de resistências integral e habilidades atômicas.
    - **Itens e Aço Sillariano (`packs/Itens_T20`)**: Inclusão de 17 itens: material especial *Aço Sillariano*, artefato sagrado *Alma da Bigorna*, 11 qualidades antidivinas (*Absorção*, *Arma*, *Defesa*, *Guarda*, *Impedimento*, *Magia*, *Mente*, *Perseguidora*, *Potência*, *Resistência*, *Antidevoto*) com `ActiveEffects` estruturados, traços fullgori (*Teofagia*, *Imunidades*) e parceiros veteranos (*Forjadores Litúrgicos* e *Thalgrimm Sangue de Ferro*).
    - **Diários (`packs/Diarios_T20`)**: Diário oficial completo com 7 páginas estruturadas sob `!journal.pages!` (`ownership.default: -1`).
    - **Tabelas de Rolagem (`packs/Tabelas_T20`)**: 3 tabelas com resultados estruturados em `!tables.results!`.
    - **Macros (`packs/Macros_T20`)**: Macro interativa *Forjar Aço Sillariano (Fúlgor dos Deuses)*.
  - **Fúlgor dos Deuses — Edição 27: Dia e Noite**:
    - **Ameaças Canônicas (`packs/Ameacas_T20`)**: Inclusão de 6 ameaças: *Cassiella semi-fullgori (ND 7)*, *Cassiella fullgori (ND 8)* com voo 15m e azagaias fullgori à distância, *Enxame Trog (ND 5)* Enorme (3x3), *Troggore (ND 3)*, *Bando Troggore (ND 5)* Grande (2x2) e o xamã supremo *Urrash das Sombras Frias (ND 5)* com 6 magias individuais de Tenebra.
    - **Relíquias e Itens (`packs/Itens_T20`)**: Artefato sagrado *Orbe de Azgher* (aura de luz permanente de 5º círculo e conjuração solar) com `ActiveEffects`, parceira *Cassiella de Baldonn* (+3 ataque) e equipamentos da aventura.
    - **Diários (`packs/Diarios_T20`)**: Diário oficial completo com 6 páginas estruturadas sob `!journal.pages!`.
    - **Tabelas de Rolagem (`packs/Tabelas_T20`)**: 3 tabelas de perigos cavernosos e dilemas com resultados em subdocumentos.
    - **Macros (`packs/Macros_T20`)**: Macro interativa *Canalizar Orbe de Azgher (Fúlgor dos Deuses)*.
  - **Evolução Arquitetural do Motor AVRL e Hooks de Ciclo de Vida**:
    - Novo motor iterativo `scripts/avrl-runner.js` (`npm run avrl`) com multi-retry até 5 iterações até a convergência total (0 erros, 0 correções pendentes).
    - Hooks integrados em `scripts/create-entry.js` para auto-reparação pré-persistência de tokens 2MTT, defesas dinâmicas, 34 perícias e auto-injeção de `ActiveEffects` em itens e poderes.
    - Script de teste de estresse retroativo `scripts/test-avrl-retroactive-fullgor26.js` aprovado com 100% de sucesso.
    - Suítes de validação dedicadas: `npm run validate:fullgor26` (701 checagens), `npm run validate:fullgor27` (616 checagens), `npm run validate:fidelity` (216 checagens) e `npm run ci:quality`.
  - **OpenSpec SDD e CodeGraph**:
    - 2 living specs atualizadas e 2 changes arquivadas formalmente no OpenSpec (10/10 specs aprovadas).
    - CodeGraph sincronizado com 58 arquivos e 439 nós AST.

## v1.9.3 - 2026-11-10

- **Release Oficial v1.9.3 — Mapeamento Canônico de Ataques à Distância (disparo/arremesso), Restauração do Poder Destruidor e Validador de Fidelidade**:
  - **Exibição Canônica de Ataques à Distância no Foundry VTT**: Corrigido `buildWeaponAttack` para mapear armas de ataque à distância estritamente para `proposito: 'disparo'` ou `'arremesso'` (em vez do valor inválido `'tiro'`). Isso garante que a ficha `actor-npc.mjs` do Tormenta20 reconheça `i.ranged === true` e exiba todos os ataques à distância na aba de combate (Besta Leve, Arco Curto, Arco Longo, Pistola, Azagaia e Espinhos).
  - **Poder Destruidor Restaurado**: Inclusão do poder autêntico *Destruidor* (dano dobrado contra objetos e manobra quebrar livre com teste +31 em acerto crítico) no *Licantropo Selako Terror dos Mares*.
  - **Armas e Poderes em Mantícora Zumbi**: Inclusão de *Espinhos* como arma de disparo à distância, além dos poderes *Fraqueza Zumbi* e *Mordida*.
  - **Suíte Automatizada de Fidelidade (`npm run validate:fidelity`)**: Novo validador profundo `scripts/validate-threat-sheet-fidelity.js` executando **138 checagens rigorosas de fidelidade com 100% de sucesso**.

## v1.9.2 - 2026-11-10

- **Release Oficial v1.9.2 — Calibração Rigorosa de Poderes, Resistências e Percepção Situacional (DB #226 a #232)**:
  - **Fidelidade Canônica de Resistências**: Corrigida a linha de resistências de acordo com as publicações originais (ex: Lobisomem Caçador de Recompensas possui `imunidade a medo, redução de dano 5/mitral` em estrita concordância com o statblock; Licantropo Selako Terror dos Mares possui `redução de corte 5, redução de dano 5/mitral`).
  - **Poderes Autênticos Restaurados**: Inclusão dos poderes autênticos do statblock como *Marca da Presa* e *Veneno (Peçonha Potente)* no Caçador de Recompensas, *Ataque Furtivo +2d6* no Predador Urbano, *Caçador Submarino* e *Dentes Afiados* nos Selakos.
  - **Percepção Situacional**: Implementação de subentradas com `custom: true` para sentidos e percepções específicas de terreno (*Percepção em Subterrâneo = 12* no Lobisomem Caçador e *= 8* no Licantropo Texugo Furioso).
  - **Validação Automatizada Contínua**: 1.184 asserções no `validate-db232-compliance.js` e auditoria global de 0 erros em todos os compêndios.

## v1.9.1 - 2026-11-10

- **Hotfix: Sincronização Estrita de Perícias, Iniciativa, Percepção e Descrições de Itens (DB #226 a #232)**:
  - **Calibração de Perícias (`system.pericias[key].value`)**: Corrigido `buildSkills` para que `pericias[key].value` armazene estritamente o bônus total de ficha oficial (`fichaVal`), com a diferença derivada registrada em `outros`. Perícias destreinadas recebem `value = meionivel + atrMod` e `outros = 0`.
  - **Iniciativa e Percepção Canônicas**: Ajustados os valores de iniciativa e percepção de capa de todas as 15 ameaças da DB #232 e das edições anteriores (#226 a #231) para baterem 100% com o bloco de estatísticas oficial dos PDFs, incluindo usos situacionais (*Percepção em Subterrâneo = 12* no Lobisomem Caçador e *= 8* no Texugo Furioso).
  - **Resistências, Imunidades e Poderes Fidedignos**: Corrigida a linha de resistências de acordo com as publicações originais (ex: Lobisomem Caçador de Recompensas possui `imunidade a medo, redução de dano 5/mitral`; Selako Terror dos Mares possui `redução de corte 5, redução de dano 5/mitral`). Poderes autênticos restaurados como *Marca da Presa* e *Veneno (Peçonha Potente)* no Caçador de Recompensas, *Ataque Furtivo +2d6* no Predador Urbano e *Dentes Afiados* nos Selakos.
  - **Restauração de Perícias Treinadas Omitidas**: Inclusão de perícias listadas no statblock que haviam sido omitidas (ex: *Jogatina +6* no Lobisomem Predador Urbano; *Investigação +10* e *Intuição +10* no Lobisomem Caçador de Recompensas; *Furtividade +7* e *Ladinagem +5* no Rato Comedor de Restos).
  - **Descrições Integrais de Itens e Poderes**: Garantia de que cada poder, arma ou magia dentro de um ator ou como item independente possui o texto verbatim integral da publicação oficial no campo `description.value`.
  - **Validação Automatizada Aprimorada**: Suíte de testes `validate-db232-compliance.js` expandida para **1.184 asserções aprovadas com 100% de sucesso**.

## v1.9.0 - 2026-11-09

- **Dragão Brasil #232 (Integração Canônica Completa de Ameaças, Itens, Diários e Tabelas)**:
  - **Ameaças e Criaturas (`packs/Ameacas_T20`)**:
    - Inclusão de **15 ameaças e NPCs canônicos** na pasta *Dragão Brasil* (`wfWApuyngzFm4KOP`):
      - *Licantropos Artonianos*: **Lobisomem Predador Urbano (ND 4)**, **Lobisomem Caçador de Recompensas (ND 9)**, **Licantropo Rato Comedor de Restos (ND 1)**, **Licantropo Rato Infiltrador Veterano (ND 7)**, **Licantropo Onça Pirata de Rio (ND 7)**, **Licantropo Onça Lutador de Arena (ND 11)**, **Licantropo Texugo Furioso (ND 5)**, **Licantropo Texugo Servo da Noite (ND 8)**, **Licantropo Selako Farejador de Sangue (ND 3)** e **Licantropo Selako Terror dos Mares (ND 9)**.
      - *Breves Jornadas: Monstros e Homens*: **Mamãe Glop (ND 2)**, **Estirge (ND 1)**, **Perdigueiro Troll (ND 1)**, **Ginete de Troll Purista (ND 2)** e o conjurador **Xamã Finntroll (ND 2)**.
    - Todos os 15 atores possuem IDs estritos de 16 caracteres alfanuméricos (`/^[a-zA-Z0-9]{16}$/`), 34 perícias sob `system.pericias`, defesa base dinâmica (`defesa.base + des === defesa.value`), ataques em armas com `rolls.parts`, magias individuais no Xamã Finntroll e no Licantropo Texugo Servo da Noite, traços e imunidades preenchidos no DataModel, texto integral verbatim em `system.detalhes.resistencias`, desagregação atômica estrita de habilidades e tokens circulares transparentes 2MTT dedicados.
  - **Itens e Poderes (`packs/Itens_T20`)**:
    - Inclusão de **13 novos registros canônicos de licantropia**:
      - *Poder de Destino*: **Controlar Licantropia**.
      - *Poderes e Traços*: **Aversão a Mitral**, **Empatia Animal**, **Maldição da Licantropia**, **Sentidos Aguçados**, **Transformação Incontrolável**, **Forma Híbrida** e as 5 **Formas de Fera** (*Lobo*, *Onça*, *Rato*, *Selako*, *Texugo*).
      - *Perigo/Maldição*: **Maldição: Licantropia**.
  - **Diários (`packs/Diarios_T20`)**:
    - Inclusão de **3 Diários oficiais** estruturados com 19 páginas em subdocumentos ClassicLevel sob `!journal.pages!` com `ownership.default: -1`:
      - **Cenário: Licantropos Artonianos (DB #232)** (9 páginas completas).
      - **Aventura: Monstros e Homens (DB #232)** (9 páginas completas com cenas e epílogo).
      - **Gazeta do Reinado — Edição 164 (DB #232)** (1 página com notícias de Arton).
  - **Tabelas de Rolagem (`packs/Tabelas_T20`)**:
    - Inclusão de **4 Tabelas de Rolagem** com fórmula `1d6` e 24 resultados em subdocumentos sob `!tables.results!` com campo `name`:
      - **Linhagens e Formas de Licantropia (DB #232)** (6 resultados).
      - **Encontros com Licantropos em Arton (DB #232)** (6 resultados).
      - **Encontros na Floresta em Monstros e Homens (DB #232)** (6 resultados).
      - **Ganchos de Aventura com Licantropos (DB #232)** (6 resultados).
  - **Validação e Integridade**:
    - Novo validador `scripts/validate-db232-compliance.js` com **1.136 asserções aprovadas com 100% de sucesso**.
    - 0 erros de JSON, 0 IDs faltantes e 0 pastas órfãs na auditoria geral.

## v1.8.2 - 2026-11-09

- **Release Oficial v1.8.2 — Desagregação Atômica de Habilidades e Texto Integral de Resistências (DB #226 a #231)**:
  - **Texto Livre de Resistências (`system.detalhes.resistencias`)**: Preenchimento obrigatório com a redação integral e verbatim de todas as características, imunidades, resistências e vulnerabilidades da publicação oficial em todos os atores de DB #226 a #231, garantindo exibição visual no cabeçalho da ficha nativa do Foundry VTT.
  - **Desagregação Atômica de Habilidades**: Eliminação de nomes compostos ou habilidades agregadas. Cada título em negrito da publicação oficial agora é um item individual e atômico (ex: *Celeridade Odiosa* e *Ódio aos Vivos* nos Ressecados; *Constrição*, *Agarrar Aprimorado*, *Forma de Areia* e *Escorrer* na Constritora Arenosa; *Partilhar Fome* no Tenente Onírico; *Varrer*, *Negação da Morte*, *Estratégia do Medo* e *Fome de Sonhos* em Nócnam Mur; *Um com as Sombras*, *Evasão Aprimorada*, *Manobras Evasivas* e *Sangrento* em Arzak; *Poderio Muscular*, *Êxtase no Medo*, *Lento Demais!* e *Fluxo de Movimento* em Gaardak).
  - **OpenSpec Living Specs**: Formalizados os novos cenários normativos em `actors-specification` garantindo a persistência das regras para futuras edições.
  - **Validação Global**: 895 verificações em DB #231, 1.108 em DB #230 e 100% de conformidade atestada em todas as edições.

## v1.8.1 - 2026-11-09

- **Hotfix: Imposição Canônica de Schemas de Atores, Magias, Traços e Perícias (DB #226 a #231)**:
  - **Magias Canônicas Individuais**: Conjuradores (*Anshira*, *Morrise*, *Sacerdote Caído*, *Bianco*) agora possuem suas magias instanciadas como itens individuais do tipo `"magia"` em estrita conformidade com o DataModel `SpellData` do Tormenta20 (círculo, tipo `arc`/`div`, escola, ativação, resistência e rolagens funcionais).
  - **Imunidades e Vulnerabilidades a Dano**: Mapeadas diretamente nas flags booleanas `imunidade: true` e `vulnerabilidade: true` sob `system.tracos.resistencias[damageType]` (ex: frio e fogo nos Ressecados, trevas/ácido/eletricidade nos Pesadelos e Construtos).
  - **Imunidades a Condições de Status**: Populadas adequadamente no array `system.tracos.ic.value` com normalização de termos canônicos (mental, medo, metamorfose, paralisado, etc.).
  - **Perícias Situacionais**: Criação de subentradas com `custom: true` e rótulos descritivos (ex: `Furtividade (Desertos) = 16` em Anshira e `Furtividade (Deserto) = 13` em Constritora Arenosa).
  - **Poderes Omitidos Restaurados & Desagregação Atômica**: Inclusão de *Passo Sombrio* e *Transferir Sofrimento* em Morrise, *Violência Cômica* em Rojo, *Fraqueza Zumbi* e *Mordida* na Mantícora Zumbi e *Natureza Onírica* e magia *Sonho* no Mestre do Pesadelo. Desagregação atômica de habilidades (ex: *Celeridade Odiosa* e *Ódio aos Vivos* nos Ressecados; *Constrição*, *Agarrar*, *Forma de Areia* e *Escorrer* na Constritora; *Partilhar Fome* no Tenente; *Varrer* em Nócnam Mur; *Um com as Sombras*, *Evasão Aprimorada*, *Manobras Evasivas* e *Sangrento* em Arzak; *Lento Demais!* e *Fluxo de Movimento* em Gaardak).
  - **Texto Livre de Resistências (`system.detalhes.resistencias`)**: Preenchimento obrigatório com a redação integral e verbatim de todas as resistências, imunidades e vulnerabilidades da publicação oficial em todos os atores (DB #226 a #231), garantindo exibição no cabeçalho da ficha do Foundry VTT.
  - **Validação e Integridade**: Suítes de validação atualizadas aprovando **875 checagens em DB #231** e **1.072 checagens em DB #230** com 100% de sucesso e 0 erros em todos os 6 compêndios.

## v1.8.0 - 2026-11-09

- **Dragão Brasil #231 (Integração Canônica Completa de Ameaças, Itens, Diários e Tabelas)**:
  - **Ameaças e Criaturas (`packs/Ameacas_T20`)**:
    - Inclusão de **10 ameaças e NPCs oficiais** na pasta *Dragão Brasil* (`wfWApuyngzFm4KOP`):
      - *A Vastidão Dourada de Halak-Tûr*: **Arraia-Seca (ND 3)**, **Anshira (ND 9)**, **Caçador de Condenados (ND 11)**, **Constritora Arenosa (ND 9)**, **Ressecado Saqueador (ND 4)** e **Ressecado Líder (ND 4 Solo)**.
      - *Breves Jornadas: Circo Sombrio*: **Bianco (ND 2)**, **Rojo (ND 2)**, **Mantícora Zumbi (ND 3)** e **Morrise (ND 3)**.
    - Todos os atores possuem rigorosamente IDs primários com 16 caracteres alfanuméricos (`/^[a-zA-Z0-9]{16}$/`), 34 perícias sob `system.pericias`, defesa base dinâmica (`defesa.base + des === defesa.value`), ataques corporificados em armas embutidas com `rolls.parts` e danos adicionais (trevas, sangramento), biografias com citações duplas (#800000 e #006400) e tokens circulares 2MTT transparentes dedicados em `assets/tokens/`.
  - **Itens, Classes, Poderes e Origens (`packs/Itens_T20`)**:
    - Inclusão de **18 novos registros canônicos**:
      - *Classe Variante*: **Miragem (Caçador)** com habilidades de classe exclusivas (**Dança da Areia**, **Cortina de Poeira**, **Passo do Deserto**, **Mestre do Deserto**).
      - *Novos Poderes de Caçador*: **Arsenal do Deserto**, **Escaramuça Distante**, **Passo Duplo**, **Passos Precisos** e **Tesouros da Natureza**.
      - *Poder Concedido*: **Canção da Pedra** (Allihanna e Megalokk) para druidas.
      - *Raça Variante*: **Sahiri** (Dahllan) com **Animar Rochas** e **Proteção da Terra**.
      - *Origens Regionais de Halak-Tûr*: **Criança do Crepúsculo**, **Nascido nas Estepes** e **Nômade Ferani**.
      - *Equipamentos e Despojos*: **Presa de Ônix** e **Símbolo Sagrado de Azgher**.
    - Todos com `system.description.value`, IDs determinísticos de 16 caracteres e subdocumentos de `ActiveEffects` canônicos em `!items.effects!`.
  - **Diários (`packs/Diarios_T20`)**:
    - Inclusão de **3 Diários oficiais** estruturados com subdocumentos de páginas em `!journal.pages!`:
      - **A Vastidão Dourada de Halak-Tûr (DB #231)** (9 páginas completas cobrindo introdução, geografia, povos ferani e dai-kerat, tradições, religião, locais de interesse e bestiário).
      - **Aventura: Circo Sombrio (DB #231)** (6 páginas com resumo, Cenas 1 a 4, atrações de Tenebra e epílogo).
      - **Gazeta do Reinado — Edição 163 (DB #231)** (2 páginas com as notícias do triunfo de Mestre Arsenal e os certames do senado táurico).
    - Todas as 17 páginas configuradas com herança de permissão `ownership: { default: -1 }`.
  - **Tabelas de Rolagem (`packs/Tabelas_T20`)**:
    - Inclusão de **4 Tabelas de Rolagem** com fórmula `1d6` e resultados em subdocumentos em `!tables.results!`:
      - **Previsões de Selina (DB #231)** (3 resultados mecânicos para leitura da sorte no Circo Sombrio).
      - **Encontros Diurnos em Halak-Tûr (DB #231)** (6 encontros nas dunas e cânions sob o sol de Azgher).
      - **Encontros Noturnos em Halak-Tûr (DB #231)** (6 perigos sob a noite gélida de Tenebra).
      - **Ganchos de Aventura em Halak-Tûr (DB #231)** (6 sementes de tramas e intrigas no deserto).
    - Todos os 21 resultados com IDs de 16 caracteres e campo `name` devidamente preenchido.
  - **Validação e Qualidade**:
    - Novo validador `scripts/validate-db231-compliance.js` com **875 asserções estritas aprovadas com 100% de sucesso**.
    - Zero regressões em `validate-db230-compliance.js` (1.072 verificações), `validate-db229-compliance.js` e `validate-db228-compliance.js`.
    - Auditoria geral via `scripts/audit.js` com 0 erros de JSON, 0 IDs faltantes e 0 pastas órfãs nos 6 compêndios.
  - **Imposição Canônica de Schemas de Atores, Magias e Perícias (DB #226 a #231)**:
    - **Magias Canônicas**: Conjuradores (Anshira, Morrise, Sacerdote Caído e Bianco) agora possuem suas magias instanciadas como itens individuais do tipo `magia` em estrita conformidade com o DataModel `SpellData` (círculo, tipo `arc`/`div`, escola, ativação, resistência e rolagens).
    - **Imunidades e Vulnerabilidades**: Mapeadas diretamente nas flags booleanas `imunidade: true` e `vulnerabilidade: true` sob `system.tracos.resistencias[damageType]` (ex: frio e fogo nos Ressecados, trevas/ácido/eletricidade nos Pesadelos e Construtos).
    - **Imunidades a Condições**: Populadas no array `system.tracos.ic.value` com normalização de termos canônicos (mental, metamorfose, paralisado, etc.).
    - **Perícias Situacionais**: Criação de subentradas com `custom: true` e labels descritivos (ex: `Furtividade (Desertos)` na Anshira e Constritora Arenosa).
    - **Poderes Restaurados**: Inclusão de *Passo Sombrio* e *Transferir Sofrimento* em Morrise, *Violência Cômica* em Rojo, *Fraqueza Zumbi* na Mantícora Zumbi e *Natureza Onírica* no Mestre do Pesadelo.
    - **Living Specs OpenSpec**: Adicionados requisitos formais nos cadernos de Atores e Itens (`actors-specification` e `items-specification`).

- **Hotfix Estrutural: Padronização Universal de IDs Estritamente com 16 Caracteres para o Foundry VTT (DB #229 e #230)**:
  - **Resolução de Visibilidade em Diários e Tabelas de Rolagem**:
    - Identificada a causa raiz de diários e tabelas não serem indexados pelo Foundry VTT: no core do Foundry (`foundry.data.validators.isValidId`), todos os IDs de documentos primários em compêndios ClassicLevel devem ter rigorosamente **16 caracteres alfanuméricos** (`/^[a-zA-Z0-9]{16}$/`). IDs manuais legados como `JrnlReinoPesad230` (17 chars), `JrnlOlhoBasilisco229` (20 chars), `TbNaturezaPesad230` (18 chars), etc., eram sumariamente descartados pelo compendium indexer.
    - Expurgadas em definitivo as chaves antigas com comprimento diferente de 16 caracteres de todos os bancos LevelDB e arquivos de fontes.
    - Padronizados todos os IDs para exatamente 16 caracteres:
      - *Diários*: `jReinoPesad230AA`, `jCorridaBrut230A`, `jOlhoBasilis229A`, `jCaesColinas229A`.
      - *Tabelas*: `tNaturezaP230AAA`, `tGanchosP230AAAA`, `tCorridaBrut230A`, `tSonhosRoub230AA`, `tEncontrosS229AA`.
      - *Ameaças*: `gq8KZangPes230AA`, `gq8KColePes230AA`, `gq8KCeifPes230AA`, `gq8KPoliPes230AA`, `gq8KMestPes230AA`, `gq8KLancOni230AA`, `gq8KGineOni230AA`, `gq8KSargOni230AA`, `gq8KTeneOni230AA`, `gq8KNocnMur230AA`, `gq8KSaceCai230AA`, `gq8KGobGorl230AA`, `gq8KArzak230AAAA`, `gq8KGaarda230AAA`, `gq8KDefRoch229AA`, `gq8KRevSerp229AA`, `gq8KPreBas229AAA`, `gq8KBasAnc229AAA`.
      - *Itens*: `gq8KMachadoT230A`, `gq8KKumshrak230A`, `gq8KCentelha230A`, `gq8KSonhoAmo230A`, `gq8KSonhoApr230A`, `gq8KSonhoDes230A`, `gq8KPesadPer230A`.
  - **Sincronização Completa de Links `@UUID`**:
    - Todos os links `@UUID` entre diários, tabelas, ameaças e itens foram sincronizados com os novos IDs canônicos.
  - **Validação e Auditoria Global**:
    - Auditoria em todos os 6 compêndios atestou **0 IDs inválidos em todo o repositório** (100% dos documentos principais em conformidade).
    - Validadores `validate-db230-compliance.js` (1.021 checagens) e `validate-db229-compliance.js` aprovados com 100% de sucesso.

## v1.7.1 - 2026-11-08

- **Hotfix: Revisão Canônica de Ataques, Descrições de Itens, Páginas de Diários e Rótulos de Tabelas (DB #229 e #230)**:
  - **Ameaças (`Ameacas_T20`)**:
    - *Mestre do Pesadelo (ND 15)*: Instanciadas todas as quatro caudas como armas embutidas individuais (*Cauda-Espinho Titânica*, *Cauda-Ferrão Virulenta*, *Cauda-Lâmina Enorme*, *Cauda-Tentáculo Colossal*) e preenchido o sumário de ataque à distância em `ataquesad`.
    - *Danos Adicionais em `rolls.parts`*: Inclusão das fórmulas de danos secundários em ataques híbridos: trevas em *Tenente Onírico* (2d6 trevas), *Nócnam Mur* (6d6 trevas) e *Sacerdote Caído* (1d12 trevas); psíquico na Cauda-Tentáculo do *Coletor do Pesadelo* (4d6 psíquico); e veneno contínuo nas caudas-ferrão do *Zangão* (1d12) e *Pesadelo Polivalente* (2d12).
    - *Ataques à Distância*: Mapeamento correto de `ataquesad`, `alcance` e `proposito: 'tiro'` com perícia `pont` para as armas de projétil/arremesso (*Azagaias de Gaardak*, *Adagas de Arzak*, *Funda dos Goblins*, *Arco Curto do Ginete* e *Sopro do Basilisco Ancestral*).
  - **Itens (`Itens_T20`)**:
    - Corrigido o schema de descrição em todos os 9 itens, equipamentos e poderes da DB #230 para `system.description.value`, assegurando que o texto enriquecido seja renderizado na ficha do Foundry VTT.
  - **Diários (`Diarios_T20`)**:
    - Ajustado `ownership: { default: -1 }` em todas as páginas de diários da DB #229 e DB #230, garantindo herança de permissão do `JournalEntry` e eliminando bloqueios de visualização.
  - **Tabelas de Rolagem (`Tabelas_T20`)**:
    - Preenchido o campo `name` em todos os resultados (`TableResult`) da DB #229 e DB #230, permitindo visualização imediata do título nas listas e no chat.
  - **Validação e Qualidade**:
    - Validador `validate-db230-compliance.js` expandido para 992 asserções ativas com 100% de aprovação (0 erros). Base total com 5.931 documentos principais (43.544 registros LevelDB) auditados com 0 erros.

## v1.7.0 - 2026-11-08

- **Dragão Brasil #230 (Integração Canônica Completa de Ameaças, Itens, Diários e Tabelas)**:
  - **Ameaças e Criaturas (`Ameacas_T20`)**:
    - Inclusão de **14 ameaças oficiais** completas na pasta *Dragão Brasil* (`wfWApuyngzFm4KOP`), com 34 perícias dinâmicas, defesas dinâmicas (`base + des === value`), tokens top-down 2-Minute Tabletop exclusivos e biografias canônicas com citações duplas (`#800000` e `#006400`) e apresentação em Arial:
      - *O Reino dos Pesadelos (10 Criaturas de Rafael Dei Svaldi)*:
        - **Zangão do Pesadelo (ND 5)**: Construto Médio (140 PV, Defesa 24 base 19 + Des 5, deslocamento 15m, RD 5/mágico, cura acelerada 5). Ataques naturais *Mordida +17*, *Cauda-Espinho* (à distância), *Cauda-Ferrão* (peçonha concentrada), *Cauda-Lâmina* (18/x3), *Cauda-Tentáculo* (agarrar teste +19) e *Mente Alienígena* (choque psíquico 6d6, Von CD 20).
        - **Coletor do Pesadelo (ND 6)**: Construto Médio (160 PV, Defesa 25 base 21 + Des 4, RD 5/mágico, cura acelerada 5). *Mordida +18*, *Cauda-Tentáculo +18* (1d8+10 mais 4d6 psíquico), *Agarrar Aprimorado* (+20) e *Drenar Sonhos* (drena 2d6/4d6 PM, alquebrado ou roubo permanente de sonhos, Von CD 24).
        - **Ceifador do Pesadelo (ND 8)**: Construto Médio (280 PV, Defesa 33 base 27 + Des 6, RD 10/mágico, cura acelerada 5). *Mordida +26*, *Cauda-Lâmina +26* (4d6+20 corte, 18/x3) e *Mente Alienígena* (choque psíquico 8d6, Von CD 26).
        - **Pesadelo Polivalente (ND 10)**: Construto Grande (370 PV, Defesa 36 base 30 + Des 6, RD 10/mágico, cura acelerada 10). *Mordida +29*, quatro ataques de cauda (+29 em cada), *Pesadelo Combinado* (duas naturezas) e *Mente Alienígena* (10d6 psíquico, Von CD 28).
        - **Mestre do Pesadelo (ND 15)**: Construto Enorme (780 PV, Defesa 48 base 45 + Des 3, RD 20/mágico, cura acelerada 20). *Mordida +43*, *Duas Garras +43*, quatro caudas (+43), *Natureza Onírica* (50% de ignorar dano/magia), *Manifestar Pesadelo* (magias de ilusão sem gastar PM, CD 38), *Mente Alienígena Suprema* (15d6 psíquico) e despojo *Centelha Onírica* (CD 30 para extrair).
        - **Lanceiro Onírico (ND 2)**: Construto Médio (16 PV, Defesa 19 base 18 + Des 1). *Lança +14*, *Cauda-Lâmina +14* e *Assalto Assustador* (+2 ataque/dano no 1º turno).
        - **Ginete Onírico (ND 3)**: Construto Médio (24 PV, Defesa 21 base 20 + Des 1). *Lança de Cavalaria +16* (2d8+4, x3, alcance 3m), *Ginete do Pesadelo* (estabilidade automática) e *Carga Aterradora* (deslocamento 12m, movimento extra e +1d6 dano montado).
        - **Sargento Onírico (ND 4)**: Construto Médio (140 PV, Defesa 23 base 22 + Des 1). *Espada Bastarda +16* (2d6+5, 19/x3), *Fome de Sonhos* (bônus igual ao PM gasto pelo alvo), *Golpe Amedrontador* (vulnerável) e *Negação da Morte* (mantém aliado com 1 PV).
        - **Tenente Onírico (ND 6)**: Construto Médio (220 PV, Defesa 27 base 26 + Des 1, RD 5). *Espada Bastarda +20* (mais 2d6 trevas), *Estratégia do Medo* (dois dados em ataques contra quem não for imune a medo), aura *Partilhar Fome* (30m) e *Negação da Morte*.
        - **Nócnam Mur, o Pesadelo Amalgamado (ND 18)**: Construto Grande (1.080 PV, Defesa 56 base 55 + Des 1, RD 10, fortificação 50%). *Espada Bastarda Titânica +49* (3d12+20, 19/x3 mais 6d6 trevas com dados explosivos por *Força dos Titãs*), *Quatro Tentáculos-Cauda +49* (3d8+15 corte, 18/x3 mais 6d6 trevas, alcance 6m), *Despertar Temor* (CD 47, desvantagem em testes e perda de PM), *Pesadelo Amalgamado* (todas as 4 naturezas) e *Varrer*.
      - *Breves Jornadas: A Corrida Brutal (4 Criaturas de Daniel Duran)*:
        - **Sacerdote Caído (ND 5)**: Humanoide Bugbear Médio (45 PV, Defesa 23 base 21 + Des 2, 22 PM). *Foice Negra x2 +20* (2d8+13, x3 mais 1d12 trevas), *Êxtase no Medo* (metade do dano de alvos com medo), *Refestelar-se em Sangue* (recupera 5 PM em críticos ou mortes) e magias de trevas *Toque Vampírico* e *Vitalidade Fantasma* (CD 20).
        - **Três Goblins em um Gorlogg (ND 7)**: Animal Grande (300 PV, Defesa 30 base 25 + Des 5). *Mordida x2 +24* (3d8+16, x4 com agarrar +26), *Funda x3 +20*, *Lançamento de Bombas* (12d6 de impacto em área, Ref CD 22) e *Vai, Vai, Vai!* (movimento adicional).
        - **Arzak (ND 8)**: Humanoide Hobgoblin Médio (250 PV, Defesa 31 base 26 + Des 5, evasão aprimorada). *Kum’shrak Eviscerador x3 +24* (1d8+10 corte, x3 mais sangrando), *Assassinar* (dobra dados de Furtivo para 12d6 ou 16d6 montado), *Manobras Evasivas* e *Um com as Sombras*.
        - **Gaardak (ND 8)**: Humanoide Bugbear Médio (320 PV, Defesa 33 base 29 + Des 4, escavação e natação 6m). *Ataque Desarmado x3 +24*, *Azagaias +26* com *Arremesso Devastador* (derrubar/empurrar teste +28), contra-ataque reativo *Lento Demais!* e *Poderio Muscular*.
  - **Itens, Veículos, Consumíveis e Parceiros (`Itens_T20`)**:
    - Inclusão de **9 novos documentos** com mapeamento determinístico de IDs fixos (`DB230_ID_MAP`) e subdocumentos ClassicLevel de ActiveEffects (`!items.effects!itemId.effId`):
      - *Parceira: Rotsheel*: Parceira Combatente Veterana hobgoblin em `0uRx5Efj3tk7P5Xr` (+2 em testes de ataque, +1 na margem de ameaça e +5 em testes de Pilotagem/Sobrevivência).
      - *Carruagem Duyshidakk*: Veículo blindado Enorme (Defesa 25, 200 PV, RD 10, capacidade 100 espaços e +10 contra manobras para derrubar).
      - *Machado do Campeão de Tyrondir*: Machado de guerra aumentado atroz formidável (3d6 corte, 19/x3, +2 no ataque e dano).
      - *Kum’shrak Eviscerador*: Arma exótica duyshidakk de corte (1d8 corte, 19/x3, causa sangramento).
      - *Centelha Onírica*: Despojo de Mestre do Pesadelo permitindo absorver e conjurar uma magia de ilusão de até 2º círculo.
      - *Sonho Resgatado: Sonho de Amor*: Concede +1 PM a cada dois níveis.
      - *Sonho Resgatado: Sonho de Aprendizado*: Concede +2 permanente em três perícias treinadas.
      - *Sonho Resgatado: Sonho de Destruição*: Concede +1 PV por nível de personagem.
      - *Pesadelo Onírico: Sonho Perdido*: Condição e desvantagem decorrente de sonhos drenados pelo Coletor do Pesadelo.
  - **Diários Estruturados (`Diarios_T20`)**:
    - Inclusão de **2 diários completos** com `pages` em conformidade com o Hotfix v1.6.2 (arrays de string IDs):
      - *O Reino dos Pesadelos (DB #230)*: 7 páginas de lore sobre o reino onírico, Soberana Judara, criaturas, Ferren Asloth, os Sislach e os mercenários oníricos.
      - *Aventura: A Corrida Brutal (DB #230)*: 5 páginas estruturadas com a corrida em Tyrondir, concorrentes, regras de perseguição e confronto com os sacerdotes caídos.
  - **Tabelas de Rolagem (`Tabelas_T20`)**:
    - Inclusão de **4 tabelas oficiais** com `results` estritamente como arrays de string IDs e schema `TableResult` em `type: "text"`:
      - *Natureza do Pesadelo (DB #230)* (1d4): Desastre, Fracasso, Perseguição e Morte.
      - *Ganchos do Pesadelo em Aslothia (DB #230)* (1d6): 6 ganchos de aventura contra o Arquilich.
      - *Encontros da Corrida Brutal (DB #230)* (1d6): 6 obstáculos e emboscadas durante a corrida.
      - *Sonhos Roubados pelo Coletor (DB #230)* (1d4): Definição aleatória do sonho roubado.
  - **Validação, Auditoria e Refinamento Canônico de Ataques**:
    - **Revisão Completa de Ataques (DB #229 e #230)**: Instanciados todos os ataques corporais e à distância que estavam ausentes ou incompletos (todas as 4 caudas do Mestre do Pesadelo criadas como armas individuais, arco curto do Ginete, azagaias de Gaardak, funda e bombas dos Goblins, adagas de Arzak, e sopro do Basilisco Ancestral).
    - **Danos Adicionais em `rolls.parts`**: Mapeados os dados adicionais de trevas (Tenente, Nócnam Mur, Sacerdote Caído), psíquico (Coletor) e veneno contínuo (Zangão, Polivalente, Basilisco) diretamente nas fórmulas de dano.
    - **Correção de Descrições de Itens**: Corrigido o schema para `system.description.value` em todos os itens de `Itens_T20`, garantindo renderização rica no Foundry VTT.
    - **Permissões de Diários**: Páginas de diário atualizadas com `ownership: { default: -1 }` garantindo herança e visibilidade sem bloqueios.
    - **Rótulos de Tabelas de Rolagem**: Campo `name` populado em todos os `TableResult` para exibição correta no menu e chat.
    - Criado validador automatizado `scripts/validate-db230-compliance.js` com **992 verificações ativas** e **0 erros** (100% de aprovação).
    - Base total expandida para **5.931 documentos principais** (43.544 registros LevelDB) com 0 erros de integridade.

## v1.6.2 - 2026-11-07

- **Hotfix: Resolução de Subdocumentos em Diários e Tabelas no Foundry VTT (DB #228 e DB #229)**:
  - **Arquitetura Oficial de Subdocumentos de Diários (`JournalEntry`)**:
    - Corrigida a propriedade `pages` nos documentos principais de `Diarios_T20` (`JrnlOlhoBasilisco229` e `JrnlCaesColinas229`): alinhada ao padrão estrito do Foundry VTT ClassicLevel, armazenando exclusivamente o array de IDs de páginas (`pages: [pageId1, pageId2, ...]`) em vez de objetos inteiros.
    - As páginas completas são resolvidas nativamente pelo Foundry a partir das chaves filhas `!journal.pages!${journalId}.${pageId}`, eliminando o problema de diários que abriam vazios na interface.
  - **Arquitetura Oficial de Subdocumentos de Tabelas de Rolagem (`RollTable`)**:
    - Corrigida a propriedade `results` nos documentos principais de `Tabelas_T20` (`TbEncontrosSang229`, `TbDesabamento228` e `TbDivOrgArton228`): agora armazena estritamente o array de IDs dos resultados (`results: [resultId1, resultId2, ...]`).
    - Adequado o schema de `TableResult` para o padrão Foundry v11/v12/v13 (`type: "text"` com campos `text` e `description`), permitindo que a janela da tabela renderize imediatamente todas as linhas de resultados e sorteios.
  - **Validação e Integridade**:
    - Validador `validate-db229-compliance.js` atualizado para testar ativamente a resolução e integridade de conteúdo de todas as páginas e linhas de tabelas no banco de dados.
    - 100% de aprovação e integridade confirmada em todos os 6 compêndios.

## v1.6.1 - 2026-11-07

- **Hotfix: Deduplicação e Imposição de Mapeamento Fixo de IDs em `Itens_T20` (DB #229)**:
  - **Eliminação de Cópias Duplicadas**:
    - Identificada e corrigida a ocorrência de itens duplicados no compêndio `Itens_T20` e na árvore de fontes `src/packs/Itens_T20/`, decorrente da geração dinâmica de IDs aleatórios em múltiplas execuções do script de injeção.
    - Expurgadas em definitivo as 13 chaves duplicadas do LevelDB e seus respectivos subdocumentos de `ActiveEffects`, além da remoção dos 13 arquivos JSON excedentes em `src/packs/Itens_T20/`.
  - **Idempotência Estrita no Script de Injeção (`scripts/inject-db229-items.js`)**:
    - Implementação da tabela determinística `DB229_ID_MAP` fixando permanentemente os IDs canônicos dos 8 parceiros e 5 itens de aventura de acordo com os links `@UUID` já integrados nos diários e tabelas.
    - Inclusão de rotina automatizada de pré-purga de chaves legadas e duplicatas (`DUPLICATE_IDS_TO_PURGE`).
  - **Validação Automatizada de Unicidade (`scripts/validate-db229-compliance.js`)**:
    - Incorporada verificação estrita de cardinalidade: o validador agora audita a contagem exata de cópias de cada item no compêndio e reprova formalmente qualquer registro com mais de 1 documento.
    - 100% de aprovação e contagem rigorosa de 2.717 documentos principais em `Itens_T20`.

## v1.6.0 - 2026-11-07

- **Dragão Brasil #229 (Integração Canônica Completa de Ameaças, Parceiros, Itens e Aventura)**:
  - **Ameaças e Criaturas (`Ameacas_T20`)**:
    - *Defensor Rochoso Desperto (ND 8)*: Construto Médio (320 PV, Defesa 33 base 33 + Des 0, RD 10 geral, imunidade a atordoado e petrificado). Ataque natural *Duas pancadas +26* (4d8+19, x3 com `rolls.parts`), *Imobilidade* (camuflagem Percepção CD 35), *Natureza Abascanta* (50% de ignorar magias exceto Despedaçar) e *Pancada Atordoante* (Fort CD 26 evita). Token top-down 2-Minute Tabletop (*Gemstone Guardian*).
    - *Revoada de Serpes (ND 8)*: Monstro Enorme 3x3 (320 PV, Defesa 33 base 32 + Des 1, deslocamento 9m e voo 18m, imunidade a paralisia). *Mordida +26* (2d6+12), *Ferrão +26* (1d8+12 mais veneno), *Agarrar Aprimorado* (+31) e *Peçonha Concentrada* (1d12 PV/rodada por 3 rodadas, Fort CD 26 reduz). Token top-down 2MTT (*Young Wyvern*).
    - *Presa do Grande Basilisco (ND 3)*: Humanoide Médio (21 PV, Defesa 20 base 18 + Des 2). *Machado de batalha +10* (1d8+5 mais veneno, 20/x3), *Ódio Sórdido* (+2 ataque e +1d6 dano contra flanqueados ou sob condição), *Vitalidade Peçonhenta* (cura 1d12 PV com efeitos de veneno) e *Peçonha Concentrada* (CD 19). Token top-down 2MTT (*Cultist*).
    - *Basilisco Ancestral (ND 9)*: Monstro Enorme 3x3 (370 PV, Defesa 33 base 31 + Des 2, deslocamento 9m e natação 9m, RD 10, imunidade a metamorfose, resistência a veneno +10). *Mordida +27* (4d8+25 mais veneno), *Olhar Petrificante* (Reflexos CD 28; falha: lento, se já lento petrifica), *Sopro* (cone 9m, 3d12 imediato + 3d12/rodada de envenenado, Fort CD 28 reduz à metade e evita condição) e *Peçonha Potente* (2d12 PV/rodada por 3 rodadas, Fort CD 28 reduz). Token top-down 2MTT (*Sea Basilisk*).
    - Todas as ameaças configuradas com 34 perícias deduzidas com fórmula padrão, Defesa Base dinâmica (`base + des = value`), traits de 13 tipos de dano e biografias canônicas com citações duplas (`#800000` / `#006400`) e apresentação em Arial.
  - **Parceiros Especiais & Aventura (`Itens_T20`)**:
    - **Diretriz Canônica Respeitada**: 100% dos parceiros criados estritamente como itens de `type: "poder"` com `system.subtipo: "parceiro"` na pasta canônica *Parceiros* (`0uRx5Efj3tk7P5Xr`), com zero parceiros instanciados como atores.
    - *5 Parceiros Especiais de Os Cães das Colinas*:
      - *Arius Gorgonius Dubitatius*: Iniciante (+2 em Conhecimento, Nobreza, Misticismo e Religião), Veterano (+3 nas perícias e resistências), Mestre (+4 nas perícias, resistências e rolagens de dano).
      - *Aylarianna Purpúrea (Ayla)*: Iniciante (+2 em Enganação e Ladinagem, preparado alquímico até T$ 150), Veterano (+3 nas perícias, poção até T$ 300), Mestre (+4 nas perícias, -1 PM em magias de ilusão, muda preços em 20% ou 30% a seu favor).
      - *Ignis Crae*: Iniciante (+2 na Defesa, resistências e RD 2), Veterano (+3 na Defesa, resistências e RD 3), Mestre (+5 na Defesa, +5 resistências e +10 RD compartilhado com aliado adjacente).
      - *Kir’zanaath Odello (Kiki)*: Iniciante (+2 em Atuação, Investigação e Culinária), Veterano (+3 nas perícias, substitui Percepção e Intuição por Investigação), Mestre (+4 nas perícias, Inspiração de bardo).
      - *Rexthor*: Iniciante (+2 em Luta, +1d8 em rolagem de dano 1x/rodada), Veterano (+3 em Luta, Furtividade e Percepção), Mestre (+4 nas perícias, nunca surpreendido e imune a flanqueamento).
    - *3 Parceiros de Breves Jornadas*:
      - *Defensor Rochoso Desperto*: Parceiro guardião veterano (+3 Defesa e resistências).
      - *Kemooz Pensativo*: Gênio da terra iniciante (cria cubos de terra com RD 5 e 30 PV).
      - *Filhote de Grifo*: Montaria iniciante (+3m deslocamento terrestre).
    - *5 Itens, Matérias-Primas, Venenos e Armas*:
      - *Olho de Basilisco Ancestral*: Órgão lendário para rituais de reversão de petrificações antigas.
      - *Couro de Basilisco Ancestral*: Matéria-prima superior avaliada em T$ 2.000 para fabricação de armaduras.
      - *Peçonha Concentrada*: Veneno com dano de 1d12 PV/rodada por 3 rodadas (CD 26).
      - *Peçonha Potente*: Veneno com dano de 2d12 PV/rodada por 3 rodadas (CD 28).
      - *Machado de Batalha do Culto do Basilisco*: Arma marcial com estrutura `rolls.parts` completa.
    - Todos os itens configurados com descrições verbatim dos PDFs oficiais e subdocumentos ClassicLevel de `ActiveEffects` em `!items.effects!itemId.effId`.
  - **Diários de Bordo (`Diarios_T20`)**:
    - *Aventura: O Olho do Basilisco (DB #229)*: Diário em 8 páginas cobrindo Resumo, Cenas 1 a 6 e Epílogo com links interativos `@UUID` para atores, itens e tabelas.
    - *Cenário: Os Cães das Colinas (DB #229)*: Diário em 6 páginas detalhando o romance de Denise Flaibam e a biografia completa dos 5 heróis.
  - **Tabelas de Rolagem (`Tabelas_T20`)**:
    - *Encontros nas Montanhas Sanguinárias (DB #229)*: Tabela oficial 1d6 abrangendo Escalada Perigosa, Ninho de Grifo, Revoada de Serpes, Peregrinação Druida, Kemooz Pensativo e Rastejante Voraz.
  - **Especificações OpenSpec SDD & CodeGraph**:
    - Evolução das living specs `actors-specification` e `items-specification` com requisitos normativos para a DB #229.
    - OpenSpec change `integrate-dragao-brasil-229` arquivada com sucesso (`openspec validate --all` 100% aprovado).
    - Grafo AST do CodeGraph sincronizado.
  - **Auditoria & Integridade**:
    - 5.915 documentos principais (43.472 registros LevelDB no total).
    - 0 erros de JSON, 0 IDs faltantes e 0 pastas órfãs na auditoria geral (`audit.js` e `validate-db229-compliance.js`).

- **Hotfix: Consolidação do Padrão de Biografias de Atores com Citações Duplas (DB #226, #227 e #228)**:
  - **Padronização Visual Canônica de Ameaças**:
    - Reafirmação e consolidação do padrão de duas citações em `blockquote` (citação visceral da criatura/vítima com borda `#800000` e citação de observação de campo do escriba goblin *Grunk Ferroforja* da Gazeta do Reinado com borda `#006400`) seguido do parágrafo de apresentação descritiva em fonte Arial destacando o nome da criatura em negrito e vermelho.
    - Aplicado a todas as 12 ameaças e perigos das edições DB #226 (*Tyrant ND 10*, *Espectro do Pesadelo ND 5*, *Come-Sonhos ND 2*, *Expurgo Onírico ND 4*), DB #227 (*Lynel ND 12*, *Oxxdon ND 2*, *Enxame de Armas ND 4*, *Tropa de Mortos ND 5*, *Inumano ND 6*) e DB #228 (*Ankthyr ND 8*, *Enxame Cáustico ND 4*, *Slark ND 1*).
  - **Fidelidade Integral de Itens Preservada**:
    - Mantida a integridade estrita das descrições dos 58 itens e poderes (DB #227 e DB #228) como textos 100% integrais e verbatim dos PDFs oficiais, sem inserção de blocos decorativos fictícios.
  - **Validação e Integridade**:
    - 100% de aprovação nos validadores `validate-db227-compliance.js`, `validate-db228-compliance.js` e auditoria `audit.js` com 34.800+ documentos e 0 erros.

## v1.5.0 - 2026-11-01

- **Fidelidade Integral às Descrições dos PDFs e Padronização Canônica Total de ActiveEffects (DB #226, #227 e #228)**:
  - **Fidelidade Textual Integral aos PDFs Oficiais & Padrão Canônico de Biografia**:
    - Padronização estrita de todos os 58 itens e poderes (38 poderes da DB #227 e 20 itens/parceiros da DB #228) para utilizarem **exclusivamente e integralmente o texto verbatim publicado nos PDFs oficiais**, com limpeza total de `system.chatFlavor`.
    - Padronização rigorosa de todas as 12 ameaças e perigos (DB #226, DB #227 e DB #228) segundo o padrão canônico estabelecido: **duas citações estilizadas em blockquote** (uma citação visceral da criatura/vítima com borda `#800000` e uma citação de observação de campo do escriba goblin *Grunk Ferroforja* da Gazeta do Reinado com borda `#006400`) seguidas do **parágrafo de apresentação descritiva** em fonte Arial introduzindo a criatura em Tormenta20 com destaque em vermelho/negrito.
  - **Reconstrução e Automação de ActiveEffects em 100% dos Poderes da DB #227 (Itens_T20)**:
    - Todos os 38 poderes de combate da *Caverna do Saber* receberam `ActiveEffects` funcionais com a arquitetura canônica de compêndios ClassicLevel do Foundry VTT (`effects: [effId]` no documento pai e subdocumento completo em `!items.effects!${itemId}.${effId}`).
    - Configurados modificadores reais para poderes mecânicos: *Costas Largas II* (+15 carga), *Esquiva II* (+3 Defesa e Reflexos), *Economia de Habilidade* (-1 PM), *Especialista em Coberturas* (+2 Defesa e Reflexos), *Especialista em Camuflagens* (+5 Furtividade), *Ataque com Escudo II* (0 PM), *Ataque Poderoso II* (sem penalidade), *Golpe Aéreo I* (+2 ataque por posição elevada), *Flechadas de Manobra I e II* (+2 e +5 em manobras), etc.
  - **Revisão Integral e Enriquecimento de Ameaças da DB #226 e DB #227 (Ameacas_T20)**:
    - **DB #226**:
      - *Tyrant (ND 10)*: Lore integral do PDF sem citações de Grunk Ferroforja; subdocumentos `Super Tyrant` (+5 Defesa, +1d10 dano, ação extra, 18m deslocamento, sangrando), `Imunidade a Magia` e `Cura Acelerada 5` dotados de ActiveEffects funcionais.
      - *Espectro do Pesadelo (ND 5)*: Lore integral do PDF; subdocumentos `Cascos`, `Devorar Sonhos`, `Relincho Aterrador` (apavorado/abalado CD 20), `Semi-Incorpóreo` (25% evasão), `Terror Encarnado` (+2 ataque / +1d8 trevas) e `Vulnerabilidade à Luz do Dia` (debilitado) configurados com ActiveEffects.
      - *Come-Sonhos (ND 2)*: Lore integral e poderes `Mordida`, `Devorar Sonhos` e `Êxtase Onírico` configurados.
      - *Expurgo Onírico (ND 4)*: Perigo complexo com regras e ações de superação 100% integrais do PDF.
    - **DB #227**:
      - *Lynel (ND 12)*, *Oxxdon (ND 2)*, *Enxame de Armas (ND 4)*, *Tropa de Mortos (ND 5)* e *Inumano (ND 6)*: Reconstruídos com biografias do PDF e ActiveEffects para todos os poderes mecânicos (`Brado Indomável`, `Investida Galopante`, `Coice Oportuno`, `Sopro`, `Ferrugem`, `Enxame`, `Aparar`, `Bando` e `Drenar Energia`).
  - **Evolução das Especificações OpenSpec (SDD)**:
    - `items-specification`: Incorporados requisitos normativos de fidelidade textual integral ao PDF (`Integral Source PDF Text Fidelity`) e imposição da arquitetura de subdocumentos de `ActiveEffects` em ClassicLevel com BaseEffect schema.
    - `actors-specification`: Atualizados requisitos normativos para biografia estritamente baseada no lore publicado e indexação correta de subdocumentos de itens e efeitos (`!actors.items!` e `!actors.items.effects!`).
    - Validação formal com `openspec validate --all` com 100% de aprovação (8/8 specs válidas).
  - **Auditoria de Integridade**:
    - Mais de 34.800 documentos auditados com 0 erros de JSON, 0 documentos sem ID e 0 pastas órfãs.

## v1.4.7 - 2026-11-01

- **Padronização Canônica de Subdocumentos e Resolução Nativa no Foundry VTT**:
  - **Arquitetura Oficial de Subdocumentos do ClassicLevel**:
    - Alinhamento rigoroso com a arquitetura dos 1.486 itens oficiais de `Itens_T20` (como *A Bênção de Megalokk* e *Parceiro Gambá*): no documento principal do Item em LevelDB, a propriedade `effects` armazena estritamente o array de IDs dos subdocumentos (`effects: ["effId1", ...]`), enquanto o documento do `ActiveEffect` é armazenado na chave filha `!items.effects!${itemId}.${effId}` com `origin: item.name`, `type: "base"`, `system: {}` e `flags.tormenta20` completo.
    - Essa separação é o padrão canônico do Foundry VTT para carregar efeitos embutidos de compêndios sem falhas na indexação do LevelDB, permitindo que o Foundry resolva os efeitos na aba de Efeitos da ficha.

## v1.4.6 - 2026-11-01

- **Conformidade do DataModel BaseEffect e Sincronização em `src/packs/` (Dragão Brasil #228)**:
  - **DataModel de ActiveEffects (`BaseEffect`)**:
    - Ajustado o schema dos ActiveEffects para preenchimento estrito do DataModel oficial do Tormenta20 (`identifier`, `targets: ['self']`, `status: null`, `abilityUse`), `origin: ""` e `priority: 20`, impedindo rejeição de schema na ficha do Foundry VTT.
  - **Efeitos nos Ataques e Poderes de Criaturas (`Ameacas_T20`)**:
    - Adicionados ActiveEffects e condições para todos os poderes das ameaças: *Agarrar Aprimorado* (condição `agarrado`), *Cuspe Ácido* (dano contínuo), *Espreitador Subterrâneo* (+2 ataque), *Sentido Sísmico* (percepção às cegas), *Enxame Cáustico* (área corrosiva), *Gosma Corrosiva* (dano residual 1 rodada), *Queda Livre* (+2 ataque) e *Saliva* (condição `cego`).
  - **Sincronização com a Árvore de Fontes (`src/packs/`)**:
    - Todos os 20 itens de Divinas Organizações, 4 ameaças e 2 tabelas da DB #228 foram gerados e salvos em `src/packs/Itens_T20/`, `src/packs/Ameacas_T20/` e `src/packs/Tabelas_T20/` garantindo persistência tanto no código-fonte quanto nos compêndios binários LevelDB.

## v1.4.5 - 2026-11-01

- **Correção Definitiva de Renderização de ActiveEffects no Foundry VTT**:
  - **Serialização de Objetos em `Itens_T20`**:
    - Identificado e corrigido o motivo pelo qual itens apareciam sem efeitos no Foundry: a serialização anterior havia substituído a coleção embutida de efeitos por um array de strings de IDs (`effects: ['id1', ...]`), fazendo com que o Foundry VTT não conseguisse instanciar os documentos embutidos na aba de "Efeitos".
    - Tanto `item.effects` quanto `item.system.effects` foram padronizados estritamente como **arrays de objetos completos de `ActiveEffect`** (`[ { _id, name, img, changes, transfer, flags, duration, ... } ]`), com paridade exata aos poderes funcionais da DB #227 (como *Costas Largas II* e *Esquiva II*).
    - As chaves de subdocumentos em `!items.effects!${itemId}.${effId}` continuam preservadas para total compatibilidade com iteradores de banco de dados ClassicLevel.
  - **Efeitos 100% Funcionais nos 20 Itens da DB #228**:
    - Todos os 20 itens, poderes e parceiros agora exibem imediatamente seus efeitos na aba "Efeitos" da ficha do item no Foundry VTT e transferem seus bônus de forma automática quando equipados ou arrastados para a ficha de um personagem.

## v1.4.4 - 2026-11-01

- **Migração de Parceiros para Poderes e Automação Rica de ActiveEffects (Dragão Brasil #228)**:
  - **Diretriz Canônica de Parceiros, Familiares e Montarias**:
    - Estabelecido e aplicado que todo Parceiro, Familiar ou Montaria deve ser criado estritamente como um item de `type: "poder"` com `system.subtipo: "parceiro"` em `packs/Itens_T20` dentro da pasta canônica **Parceiros** (`0uRx5Efj3tk7P5Xr`), e **NUNCA como um ator em `Ameacas_T20`**.
    - *Expurgo de Ameacas_T20*: Removidos definitivamente os 3 atores de parceiros (*Reabilitador*, *Allihennali*, *Guaxininjas*) e seus 22 subdocumentos órfãos do compêndio de ameaças. `Ameacas_T20` retém estritamente as 4 ameaças e perigos canônicos da aventura: *Ankthyr (ND 8)*, *Enxame Cáustico (ND 4)*, *Slark (ND 1)* e *Desabamento dos Túneis (Hazard ND 8)*.
  - **Reconstrução dos 20 Itens, Poderes e Parceiros (`Itens_T20`)**:
    - *Parceiro: Reabilitador*: Poder de parceiro especial com ativação de cena equilibrando modificadores da corte divina de Khalmyr e `ActiveEffect` de *+2 Defesa e Resistências*.
    - *Parceiro: Allihennali*: Poder de parceiro feérico com rolagens de *Cura de Luz* (2d6 PV) e *Cura Maior* (6d6 PV), além de `ActiveEffect` de *-2 PM em magias de cura*.
    - *Parceiro: Guaxininjas*: Poder de parceiro capanga com rolagem de invocação (1d4+1), ataque furtivo e `ActiveEffect` de *+1d6 Dano Furtivo e +2 Furtividade*.
    - *Automação Rica de ActiveEffects em 100% dos Itens*:
      - *Arco dos Arautos*: ActiveEffects de *Marca da Presa (-1 PM)* e *Encantamento Cruel (+2 Dano à Distância)*.
      - *Certificado de Conclusão*: ActiveEffect de *+1 PM Máximo*.
      - *Chave Mestra*: ActiveEffect de *Abertura Sszzaasita (+20 Ladinagem para Abrir Fechaduras)*.
      - *Bilhete de Valluk Delsori*: ActiveEffect de *Metamorfose Cênica (+20 Enganação por 1 Dia)*.
      - *Máscara do Sol Dourado*: ActiveEffect de *+10 Ladinagem e -2 Furtividade*.
      - *Pingente Rubro*: ActiveEffect de *Proteção Aberrante de Aharadak (-1 PM Perda Tormenta)*.
      - *Alma de Dragão*: ActiveEffects de *Escama Dracônica Reativa (Redução 1d6)* e *Canalização Elemental (+1d6 Dano em Magias)*.
      - *Âncora Naufragista*: 3 ActiveEffects (*RD 10 Frio/Eletricidade*, *+5 Pilotagem*, *Natação 9m*).
      - *Arma Silente*: ActiveEffects de *Sabedoria Bélica (+5 Guerra, Conhecimento, Nobreza)* e *Adamante Formidável (+2 Ataque, +2 Dano)*.
      - *Memorizar Conhecimento*: ActiveEffects de *Memória da Cena Gravada (+5)* e *Aprimoramento (+10)*.
      - *Cítola da Paz*: ActiveEffect de *+5 Mudar Atitude / -1 PM Músicas de Bardo*.
      - *Percepção de Masmorra*: ActiveEffect de *+10 Investigar Armadilhas*.
      - *Rosário da Vida*: ActiveEffect de *+1d8 Cura de Luz por Patamar*.
      - *Bússola das Lágrimas*: ActiveEffect de *+10 Misticismo para Detectar Magia*.
      - *Corso Sombrio*: ActiveEffect de *Porte Legal de Armas de Fogo e +2 Foco*.
      - *Previdência da Vigília*: ActiveEffect de *Dom da Imortalidade (Thyatis)*.
      - *Bomba de Tinta*: ActiveEffect de *Tinta Viscosa Zoyrak (Condição Lento)*.
  - **Especificações OpenSpec SDD**:
    - Requisito normativo `Requirement: Partners, Familiars, and Mounts Created as Powers` incorporado à `actors-specification`.
  - **Automação & Validação**:
    - `validate-db228-compliance.js` atualizado para auditar as 4 ameaças exclusivas e os 20 itens com ActiveEffects ricos, aprovado com 0 erros.

## v1.4.3 - 2026-11-01

- **Ajuste Fino de Fidelidade Canônica ao PDF da Dragão Brasil #228**:
  - **Ankthyr (ND 8)**:
    - *Redução de Dano*: Corrigida atribuição para **Redução de Dano Geral 5** (`system.tracos.resistencias.dano.value = 5`, `base = 5`) e **Redução de Ácido 5** (`system.tracos.resistencias.acido.value = 5`), removendo a atribuição indevida de RD individual para corte, perfuração e impacto.
    - *Perícias Treinadas Estritas*: Removido treinamento indevido em *Atletismo* e *Sobrevivência* que não constam no bloco de estatísticas do PDF da DB #228. Mantidos apenas os treinos canônicos em *Fortitude*, *Iniciativa*, *Luta*, *Percepção*, *Reflexos* e *Vontade*.
  - **Enxame Cáustico (ND 4)**:
    - *Resistências Canônicas*: Removida redução de dano física inexistente no statblock do PDF. Mantida exclusivamente a **Imunidade a Ácido** (`imunidade: true`), mantendo a mecânica de dano reduzido de armas restrita ao poder de enxame.
  - **Slark (ND 1)**:
    - *Perícias Treinadas Estritas*: Removido treinamento indevido em *Atletismo*, mantendo estritamente a perícia treinada oficial da ficha (*Furtividade +8*).
  - **Especificações OpenSpec SDD**:
    - Atualizada a `actors-specification` com novos cenários BDD para imposição de RD geral em `resistencias.dano` e fidelidade estrita de perícias treinadas publicadas.

## v1.4.2 - 2026-11-01

- **Alinhamento Canônico Total dos Atores e Organização de Compêndios (Dragão Brasil #228)**:
  - **Ameaças (`Ameacas_T20`)**:
    - *Paridade Estrutural Total com DB #227 (Lynel, Oxxdon, Inumano)*:
      - `actorDoc.items`: Padronizado estritamente como array de string IDs (`[item1._id, item2._id, ...]`), com todos os subdocumentos indexados e gravados sob `!actors.items!${actorId}.${itemId}` para correta resolução nativa no Foundry VTT.
      - `movement`: Padronizado no formato nativo T20 `{ burrow: { base, bonus: [] }, climb: { base, bonus: [] }, fly: { base, bonus: [] }, swim: { base, bonus: [] }, walk: { base, bonus: [] }, hover: false, unit: 'm', tags: [] }`.
      - `tracos`: Implementada a função normativa `buildTracos` mapeando integralmente os 13 tipos de dano do Tormenta20 com seus sub-objetos `{ value, base, bonus: [], excecao: 0, imunidade, vulnerabilidade, danoPorDado: false }`.
      - `modificadores`: Adicionado o dicionário completo com 20+ arrays de modificadores de sistema (`custoPM`, `atributos`, `ataque`, `cura`, `dano`, `pericias`).
      - `prototypeToken`: Atualizado com `sight` (*darkvision*), `disposition: -1` (ou 1 para aliados), `displayBars: 40`, `bar1` (PV) e `bar2` (PM).
      - `folder`: Configurado para `'wfWApuyngzFm4KOP'` (pasta *Dragão Brasil* em `Ameacas_T20`).
      - *Rolagens de Ataque*: Corrigido para `[['1d20', '', ''], [pericia, '', ''], ['', '', '']]` evitando duplicação do bônus de perícia resolvido pelo Foundry.
  - **Itens e Equipamentos (`Itens_T20`)**:
    - Mapeamento e alocação de todos os 17 itens de *Divinas Organizações* em suas respectivas pastas oficiais (*Armas*, *Poderes*, *Magias*, *Itens Mágicos*, *Equipamentos*, *Consumível*, *Preparados*).
  - **Tabelas de Rolagem (`Tabelas_T20`)**:
    - Mapeamento e alocação das duas novas tabelas na pasta oficial *Tabelas T20* (`xbFP75zAd0URzuDL`).
  - **Automação & Validação**:
    - Scripts `create-entry.js`, `inject-db228-threats.js`, `inject-db228-items.js`, `inject-db228-tables.js`, `validate-db228-compliance.js`, `test-all-document-types.js` e `audit.js` com 100% de aprovação e zero erros.

## v1.4.1 - 2026-11-01

- **Reconstrução Canônica Completa da Dragão Brasil #228 e Imposição de Schemas Estritos (OpenSpec SDD)**:
  - **Ameaças e Perigos (`Ameacas_T20`)**:
    - *Ankthyr (ND 8)*: Reconstrução canônica completa com 5 ataques e poderes embutidos com rolagens funcionais (`Mordida` com rolls `parts` de ataque e dano + ácido, `Agarrar Aprimorado` com rolagem de manobra, `Cuspe Ácido` com CD 26 e efeito de Muco Corrosivo contínuo, `Espreitador Subterrâneo`, `Sentido Sísmico`), 34 perícias deduzidas com a fórmula oficial, PV 308, Defesa 33 (base 31 + Des 2), sentidos, deslocamento estruturado e biografia com citações duplas em HTML.
    - *Enxame Cáustico (ND 4)*: Reconstrução com 3 poderes embutidos (`Enxame Cáustico` com 3d8 de ácido automático, `Gosma Corrosiva` persistente e `Sentido Sísmico`), 34 perícias, PV 140, Defesa 23 (base 22 + Des 1) e biografia canônica.
    - *Slark (ND 1 Lacaio)*: Reconstrução com `Garras` (ataque +11, 2d6+9 19/x3 com rolls `parts`), `Queda Livre` e `Saliva` (CD 14 cegueira), 34 perícias, PV 9, Defesa 15 (base 12 + Des 3).
    - *Desabamento dos Túneis (Hazard ND 8)*: Perigo complexo completo com todas as ações e efeitos mecânicos.
    - *Parceiros Especiais*: *Reabilitador* com Julgamento de Khalmyr e Equilíbrio da Justiça (+2 Defesa/Resistências); *Allihennali* com Cura de Luz, Bênção Feérica (-2 PM em cura) e Cura Maior; *Guaxininjas* com Invocação Furtiva e Flanquear Sorrateiro (+2 Furtividade/Ataque).
    - *Expurgo de Chaves Órfãs*: Remoção definitiva de 19 entradas duplicadas ou vazias do ClassicLevel.
  - **Itens, Poderes e Magias (`Itens_T20`)**:
    - *17 Itens de Divinas Organizações Reconstruídos*: Todas as armas específicas (*Arco dos Arautos*, *Arma Silente*) configuradas com estrutura nativa `rolls.parts` (`ataque0` e `dano1`), `criticoM` e `criticoX`.
    - *Automação de ActiveEffects*: Todos os itens com modificadores mecânicos receberam ActiveEffects nativos com chaves Tormenta20 (`flags.tormenta20.transfer: true`).
    - *100% de Presença de Variáveis de Template*: Zero campos omitidos (`peso`, `espacos`, `qtd`, `preco`, `equipado`, `ativacao`, `duracao`, `chatFlavor`, etc.).
  - **Tabelas de Rolagem (`Tabelas_T20`)**:
    - *Desabamento dos Túneis: Efeitos por Rodada (DB #228)*: Nova RollTable oficial com fórmula `1d6` cobrindo Destroços, Fenda no Chão, Bloqueio e Passagem Livre.
    - *Divinas Organizações de Arton (DB #228)*: Nova RollTable oficial com fórmula `1d17` para sorteio de encontros e patronos sagrados.
  - **Especificações OpenSpec SDD**:
    - Atualização formal das living specs `actors-specification` e `items-specification` impondo que armas possuam `rolls.parts`, atores possuam `items` embutidos no documento principal e que nenhuma variável de template seja omitida.
  - **Automação & Validação**:
    - Scripts `create-entry.js`, `inject-db228-threats.js`, `inject-db228-items.js`, `inject-db228-tables.js`, `validate-db228-compliance.js`, `test-all-document-types.js` e `audit.js` com 100% de aprovação e 0 erros.

## v1.4.0 - 2026-11-01

- **Dragão Brasil #228 (Integração Canônica Completa)**:
  - **Ameaças e Perigos (`Ameacas_T20`)**:
    - *Ankthyr (ND 8)*: Predador colossal de Trebuck (Grande 2x2, 308 PV, Defesa 33 com base 31, RD 5 e ácido 5). Mordida com 4d12+24 mais 4d8 ácido, Agarrar Aprimorado (+28), Cuspe Ácido (CD 26 com 6d8+6 mais muco corrosivo por 2 turnos), Espreitador Subterrâneo (+2 ataque, +1d12 dano), Sentido Sísmico e 34 perícias canônicas deduzidas. Token top-down 2-Minute Tabletop.
    - *Enxame Cáustico (ND 4)*: Enxame animal Grande (2x2, 140 PV, Defesa 23 com base 22, imunidade a ácido e RD 5 a armas). Dano automático de 3d8 ácido, Gosma Corrosiva e Sentido Sísmico. Token top-down 2-Minute Tabletop.
    - *Slark (ND 1)*: Humanoide lacaio Médio (1x1, 9 PV, Defesa 15 com base 12). Garras +11 (2d6+9, 19/x3), Queda Livre (+2 ataque e +2d6 dano se surpreender) e Saliva Cegante (Reflexos CD 14). Remoção de duplicatas legadas inconsistentes. Token top-down 2-Minute Tabletop.
    - *Desabamento dos Túneis (ND 8)*: Perigo complexo de fuga em 7 rodadas com perigos em 1d6 (Destroços, Fendas, Bloqueios e Soterramento 20d6) e 4 ações de superação (Avançar, Correr, Carregar Outro, Procurar Caminho). Token top-down 2-Minute Tabletop.
    - *Parceiros Especiais*: Reabilitador (Juiz de Khalmyr), Allihennali (Fada curadora) e Guaxininjas (Capangas de Tamu-ra).
  - **Itens, Poderes e Magias (`Itens_T20`)**:
    - *17 Novos Itens de Divinas Organizações*: Arco dos Arautos (arma com Marca da Presa), Certificado de Conclusão (Poder de Destino), Chave Mestra (destrancar automático), Bilhete de Valluk Delsori (metamorfose/disfarce), Máscara do Sol Dourado (+10 Ladinagem, -2 Furtividade), Pingente Rubro (redução de perda de PM lefeu), Alma de Dragão (redução de dano elemental), Âncora Naufragista (natação e pilotagem), Arma Silente (arma de adamante com +5 Conhecimento/Guerra/Nobreza), Memorizar Conhecimento (Magia Universal 2), Cítola da Paz (músicas custam -1 PM e +5 mudar atitude), Percepção de Masmorra (Poder Concedido de Hyninn), Rosário da Vida (cura mágica aumentada por patamar), Bússola das Lágrimas, Corso Sombrio, Previdência da Vigília (Dom da Imortalidade) e Bomba de Tinta (área escorregadia e lentidão).
  - **Diários de Bordo (`Diarios_T20`)**:
    - *Aventura: Emergir Monstruoso (DB #228)*: Diário completo em 8 páginas HTML estruturadas com ganchos, cenas 1 a 7, desabamento e epílogo com links interativos `@UUID`.
    - *Cenário: Divinas Organizações (DB #228)*: Diário completo em 11 páginas detalhando a história, ritos e mecânicas das 20 organizações religiosas exóticas de Arton.
  - **Automação & Validação**:
    - Scripts `inject-db228-threats.js`, `inject-db228-items.js`, `inject-db228-journals.js` e `validate-db228-compliance.js` com 100% de aprovação.

## v1.3.6 - 2026-11-01

- **Padronização Exclusiva de Tokens de Atores com 2-Minute Tabletop**:
  - **Diretriz de Tokens**: Definido e aplicado que a fonte exclusiva para tokens de atores (`prototypeToken.texture.src`) é o acervo de tokens *top-down* transparentes em alta resolução do **2-Minute Tabletop** (`https://2minutetabletop.com/`).
  - **Mapeamento e Download de Tokens 2MTT (`assets/tokens/`)**:
    - *Lynel*: Token top-down de centauro draconiano/bestial (`draconiccentaur` -> `assets/tokens/lynel.png`).
    - *Tyrant*: Token top-down de abominação de carne e músculo (`fleshabomination` -> `assets/tokens/tyrant.png`).
    - *Espectro do Pesadelo*: Token top-down de corcel espectral macabro (`deathtouchednightmare` -> `assets/tokens/espectro-do-pesadelo.png`).
    - *Oxxdon*: Token top-down de monstro escavador quitinoso (`bulette` -> `assets/tokens/oxxdon.png`).
    - *Expurgo Onírico*: Token top-down de névoa abissal do vazio (`voidcloudgreater` -> `assets/tokens/expurgo-onirico.png`).
    - *Enxame de Armas*: Token top-down de aparição de lâminas dançantes (`swordwraith` -> `assets/tokens/enxame-de-armas.png`).
    - *Tropa de Mortos*: Token top-down de guerreiro esquelético em formação (`skeletonfighter` -> `assets/tokens/tropa-de-mortos.png`).
    - *Inumano*: Token top-down de esqueleto blindado de elite (`skeletonarmored` -> `assets/tokens/inumano.png`).
  - **Automação do Fluxo de Criação (`scripts/create-entry.js` e `scripts/icon-resolver.js`)**:
    - Nova função `resolveToken({ name })` e buscador sob demanda `searchAndDownload2MinuteTabletopToken`.
    - `buildNpcActor` garante que todo novo ator receba obrigatoriamente token 2-Minute Tabletop sincronizado com seu tamanho de grid.

## v1.3.5 - 2026-11-01

- **Revisão e Aprimoramento de Ícones com Novas Fontes (Wowhead / WoW Icons)**:
  - **Ameaças e Tokens (DB #226 e DB #227)**:
    - *Espectro do Pesadelo*: Atualizado com ícone ilustrado em cores do corcel do pesadelo (`ability_mount_nightmarehorse`), relincho aterrador (`ability_warlock_howlofterror`), devorar sonhos (`spell_nature_sleep`) e semi-incorpóreo (`spell_shadow_dispersion`).
    - *Tyrant*: Atualizado para retrato temático de abominação mutante (`achievement_dungeon_unboundabomination`), cura acelerada biológica (`spell_nature_regeneration`), fúria bestial do Super Tyrant (`ability_druid_enrage`) e imunidade a magia (`spell_shadow_antimagicshell`).
    - *Oxxdon*: Atualizado para topeira monstruosa colorida (`inv_pet_mole`), ferrugem com ácido corrosivo (`spell_nature_acid_01`) e antena quitinosa (`inv_misc_monsterhorn_04`).
    - *Enxame de Armas*: Atualizado para tempestade de lâminas de aço (`ability_warrior_bladestorm`) e aparar com lâminas cruzadas (`ability_rogue_bladetwisting`).
    - *Lynel*: Poderes complementados com sopro de fogo de dragão (`inv_fyrakk_dragonbreath`), brado indomável (`ability_warrior_battleshout`) e investida galopante (`ability_warrior_charge`).
    - *Tropa de Mortos & Inumano*: Poder Bando atualizado com horda de mortos-vivos (`spell_deathknight_armyofthedead`) e Drenar Energia atualizado com raio de drenagem de vida (`spell_shadow_lifedrain`).
  - **Poderes de Combate (Caverna do Saber em `Itens_T20`)**:
    - Substituição de fallbacks genéricos de T20 por artes temáticas do acervo:
      - *Bloqueio com Escudo Perfeito* e *Escudo Fundação*: Muralha de escudo dourada (`ability_warrior_shieldwall`).
      - *Golpe Poderoso Explosivo I e II*: Esmagamento de colosso com impacto no solo (`ability_warrior_colossussmash`).
      - *Combatente Sanguinário*: Frenesi de sangue (`ability_warrior_bloodfrenzy`).
      - *Carga de Cavalaria II* e *Ginete de Guerra*: Investida de montaria de guerra blindada (`ability_mount_charger`).
      - *Golpear e Correr* e *Atirar e Correr*: Arrancada alada de mobilidade (`ability_rogue_sprint`).
      - *Flechada Precisa Distante I, II e III*: Disparo de precisão na mira (`ability_hunter_snipershot`).
      - *Flechada de Impacto I, II e III*: Flecha carregada de impacto (`ability_hunter_aimedshot`).

## v1.3.4 - 2026-11-01

- **Padronização e Resolução Canônica de Ícones (Tormenta20 & Game-Icons)**:
  - **Novo Motor de Resolução e Download (`scripts/icon-resolver.js`)**:
    - Mapeamento inteligente de palavras-chave, armas, ataques naturais, poderes de combate e ameaças para os 918 ícones oficiais do sistema Tormenta20 (`systems/tormenta20/icons/...`).
    - Integração direta com o acervo oficial do Game-Icons.net (4.176 ícones via `scripts/game-icons-index.json`), com download automatizado e estilização em SVG para `assets/icons/` e `/home/orange/Documents/Tormenta20/icons/`.
  - **Evolução da Criação de Atores e Itens (`scripts/create-entry.js`)**:
    - Funções `buildItem` e `buildNpcActor` atualizadas para resolver ícones canônicos automaticamente ao invés de usar placeholders genéricos (`mystery-man.svg`).
    - Sincronização automática da textura do token (`prototypeToken.texture.src`) e dimensões baseadas no tamanho da criatura.
  - **Aplicação Retroativa Completa (DB #226 e DB #227)**:
    - **DB #226**:
      - *Tyrant*: Ícone do ator e token atualizados para `modules/compendios-para-t20/assets/icons/ameacas/tyrant.svg`. Armas e poderes atualizados (*Pancadas* -> `pancada.webp`, *Cura Acelerada* -> `cura-pelas-maos.webp`, *Super Tyrant* -> `super-tyrant.svg`, *Imunidade a Magia* -> `imunidade-magia.webp`).
      - *Espectro do Pesadelo*: Ícone do ator e token atualizados para `systems/tormenta20/icons/ameacas/aparicao.png`. Poderes e armas atualizados (*Cascos* -> `cascos.webp`, *Relincho Aterrador* -> `urro-selvagem.webp`, *Devorar Sonhos* -> `ataque-trevas.webp`, *Terror Encarnado* -> `aura-aterradora.webp`, *Sensibilidade à Luz* -> `sensibilidade-luz.webp`, *Semi-Incorpóreo* -> `forma.webp`).
      - *Expurgo Onírico*: Atualizado para `systems/tormenta20/icons/poderes/tormenta.webp`.
    - **DB #227**:
      - *Lynel*: Ator e token atualizados para `centauro-combatente.png`. Todas as 12 armas e poderes embutidos atualizados para os ícones canônicos correspondentes (`espada-bastarda.webp`, `alabarda.webp`, `machado-de-guerra.webp`, `tacape.webp`, `arco-longo.webp`, `mordida.webp`, `garras.webp`, `cospe-chamas.webp`, `urro-selvagem.webp`, `investida.webp`, `cascos.webp`, `espada-longa.webp`).
      - *Oxxdon*: Ator e token atualizados para `oxxdon.svg`. Itens atualizados (*Antena* -> `ferrao.webp`, *Mordida* -> `mordida.webp`, *Ferrugem* -> `ferrugem.svg`).
      - *Enxame de Armas*: Ator e token atualizados para `enxame-de-armas.svg`. Itens atualizados (*Enxame de Armas* -> `espada-longa.webp`, *Aparar* -> `duelo.webp`).
      - *Tropa de Mortos*: Ator e token atualizados para `falange.png`. Itens atualizados (*Espada Longa da Tropa* -> `espada-longa.webp`, *Bando* -> `taticas-alcateia.webp`).
      - *Inumano*: Ator e token atualizados para `esqueleto-de-elite.png`. Itens atualizados (*Espada Longa* -> `espada-longa.webp`, *Azagaia* -> `azagaia.webp`, *Drenar Energia* -> `ataque-trevas.webp`).
      - *38 Poderes de Combate (Caverna do Saber)*: Atualizados integralmente em `Itens_T20` para os ícones temáticos do Tormenta20 (`durao.webp`, `briga.webp`, `arco-longo.webp`, `golpe-cruel.webp`, `flechas.webp`, `golpe-violento.webp`, `duelo.webp`, `rastreador.webp`, `caminho-cavaleiro-montaria.webp`, `fabricar-item-superior.webp`, `escudo-pesado.webp`, `arco-curto.webp`, `autoconfianca.webp`, `escudo-leve.webp`, `baluarte.webp`, `casca-grossa.webp`, `furia-titanica.webp`, `ataque-especial.webp`).

- **Mapeamento e Preenchimento Completo de Traços (Resistências, Imunidades, Condições e Idiomas)**:
  - Mapeados e preenchidos integralmente os campos de `system.tracos` em todos os atores da Dragão Brasil #227:
    - **Resistências a Dano (`tracos.resistencias`)**: Configurados os 13 tipos de dano com seus valores exatos de RD e imunidades (ex: *Lynel* com RD 10 a ácido, eletricidade, fogo e frio; *Enxame de Armas* com RD 5 geral; *Tropa de Mortos* com RD 5 a corte, frio e perfuração; *Inumano* com imunidade total a dano de frio).
    - **Imunidades a Condições e Efeitos (`tracos.ic`)**: Marcados no array de condições e efeitos especiais (ex: *Enxame de Armas* e *Tropa de Mortos* com imunidades a condições de construto/morto-vivo e a manobras/alvos únicos; *Inumano* com imunidades de morto-vivo).
    - **Idiomas (`tracos.idiomas`)**: Configurados nos campos de sistema e detalhes (`comum` para Lynel e Inumano; `Nenhum` para Oxxdon, Enxame de Armas e Tropa de Mortos).
    - **Tamanho (`tracos.tamanho`)**: Sincronizado com os tamanhos canônicos ("eno" para Lynel, "gra" para Enxame e Tropa, "med" para Oxxdon e Inumano).

## v1.3.2 - 2026-11-01

- **Correção da Defesa Base no Foundry VTT (Dragão Brasil #227)**:
  - Corrigido o cálculo de `system.attributes.defesa.base` para que a fórmula do sistema Tormenta20 (`defesa.base + @des`) resulte exatamente no valor canônico da ficha:
    - **Lynel (ND 12)**: Base ajustada de 43 para 35 (35 + Des 8 = Defesa 43). Anteriormente exibia 51 na ficha do Foundry.
    - **Oxxdon (ND 2)**: Base ajustada de 20 para 16 (16 + Des 4 = Defesa 20).
    - **Enxame de Armas (ND 4)**: Base ajustada de 22 para 20 (20 + Des 2 = Defesa 22).
    - **Tropa de Mortos (ND 5)**: Base ajustada de 24 para 21 (21 + Des 3 = Defesa 24).
    - **Inumano (ND 6)**: Base ajustada de 26 para 24 (24 + Des 2 = Defesa 26).
  - Validador `scripts/validate-db227-compliance.js` atualizado para assegurar `defesa.base + des === defesa.value`.

## v1.3.1 - 2026-11-01

- **Dragão Brasil #227 (Revisão e Adequação Canônica Completa)**:
  - **Ameaças (`Ameacas_T20`)**:
    - **Revisão Integral de Conformidade**: Todas as 5 ameaças foram reconstruídas estritamente sob os padrões de `00_setup_criar_ator_v2.md` e da macro canônica `Criadora de Ameaças v6`. Cada criatura possui 34 perícias calculadas pela fórmula canônica (`VALOR_PERICIA = VALOR_FICHA - BONUS_ND - ATRIBUTO - TREINO`), CD de atributos e poderes devidamente preenchida, biografia com citações temáticas (da criatura e do escriba Grunk Ferroforja) e itens embutidos com rolagens funcionais (`rolls` de ataque e dano).
    - **Lynel (ND 12, Chefe de Fase)**: Ficha canônica (Enorme 3x3, 600 PV, Defesa 43, CD 33). Armas com rolagens completas de ataque +36 e dano (Espada Bastarda e Escudo, Alabarda, Machado de Guerra, Tacape, Mordida, Garras e Arco de Guerra +32). Poderes com rolagens e CD 33 (Sopro de Fogo 14d12, Brado Indomável, Investida Galopante com dano extra e atropelamento, Coice Oportuno 4d8+25).
    - **Oxxdon (ND 2)**: Ficha canônica consolidada (CD 16, PV 72, Defesa 20). Antena funcional (+12), mordida (+12, 1d8+10) e poder passivo Ferrugem (CD 16). Remoção de duplicata anterior inconsistente.
    - **Enxame de Armas (ND 4)**: Construto Grande (140 PV, Defesa 22, RD 5). Poder passivo Enxame com 3 rolagens de dano automático (1d10 corte, 1d6 perfuração, 1d8 impacto) e reação de Aparar funcional (+16).
    - **Tropa de Mortos (ND 5)**: Falange de esqueletos Grande (40 PV, Defesa 24, RD 5). Espada longa x2 com ataque (+20) e dano (4d8+18 corte, 19) e poder Bando.
    - **Inumano (ND 6)**: Comandante morto-vivo (48 PV, Defesa 26, CD 22). Espada longa x2 (+24, 2d8+9 corte mais 2d12 trevas), azagaia (+24, 2d6+9 perfuração mais 2d12 trevas) e poder passivo Drenar Energia (CD 22).
  - **Poderes de Combate (`Itens_T20`)**:
    - **Revisão Integral de 38 Poderes**: Adequação completa aos esquemas da macro `Criadora de Itens V8`. Todos os 38 poderes configurados com `system.tipo: "geral"`, `system.subtipo: "combate"`, ativação correta (`execucao` e custo em PM), descrições limpas com pré-requisito, `chatFlavor` formatado com citações em HTML, e rolagens/efeitos funcionais quando aplicável (ex: *Retomar Fôlego* com fórmula de cura 1d8+1, *Golpe Aéreo II-III* com dano de queda 2d6, *Combatente Sanguinário* com dano 1d8, *Esquiva II* com ActiveEffect de +3 Defesa e +3 Reflexos, *Costas Largas II* com ActiveEffect de +15 carga).
  - **Diários (`Diarios_T20`)**:
    - **Aventura: Memórias das Armas (DB #227)**: Diário completo com 8 páginas ricas cobrindo introdução, briefing em Rhond, ermos de Zakharov, invasão ao castelo e confronto final com o Inumano.
- **Automação & Validação (`scripts/`)**:
  - `scripts/rebuild-db227-threats.js`: Automação e injeção canônica das ameaças da DB #227.
  - `scripts/rebuild-db227-powers.js`: Automação e injeção canônica dos 38 poderes de combate da DB #227.
  - `scripts/validate-db227-compliance.js`: Validador formal de integridade e conformidade de schemas.

## v1.2.0 - 2026-10-31

- **Dragão Brasil #226 (Integração e Revisão Completa)**:
  - **Tyrant / Mr. X (`Ameacas_T20`)**: Corrigido cirurgicamente para ND 10 (nível 10, treino +4, meio-nível +5, tamanho Grande, token 2x2, remoção de duplicidade de Força em Pancadas), alinhando 100% com o PDF da DB #226.
  - **Espectro do Pesadelo (`Ameacas_T20`)**: Token ajustado para 2x2 (Grande).
  - **Expurgo Onírico (`Ameacas_T20`)**: Perigo complexo ND 4 de *Devoradores de Sonhos* criado como perigo (`hazard`).
  - **Regras de Reputação (`Diarios_T20`)**: Criação completa das regras da *Caverna do Saber* em 4 páginas HTML formatadas (Regras Gerais, Fama e Infâmia, Benefícios e Efeitos, Tabela de Reputação).
- **Ferramentas de Engenharia & Auditoria (`scripts/`)**:
  - `audit.js`: Auditoria profunda de integridade de compêndios LevelDB (0 erros de JSON, IDs e pastas).
  - `stats.js`: Estatísticas em tempo real de atores, itens, macros, tabelas, diários e playlists.
  - `search.js`: Busca rápida de documentos e sub-documentos por nome em todos os compêndios.
  - `create-entry.js`, `scan-db.js`, `pack.js`, `unpack.js`: Automação e extração de novas edições.
- Atualização e compactação das bases de dados LevelDB com integridade 100% verificada.

## v1.1.0 - 2026-05-13

- Adiciona os compêndios **Diários T20** e **Playlist T20** ao manifest do módulo.
- Atualiza o conteúdo dos packs existentes (Ameaças, Itens, Macros e Tabelas).

## v1.0.0

- Versão inicial do módulo.
