# Proposal: Voz do Personagem + Reporte de Campo de Grunk em Toda Biografia

## Why

A varredura das **2.152 biografias** (`system.detalhes.biography.value`) dos 126 packs de `Actor` mostrou que o contrato de dupla citação existe na forma, mas **não no conteúdo**:

| Situação medida | Atores |
|---|---|
| Assinatura do observador com variante (`Goblin Repórter de Campo…`, `Goblin Escriba da Gazeta…`, `Goblin Escriba e Historiador`) | 1.391 |
| Bloco do observador sem assinatura nenhuma | 59 |
| Observador assinado por **outra testemunha** (`Sir Galahad`, `Thrumgall`, `Capitão Trovão das Marés`) ou por `Ficha canônica, p. N` | 89 |
| Sem citação na voz do próprio personagem (o bloco `#800000` traz narração, provérbio, som ou testemunho de terceiro) | 262 |
| Sem reporte de campo de Grunk | 164 |
| Biografias sem `Fonte:` | quase todas as legadas |

A decisão de produto do dono do repositório é explícita: **toda biografia usa duas vozes fixas** — (1) a fala do **próprio personagem**, assinada com o nome dele; (2) o **reporte de campo de Grunk Ferroforja, Goblin Escriba**, repórter da *Gazeta do Reinado*, sobre o encontro com o personagem ou o que ele apurou. Isso **substitui** a regra anterior (`2026-11-30-fix-spell-resistance-and-grounded-citations`, v2.4.3), que proibia a persona Grunk fora das publicações da Dragão Brasil: a persona passa a ser a assinatura canônica do observador, e o lastro documental migra para o rodapé `Fonte:` e para a fala do personagem.

## What Changes

- **Contrato de biografia (novo)** em `actors-specification`:
  1. `blockquote` `#800000` = **voz do próprio personagem**, assinada `— <Nome do ator>` (nome literal do documento);
  2. `blockquote` `#006400` = **reporte de campo da Gazeta do Reinado**, assinado exatamente `— Grunk Ferroforja, Goblin Escriba`;
  3. parágrafo descritivo (Arial) preservado integralmente;
  4. rodapé `Fonte: <publicação>, p. N` preservado quando a fonte é conhecida — nunca inventado.
- **Lastro honesto**: a fala do personagem continua obrigada a ser verbatim do PDF quando o material tem extração e traz fala do personagem; quando o material **não traz fala** (descrição de statblock, ficha), a fala autoral é registrada em `scripts/data/biografias-voz-e-reporte.json` — registro versionado, auditável, consumido pelo gate. O reporte de Grunk é **prosa editorial assumida** (coluna da Gazeta), verificado por papel/assinatura, não por verbatim.
- **Normalizador determinístico** `scripts/normalize-biography-grunk.js` (`npm run biography:grunk`): idempotente, reescreve a ordem, as cores, as assinaturas e o conteúdo autoral; dobra testemunhos de terceiros para dentro do reporte de Grunk como material ouvido (`<Autor> me garantiu: '…'`), sem descartar conteúdo.
- **Gate B2 substituído** em `scripts/validate-spec-conformance.js`: exige as duas assinaturas exatas e o papel de cada bloco; verbatim do PDF só para a fala do personagem e apenas quando não houver registro autoral; `Grunk Ferroforja, Goblin Escriba` deixa de ser proibido e passa a ser exigido.
- **Specs**: `actors-specification` (requisito de biografia canônica reescrito) e `audit-validation-remediation-loop` (novo gate B2).

## Impact

- 2.152 biografias normalizadas; 316 recebem conteúdo autoral novo (262 falas de personagem, 164 reportes), 1.391 assinaturas corrigidas, 148 testemunhos dobrados no reporte de Grunk.
- Nenhum documento muda de pack, nenhum esquema muda, nenhum item ou ator é criado ou removido.
- Gates: `validate:conformance` passa a cobrir as duas assinaturas em todas as publicações; `audit`, `validate:fidelity` e `avrl` devem continuar em zero erro.
