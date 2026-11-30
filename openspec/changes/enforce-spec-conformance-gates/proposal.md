# Proposal: Enforcement de Conformidade de Spec (Magias × Poderes, Biografias Canônicas e Fidelidade de Ficha)

## Why

A auditoria da publicação **`PUB-GHANOR-SO-AVENTURAS`** (A Lenda de Ghanor — Só Aventuras) revelou três classes de defeito que **os specs já proibiam** e que nenhum gate detectou:

1. **Classificação de magias**: 8 itens que são magias canônicas do Tormenta20 foram criados como `poder` (`tipo: geral`) — 4 em *Elegast* (*Armadura Arcana*, *Bola de Fogo*, *Explosão de Chamas*, *Primor Atlético*) e 4 em *Zort-Wert* (*Amedrontar\**, *Armadura Arcana*, *Crânio Voador\**, *Toque Vampírico\**). O PDF dos dois NPCs traz a linha explícita `Magias — ... lança magias como um mago de 5º nível`.
2. **Biografias sem citações**: **0 de 27** atores da publicação seguem o padrão canônico de dupla citação (`#800000` criatura + `#006400` observador de campo) exigido por `openspec/specs/actors-specification` (*Canonical Threat and NPC Data Schema*). Para comparação: Voz das Marés 8/9, Fúlgor #30 4/7, Coleção Arton 4/4.
3. **Ausência de gate de fidelidade numérica**: `Defesa`, `PV`, `PM`, atributos e perícias não são confrontados com o statblock do PDF por nenhum validador de publicação (só `MONITORED_CDS` do AVRL checa `cd`, e apenas para edições listadas).

A causa não é ausência de spec, e sim **ausência de enforcement**: o validador da publicação (`scripts/validate-pub-ghanor-so-aventuras-compliance.js`, 102 linhas) verifica apenas contagem de packs, IDs de 16 caracteres, ícones, 34 perícias e `defesa.base`; o AVRL não conhece esses atores.

## What Changes

- **Novo motor de conformidade** `scripts/validate-spec-conformance.js`, genérico e orientado por spec, executado sobre **todas** as publicações:
  - *Gate A — Classificação magia × poder*: usa a biblioteca canônica de magias do sistema Tormenta20 (301 entradas em `packs/_source/magias`) como fonte de verdade; qualquer `poder` cujo nome corresponda a uma magia canônica é **erro**, e todo `magia` é validado contra `SpellData` (`circulo`, `tipo`, `escola`, `ativacao`, `alcance`, `resistencia`, `rolls`).
  - *Gate B — Biografia canônica*: todo `npc` das publicações deve conter as duas blockquotes (`#800000` e `#006400`), o parágrafo descritivo Arial e o nome em destaque vermelho.
  - *Gate C — Fidelidade de statblock*: parser do texto extraído do PDF compara `Defesa`, `PV`, `PM`, `For…Car`, `Iniciativa`, `Percepção`, `Fort`, `Ref`, `Von` e a linha `Perícias`/`Equipamento` com o documento do ator.
- **Novo módulo compartilhado** `scripts/spell-library.js`: carrega e normaliza as magias canônicas do sistema (circulo/escola/tipo/alcance/alvo/área/duração/resistência/aprimoramentos/rolls) e constrói itens `magia` prontos para `buildItem`.
- **Helper canônico de biografia** em `scripts/create-entry.js` (`buildCanonicalBiography`), de modo que nenhum injetor possa montar biografia fora do padrão.
- **Remediação de `PUB-GHANOR-SO-AVENTURAS`**: os 8 poderes viram `magia` com schema canônico e texto verbatim do PDF; as 27 biografias passam ao padrão canônico com texto descritivo do PDF; divergências numéricas corrigidas.
- **Integração ao loop**: `ci:quality` e `validate:all` passam a rodar o gate de conformidade; AVRL ganha hook de classificação para auto-corrigir `poder`→`magia` quando o nome for canônico.
- **Specs atualizados** (`items-specification`, `actors-specification`, `audit-validation-remediation-loop`) com os requisitos e cenários que tornam esses gates normativos.

## Impact

- Publicações afetadas: `ghanor-so-aventuras` (remediação completa); demais publicações passam a ser auditadas pelos novos gates (esperado: 0 erros, exceto biografias de *Fúlgor #30/#31/#32* e *Voz das Marés* a revisar em mudança futura).
- Sem mudança de esquema do módulo: apenas correção de classificação e conteúdo.
- Risco controlado: o consumidor dos gates é o próprio loop de validação; nenhum documento é migrado entre packs nesta mudança.
