## ADDED Requirements

### Requirement: Era-Gated Adaptation Queue

Todo material adaptado SHALL ter `sistema_era = "T20"` registrado no catálogo, decidido por evidência textual (`Defesa` + `fort/ref/von`, `Pontos de Vida`, `PV`) e nunca por data, edição ou título. Materiais classificados `TORMENTA_RPG_3.5` ou `INDEFINIDO` MUST NOT entrar na fila de adaptação sem um registro explícito de conversão, porque converter fichas de outro sistema exigiria inventar números.

#### Scenario: Tormenta20 edition enters the queue

- **GIVEN** um material cujo texto tem `Defesa 13` com `fort/ref/von` e `Pontos de Vida`
- **WHEN** o classificador de era roda
- **THEN** o catálogo registra `sistema_era: "T20"` com as contagens e as páginas testemunhas
- **AND** o material fica elegível para adaptação

#### Scenario: Legacy 3.5 edition stays out

- **GIVEN** um material cujo texto tem `CA 24 (+…)` e `For 10, Des 14`
- **WHEN** o classificador roda
- **THEN** o catálogo registra `sistema_era: "TORMENTA_RPG_3.5"`
- **AND** o material não entra na fila de adaptação

#### Scenario: Mixed-system edition is adapted per article

- **GIVEN** uma edição com um artigo em Tormenta20 (p. 68) e outro em 3DeT Victory (p. 92)
- **WHEN** a adaptação da edição roda
- **THEN** apenas o artigo compatível gera artefatos
- **AND** o validador da edição falha se um artefato citar texto do artigo de outro sistema
