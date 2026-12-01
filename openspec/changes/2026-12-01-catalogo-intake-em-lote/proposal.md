# Proposal: Intake em Lote das Publicações Registradas (Extração + Digesto + Mapa)

## Why

O catálogo cumulativo tem **229 materiais**: 22 `PUBLICADO`, 3 `VALIDADO`, 68 `LEGADO_MANUAL` e **136 `REGISTRADO`** — 115 revistas Dragão Brasil (#112…#232) e 21 livros/aventuras (`PUB-LIVRO-BASICO`, `PUB-SKYFALL-RPG`, `PUB-UMA-VISITA-A-VECTORA`, `PUB-SO-AVENTURAS-T20`, …). Confirmei nesta sessão que **as 136 fontes existem no disco** (0 ausentes), mas nenhuma tem diretório `catalogo/materiais/<ID>/`: não há texto extraído, digests, mapa de artefatos nem cobertura PDF. Sem isso, nenhuma delas pode entrar na fila do motor micro (`catalogo-runner`) nem ser promovida.

O trabalho manual de adaptação (fichas, diários, tabelas, macros) é por edição e continua sendo autoral. O que falta primeiro é o **degrau automático e auditável** do pipeline: transformar 136 PDFs em 136 verbetes de catálogo com extração íntegra, digesto e inventário de candidatos rastreável por página — a base sobre a qual as ondas de adaptação serão feitas.

## What Changes

- **Novo motor de intake** `scripts/catalogo-intake.js` (`npm run catalogo:intake`), determinístico e idempotente, que para cada material `REGISTRADO`:
  1. valida a fonte, calcula SHA-256 e estatísticas do PDF;
  2. extrai texto página a página (`scripts/extract-db.py`, pypdf/fitz/pdftotext) no schema canônico `extracao.json` (`material_id`, `paginas[{pagina, texto, texto_norm}]`);
  3. grava `digest.md` (cabeçalho, mapa de páginas, cabeçalhos de seção detectados) e `mapa_pdf_artefatos.json` com **candidatos** (`origem_rastreavel: HEURISTICA_INTAKE`, `status: CANDIDATO_INTAKE`) — nunca artefatos publicados;
  4. calcula `cobertura_pdf` da extração e atualiza `catalogo.json` (`status: EM_DIGESTAO`, `hash_fonte`, `contagem`, `iteracoes_loop`) e `catalogo/auditoria.jsonl`;
  5. respeita `--material`, `--serie`, `--limit`, `--force` e `--audit`.
- **Loop de auditoria próprio** (`--audit`): reprova material sem extração, com página sem texto, com `hash_fonte` divergente do arquivo atual, com digesto/mapa ausente ou com `cobertura_pdf` abaixo do limite — e imprime o relatório por série.
- **Delta de spec** em `catalogo-adaptacoes`: novo requisito *Batch Intake of Registered Publications*, com estados `REGISTRADO → EM_DIGESTAO → EM_ADAPTACAO`, cobertura mínima de extração e proibição de candidato virar artefato sem passar pelo motor micro.
- **Nenhuma alteração de packs** nesta fase: intake não cria nem move documentos; ele alimenta `catalogo/`.

## Impact

- 136 materiais saem de `REGISTRADO` para `EM_DIGESTAO` com texto extraído rastreável e inventário de candidatos por página.
- `catalogo.json` passa a ter `hash_fonte` e `cobertura_pdf` reais para 100% dos materiais registrados; `CATALOGO.md` re-renderizado.
- Motor micro (`catalogo-runner`) e validadores (`validate:conformance`, `validate:fidelity`) ficam intocados e continuam como único caminho para promoção a `VALIDADO`/`PUBLICADO`.
