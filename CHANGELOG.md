# Changelog

## v2.7.37 — 2026-12-09

- **Gates de conformidade e fidelidade sem falso-verde (`scripts/validate-spec-conformance.js`)**:
  - `materialIdFromPackName` passa a resolver todos os 16 prefixos `pub-*` para seus IDs canônicos (`PUB-*`) em vez de mascará-los como `LEGADO-pub-*`.
  - Gate A (`checkItemClassification`) estendido para cobrir todos os packs `Item` não-legado em `packs/revistas/**` e `packs/livros/**`.
  - `readPack`, `audit.js` e `validate-threat-sheet-fidelity.js` passam a abrir LevelDB em cópia temporária (eliminando churn em `packs/`), e `norm()`/`findStatblock()` normalizam travessões (`–`/`−`) e cabeçalhos JdA (`Lacedon Lacerado`, `Gali-Gali`, `Nerites`, `Soldado`, `Pelotão`).
- **AVRL e scripts read-only**: `avrl-runner.js` respeita `flags.compendios.arte_pendente` e não muta silenciosamente `detalhes.resistencias`; `catalogo-intake.js --audit` e `vereditos.js --check` deixam de reescrever arquivos em modo verificação.
- **Taxonomia, atores, itens e DB-0222**:
  - `rodar-atores.js` corrigido na gravação de `embeddedDocs` e no roteamento de `DB-*` para `packs/revistas/dragao-brasil/edicao-NNN/`.
  - `db-0181-ameacas`, `db-0197-ameacas` e `db-0203-ameacas` movidos para `packs/revistas/dragao-brasil/` e reconciliados em `module.json` e `catalogo/catalogo.json`.
  - Adicionado `Fonte:` a **95 itens** e **30 diários** sem citação de origem; **282 NPCs** enriquecidos com **492 itens embutidos** (`arma`, `poder`, `magia`, `equipamento`); **242** biografias de duas vozes registradas em `scripts/data/biografias-voz-e-reporte.json`.
  - Removidas cascas inválidas e populado `db-0222-ameacas` com **Cultista do Devorador** (p. 74) e **Anaconda** (p. 90).
- **Verificação final**: `validate:conformance` (**0 erros**), `validate-threat-sheet-fidelity.js` (**3.203 checagens | 0 erros**), `vereditos --check` (**182/182 completos, 0 pendentes**), `audit` (**0 erros**), `test:packs` (**4/4**), `openspec validate --all --strict` (**16/16**).

## v2.7.36 — 2026-12-08

- **Ficha de revista (Dragon Brasil) passa a ser recortada**: o título é diagramado em versalete no
  FIM do bloco de prosa anterior (`...grupo de mercenários. Soldado / Mercenário / ND 1`) e a linha
  de tipo abre o bloco da `Defesa` no formato `raça nível, tamanho` (`Humano 4, Médio`). Nenhuma das
  duas formas era reconhecida: a `Defesa` era achada e a ficha inteira descartada por falta de nome.
- **Título na página anterior** (Capitão Mercenário, ND 8: título no pé da p. 43, caixa na p. 44) e
  **corpo na página seguinte** (Javaporco Gigante: ataque e atributos no topo da página seguinte)
  agora são costurados — só para a primeira caixa da página, nunca para a caixa do vizinho.
- **`nome_valido()` único**: linha de prosa nunca mais vira nome de ator (`ainda não foi
  corroborada.`), rótulo de sistema (`Tormenta20 ND 7`) é recusado e `ND18` é ruído.
- **Completude exige os seis atributos na mesma linha** — `For 2, Des 2` dentro de prosa alheia
  fazia ficha truncada passar por completa.
- Atores `CRIADO` **86 → 90** (15 fichas novas: 7 mercenários de DB-0157, 3 de DB-0183, Galadriel,
  4 de DB-0205); atores pendentes **18 → 14**. Materiais completos **154 → 158**, pendentes **24**.
  Packs **377 → 381**. Suíte **160/160**, `test:packs` 4/4, audit **261**.

## v2.7.35 — 2026-12-08

- **19 itens mágicos de Deuses de Arton**: a caixa imprime nome, divindade, descrição e fecha com
  `Acessório maior, preço T$ 37.000.` — o extrator de prosa exigia `Categoria, T$ N` e recusava os 35
  fechamentos do livro. `itensDeCatalogoMagico()` valida o nome por duas condições impressas: linha
  curta sem ponto final e a linha seguinte sendo uma palavra só (a divindade).
- **Arma mágica sem dano impresso não vira `arma`** — viraria `1d8` inventado; entra como
  `equipamento` com categoria e divindade na descrição. `Acessório menor/médio/maior` → `acessorio`.
- Itens `CRIADO` **27 → 28**, pendentes **8 → 7**. Materiais completos **153 → 154**, pendentes **28**
  (atores 18, itens 7, tabelas 3). Packs **376 → 377**. Suíte **160/160**, `test:packs` 4/4,
  audit **261**.

## v2.7.34 — 2026-12-08

- **Três diagramações de tabela que o extrator não lia**: lista corrida
  (`Role 1d6: 1) …; 2) …`), segundo marcador de rolagem na mesma página
  (`Role 1d8 … , role 1d6.`) e número solto no meio da sequência (rodapé `20)`). Tabelas `CRIADO`
  **41 → 48**, pendentes **10 → 3**.
- **Entrada de uma palavra** (`1. Sangue`) deixou de derrubar a tabela; **rótulo de campo** com
  espaçamento largo (`Objetivo  Exterminar…`) encerra a última entrada em vez de ser engolido.
- **Nome de tabela** quebrado em duas linhas é remontado (`PRÉDIO OCUPADO POR CRIATURAS`); `VD 180` e
  título terminando em número são recusados; junção de páginas deduplica tabela remontada.
- Materiais completos **149 → 153**, pendentes **29** (atores 18, itens 8, tabelas 3).
  Packs **369 → 376**. Suíte **158/158**, `test:packs` 4/4, audit **261**.

## v2.7.33 — 2026-12-08

- **Ficha de arma em uma linha**: a coluna de equipamento imprime
  `ATIGILI (ARMA exóTICA). … ARMA exóTICA De uMA MÃO • T$ 150 • DAnO 1D8 • CRíTICO 19/x2 • 3kG • CORTe`
  e o detector exigia a palavra `Preço`. `itensDeFichaEmLinha()` extrai nome, preço, dano, crítico,
  tipo de dano e descrição verbatim, só para `ARMA`.
- **2 itens**: `ATIGILI` (DB-0184 p. 20, T$ 150, 19/x2 corte) e `AT'mokheT` (DB-0183 p. 49, T$ 180,
  19/x3 corte). Itens `CRIADO` **25 → 27**, pendentes **10 → 8**.
- **Forma manda, não a origem**: item de prosa com `Dano` é arma (`buildWeaponItem`), o resto vai por
  `buildItem` — antes a arma virava `type: poder` sem dano.
- Materiais completos **148 → 149**, pendentes **33** (atores 18, itens 8, tabelas 10).
  Packs **367 → 369**. Suíte **154/154**, `test:packs` 4/4, audit **261**.

## v2.7.32 — 2026-12-08

- **Nome da ficha com ND na mesma linha**: a caixa de revista imprime `Varu Amaldiçoada    ND 7` e o
  extrator rejeitava qualquer candidato a nome que contivesse `ND` — o nome virava a prosa de cima
  ("Lágrimas de luto do Lauss"). `nome_sem_nd()` separa o rótulo antes de validar; o ND continua
  vindo do bloco.
- **+2 atores** (Sanguinárias, Varu Amaldiçoada) e DB-0187 p. 88 aceita "Decúria de Legionários
  Inexperientes". Atores `CRIADO` **84 → 86**, pendentes **20 → 18**.
- Materiais completos **146 → 148**, pendentes **34** (atores 18, itens 10, tabelas 10).
  Packs **365 → 367**. Suíte **152/152**, `test:packs` 4/4, audit **261**.

## v2.7.31 — 2026-12-08

- **23 atores novos em 11 materiais** (Dragon Brasil 184, 199, 200, 204, 206, 207, 212, 221, 222, 223
  e Bestiário do Folclore — 9 só no DB-0207). Atores `CRIADO` **73 → 84**.
- **`For` e `Fort` são a mesma linha de resistência**: o Bestiário do Folclore abrevia a resistência
  como `For` e o parser exigia `Fort` — as 6 fichas do livro eram recusadas por uma letra.
- **Atributo negativo com travessão**: a Dragon Brasil imprime `Int –4` (U+2013) e `numero()` devolvia
  `0`. O glifo passou a ser aceito **e convertido** — aceitar sem converter gravaria atributo errado.
- **ND recomposto na ficha**: em livro que imprime o ND no fim, o recorte não o traz no texto e o
  parser recusava o bloco.
- Materiais completos **137 → 146**, pendentes **36** (atores 20, itens 10, tabelas 10).
  Packs **354 → 365**. Suíte **152/152**, `test:packs` 4/4, audit **261** (packs novos limpos).

## v2.7.30 — 2026-12-08

- **Varredura de itens no escopo inteiro (178 materiais)**: 28 com item na fonte, 150 sem. A prova de
  ausência passou a cobrir o escopo todo, não só os pendentes — material declarado `AUSENTE_NA_FONTE`
  não volta a `PENDENTE` na rodada seguinte. Itens pendentes **77 → 10**.
- **Classificador corrigido no PDF**: `TABELA_PRECOS` (três valores em TO) aprovava página sem item
  (DB-0174 p. 24, “Recompensa pequena (em torno de T$3.000)” é prêmio). Agora a página precisa de
  vocabulário de categoria (`Equipamento de aventura, T$ 300, 0,5 espaço.`) ou cabeçalho de coluna
  `Preço` + `Dano`/`Proteção`.
- **15 itens de Uma Visita a Vectora** autorados a partir de prosa de loja
  (`scripts/extrair-itens-prosa.js` + `autorar-itens.js --itens`): catalisador vira `esoterico`,
  acessório vira `acessorio`, serviço entra como `equipamento` — nenhuma defesa ou dano inventado.
  Pack novo `pub-vis-vectora-equipamentos`.
- Materiais completos **101 → 137**, pendentes **81 → 45** (atores 31, itens 10, tabelas 10).
  Packs **353 → 354**. Suíte **149/149**, `test:packs` 4/4.

## v2.7.29 — 2026-12-08

- **238 atores autorados a partir da ficha impressa** (Ameaças de Arton 43, Bestiário 36, Guerra
  Artoniana 31, Deuses 28, Duelo 24, Guia de NPCs 24, Fim dos Tempos 2 13, Coração de Rubi 10,
  Valkária 8, Fúlgor 6, Vectora 5, Livro Básico 4, Só Aventuras 4, FDT1 3, Livro das Buscas 2):
  ND, Defesa, PV, atributos, ataques, deslocamento, sentidos, tesouro e `Fonte:` com a página.
- **`extract-statblocks.py` com ordem de leitura em colunas**: a linha de atributos pode estar na
  coluna ao lado, acima da `Defesa` da criatura seguinte (Ameaças p. 22). A busca passou a ser
  "primeiro bloco de atributos depois desta `Defesa` e antes da próxima". Fichas completas:
  Ameaças 182 → 264 de 320; Bestiário 132/152; Duelo 97/130; Guerra 81/93; Deuses 48/71.
- **Sem arte específica não vira arte errada**: ator sem correspondência 2MTT fica com placeholder
  neutro e `flags.compendios.arte_pendente`; habilidades impressas ficam registradas em
  `flags.compendios.habilidades_impressas` em vez de virarem efeito sem contrato.
- Atores `CRIADO` 47 → 73; pendentes 54 → 31; packs **327 → 353**. Suíte **130/130**, audit **245**.

## v2.7.28 — 2026-12-08

- **121 itens autorados com prova de geometria**: Livro Básico 47, Ghanor RPG 45, Ameaças de Arton 17
  e Skyfall 12. `scripts/rodar-itens.js` (`npm run rodar:itens`) acha as páginas de tabela de
  equipamento, extrai por coordenada e aceita só linha com preço **e** dano/proteção.
- **Aliases de pack derivados do catálogo**: `PUB-LIVRO-BASICO` grava em `pub-livro-base-*` e
  `PUB-AMEACAS-DE-ARTON` em `pub-ameacas-art-*`; sem o alias o documento existia e o veredito não
  enxergava. Itens `CRIADO` 20 → 24.
- **`extract-statblocks.py` aceita U+2212**: o PDF imprime `−1`, e a regex exigia `[+-]?`; 453 fichas
  eram recusadas por "atributos". Medido: Ameaças 154 → 182, Bestiário 57 → 68, Duelo 43 → 48,
  Guia de NPCs 17 → 20, Deuses 9 → 14 completas.
- Packs: **321 → 327**. Suíte: **125/125**.

## v2.7.27 — 2026-12-08

- **5 tabelas de rolagem recuperadas** com prova: `vereditos` passou a usar a varredura dirigida
  (`catalogo/varrer-tabelas.json`) como evidência e o extrator ganhou remontagem de tabela partida
  na virada de página. Tabelas `CRIADO` 36 → **40**; pendentes 54 → **11**.
- `scripts/varrer-tabelas.js` (`npm run varrer:tabelas`): 88 materiais, 312 páginas marcadas
  classificadas em `PROSA` (284), `LISTA_PARCIAL` (10), `LISTA_QUEBRADA` (11) e `TABELA` (7), com o
  trecho verbatim de cada página como prova.
- **AUSENTE_NA_FONTE para prosa sem lista** (decisão do dono): material cujas páginas são todas
  prosa não tem tabela impressa — a ausência fica provada em vez de pendente. Materiais com lista
  parcial continuam pendentes e são remontados por junção de páginas.
- Des-hifenização de fim de linha (`sau- dável` → `saudável`) na transcrição das entradas.
- Packs: **316 → 321**. Suíte: **119/119**.

## v2.7.26 — 2026-12-08

- **RT20 #5–#20 promovidas a `PUBLICADO`**: as 16 edições que ficavam em
  `PROCESSADO_VALIDACAO_PENDENTE` fecharam o micro-loop com `auditoria_cega = CONCLUIDA`.
  A promoção travava em `BLIND_AUDIT_NO_PDF_EXTRACT` (faltava `extracao.json` com páginas) e em
  arte de ator; as duas causas foram fechadas com prova.
- **Dívida de arte declarada**: ator sem arte 2-Minute Tabletop específica no acervo passa a
  declarar `flags.compendios.arte_pendente`; o micro-loop trata `ACTOR_PLACEHOLDER_IMG` e
  `ACTOR_NON_2MTT_TOKEN` como aviso `ARTE_PENDENTE_DECLARADA`. 1.823 de 2.134 atores com a marca,
  0 atores com menos de 34 perícias.
- **RT20-001…004 em `VALIDADO`** com auditoria cega concluída: só falta o gate de tela, que roda
  no mundo depois deste update.
- `scripts/icon-resolver.js` só aceita destino verificado no mapa de reparo (o mapa apontava para
  `.webp` que não existem na instalação local); 16 ícones de RT20-026 corrigidos.
- `scripts/lib/packs.js` falha alto quando pack declarado não tem LevelDB no disco: abrir caminho
  inexistente **cria** um pack vazio órfão.
- Suíte: **111/111** (`node --test scripts/test-*.js`), `test:packs` 4/4, `npm run audit` 245.

## v2.7.25 — 2026-12-08

- **1.364 ícones quebrados reparados** em 146 packs (atores e itens): `icons/svg/*` do core não
  existem no Foundry 13 e o gate de tela reprovava com `<img>` 404. A troca usa só o mapa de
  remediação do `icon-resolver` e exige caminho verificado; 1 documento sem mapa ficou intocado.
- `npm run audit`: **347 → 245** erros. Gate de tela: RT20-015/016/018/020 reprovavam por ícone.
- `scripts/reparar-icones.js` (`npm run icones:reparar`) com `--material`, `--limite` e 4 testes.

## v2.7.24 — 2026-12-07

- **Rodapé `Fonte:` nos 170 atores que declaram página de origem**: herança do Duelo de Dragões
  tinha `flags.compendios.pagina_origem` e as duas citações canônicas, mas sem o rodapé exigido
  pelo contrato e pelo gate de tela. O rodapé é montado com a página que o próprio documento
  declara — ator sem página (1.803) segue intocado, sem invenção.
- `scripts/completar-fonte-atores.js` (`npm run fonte:atores`) com `--material` e
  `--todos-pendentes`; 3 testes novos.
- **Release anterior (v2.7.23)** entregou 51 itens de Heróis de Arton, 5 tabelas novas e a
  árvore com 316 packs declarados; o mundo de teste já roda 316 packs ativos.

## v2.7.23 — 2026-12-07

- **51 itens autorados em Heróis de Arton**: extrator de item por geometria da tabela
  (`extract-geometria.py` + `extrair-itens.js`) e autoria canônica (`autorar-itens.js`).
  38 armas + 13 equipamentos, cada um com `Fonte:` e página. Itens `CRIADO` 19 → 20.
- **5 tabelas novas** em 4 materiais (DB-0174 p. 26, DB-0212 p. 79, Bestiário de Arton p. 149
  e 161, Fim dos Tempos 1 p. 107): o extrator passou a aceitar entrada `1 – texto` e a
  procurar a entrada 1 depois da instrução de rolagem. Tabelas `CRIADO` 32 → 36.
- **Validador por material**: `validate:db229` e `validate:db230` leem o pack do material
  (`scripts/lib/packs.js`) — 0 erros onde havia 20 e um crash.
- **Duplicata por `_id` entre packs** removida na edição 26 e injetor corrigido (roteia item
  por tipo, não repovoa packs legados).
- **Coerência `packs/` × `module.json`** virou teste (`test:packs`): 316 declarados, 316 no
  disco. Fila medida por material em `catalogo/fila-medida.md`.

## v2.7.22 — 2026-12-07

- **Título de diário não é linha de ficha**: o heurístico de capítulo passou a recusar
  "INICIATIVA", "DEFESA", "PONTOS DE VIDA/MANA", "DESLOCAMENTO", "TESOURO", "PERÍCIAS",
  "CORPO A CORPO", "EQUIPAMENTO" e "ATAQUE". Antes, revista saía com diário chamado
  "PONTOS DE VIDA 280 — Duelo de Dragões — Edição 11".
- **Reparo do catálogo RT20-001..020**: o `catalogo-init` apagava material sem digesto e
  mandava 39 atores para `LEGADO-RAIZ`. `scripts/reparar-materiais-rt20.js` refaz o vínculo
  pelo pack declarado, e o init passou a preservar `LEGADO_REORGANIZADO`.
- **28 materiais RT20** no catálogo com 20 packs de atores e 15 de diários; 50 diários com
  nome limpo e reindexados.


## v2.7.21 — 2026-12-07

- **Digesto das 20 edições da Revista Tormenta 20**: extração com ordem de leitura e digesto
  verbatim geraram **50 diários** em 15 packs `rt20-00N-diarios`. As edições 1–4 e 15 ficam sem
  digesto porque a era do material é INDEFINIDO e nenhum capítulo assina Tormenta20 — o gate foi
  preservado, nada foi forçado.
- **Caminho de pack**: `digest-runner` passou a incluir a campanha no path
  (`revista-tormenta-20/duelo-de-dragoes/edicao-N/...`), igual ao layout das edições 21+.


## v2.7.20 — 2026-12-07

- **Duelo de Dragões organizado por edição**: 179 atores que estavam todos na pasta
  "Duelo de Dragões" do pack `Ameacas_T20` foram distribuídos para 20 packs
  `rt20-00N-ameacas`, um por edição da Revista Tormenta 20, com material `RT20-001..020`
  no catálogo.
- **Critério**: a edição vem da página do PDF em que o nome do ator aparece com "Pontos de
  Vida" e o PV impresso bate com o do ator. Dragão reimpresso fica na primeira aparição e
  guarda todas as edições em `flags.compendios.edicoes_duelo`.
- **12 atores** ficaram na origem por não terem edição comprovada (nome só em prosa).


## v2.7.19 — 2026-12-07

- **Auditoria de fidelidade de fichas**: `scripts/audit-fichas-lote.js` cruzou 523 fichas
  recortadas de 11 PDFs com os atores já existentes (valor lido do pack por `_id`, nunca por
  nome) — 389 casadas, PV 99%, Defesa 92%, ND 90%.
- **Defesa corrigida em 30 atores legado**: divergência sempre para baixo (delta +1 a +9, moda
  +2) por ator importado sem bônus de armadura/escudo. Ajuste em
  `system.attributes.defesa.outros` + `value`, com página e valor impresso como prova.
- **Limites declarados**: 29 casos ficaram fora por nome duplicado na publicação ou delta
  acima de 10; 53 divergências seguem em `catalogo/relatorios/fichas-legado-auditoria.md`
  para revisão manual (a maioria em ND).


## v2.7.18 — 2026-12-06

- **Reextração com ordem de leitura**: 31 materiais regerados por `scripts/extract-layout.py`
  (bandas + colunas a partir das caixas do PyMuPDF). O diário passa a sair em parágrafo inteiro,
  não em frase cortada pela coluna.
- **988 diários** regravados; 1.142 artefatos revalidados no loop micro (0 bloqueados) e as 154
  magias do Livro Básico reconferidas contra o índice canônico com o texto novo.
- **Higiene**: pack de autoria manual (`inject-*`) continua intocado; material que perde todo o
  conteúdo tem pack removido e sai do `module.json`.


## v2.7.17 — 2026-12-06

- **Itens (magias) a partir do PDF**: `scripts/lib/spell-parser.js` lê o bloco de magia do texto
  extraído e só aceita o que confere com o índice canônico do sistema em **nome, círculo e escola**.
  `scripts/extract-runner.js` grava o item com os campos verbatim da fonte e o rodapé `Fonte:`.
- **Livro Básico**: 154 magias criadas em `pub-livro-base-magias`; 44 blocos rejeitados com motivo
  em `extract-report.json` (sem lastro canônico, escola ou círculo divergente).
- `scripts/lib/statblock-parser.js`: parser de ficha de ameaça medido (nome, tipo/tamanho, Defesa,
  Fort/Ref/Von, PV, atributos, ND, habilidades) — ainda sem publicação, ver relatório.


## v2.7.16 — 2026-12-06

- **Packs regenerados**: a limpeza de churn da v2.7.15 apagou MANIFESTs que o `CURRENT` referenciava
  e o módulo publicado não abria nenhum pack. Todos os packs de digesto foram reescritos do zero e
  os 207 packs do módulo foram verificados abrindo cada LevelDB.
- **Regra de higiene corrigida**: o churn de `packs/` é commitado (`git add -A` primeiro); nunca se
  apagam arquivos não rastreados de pack antes do commit.


## v2.7.15 — 2026-12-06

- **Gate de era corrigido**: `Defesa` e `ND` NÃO são exclusivos de Tormenta20 — o Tormenta RPG
  também usa os dois. A prova forte passou a ser mana (`PM N`/`Pontos de Mana`), com prior de
  catálogo para as publicações de `T20_valido`.
- **Reconferência da onda**: 986 artefatos revalidados no loop micro, 0 bloqueados. 8 revistas da
  era Tormenta RPG voltaram para `SEM_CONTEUDO_T20`; 5 publicações que o gate anterior comia
  ganharam diários (Atlas de Arton, Guia de Deuses Menores, Skyfall, DB #227, DB #228).
- **Digesto idempotente**: reexecutar limpa e reescreve o pack do material; material que perde
  todo o conteúdo tem pack removido e sai do `module.json`. Pack de autoria manual
  (`inject-*`) nunca é tocado.


## v2.7.14 — 2026-12-06

- **Digesto em lote**: `scripts/digest-runner.js` transforma material `EM_DIGESTAO` em
  compêndio — `JournalEntry` verbatim por capítulo Tormenta20, com rodapé `Fonte:` e gate de era
  por capítulo (a mesma revista mistura 3D&T, D&D 3.5 e Tormenta20).
- **881 diários novos** em 68 materiais; 62 revistas de outro sistema ficam em
  `SEM_CONTEUDO_T20` (estado terminal, sem invenção de conteúdo).
- **Catálogo**: `catalogo-init` reconhece material com `digest-report.json`, liga pack→material
  por prefixo com alias (`PACK_PREFIX_ALIASES`) e não perde mais os artefatos da Torre dos
  Pesadelos nem de material criado por script de injeção.
- **Loop micro**: status agregado promove material `FONTE_DESCOBERTA` (antes só `CRIADO_AGENTE`),
  o que destravava a Torre em `DESATUALIZADO` mesmo aprovada na tela.


## v2.7.13 — 2026-12-05

- **Fórmula inválida em consumível**: `Bomba de Tinta` tinha a frase "Reflexos CD Destreza evita
  condição lento" como fórmula de rolagem e o parser do Foundry explodia
  (`Expected … but "C" found`). `fix-legacy-fields` passa a limpar a parte e preservar o texto em
  `chatFlavor` — 4 itens corrigidos.
- **Cartão de tabela**: a comparação agora decodifica entidades HTML (`&lt;strong&gt;`) e aceita o
  começo do nome do resultado, que no cartão vem prefixado pela faixa (`3-4) Fenda no Chão`).


## v2.7.12 — 2026-12-05

- **Armas embutidas em atores** também passam pelo contrato de dano: `fix-legacy-fields` agora varre
  `!actors.items!` (antes só `!items!`), o que corrigiu **11 armas de NPC** — a Alabarda do Soldado
  quebrava o cartão em `reading 'options'`.
- **Sorteio forçado em pack travado**: `draw({ results: [id] })` falha com `reading 'replacement'`
  no compêndio; quando sobra resultado não coberto, o gate cria uma cópia no mundo, força lá e apaga.


## v2.7.11 — 2026-12-05

Dois defeitos reais encontrados ao rodar o gate em lote nos 27 materiais prontos:

- **Diálogo de arma de rolagem anterior**: o vigia do gate clicava no modal **residual** da rolagem
  anterior (animação), deixando o modal novo aberto e estourando 15 s em `Garras`/`Chifres`. Agora
  só vale modal que **aparece depois** do início da rolagem.
- **Rodapé `Fonte:` ausente**: 88 atores de 7 materiais (DB-0226…DB-0232, RT20-025…032) tinham
  biografia sem rodapé. Novo `scripts/fix-biografia-fonte.js` acrescenta
  `<p><em>Fonte: <material>, p. <páginas>.</em></p>` usando o **mapa PDF** de cada material
  (`mapa_pdf_artefatos.json`), sem tocar no resto do texto.


## v2.7.10 — 2026-12-05

O loop do catálogo destravou: **433/433 artefatos validados, 0 bloqueados** no gate DataModel v13+v14.

### Contrato por subtipo, não genérico

- `validate-foundry-playwright.js --dump-schema` captura o **schema do DataModel vivo**
  (`CONFIG.*.dataModels[tipo].schema.fields`) para `scripts/data/schema-t20.json`: 5 subtipos de
  `Actor`, 10 de `Item`, com os campos reais de cada um (Tormenta20 1.5.015 / Foundry 13.351).
- `camposAusentes` passa a exigir o contrato **do subtipo**. A lista genérica de `Item` era a união
  de todos os tipos: cobrava `peso`/`preco`/`qtd` de 1.898 poderes e `tipo` de 25 raças — 2.785
  falsos positivos.
- Ausência de campo que o DataModel preenche por default vira **aviso de completude**, não bloqueio
  (`--strict-campos` mantém o comportamento antigo). Quem prova preenchimento é o gate de tela.

### Runner sem churn e sem travar no OneDrive

- Cada pack é **copiado para temporário** e aberto **uma vez** (cache) — antes abria o LevelDB do
  repositório por artefato, gerava churn em 141 packs e falhava na compactação
  (`RenameFile CURRENT: Acesso negado` no Windows/OneDrive).


## v2.7.9 — 2026-12-05

Dívida de campos do legado **medida e zerada** nos 141 packs publicados (2.848 itens, 2.276
atores), com dois scripts novos:

- `scripts/audit-legacy-fields.js` — diagnóstico read-only (copia o pack para temporário, sem
  churn): termo solto no dano, role fora de domínio, raiz de tabela com objetos, raça sem pool.
- `scripts/fix-legacy-fields.js` — correção em lote com dry-run por padrão.

Corrigidos **155 documentos**:

| Defeito | Antes | Depois |
|---|---|---|
| Dano com atributo solto (`for`/`des`) | 66 | 0 |
| `detalhes.role` fora de `''|solo|lackey|special` | 85 | 0 |
| Raça com `atributosDinamicos.value` vazio | 5 | 1 (Jotunn, intencional) |

- Dano: a parte vira `padrao` (o `rollDamage` troca por `@for`/`@des`).
- Role: `padrao`→`''`, `lacaio`→`lackey`, `especial`→`special`; valores de outro sistema
  (`striker`, `boss`, `bando`, `monstro`, `morto-vivo`, `humanoide`, `espirito`) viram `''` e o
  original fica em `flags.auditoriaRole.original` — nada se perde.
- Raças: Naidora e Kender recebem os seis atributos; Vampiro todos menos Constituição; Danim todos
  menos Força. Jotunn fica sem pool porque a descrição não define escolha de atributos (só a
  variante Fogo/Gelo/Rocha).


## v2.7.8 — 2026-12-05

O loop de auditoria (`catalogo-runner --blind-audit`) reprovava a Zipana por `MISSING_CANONICAL_FIELD:
tipo` — a arma não declarava a categoria, campo que a ficha mostra como seletor.

- `buildWeaponItem` aceita `tipo` e `proposito` (opcionais, para não alterar o que já é gerado).
- Zipana passa a `tipo: "marcial"` (a fonte diz "Arma Marcial Leve") e `proposito: "corpo-a-corpo"`.
- `camposAusentes` deixa de exigir `tipo` de `race`/`classe`: o contrato genérico de `Item` lista
  campos de todos os subtipos e 25/25 raças do acervo não têm esse campo — o contrato do subtipo é o
  DataModel vivo, conferido no gate de tela.
- Loop micro em `DB-0233`: **14/14 validados, 0 bloqueados**.


## v2.7.7 — 2026-12-05

O cartão da **Zipana** ainda quebrava depois das correções da v2.7.6. A pilha do erro apontou
`ItemT20.displayCard` (linha 7315 do sistema): `roll.options` era `null` porque
`rollDamage` não resolveu um termo da fórmula.

**Causa raiz:** `buildWeaponItem` gravava a **segunda parte do dano** como `["for","",""]`. O
`rollDamage` do Tormenta20 só substitui o termo especial `padrao` (por `@for`/`@des`, conforme
`proposito` e acuidade); um `for` solto vira `StringTerm` não resolvido → `Unresolved StringTerm`,
rolagem `null` e exceção no cartão.

- `scripts/create-entry.js`: partes do dano passam a `[[dano, tipoDano, ""], ["padrao", "", ""]]`.
- `DB-0233`/Zipana regerada com o contrato novo.
- Dívida aberta: **64 armas** de `src/packs/Itens_T20` ainda usam atributo solto no dano e falham
  no mesmo caminho quando roladas em cena.


## v2.7.6 — 2026-12-05

O gate profundo passou a rodar em material de legado (`DB-0233`) e encontrou quatro defeitos que
só aparecem na tela. Nenhum deles era detectável pelo caminho raso.

### Gate de tela

- **Tabela em pack travado**: `resetResults()`/update de `TableResult` são recusados
  (`locked compendium`), então o flag `drawn` nunca persistia e o gate reprovava tabela correta.
  A cobertura agora é medida pelo **resultado que cada `draw()` devolve**, com um sorteio visível
  que exige **cartão de chat** contendo o resultado sorteado. Cópia no mundo ficou só como fallback.
- **Diálogo de uso de arma**: o sistema abre "Configuração de uso de arma" antes de rolar. O gate
  confirma o modal (como um usuário faria), registra o diálogo no relatório e não estoura mais
  timeout de 9 s.
- **Item de pack sem ator**: `Item#roll` do sistema exige dono e quebrava
  (`Cannot read properties of null (reading 'effects')`). O gate cria um **ator temporário**, embute
  uma cópia do item, rola pelo caminho real e apaga o ator.
- **Campo não renderizado**: input invisível/oculto deixa de virar divergência (conta em
  `ignorados`); a divergência passa a gravar `elemento { tag, tipo, visivel, desabilitado }`.

### Conteúdo corrigido

- `DB-0233` **Nomes Ubaneri (1d100)**: o documento raiz guardava os resultados inline e o Foundry
  carregava **0 resultados**. A raiz agora lista **ids** e os 34 resultados ficam nas chaves
  embutidas — mesmo defeito já corrigido na *Torre dos Pesadelos*.
- `DB-0233` **Qareen Ubaneri**: `atributosDinamicos.value` vazio deixava a ficha sem a descrição
  "+1 em Dois Atributos Diferentes". O pool de atributos passou a ser preenchido, como nas demais
  raças do acervo.
- `DB-0233` **Zipana**: `alcance: "none"` está fora do domínio do campo e quebrava o diálogo de uso
  da arma; virou `short` (corpo a corpo), mantendo as partes de rolagem de `luta`.
- **Papel de NPC**: os atores de `DB-0233` foram regerados e agora gravam `""`/`lackey` (o mapa
  `padrao`→sem papel, `lacaio`→`lackey` corrigido na v2.7.4).

## v2.7.5 — 2026-12-05

- `PUB-TORMENTA-20-JDA-TORRE-DOS-PESADELOS`: a tabela *Eventos do Pesadelo (1d4)* tinha resultados
  inline na raiz e carregava 0 resultados no Foundry; a raiz passou a referenciar os ids e o gate
  profundo ficou **9/9**.

## v2.7.4 — 2026-12-05

Gate de tela **profundo**: passa a conferir valor por valor, rolar tudo o que rola, executar macro e
percorrer todas as páginas — e a amostragem cobre **todos** os tipos de criação.

### Auditoria profunda (novo `scripts/lib/screen-audit.js`)

- **Campos**: contrato lido do **DataModel vivo** do sistema (`CONFIG.Item/Actor.dataModels[tipo]`),
  com `scripts/data/campos-canonicos.json` como fallback. Campo ausente reprova; campo vazio é
  reportado.
- **Valores na tela × no documento**: percorre **todas as abas**, coleta `[name^="system."]` e
  compara campo a campo. Divergência reprova e o relatório guarda o valor do documento, o valor
  renderizado e as opções do `select`.
- **Rolagens**: Iniciativa + **cada arma** + **cada poder com `rolls`** + **cada magia** de um ator;
  `roll()` de item rolável; `draw()` até cobrir **todos** os resultados da tabela. Cartão de chat
  obrigatório, e os cartões do teste são apagados ao final.
- **Efeitos**: alterna **todos** os `ActiveEffect` (ida e volta).
- **Diário**: percorre **todas** as páginas.
- **Macro**: **executa**, captura o diálogo e exige zero exceção.
- **Playlist**: passa a ser amostrada e conferida (`sounds` presentes e renderizados).
- **Cobertura**: 1 documento de cada `tipo:subtipo` do material, até 3 por tipo
  (`--por-tipo`); tipo presente no catálogo e ausente da amostra **reprova**.

### Defeito real encontrado e corrigido

`BUILD`: `papel` era gravado cru em `system.detalhes.role`, mas o seletor do sistema só conhece
`solo | lackey | special`. `padrao`/`lacaio` caíam no primeiro item da lista — a ficha mostrava
`solo` para um monstro padrão. Agora há mapa explícito (`padrao` → sem papel, `lacaio` → `lackey`,
`especial` → `special`), e o gate reprova valor fora do domínio.

### Compatibilidade

`--no-deep` mantém o caminho raso para depuração e o relatório grava `modo: "legacy"`; promoção a
`PUBLICADO` só acontece em modo profundo.

## v2.7.3 — 2026-12-05

Corrige a tabela de *Torre dos Pesadelos*, encontrada pela auditoria cega
(`catalogo-runner --blind-audit`):

- `TABLE_NO_RESULTS`: os resultados eram gravados apenas dentro do documento da tabela. O Foundry
  guarda resultados como documentos embutidos — agora existem as chaves
  `!tables.results!<tabela>.<resultado>`.
- `TABLE_EMPTY_RESULT_NAME`: o DataModel exige `name` em cada resultado; os três resultados passam a
  ter nome (`Incubação`, `Nada`, `Fantasma de Judara`).

Loop micro: **7/7 validados, 0 bloqueados** nos DataModels v13 + v14.

## v2.7.2 — 2026-12-05

Corrige a v2.7.1: os documentos embutidos dos atores de *Torre dos Pesadelos* recebiam `_id`
aleatório a cada execução do injetor, então o id local não casava com o publicado e o gate de tela
reprovava com `UUID não encontrado` ao abrir `Tentáculos (Cativo)` e `Regeneração Biomecânica
(Centro Nervoso de Arquean)`.

- Ids determinísticos para os 7 documentos embutidos (`pubTorreCavTent1`, `pubTorreCavFonte`,
  `pubTorreCenManif`, `pubTorreCenMente`, `pubTorreCenNatur`, `pubTorreCenParti`,
  `pubTorreCenRegen`), com `actor.items` reapontado para eles.
- Reexecuções do injetor passam a ser idempotentes: nenhum churn de id, nenhuma divergência entre
  árvore local e módulo publicado.
- `catalogo/artefatos.json` passa a receber os 7 artefatos da publicação; sem isso o plano de
  amostragem do gate Playwright era vazio e o gate "aprovava" com 0 amostras.

## v2.7.1 — 2026-12-05

Publica a primeira adaptação de livro de `T20_valido` sob a política nova de colisão com o acervo
legado. Packs: **136 → 141**.

### Torre dos Pesadelos — JdA (novo)

- **5 compêndios** em `packs/publicacoes/torre-dos-pesadelos/`: `pub-torre-pesadelos-ameacas`,
  `-itens`, `-diarios`, `-tabelas`, `-macros`, sob *Tormenta 20 — Livros & Aventuras* →
  *Torre dos Pesadelos*.
- **2 atores fiéis ao PDF**: `Cativo` (Construto Médio, ND 5, Def 23, 40 PV, RD 5/mágico, dois
  tentáculos +20 que agarram sem causar dano — cada tentáculo se rompe com 5 de corte e volta em
  3d4 horas) e `Centro Nervoso de Arquean` (ND 10, Def 36, 500 PV, RD 20/mágico, com *Manifestar
  Pesadelo*, *Mente Alienígena* 9d6, *Natureza Onírica* 25%, *Partilhar Pesadelo* aura 30 m e
  *Regeneração Biomecânica* — 40 PV por estrutura ativa, funcionando mesmo a 0 PV).
- **2 itens**: `Tomo do Pesadelo` (artefato, 1 espaço, teste estendido de Vontade CD 30 / 5
  sucessos, com falha total letal) e `Centelha Onírica Menor` (extração CD 25).
- **Diário de 9 páginas** (uma por cena, cada título citando a página do PDF) e **tabela `1d4`**
  de eventos do pesadelo.
- **Macro `Painel do Mestre`**: rastreador das 5 estruturas e cálculo da regeneração publicada
  (40 PV × estruturas ativas no centro nervoso, 20 PV × ativas no ovário).
- **Magias citadas não são recriadas** — *Sonho*, *Adaga Mental*, *Desejo* e *Área Escorregadia*
  continuam sendo referência ao sistema, evitando duplicar `Magias_T20`.
- **`legacyPurges` vazio**: nenhum documento do acervo legado foi criado, movido ou removido.

### Validação

- `npm run validate:pub:torre-pesadelos` (novo): **61 checagens, 0 erros** — contagem por pack,
  rodapé `Fonte:` em todo documento, ausência de tipo `magia`, fidelidade numérica de statblock e
  preservação das regras sem campo no DataModel.
- O Gate C compartilhado **não** confere statblocks de JdA (`findStatblock` exige `nd` no início do
  bloco e os livros de JdA publicam o `ND` no fim); o validador dedicado fecha esse furo.
- Gate compartilhado no material: 25 checagens, 0 erros. Total do repositório segue com as 182
  violações de biografia pré-existentes, nenhuma imputável a esta publicação.

### Catálogo

- `catalogo/relatorios/colisao-legado.md` (novo): 27 materiais de `T20_valido` comparados com 2.082
  atores e 2.672 itens do acervo legado — 136 candidatos plausíveis, 82 já cobertos, 54 lacunas.
- Regra normativa em `catalogo-adaptacoes`: legado avaliado **caso a caso, com relatório**; material
  inteiramente coberto não é adaptado.

## v2.7.0 — 2026-12-02

Publica as frentes que estavam em "Não lançado" (intake em lote, onda 1 de adaptação e contrato de
duas vozes nas biografias) e entrega a **Dragão Brasil #233**. Packs: **128 → 136**.

### Dragão Brasil #233 — Ancestral/Ubani + Coração de Aço (novo)

- **Era-gate por artigo**: a edição tem 97 páginas e 88% de cobertura, mas só os artigos Tormenta20
  entram. Ficam de fora as pp. 62–74 (Terras Convergidas, que usa *Resistência* em vez de
  Defesa/PV), 76–85 (Destinos Heroicos, Daggerheart SRD) e 86–97 (Fabula Ultima/Fire Emblem).
- **4 atores** (pp. 57–58): `Glop de Óleo` (ND ½, imune a fogo, Corpo Combustível), `Braço Mecânico`
  (ND 1, RD 5, Agarrar Aprimorado e Constrição), `Axel` (ND 4, 140 PV, Combatente Misericordioso,
  Fonte Elemental do Fogo, Pancada Atordoante Fort CD 18) e `Kharad Mecanizado` (ND 4, RD 5,
  Liberar Vapor, Marcha do Progresso, Pulso Elétrico, Sensores e Tremor).
- **Itens**: `Zipana` (arma marcial leve, T$ 500, 1d4, crítico 19, com a regra de *borir*),
  `Qareen Ubaneri` (Item tipo `race`, Sabedoria +1 e linhagem kipane com os seis elementos) e as
  **4 origens regionais** (Ajudante Nato, Bori Enredado, Celebrante da Vida, Verdugo da Morte).
- **Diários e tabela**: 3 diários verbatim (aventura *Coração de Aço* pp. 50–56, *NPCs & Criaturas*
  pp. 57–58, *Notícias do Mundo de Arton* pp. 60–61) e a tabela `Nomes Ubaneri (1d100)` com 34
  resultados cobrindo 1..100 sem lacuna.
- **6 packs hierárquicos** em `packs/revistas/dragao-brasil/edicao-233/` (`ameacas`, `equipamentos`,
  `racas`, `poderes`, `diarios`, `tabelas`) e regularização dos `packFolders` das edições 210 e 211,
  que estavam registrados em `packs` mas fora da árvore de pastas do compêndio.
- **Verificação**: `validate:db233` 242/0 · `test:db233` 8/8 · `catalogo-runner --blind-audit`
  14/14 nos DataModels v13 (1.5.015) e v14 (1.6.7) · auditoria cega de 2ª passagem refeita com
  `pdftotext` independente da extração `.gz`. `DB-0233` → `VALIDADO`; gate Playwright em mundo
  Foundry real **pendente** (não havia mundo ativo).
- **Defeito corrigido no caminho**: os packs nasceram como `db-233-*`, fora da convenção
  `db-0NNN-*` que o catálogo usa para atribuir material, o que jogava os 14 artefatos em
  `LEGADO-RAIZ`. Renomeados para `db-0233-*`.
- **Pendência herdada e regularizada**: `DB-0211` foi commitada como WIP (packs, injetor e
  validador; `validate:db211` 289/0) — segue `EM_AUDITORIA_CEGA`, com auditoria cega e Playwright
  em aberto.

### Catálogo

- **`sistema_era` passou a existir de verdade no `catalogo.json`**: `catalogo-intake --remap`
  recomputa a era por material com o `era-classifier` e grava o campo de forma idempotente —
  **161 materiais** com era (`T20=77`, `TORMENTA_RPG_3.5=4`, `INDEFINIDO=80`); os 68 legados sem
  extração em disco ficam sem era por decisão explícita, sem suposição.
- **Regressão corrigida no `catalogo-init`**: o init reconstruía a entrada do material e apagava
  campos que não conhecia. Passa a preservar a entrada anterior (merge), e reporta
  `sistema_era — antes: 161 | depois: 161 | apagados pelo init: 0`.
- **Churn de LevelDB separado do conteúdo**: 640 arquivos de compactação (`MANIFEST` renumerado,
  `LOG`/`LOG.old`) foram commitados em lote próprio, comprovados por `audit:churn`
  (128 packs `APENAS_CHURN`, 0 com conteúdo alterado), para que o `git status` volte a ser sinal.

### SDD

- **Changes arquivadas**: `2026-12-01-catalogo-intake-em-lote` e
  `2026-12-01-adaptacao-onda-1-edicoes-t20`, com os deltas mesclados em
  `openspec/specs/catalogo-adaptacoes`.
- **Requirements longos divididos**: 41 requirements com mais de 500 caracteres viraram 63
  requisitos atômicos, com exemplos e casos de borda movidos para scenarios Given-When-Then
  (113 → 175 requirements, nenhum removido). `openspec validate --specs --strict` passou de
  **4 passed / 8 failed** para **12 passed / 0 failed**, sem warnings.
- **QMD (L4b) deixou de ser cego para o SDD**: coleções `compendios-t20-openspec` (138 documentos)
  e `compendios-t20-openspec-config`, com vetores gerados e busca verificada.

## Não lançado — onda 1 de adaptação (edição T20) e OCR

- **Classificador de era** `scripts/era-classifier.js`: decide `T20` / `TORMENTA_RPG_3.5` / `INDEFINIDO` por marcadores textuais (`Defesa` + `fort/ref/von`, `Pontos de Vida`, `PV` vs `CA n (…)`, `LB;`, `For n, Des n`), com contagens e páginas testemunhas. Resultado gravado em `catalogo.json` (`sistema_era`) e no `digest.md` dos 136 materiais: **67 T20, 4 Tormenta RPG 3.5, 65 indefinidos** — só material T20 entra na fila de adaptação, porque converter 3.5 exigiria inventar números.
- **OCR aplicado a `DB-0186`** (único PDF sem camada de texto): `scripts/extract-db.py --ocr` renderiza a página com PyMuPDF e transcreve com o tesseract (`por`, 200 dpi), reaproveitando a camada de texto quando existe. Cobertura **0% → 86% (56/65)**, 153 candidatos; o `pendencias.md` de `EXTRACAO_INSUFICIENTE` foi removido automaticamente e `materiais_extracao_insuficiente` voltou a **0**.
- **Piloto de adaptação `DB-0210`** (artigo *NPCs & Criaturas*, p. 68, Tormenta20): `scripts/inject-db210.js` cria `db-0210-ameacas` (`Capanga` ND ½ e `Lursh-Lyin Predador` ND 1, com Ímpeto Agressor e Frenesi Sangrento) e `db-0210-diarios` (diário com a p. 68 verbatim). Packs: **126 → 128** no `module.json`. A p. 92 da mesma edição é 3DeT Victory e ficou fora — o validador recusa contaminação de outro sistema.
- **Validador da edição** `scripts/validate-db210-compliance.js` (`npm run validate:db210`): confere ids de 16 caracteres, ND, `Defesa base + Des = value`, PV, atributos, perícias, linhas de ataque e habilidades verbatim na extração, contrato de biografia de duas vozes com `Fonte: Dragão Brasil #210, p. 68`, diário verbatim e registro no `module.json` — **82 verificações, 0 erros**.
- **Catálogo**: `DB-0210` registrado em `EDITION_METADATA`, artefatos novos entram na fila como `PROCESSADO_VALIDACAO_PENDENTE`, `catalogo-runner --material DB-0210` valida os 3 artefatos nos DataModels v13/v14 e a auditoria cega fecha: **`DB-0210` → `VALIDADO`** (Playwright pendente do release). `catalogo-runner` e `validate-spec-conformance` passaram a ler `extracao.json.gz`.
- **Loop de auditoria**: `avrl` convergência na iteração #1 · `audit` 100% · `validate:fidelity` 3188/0 · `validate:conformance` 545/0 · `validate:db210` 82/0 · `test:intake` 6/6 · `test:biography` 8/8 · `audit:churn` **0 conteúdo alterado** (126 apenas churn).
- **Spec**: change `openspec/changes/2026-12-01-adaptacao-onda-1-edicoes-t20` (proposal, design, 14 tarefas e delta de `catalogo-adaptacoes`) validado com `openspec validate --strict`.

## Não lançado — intake em lote do catálogo

- **Motor de intake documental** `scripts/catalogo-intake.js` (`npm run catalogo:intake`): cada material `REGISTRADO` passa a ter `catalogo/materiais/<ID>/` com `extracao.json.gz` (texto por página no schema canônico `paginas[{pagina, texto, texto_norm}]`), `digest.md` (cabeçalho, cobertura, seções detectadas) e `mapa_pdf_artefatos.json` com **candidatos** (`CANDIDATO_INTAKE`, `origem_rastreavel: HEURISTICA_INTAKE`) e as páginas onde cada nome aparece. Nada é escrito em `packs/`; promoção continua exclusiva do motor micro e dos gates.
- **Extração resiliente a PDF criptografado**: `scripts/extract-db.py` passou a tentar PyMuPDF primeiro (abre PDFs com AES/owner-password com senha de usuário vazia), depois `pdftotext` e só então `pypdf` — antes o `DependencyError` de PyCryptodome abortava o livro básico e outros 20 livros protegidos.
- **Extração comprimida**: `extracao.json.gz` (nível 9) reduz o Livro Básico de 407 páginas de 3,0 MB para 868 KB; leitores (`catalogo-intake`, `validate-spec-conformance`) aceitam as duas formas, preservando os 26 materiais legados em JSON plano.
- **Auditoria do intake** `npm run catalogo:intake:audit`: verifica fonte, hash SHA-256, extração, digesto, mapa e cobertura mínima por material; sai com código 1 quando há falha. PDFs sem camada de texto caem em `EXTRACAO_INSUFICIENTE` no `pendencias.md`, sem texto inventado.
- **Testes** `npm run test:intake` (`scripts/test-catalogo-intake.js`, 6 casos): detecção de seção, statblock, tabela de rolagem, itens com preço, dedupe de candidatos e round-trip da extração comprimida.
- **Execução completa das 136 fontes**: 0 `REGISTRADO` restante — todas em `EM_DIGESTAO`, com `catalogo/materiais/<ID>/` (extração comprimida 28,2 MB no total, `digest.md` e mapa com **19.810 candidatos**: 11.904 seções/diários, 5.379 magias canônicas, 1.284 tabelas de rolagem, 1.239 atores, 4 macros). Cobertura média de extração acima de 85%; **1 material** (`DB-0186`, PDF sem camada de texto) fica `EXTRACAO_INSUFICIENTE` com OCR pendente declarado — nenhum texto inventado.
- **`catalogo/init` deixou de regredir material processado**: o init preserva `EM_DIGESTAO`, `hash_fonte`, `cobertura_extracao` e `contagem_candidatos`, e `CATALOGO.md` ganhou a seção *Materiais com Intake Concluído* com cobertura e candidatos por material.
- **Limites declarados da heurística** (no próprio `digest.md`): itens só aparecem quando nome e preço estão na mesma linha — as tabelas em coluna do Livro Básico saem do PDF com o preço em linha própria, então `itens = 0` no intake e a adaptação lê a página diretamente; atores exigem `ND` + `Defesa`/`PV` na página.
- **Spec**: change `openspec/changes/2026-12-01-catalogo-intake-em-lote` (proposal, design, 20 tarefas e delta de `catalogo-adaptacoes`) validado com `openspec validate --strict`.

## Não lançado — contrato de duas vozes nas biografias

- **Toda biografia de ator passa a ter duas vozes fixas**: a fala do **próprio personagem** (assinada com o nome literal do documento) e o **reporte de campo da *Gazeta do Reinado***, escrito por **Grunk Ferroforja, Goblin Escriba** (assinatura exata `— Grunk Ferroforja, Goblin Escriba`). A regra anterior (v2.4.3), que proibia a persona fora das publicações da Dragão Brasil, é substituída: Grunk deixa de assinar citação documental e passa a assinar a coluna de campo; o lastro documental fica na fala do personagem e no rodapé `Fonte:`.
- **Varredura e normalização das 2.152 biografias dos 126 packs de `Actor`** (`scripts/normalize-biography-grunk.js`, `npm run biography:grunk`): 1.846 reescritas, 1.391 assinaturas variantes corrigidas (`Goblin Repórter de Campo…`, `Goblin Escriba da Gazeta…`, `Goblin Escriba e Historiador`), 198 testemunhos de terceiros dobrados para dentro do reporte de Grunk com atribuição (`Thrumgall me garantiu: ‘…’`), 201 atores sem observador de campo ganharam reporte, 262 sem fala do personagem ganharam fala na voz dele. Execução idempotente (segunda passada: 0 alterações).
- **Registro autoral versionado** `scripts/data/biografias-voz-e-reporte.json` (317 verbetes): a fala de personagem sem lastro verbatim no PDF passa a ser declarada, não silenciosa — é o insumo do normalizador e a *allowlist* explícita do gate.
- **Gate B reescrito** em `scripts/validate-spec-conformance.js`: exige ordem e assinaturas exatas dos dois blocos, reporte com no mínimo 80 caracteres e sem travessão, fala do personagem verbatim do PDF ou registrada. Gates A2 (magia × poder) e C2 (CD) intactos. `errosDeVozes` exportado para reuso.
- **Validadores de edição alinhados ao novo contrato**: `validate-fullgor21/22/24`, `validate-pub-ghanor-so-aventuras`, `validate-db229/230/231/232` deixam de proibir Grunk e passam a exigir as duas assinaturas (tolerantes a `font-style:italic` e ao travessão literal herdados das fichas antigas).
- **Teste de regressão novo** `npm run test:biography` (`scripts/test-biography-contract.js`, 8 casos): variante de assinatura, observador de terceiro, fala assinada por terceiro, reporte que é linha de ficha, travessão no reporte, recompressão de biografia legada e normalização de aspas.
- **Spec**: change `openspec/changes/2026-12-01-canonical-biography-grunk-field-report` (proposal, design, 23 tarefas e delta de `actors-specification`) validado com `openspec validate --strict` — sem erros.
- **Validação executada**: `audit` **100% (126 packs)** · `validate:fidelity` **3188/0** · `validate:conformance` **545/0** · `avrl` **convergência na iteração #1** · `validate:fullgor21|22|24` **0 erros** · `validate:fullgor26…33` **0 erros** · `validate:pub:*` **0 erros** · `test:biography` **8/8** · `audit:churn` **24 packs com conteúdo alterado (todos `Actor`), 102 apenas churn**.
- **Pendências declaradas**: 88 atores de revista sem rodapé `Fonte:` (página não publicada no material — não inventada) e 11 atores legados sem parágrafo descritivo (a ficha não traz descrição). Release (bump + tag + push) pendente de autorização.

## v2.6.0 - 2026-11-30

- **Edições 21 a 24 de Fúlgor dos Deuses migradas do legado manual para packs hierárquicos**: `RT20-021` (A Cripta de Keenn), `RT20-022`, `RT20-023` (Glória à Humanidade) e `RT20-024`. `module.json` passou de 108 para **126 packs** (18 novos: `rt20-02N-{ameacas,diarios,tabelas,macros}` em todas e `poderes` nas edições 22 e 24). Cada edição foi extraída do PDF (`100%` de rastreabilidade), digerida com página de origem, injetada por script próprio e validada por validador próprio:
  - `RT20-021`: 5 criaturas (Gorlogg do Rancor, Cicatriz de Keenn, Guardião das Cinzas, Protetor de Keenn, Protetor Fullgori) + 2 perigos complexos (Runas Protetoras ND 1, Renascer Dourado ND 9), diário de 7 páginas, 2 tabelas, 1 macro — **750 checagens / 0 erros**.
  - `RT20-022`: Slark, Slark Fullgori, Avatar da Promessa + 2 perigos (Golem Caído ND 2, Fuga das Minas), 3 tabelas, macro e a parceira **Miriane de Thyatis** — **549 / 0**.
  - `RT20-023`: 6 criaturas (Carvarel Enfraquecido, Carvarel Fullgori, Cultista/Espião/Acólito da Pureza Divina, Ídolo Fullgori) + Ritual Purista (ND 4) e Gema da Purificação, 2 tabelas, macro — **908 / 0**.
  - `RT20-024`: Emissária Deturpada, Zumbis Fullgori, Criança do Solo Mudo + 6 perigos, 4 tabelas (1d6/1d8/1d4/1d6), 6 itens (2 parceiros + 4 benefícios), macro — **901 / 0**.
- **Legado manual eliminado**: os **16 atores soltos** da pasta `Fullgor dos Deuses` em `Ameacas_T20` foram substituídos pelas fichas canônicas das quatro edições e removidos do pack base (97 subdocumentos + 15 efeitos órfãos), com backup íntegro em `catalogo/materiais/_legado-fullgor-pre25/backup-atores-legado.json` e mapa `ator → edição`. `LEGADO-RT20-FULLGOR-PRE25` deixou de existir em `catalogo/catalogo.json`.
- **Ajustes de fidelidade e pipeline**:
  - `detalhes.equipamento` do Avatar da Promessa alinhado ao canônico `MONITORED_EQUIPAMENTOS` (`Promessa das Cinzas`, sem o ponto final da frase do PDF).
  - Ícone quebrado `poderes/ameacas/ataque-corte.webp` (Arma da Ira, RT20-021) trocado por um path verificado do sistema.
  - Validador de RT20-021 passa a aceitar o preenchimento canônico do AVRL para ficha **sem** linha de resistências (`Nenhuma`), em vez de exigir string vazia.
- **Validação executada**: `audit` **100% de integridade (126 packs)** · `validate:fidelity` **3188/0** · `validate:conformance` **613/0** · `avrl` **convergência na iteração #1** · `validate:fullgor21|22|23|24` **0 erros** · `catalogo-runner --blind-audit` **11/11, 11/11, 12/12 e 21/21 validados, 0 bloqueados**.

## v2.5.0 - 2026-11-30

- **Revista Tormenta 20 #33 — Fúlgor dos Deuses: Visita à Memória (`RT20-033`, `scripts/inject-fullgor33.js`, `scripts/validate-fullgor33-compliance.js`)**:
  - **4 packs hierárquicos novos** (`module.json`: 104 → **108**): `rt20-033-ameacas`, `rt20-033-diarios`, `rt20-033-tabelas` e `rt20-033-macros`. A edição **não** recebe packs de item porque o material não publica nenhuma ficha de equipamento, artefato, poder ou parceiro — os equipamentos citados (`Espada bastarda sagrada, loriga segmentada`; `Armadura completa de adamante defensora, machado de guerra aumentado energético magnífico`) existem como itens embutidos dos atores.
  - **2 criaturas canônicas**: `Probo` (`fld33ProboPatrul`, ND 11, Defesa 40 = base 38 + Des 2, PV 550, PM 58, CD 31 de clérigo 11º, `Espada bastarda sagrada x3 +26 (1d10+23, 19, mais 2d6 frio)`, `cura acelerada 5, imunidade a frio, redução de dano 10, resistência a magia +5`, 4 magias divinas e os poderes *Analisar Suspeito*, *Ler seus Direitos*, *Negar Recurso*) e `Klunc, o Bárbaro` (`fld33KluncBarbar`, ND 13, Defesa 42 = base 41 + Des 1, PV 410, `Machado de guerra energético x3 +38 (3d6+35 essência, x3)`, RD 15 e as cinco habilidades de Klunc).
  - **5 desafios com mecânica de contador** como atores `hazard`: *A Ruína que Lembra* (ND 13, 4×3, Von CD 28 por teste, Religião CD 30 vale 2 sucessos), *Selva de Pedra* (ND 13, 5×3), *O Cartório da Compreensão* (**sem ND no PDF**, três declarações obrigatórias), *Tomos Infinitos* (ND 13, 5×3) e *Batalhas Históricas* (ND 13, 4×3, cada falha gera encontro `ND 10+1d4`) — todas as tabelas de perícia transcritas **verbatim**.
  - **Diário de 7 páginas** e **uma tabela de rolagem** (*Visões do Tomo da Memória*, `1d6`, 6 resultados verbatim, CD 28 nos resultados 1–5 e **CD 30** no resultado 6), mais a macro *Visita à Memória — Perigos & Visões (Edição 33)* com contadores, efeitos escalonados e a rolagem 1d6 das visões.
  - **Selo de layout não vira dado**: o `ND 11` do Probo chega intercalado na habilidade *Negar Recurso* (`… até ND 11 o fim da cena`) e o `ND 13` do Klunc vem colado em `Tesouro Nenhum.ND 13`; ambos foram tratados como etiqueta da ficha, com o texto da habilidade transcrito sem o selo — e o validador garante isso.
  - **CD do Klunc = 35, transcrita**: a ficha não traz linha *Magias*; a única CD declarada é a de *Amigo de Klunc* (`CD para resistir 35`). Nada de fórmula.
- **Correção do extrator de PDF (`scripts/extract-db.py`)**: o JSON era emitido em cp1252 e lido como UTF-8, gerando mojibake (`Bárbaro` → `B?rbaro`). Isso derrubava a rastreabilidade PDF de `RT20-033` para **70% (7/10)** e cegava os gates de verbatim em trechos acentuados. Com `sys.stdout.reconfigure(encoding="utf-8")` a cobertura foi a **100% (10/10)**, e todo material futuro herda a correção.
- **Validação executada**: `validate:fullgor33` **318 checagens / 0 erros** · `audit` **100% de integridade** · `validate:fidelity` **3188/0** · `validate:conformance` **613/0** · `avrl` **convergência na iteração #1** · `catalogo-runner --material RT20-033 --blind-audit` **10 validados, 0 bloqueados, 0 escalonados**.

## v2.4.4 - não publicada (conteúdo incluído na v2.5.0)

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
