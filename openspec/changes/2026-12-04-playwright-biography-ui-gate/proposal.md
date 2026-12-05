# Proposal: Gate de Biografia por Tela no Harness Playwright

## Why

O gate de biografia existe em Node (`scripts/validate-spec-conformance.js`, Gate B1/B2), mas o
harness de validação **ao vivo** nunca abre a aba de biografia. Medido:

```
grep -c "biograph\|blockquote\|800000\|006400" scripts/validate-foundry-playwright.js  →  0
```

Consequências medidas:

1. A tarefa 4.5 do change `2026-12-01-canonical-biography-grunk-field-report` — *"confirmar
   render das duas blockquotes no Foundry"* — **não pode ser satisfeita** pelo script: ele
   renderiza a ficha, mede imagens quebradas, rola iniciativa e alterna `ActiveEffect`, e
   fotografa a **aba padrão**. Um `report.json` `APROVADO` prova que a ficha abre; não prova que
   o contrato de duas vozes chega à tela.
2. Um `APROVADO` é gravado como `playwright_status` no catálogo e **promove o material a
   `PUBLICADO`** (`validate-foundry-playwright.js:695-696`). Hoje essa promoção atesta um
   contrato que o harness não olha.

O contrato que precisa chegar à tela está descrito em `actors-specification`: bloco `#800000`
(fala do personagem, assinada com o nome do ator) seguido do bloco `#006400` (reporte de campo
assinado `Grunk Ferroforja, Goblin Escriba`), parágrafo Arial e rodapé `Fonte:`.

## What Changes

- **Novo check de biografia por DOM renderizado** em `scripts/validate-foundry-playwright.js`,
  aplicado a cada amostra de `Actor`: abre a ficha, ativa a aba de biografia, lê os `blockquote`
  do DOM, confere `border-left` computado (`#800000`/`#006400`), ordem, as duas assinaturas exatas
  e a presença de `Fonte:`.
- **Guarda de pré-voo do mundo alvo** (correção de segurança, medida nesta sessão): antes de abrir
  navegador, o gate consulta `<origin>/api/status` e **recusa** rodar quando há um mundo ativo
  diferente de `FOUNDRY_WORLD`. Sem essa guarda, uma execução aponta para o mundo errado.
  Medido em 2026-12-04: `FOUNDRY_URL` de produção respondia
  `{"active":true,"world":"aventuras-casuais"}` enquanto `FOUNDRY_WORLD=teste-compendios-para-t20`
  — um mundo de campanha ao vivo, com `--update-module` ligado por padrão.
- **Evidência visual dedicada**: screenshot da aba de biografia por ator amostrado, separado do
  screenshot da aba padrão, que permanece como está.
- **Falha explícita**: aba inalcançável, blockquote ausente, cor trocada, assinatura divergente ou
  `Fonte:` ausente reprovam a amostra — nunca são pulados em silêncio.
- **Relatório declara o que foi olhado**: cada `report.json` passa a registrar, por ator, o
  resultado do check de biografia, para que a promoção a `PUBLICADO` seja rastreável ao que foi
  efetivamente verificado na tela.

## Impact

- Nenhum pack muda; nenhum documento é criado ou removido.
- `npm run validate:playwright` e `:smoke` mantêm a interface de CLI e os caminhos de evidência.
- Materiais hoje `VALIDADO` com evidência antiga (módulo 2.2.0/2.4.0) passam a poder ser
  revalidados com o contrato de biografia efetivamente exercitado.
- Custo por execução cresce um render de aba por ator amostrado.
