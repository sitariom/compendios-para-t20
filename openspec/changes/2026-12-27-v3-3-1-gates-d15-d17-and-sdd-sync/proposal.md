# Proposal: Evolução SDD & Quality Gates v3.3.1 (Bases/Domínios, Distinções, Idades, `.bonus` & Gates D15–D17)

## Why
A auditoria profunda pós-`v3.3.0`, a migração `.value → .bonus` e a revalidação integral das 332 páginas de *Tormenta 20 — Heróis de Arton (JdA)* (`56/56` `Tabela X-Y` verificadas) revelaram cinco evoluções estruturais que precisam ficar travadas na spec, no writer e nos gates de conformidade para impedir regressões nos próximos processamentos:
1. **Bug silencioso em helpers de itens mágicos:** `magicWeapon`/`magicArmor` descartavam `opts.effects`/`opts.extraEffects` via default `[]`, apagando efeitos de 22 armas, armaduras, escudos e artefatos.
2. **Modelagem correta de Tipos de Base e Domínios:** os 6 Tipos de Base não ocupam limite de cômodos (`Item:comodo`, `preco: 0`, `Não Ocupa Limite`), e Domínios usam `Actor:bases` (9 modelos) + `Item:comodo` (105 entradas: 80 construções, 7 unidades, 9 terrenos, 4 cortes, 5 popularidades).
3. **Separação Distinção × Marca da Distinção:** cada uma das 36 `Distinção: <Nome>` precisa ser separada (0 efeitos, link `@UUID`) do seu poder independente `Marca da Distinção: <Nome>`.
4. **Idades Variadas & ícones genéricos:** as 7 faixas etárias e 9 traços individuais precisam existir como poderes gerais (`tipo: 'geral'`, `subtipo: 'geral'`), e itens v3 não devem usar `icons/svg/*` nem repetir `ataque-especial.webp` nas 22 complicações de classe.
5. **Chaves `system.atributos.<atr>.value` em `ActiveEffects`:** 43 ocorrências nos packs v3 (`6` em `PUB-HEROIS-DE-ARTON` + `37` em `PUB-LIVRO-BASICO`) alteravam `.value` em vez de `.bonus` — já migradas para `0` em todos os 32 packs não-legado e bloqueadas no Gate D9 e no `v3-pack-writer.js`.

## What Changes
- **OpenSpec / SDD:** adiciona Regras 25–28 em `openspec/config.yaml`, atualiza `publicacoes-t20-valido`, `items-specification` e `audit-validation-remediation-loop`.
- **Pipeline (`scripts/lib/v3-pack-writer.js`):** travas fail-fast para `system.atributos.<atr>.value` em `ActiveEffects` e para ícones `icons/svg/*` em itens standalone.
- **Conformidade (`scripts/validate-spec-conformance.js`):** adiciona **Gate D15** (`checkV3DistinctionSeparation`), **Gate D16** (`checkV3BaseAndDomainCoverage`) e **Gate D17** (`checkV3AgesAndIcons`), somando ao **Gate D9** endurecido (`RAW_ATTR_VALUE_KEY_RE`).
- **Testes (`scripts/test-v3-gates.js`):** adiciona testes unitários para Gates D15–D17 e para as novas travas de `v3-pack-writer.js`.
- **Re-auditoria PDF × Packs (`PUB-HEROIS-DE-ARTON`):** confirma 100% de paridade nas 332 páginas / 56 `Tabela X-Y` / Bases / Domínios / Distinções / Idades Variadas.
