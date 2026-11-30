# Design: Enforcement de Conformidade de Spec

## Decisões Arquiteturais

1. **Fonte de verdade das magias = sistema Tormenta20 (não a lista de nomes)**
   - `scripts/spell-library.js` lê `packs/_source/magias/**/*.yml` das referências do sistema (v13 `1.5.015` por padrão, configurável por `T20_SYSTEM_SOURCE`), extrai um subconjunto determinístico do YAML exportado (`name`, `system.circulo`, `system.tipo`, `system.escola`, `system.ativacao.{execucao,custo}`, `system.alcance`, `system.alvo`, `system.area`, `system.duracao`, `system.resistencia`, `system.rolls`, `system.description.value`) e expõe:
     - `listSpells()` / `findSpell(name)` com normalização (minúsculas, sem acentos, sem `*`)
     - `isCanonicalSpell(name)`
     - `buildSpellItem({ nome, overrides })` → item `type: 'magia'` via `create-entry.buildItem`
   - Motivo: parsing de YAML por regex é frágil para arquivos arbitrários, mas o subconjunto aqui é estável (campos de primeiro/segundo nível com indentação fixa) e é validado por teste de fumaça (`listSpells().length > 250` e presença de 7 magias conhecidas).

2. **Classificação é por nome canônico, não por heurística de descrição**
   - Gate A compara o nome do item (normalizado, `*` removido) com o índice canônico. Nome igual a magia canônica + `type !== 'magia'` ⇒ **erro**.
   - O inverso também é checado: `type === 'magia'` exige `circulo ∈ [1,5]`, `tipo ∈ {arc, div, uni}`, `escola ∈ {abj,adv,con,enc,evo,ilu,nec,tra}`, `ativacao.execucao` válido e `description.value` não vazio.
   - Falso-positivo conhecido: poderes de classe com nome homônimo de magia (ex.: *Magia* de conjurador). Mitigação: lista `SPELL_NAME_ALLOWLIST` documentada no script, iniciada vazia.

3. **Biografia canônica centralizada em `create-entry.js`**
   - `buildCanonicalBiography({ nome, citacao, observador, descricao, fonte })` gera exatamente o contrato de `actors-specification`:
     - blockquote 1 `border-left: 5px solid #800000` — fala da criatura
     - blockquote 2 `border-left: 5px solid #006400` — observador de campo (Grunk Ferroforja)
     - parágrafo `<p style="font-family:Arial, sans-serif;line-height:1.6">` com o nome em `<span style="color:#800000;font-weight:bold">`
     - rodapé `Fonte: <publicação>, p. N`
   - `validate-spec-conformance.js` (Gate B) verifica os quatro marcadores por regex; injetores novos não têm como divergir sem falhar o gate.

4. **Fidelidade de statblock por parsing do texto extraído**
   - O parser (`parseStatblock`) trabalha sobre `catalogo/materiais/<ID>/extracao.json` (texto do PDF), localiza o bloco da criatura pelo nome e extrai linhas rotuladas (`Defesa`, `Pontos de Vida`, `Pontos de Mana`, `Iniciativa`, `Percepção`, `Fort`, `Ref`, `Von`, `For … Car`) e a linha de resistências/imunidades.
   - Comparação tolerante: campos ausentes no PDF são ignorados (não geram erro); campos presentes e divergentes geram **erro nomeado** (`Divergência numérica`).
   - Motivo de ser um gate separado do AVRL: o AVRL corrige automaticamente; fidelidade numérica deve **falhar** (o número correto vem do PDF, não de heurística).

5. **Loop de auditoria**
   - `validate-spec-conformance.js` roda por padrão em `packs/publicacoes/**` e aceita `--material <ID>` e `--all`.
   - `package.json`: novo `validate:conformance`; `ci:quality` e `validate:all` passam a encadeá-lo.
   - AVRL: hook de auto-correção `poder→magia` (usa `spell-library`) para itens cujo nome seja canônico, contabilizando como correção e reentrando o loop.

## Alternativas descartadas

- **Lista fixa de magias no validador**: descartada por duplicar a fonte de verdade e envelhecer a cada versão do sistema.
- **Corrigir só a Ghanor sem evoluir os gates**: descartada porque a mesma classe de erro já existe latente em 71 rolagens legadas e voltaria na próxima publicação.
- **Comparar biografias por hash/template string**: descartada por impedir variação legítima de texto; o gate checa estrutura e marcadores, não texto.

## Riscos

- Parser de statblock: nomes duplicados (ex.: *Harpia (Só Aventuras)*) podem apontar para o bloco genérico do livro; mitigação = exigir que o bloco contenha `ND` e o nome em maiúsculas na mesma página.
- Normalização de nomes de magia pode colidir com poderes homônimos; mitigação = `SPELL_NAME_ALLOWLIST` + mensagem de erro citando o spec.
