# Tasks: Intake em Lote das Publicações Registradas

## Fase 0 — Medição (concluída)

- [x] 0.1 Inventariar `catalogo.json`: 229 materiais (22 PUBLICADO, 3 VALIDADO, 68 LEGADO_MANUAL, 136 REGISTRADO).
- [x] 0.2 Verificar as 136 fontes no disco: **136/136 presentes**.
- [x] 0.3 Confirmar que `catalogo-runner` valida artefatos (não lê PDF) e que `materiais/<ID>/` só existe para as 26 publicações processadas.

## Fase 1 — Motor de intake

- [x] 1.1 `scripts/catalogo-intake.js`: extração por página via `scripts/extract-db.py` no schema canônico (`paginas[{pagina,texto,texto_norm}]`).
- [x] 1.2 `digest.md` por material: cabeçalho, contagem de páginas, seções detectadas, tamanho do texto.
- [x] 1.3 `mapa_pdf_artefatos.json` com candidatos `CANDIDATO_INTAKE`/`HEURISTICA_INTAKE` e páginas por busca textual.
- [x] 1.4 Atualização de `catalogo.json` (status, hash, contagem, iterações) e append em `catalogo/auditoria.jsonl`.
- [x] 1.5 Flags `--material`, `--serie`, `--limit`, `--force`, `--audit`, `--min-cobertura`.
- [x] 1.6 Idempotência: reexecução sem `--force` não reescreve material com hash igual.

## Fase 2 — Execução em lote

- [x] 2.1 Rodar intake nos 21 livros/aventuras (`Tormenta 20 — Livros & Aventuras` + `Cenários Compatíveis`).
- [x] 2.2 Rodar intake nas 115 revistas Dragão Brasil (#112…#232).
- [x] 2.3 Re-renderizar `catalogo/CATALOGO.md` e conferir a nova seção de materiais em digestão.

## Fase 3 — Auditoria

- [x] 3.1 `--audit` em 100% dos materiais: fonte, hash, extração, digesto, mapa e cobertura.
- [x] 3.2 Materiais com PDF sem camada de texto listados em `pendencias.md` como `EXTRACAO_INSUFICIENTE`.
- [x] 3.3 Garantir que nenhum pack foi alterado pelo intake (`git status` restrito a `catalogo/` e `scripts/`).

## Fase 4 — Fechamento

- [x] 4.1 Script npm `catalogo:intake` e `catalogo:intake:audit`; incluir a auditoria em `ci:quality`.
- [x] 4.2 Delta de spec validado (`openspec validate --strict`).
- [x] 4.3 Persistir decisão (Engram L1 + Mnemosyne L3) e atualizar `CHANGELOG.md`.
