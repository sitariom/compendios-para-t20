# universal-extraction-pipeline Specification

## Purpose
Define o contrato arquitetural único e universal para extração de PDFs ciente de colunas (1, 2 e 3 colunas), auditoria de completude na origem, validação transversal de todos os tipos/subtipos do DataModel Tormenta20 (`Actor` e `Item`) e verificação profunda em tela via Playwright — aplicável a **qualquer** livro, suplemento ou revista.

## Requirements

### Requirement: Extração Universal Ciente de Colunas e Relatório de Anomalias (`extract-pdf-universal.py`)
O pipeline de extração PDF (`scripts/extract-pdf-universal.py`, acionado por `scripts/catalogo-extract.js`) SHALL extrair qualquer PDF em uma única passagem usando PyMuPDF (`fitz`), reconstruindo bandas horizontais e ordem visual de leitura para **1, 2 ou 3 colunas**, preservando `lead` tipográfico e filtrando marcas d'água e números de página isolados sem descartar células numéricas de tabela. O arquivo gerado SHALL incluir metadados automáticos de cobertura e anomalias (`low_text_pages`, `swapped_col_pages`, `detected_statblocks`, `detected_tables`, `detected_items`, `detected_sidebars`, `completeness_score`).

#### Scenario: PDF de duas colunas com blocos invertidos no stream bruto
- **GIVEN** uma página de duas colunas onde `For/Des/Con` aparece antes de `Defesa` no fluxo linear bruto do PDF
- **WHEN** `scripts/extract-pdf-universal.py` processa a página
- **THEN** `texto_layout` reordena os blocos por banda horizontal e coluna (esquerda → direita, topo → base)
- **AND** `swapped_col_pages` registra a página como corrigida no relatório de extração

#### Scenario: Página com texto reduzido ou lacuna de OCR
- **GIVEN** um PDF contendo páginas com menos de 80 caracteres extraídos
- **WHEN** `scripts/extract-pdf-universal.py` gera o relatório de extração
- **THEN** essas páginas são listadas em `low_text_pages` para inspeção (capa, mapa ou necessidade de OCR)

### Requirement: Contrato Universal Multi-Tipo de Schema e Higiene (Gate D29)
`scripts/lib/d29-universal-schema-rules.js` SHALL atuar como fonte única compartilhada entre `scripts/lib/v3-pack-writer.js` (bloqueio no write-time) e `scripts/validate-spec-conformance.js` (auditoria pós-build) para **todos** os packs sob `packs/publicacoes/`, cobrindo todos os tipos e subtipos:
- `Actor:npc`: `movement.{walk,burrow,climb,fly,swim}` como `{ base: number, bonus: [] }`, zero vazamentos estatísticos na biografia (Gate D28 *case-sensitive* para cabeçalhos `Corpo a Corpo`/`À Distância`/`Perícias`/`Equipamento`/`Tesouro`/`For, Des, Con`/`Defesa N,`), zero duplicação léxica `Nome Nome` e atributos/defesa/perícias/CD coerentes.
- `Actor:hazard`: `goal`, `effects`, `actions` obrigatórios e token 2MTT.
- `Item:arma`: `proposito` válido (vedado `"ataque-a-distancia"`), `empunhadura` válida (vedado `"uma-mao"`), `dano` ou `rolls[]` presente em armas standalone, `preco >= 0`, `espacos >= 0` e nome sem conjunção inicial.
- `Item:equipamento`: `tipo !== "arma"`, `preco >= 0`, `espacos >= 0` e `equipado === false` em itens embutidos de NPC e novos packs.
- `Item:consumivel`: `preco >= 0`, `qtd >= 1`, `espacos >= 0` e `rolls[]` canônicos (`curapv`, `curapm`, `perda`, `dano`, `formula`) inferidos via `inferDamageAndHealRolls()` quando o texto oficial descreve dano, cura, perda ou recuperação em dados.
- `Item:tesouro`: `preco >= 0`, `espacos >= 0` e descrição não vazia (`>= 10` chars).
- `Item:magia`: círculo 1–5, tipo/escola canônicos, zero `CD <n>`, `rolls[]` para dados de dano/perda, `onuse` íntegro e **Gate D30** (`system.aprimoramentos[]` sincronizado com `description.value` integral, cada efeito `onuse` com `description` preenchida e `aumenta: true` em aprimoramentos cumulativos).
- `Item:poder`: zero blob `"Habilidades de <Nome>"`, zero título truncado (`Se o`, `Quando o`, `Caso o`, `Prece de`, `Perde`, `Estágios`, `Fonte de`, `Aspecto de Aspecto`, `Elfa-do-gelo Elfa-do-gelo`, `Traço Especial (•`, `Pesadelo de`), `execucao` ativa para `custo > 0` em modo estrito, `ActiveEffects` em `Parceiro:` e `rolls[]` automáticos via `inferDamageAndHealRolls()` em poderes embutidos com fórmulas acionáveis de dano/cura/perda (excluindo `Parceiro:`, durações, invocações e reduções de dano).
- `Item:classe`: `pvInicial`/`pvPorNivel` (ou `pv`/`pm` canônicos do DataModel `tormenta20 1.5.015`) e `pericias` estruturadas.
- `Item:race`, `Item:comodo`, `Item:mobilia`: conformes aos Gates D10, D13, D16 e D22.

#### Scenario: Gate D29 bloqueia defeitos transversais em qualquer publicação
- **GIVEN** documentos sintéticos com `movement.walk: 9`, arma `uma-mao` / `ataque-a-distancia` / sem dano, `equipamento` com `tipo: "arma"`, `consumivel` com `qtd: 0`, `tesouro` com descrição vazia, `poder` blob/truncado e biografia com vazamento `Perícias Atletismo +9`
- **WHEN** `checkUniversalPackRules(docs)` executa
- **THEN** cada defeito é reportado explicitamente sem depender de allowlist por livro

#### Scenario: Expressão narrativa "combate corpo a corpo se..." não gera falso positivo
- **GIVEN** uma biografia narrativa legítima contendo `"no combate corpo a corpo se destaca"`
- **WHEN** `checkUniversalPackRules(docs)` avalia Gate D28
- **THEN** zero falso positivo é emitido

### Requirement: Auditoria Profunda Playwright para Todos os Subtipos e Hierarquia de Pastas
`scripts/lib/screen-audit.js` e `scripts/validate-foundry-playwright.js` SHALL amostrar itens embutidos `arma`, `equipamento`, `magia` e `poder` de cada ator amostrado, validar contratos de narrativa/schema diretamente no cliente Foundry vivo (vazamento estatístico na biografia renderizada, palavras duplicadas, `movement.walk.base`, `proposito`/`empunhadura`, `preco`/`espacos`, chaves válidas de `ActiveEffect` em `tracos.resistencias`) e verificar que nenhum pack de `compendios-para-t20` fique solto na raiz quando declarado em `module.json` `packFolders`.

#### Scenario: Contrato de narrativa e schema detecta regressões em tela
- **GIVEN** um NPC renderizado com `Perícias Atletismo +9` na biografia ou um `Item:equipamento` com `system.tipo: "arma"` ou `system.tracos.resistencias.magia`
- **WHEN** `evaluateUniversalLiveIntegrity()` executa em `screen-audit.js`
- **THEN** a amostra é reprovada com diagnóstico claro antes da promoção da publicação

### Requirement: Normalização Small-Caps Universal (`scripts/lib/smallcaps-normalizer.js`) e Gate D32
Qualquer PDF da Jambô Editora que codifique rótulos de statblock em fonte small-caps sem espaços (`Defesa66`, `PontosDe vIDa2.400`, `corPoa corPo`, `À DIstâncIa`, `for 0, Des 1` com travessão en-dash `–`) SHALL ser normalizado via `scripts/lib/smallcaps-normalizer.js` **antes** do parsing de statblocks, ataques ou habilidades — separando rótulos apenas diante de dígitos/sinais/maiúsculas iniciais para nunca quebrar palavras reais (`Vontade` ≠ `Von tade`, `Defesas` ≠ `Defesa s`). O **Gate D32** em `scripts/lib/d29-universal-schema-rules.js` e `scripts/audit-pdf-completeness.js` (`v7`) SHALL bloquear cabeçalhos corridos (`Lendas de Arton`, `Povo de Arton`) em `detalhes.movimento` e vazamentos residuais de small-caps em nomes, movimentos ou descrições.

#### Scenario: Normalização small-caps preserva palavras reais e recupera atributos com en-dash
- **GIVEN** uma string PDF contendo `"Defesa66, fort+22, Von tade, Vontade, PontosDe vIDa2.400 corPoa corPoMordida À DIstâncIaArco for 0, Des –1, con 1, Int 1, sab 1, car 4"`
- **WHEN** `normalizeSmallCaps()` processa a entrada
- **THEN** retorna `Defesa 66`, `Fort +22`, `Vontade`, `Pontos de Vida 2.400`, `Corpo a Corpo`, `À Distância` e `For 0, Des –1` sem corromper palavras existentes

#### Scenario: Gate D32 detecta cabeçalho corrido e small-caps residual
- **GIVEN** um NPC com `detalhes.movimento: "6m (4q) Povo de Arton"` e um poder embutido com `"InIcIatIva +10"`
- **WHEN** `checkUniversalPackRules(docs, { strict: true })` executa
- **THEN** ambos são reportados como erros `Gate D32`
