# Design: Intake em Lote das Publicações Registradas

## Contexto medido

| Estado | Materiais |
|---|---:|
| `PUBLICADO` | 22 |
| `VALIDADO` | 3 |
| `LEGADO_MANUAL` | 68 |
| `REGISTRADO` | **136** (115 Dragão Brasil + 21 livros/aventuras) |
| Fonte presente no disco | **136/136** |
| Com diretório `catalogo/materiais/<ID>/` | 0 dos 136 |

O motor `scripts/catalogo-runner.js` **valida artefatos já existentes** contra os DataModels do sistema; ele não lê PDF. A criação de artefatos é autoral por edição (`scripts/inject-fullgor*.js`, `inject-db*.js`). O degrau que faltava é o intake documental.

## Decisão

### 1. Intake é pipeline, não adaptação

`scripts/catalogo-intake.js` produz **insumos auditáveis**, não conteúdo do módulo:

```
PDF (arquivo_fonte)
  └─ extracao.json        texto por página (schema canônico já usado nas 26 publicações)
      ├─ digest.md        sumário legível: cabeçalho, contagem de páginas, seções detectadas
      └─ mapa_pdf_artefatos.json  candidatos (CANDIDATO_INTAKE) com páginas onde o nome aparece
```

Nada é escrito em `packs/`. Promoção a `VALIDADO`/`PUBLICADO` continua exclusiva do motor micro + gates.

### 2. Candidatos ≠ artefatos

O mapa grava `origem_rastreavel: "HEURISTICA_INTAKE"` e `status: "CANDIDATO_INTAKE"`, com `paginas_pdf` calculadas por busca textual do nome candidato no texto normalizado. Isso preserva a regra do catálogo de rastreabilidade por página **sem** declarar processamento que não houve (o defeito histórico era `status: REPROVADO` em artefatos inexistentes).

Heurísticas de candidato (conservadoras, ajustáveis):
- **Actor**: linha de ficha com `ND` + `Defesa`/`PV` na mesma página, ou título em caixa alta seguido de bloco de atributos;
- **Item**: linhas de tabela com padrão `<nome> ... (preço) ... espaços` em seções de equipamento;
- **Magia**: nomes que casam com o índice canônico (`scripts/spell-library.js`);
- **Diário**: cabeçalhos de capítulo/seção (linha curta em caixa alta isolada);
- **Tabela**: ocorrência de `1d6|1d8|1d10|1d12|1d20|d%|1d100` em bloco tabular;
- **Macro**: menção a "macro"/"rolagem automática" em seção de ferramentas.

### 3. Estados e idempotência

`REGISTRADO → EM_DIGESTAO`. Reexecução só reescreve quando `--force` ou quando o `hash_fonte` do PDF diverge do registrado; `iteracoes_loop` incrementa a cada passagem real. O estado `EM_ADAPTACAO` passa a ser usado quando existir pack hierárquico em criação para o material.

### 4. Cobertura de extração

`cobertura_pdf` = páginas com ≥ 200 caracteres de texto útil / total de páginas, arredondado. Materiais digitalizados como imagem caem abaixo do limite (`--min-cobertura`, padrão 60%) e são marcados `EXTRACAO_INSUFICIENTE` no `pendencias.md` do material — sem inventar texto.

### 5. Auditoria

`node scripts/catalogo-intake.js --audit` revarre tudo e reprova: fonte ausente, hash divergente, extração ausente/vazia, digesto ou mapa ausente, cobertura abaixo do limite, material `EM_DIGESTAO` sem `contagem.total > 0`. Sai com código 1 quando há falha — pronto para `ci:quality`.

## Riscos

| Risco | Mitigação |
|---|---|
| 136 extrações inflarem o repositório (GiB) | extração é gravada em `catalogo/materiais/<ID>/` já fora do zip (`zip` exclui `catalogo/*`); `--audit` reporta tamanho total |
| PDFs escaneados sem camada de texto | `EXTRACAO_INSUFICIENTE` explícito em `pendencias.md`, sem fabricar texto |
| Candidatos confundidos com artefatos | status e origem próprios + proibição de promoção direta no delta de spec |
| Churn de `catalogo.json` | escrita única por material, ordenada por `id`; diff legível |
