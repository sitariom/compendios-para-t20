# Digesto em lote: os 133 `EM_DIGESTAO` viraram catálogo

- **Data:** 2026-12-06
- **Releases:** v2.7.13 (fix de gate) → v2.7.14 (conteúdo)
- **Estado:** **0 `EM_DIGESTAO`**. **100 materiais `PUBLICADO`** (todos aprovados no gate de tela
  Foundry, execução `--all`), 881 diários verbatim em 68 materiais, 62 revistas classificadas como
  `SEM_CONTEUDO_T20`. Artefatos: 7.191 (1.396 criados pelo agente + 5.795 legado).

## O diagnóstico que decidiu o método

Antes de gerar qualquer coisa, medi o que existia de Tormenta20 nos 14.674 páginas extraídas
dos 133 materiais pendentes:

| Medida | Valor |
|---|---:|
| Materiais pendentes | 133 (112 Dragão Brasil + 17 T20 + 4 compatíveis) |
| Páginas extraídas | 14.674 |
| Páginas com marcador Tormenta20 | ~1.200 |
| Candidatos heurísticos do intake | 19.331 |

A heurística do intake **não é conteúdo**: a DB #112 (adaptação de *Stranger Things* para 3D&T)
"detectava" 4 magias — Invisibilidade, Possessão, Sonho, Desejo — que são nomes de feitiços citados
na matéria, não fichas T20. Converter os 19.331 candidatos em 19.331 artefatos seria fabricar
ficha, violando a regra do projeto (só entra o que a fonte diz).

## O que o `digest-runner` faz

`scripts/digest-runner.js` recorta **texto verbatim** do artigo Tormenta20 e grava `JournalEntry`:

1. **Gate de era por capítulo, não por material.** A mesma revista mistura 3D&T, D&D 3.5 e
   Tormenta20. A decisão é por **contagem de marcadores exclusivos** — legado assina
   `Classe de Armadura`/`Teste de Resistência`/`CA N`/`Fort +N`, Tormenta20 assina `Defesa N`/
   `PV N, PM N`. Contagem, e não presença: um prefácio que cita "3D&T" não derruba um livro inteiro.
2. **Era do material decide a régua.** Livro de Tormenta20 aceita capítulo de lore sem ficha;
   revista de sistema misturado só aceita capítulo com assinatura T20.
3. **Expediente e publicidade fora.** Créditos, sumário, "assine" e anúncio não viram diário.
4. **Rodapé `Fonte:`** em cada página, com material e faixa de páginas.
5. **Sem invenção**: nenhum ator, item ou magia é criado a partir de texto que não parseia como
   ficha. O que sobra fica registrado em `digest-report.json` com o motivo do descarte.

## Resultado da onda

- 68 materiais com conteúdo → **881 diários / 6.307 páginas** (~20 MB de texto).
- 62 materiais sem nenhum artigo T20 → **`SEM_CONTEUDO_T20`** (estado terminal; antes ficavam
  eternamente em `EM_DIGESTAO`).
- Loop micro: **917 artefatos validados, 0 bloqueados, 0 escalonados**.
- Gate de tela: **100/100 materiais APROVADO**, 0 reprovação (amostragem por tipo, `--por-tipo 2`).

## Três defeitos de catálogo encontrados no caminho

1. **Status agregado só promovia `CRIADO_AGENTE`.** A Torre dos Pesadelos foi aprovada na tela e
   ficou presa em `DESATUALIZADO` porque nasceu como `FONTE_DESCOBERTA`. Agora promove qualquer
   material com artefato criado pelo agente.
2. **`catalogo-init` perdia o vínculo pack → material** quando o pack não seguia
   `<id do material>-` (caso `pub-torre-pesadelos-*`): os 7 artefatos da Torre caíam em
   `LEGADO-RAIZ`. Resolvido com `PACK_PREFIX_ALIASES` (prefixo mais longo primeiro) e com a
   preservação de material já marcado `CRIADO_AGENTE`.
3. **Material com digesto concluído continuava `EM_DIGESTAO`**, porque o init preservava o status
   anterior. Agora `digest-report.json` é a prova de processamento e move o material para
   `PROCESSADO_VALIDACAO_PENDENTE` (ou `SEM_CONTEUDO_T20` quando não há artigo T20).

**Learned:** para acervo de revista, o artefato confiável é o **texto com lastro**, não a ficha
inferida. O gate de tela compara texto renderizado com o documento — o que passa é o que foi
transcrito; o que foi inventado reprova.

## Correção de gate (v2.7.15/2.7.16) — o erro que eu tinha introduzido

`Defesa` **não** é marcador exclusivo de Tormenta20: o Tormenta RPG (edição anterior) também usa
`Defesa` e `ND`. A prova forte passou a ser **mana** (`PM N` / `Pontos de Mana`), e publicação vinda
de `T20_valido` é Tormenta20 por definição do catálogo.

Consequência medida: 8 revistas da era Tormenta RPG (DB #176, #186, #189, #197, #203, #216, #219,
#224) voltaram para `SEM_CONTEUDO_T20` — estavam publicadas com conteúdo de outro sistema — e 5
publicações que o gate anterior descartava ganharam diários (Atlas de Arton, Guia de Deuses Menores,
Skyfall RPG, DB #227, DB #228).

## Incidente de pack (v2.7.15 → v2.7.16)

A limpeza de churn (`git ls-files --others packs/ | xargs rm -f`) rodou **antes** do commit e apagou
os `MANIFEST` recém-criados que o `CURRENT` referenciava: os 207 packs ficaram ilegíveis e o módulo
publicado não abria nenhum compêndio. Correção: reescrever todos os packs de digesto e verificar
abrindo cada LevelDB (207/207). **Regra nova:** churn de `packs/` é commitado (`git add -A`
primeiro); nunca se apagam arquivos não rastreados de pack antes do commit.

## Estado final

- **95 PUBLICADO**, 67 `SEM_CONTEUDO_T20`, 68 `LEGADO_MANUAL` — 230/230 em estado terminal.
- 7.260 artefatos (1.465 do agente + 5.795 legado); loop micro e gate de tela (--all) aprovados.
- Acervo legado medido em read-only (`scripts/audit-legado-loop.js`, `catalogo/legado-auditoria.json`):
  1.950 conformes, 3.845 com dívida de contrato (efeitos fora do BaseEffect, imagem/token legado,
  perícias incompletas). Dívida declarada, não silenciada.

## Camada mecânica (v2.7.17) — magias sim, atores ainda não

**Magias: feito.** `scripts/lib/spell-parser.js` lê o bloco de magia do texto extraído
(`Nome` / `Tipo círculo (Escola)` / `Execução: …; Alcance: …; …`) e só aceita o que confere com
`scripts/data/tormenta20-spells.json` em **nome + círculo + escola** — lastro canônico, não heurística.
`scripts/extract-runner.js` grava o item com os campos **verbatim** da fonte (o gate de tela compara
texto renderizado com o documento) e rodapé `Fonte:`.
Resultado: **154 magias** em `packs/livros/pub-livro-basico/pub-livro-base-magias`; 44 blocos
rejeitados com motivo (41 sem lastro canônico, 2 escola divergente, 1 círculo divergente).
Loop micro 202/202 (154 magias + 48 diários) e gate de tela APROVADO.

**Atores: medido, não publicado.** `scripts/lib/statblock-parser.js` fecha nome, tipo/tamanho,
Defesa, Fort/Ref/Von, PV, atributos, ND, deslocamento, tesouro, ataques e habilidades — mas o
rendimento real é baixo porque o texto do PDF sai em duas colunas e o nome da ameaça quase nunca
fica na linha imediatamente acima da linha de `Defesa`:

| Material | páginas com ficha | blocos fechados | casados com o acervo | valores conferem |
|---|---:|---:|---:|---:|
| Ameaças de Arton | 275 | 40 | 30 | 19 |
| Guia de NPCs | ~80 | 32 | 28 | 25 |
| Bestiário de Arton | 190 | 35 | 17 | 2 |

Duas saídas possíveis, ambas fora do que dá para fazer num passo só:
(a) parser com reconstrução de layout (ordenar as colunas pela posição do texto no PDF) — exige
reprocessar a extração com coordenadas, não só com texto corrido;
(b) migrar o acervo legado por livro (`LEGADO-AMEACAS-DE-ARTON` → `PUB-AMEACAS-DE-ARTON`, 485 atores
em Ameaças) — cobertura total, mas esses artefatos hoje reprovam o contrato (3.845 com dívida:
`EFFECT_NOT_BASE_MODEL`, token/imagem legado), então a migração vem depois de uma remediação.

**Tabelas e macros: não criados.** A extração não preserva a estrutura de linhas de tabela
(`faixa | resultado`) com confiança suficiente para montar `RollTable` sem inventar resultado; as
macros dos materiais já publicados foram escritas à mão (DB-0210…0233, RT20, Torre) e não há
padrão textual equivalente nas revistas antigas.
