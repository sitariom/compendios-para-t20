# Gate profundo em material de legado: quatro defeitos que só a tela mostra (DB-0233)

- **Data:** 2026-12-05
- **Change:** `openspec/changes/2026-12-05-gate-campos-rolagens-todos-tipos`
- **Release:** v2.7.6 → v2.7.8 (três passes: gate, termo de dano, contrato de tipo)
- **Resultado:** `DB-0233` 15 amostras, 12 aprovadas na primeira medição → 3 classes de defeito
  identificadas; duas de gate (falso negativo) e uma de conteúdo.

## O que foi medido

Gate profundo (`scripts/validate-foundry-playwright.js` + `scripts/lib/screen-audit.js`) rodando em
`DB-0233` — material de legado com `Actor:npc`, `Item:arma`, `Item:poder`, `Item:race`,
`JournalEntry:doc`, `RollTable:doc`. A *Torre dos Pesadelos* não exercita `arma` nem `race`, por isso
o material de legado entrou como prova dos subtipos.

## Defeitos do gate (falso negativo, corrigidos)

1. **Tabela em pack travado.** `resetResults()` e o update de `TableResult` são recusados
   (`You may not update documents in the locked compendium`). O flag `drawn` nunca persistia, então
   toda tabela publicada reprovava. A cobertura passou a ser medida pelo **resultado devolvido por
   `draw()`** e o sorteio visível passou a exigir **cartão de chat** (`flags.core.RollTable`) com o
   nome do resultado sorteado. Cópia no mundo só é usada como fallback — e a cópia pode vir **sem**
   resultados (visto em `Nomes Ubaneri`), por isso não é mais o caminho principal.
2. **Diálogo de uso de arma.** O sistema abre "Configuração de uso de arma: <item>" e a rolagem só
   conclui depois do clique. O gate estourava timeout de 9 s em `ataque arma:Pancada` de todo NPC.
   Agora um vigia detecta o modal, clica no botão de confirmação, registra `dialogo { titulo, botao }`
   no relatório e a rolagem conclui.
3. **`Item#roll` sem ator.** Item de pack não tem dono: o sistema avisa "Um item precisa pertencer a
   um personagem para ser usado" e então **quebra** (`Cannot read properties of null (reading
   'effects')`). O gate cria um ator temporário, embute uma cópia do item (com `equipado: true`),
   rola pelo caminho real e apaga o ator no `finally`.
4. **Campo não renderizado.** Input invisível/`type=hidden` virava divergência. Passou a contar em
   `ignorados`; a divergência grava `elemento { tag, tipo, visivel, desabilitado }` para separar
   "a ficha mostra outro valor" de "não há o que mostrar".

## Defeitos de conteúdo (corrigidos em `inject-db233.js`)

1. **`Nomes Ubaneri (1d100)` carregava 0 resultados.** A raiz `!tables!` gravava os objetos de
   resultado inline; o Foundry resolve a coleção embutida **pelos ids** listados na raiz. Agora a raiz
   guarda `results: [ids]` e os objetos ficam em `!tables.results!<tabela>.<resultado>`. Mesmo defeito
   já corrigido na Torre (v2.7.5) — a lição não tinha sido propagada para o injetor do legado.
2. **`Qareen Ubaneri` sem a descrição de atributos.** `atributosDinamicos.value` vazio fazia a ficha
   renderizar um input desabilitado e vazio, embora o texto existisse no documento. O pool passou a
   ser `['for','des','con','int','sab','car']`, como em `Feérico`.
3. **`Zipana` com `alcance: "none"`.** Fora do domínio (`short|medium|long`); clicar em "Usar
   Habilidade" no diálogo de arma quebrava com `Cannot read properties of null (reading 'options')` e
   `Unresolved StringTerm for requested for evaluation`. Virou `short` (corpo a corpo), mantendo as
   partes de rolagem de `luta`.
4. **Papel de NPC.** Atores regerados aplicam o mapa da v2.7.4 (`padrao` → `""`, `lacaio` →
   `lackey`); a ficha não cai mais em `solo`.
5. **Termo de dano `for` (v2.7.7).** `buildWeaponItem` gravava `["for","",""]` como segunda parte do
   dano. O `rollDamage` do sistema só troca o termo especial `padrao`; `for` solto vira
   `StringTerm` não resolvido, a rolagem vira `null` e `ItemT20.displayCard` estoura em
   `roll.options`. Agora `["padrao","",""]`.
6. **`tipo` da arma (v2.7.8).** O loop micro reprovava `MISSING_CANONICAL_FIELD: tipo`; a Zipana
   declara `marcial` e `proposito: "corpo-a-corpo"`. O contrato genérico de `Item` também exigia
   `tipo` de `race`/`classe` — 25/25 raças do acervo não têm o campo; o contrato do subtipo é o
   DataModel vivo do gate de tela.
7. **Cobertura de tabela determinística.** Sorteio aleatório deixou `Diouf` de fora em 272 draws
   (coletor de cupons). Resultados que faltam são sorteados **pelo id** (`draw({ results: [id] })`),
   o que prova que todo resultado é sorteável sem depender da sorte.

## Verificação

- `node --test scripts/test-screen-audit.js` → 12/12.
- `node --test scripts/test-db233-adaptacao.js` → 8/8.
- `node scripts/validate-db233-compliance.js` → **243 verificações, 0 erros** (o validador passou a
  resolver os resultados da tabela pelos subdocumentos, contrato novo da raiz).
- Varredura dos 141 packs (`readOnly`): **nenhum** outro pack com raiz de tabela inline — o defeito
  estava só em `db-0233-tabelas` e na Torre.

## Lições

- `readOnly: true` do `classic-level` **não** impede o churn: a varredura gerou `CURRENT`/`MANIFEST`
  novos em 9 packs. Limpar sempre com `git restore packs/` + remoção dos não rastreados, e conferir
  `CURRENT` → `MANIFEST`.
- O gate estava certo em reprovar; o **diagnóstico** é que estava incompleto. Primeiro entender o que
  a tela faz (diálogo, pack travado, item sem dono) antes de mexer no conteúdo.
- Conteúdo de legado (`DB-`) tem dívida real de domínio de campo (`alcance` com 8 valores diferentes
  em 155 armas). Não normalizar em massa sem o DataModel vivo como fonte.
