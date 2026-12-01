# Design: Voz do Personagem + Reporte de Campo de Grunk

## Contexto

`buildCanonicalBiography()` (`scripts/create-entry.js:1503`) já emite a estrutura correta de marcação: dois `blockquote` com `#800000` e `#006400`, parágrafo Arial com o nome em vermelho negrito e rodapé `Fonte:`. O que falta **não é marcação, é voz**: o bloco `#800000` frequentemente não é fala do personagem, e o bloco `#006400` frequentemente não é (ou não está assinado como) reporte de Grunk.

## Decisão

### 1. Duas vozes fixas, papéis separados

| Bloco | Cor | Papel | Assinatura exigida | Verificação |
|---|---|---|---|---|
| 1 | `#800000` | fala do próprio personagem (1ª pessoa) | `— <Nome literal do ator>` | assinatura exata; verbatim do PDF quando aplicável |
| 2 | `#006400` | reporte de campo da *Gazeta do Reinado* | `— Grunk Ferroforja, Goblin Escriba` | assinatura exata + prosa mínima + 1ª pessoa |

O `Fonte:` continua citando publicação e página e é a âncora documental do verbete. A fala do personagem deixa de ser paráfrase do livro: quando o material não traz fala, ela é autoral e **registrada** (item 3).

### 2. Por que Grunk deixa de ser proibido

A regra v2.4.3 (`fix-spell-resistance-and-grounded-citations`) proibia Grunk fora da Dragão Brasil porque a persona assinava citações apresentadas como transcrição do PDF — o defeito era **apresentar prosa editorial como citação**. O reparo correto não é banir a persona: é separar os papéis. Grunk nunca é fonte documental; ele é o **observador declarado** (coluna de campo), e a fonte documental fica no `Fonte:` e na fala do personagem. O gate passa a verificar isso: o que Grunk diz não é cobrado como verbatim; o que o personagem diz é.

### 3. Registro autoral versionado

`scripts/data/biografias-voz-e-reporte.json` — mapa `actorId → { nome, citacao, reporte }`:

- `citacao` existe quando a fonte **não traz fala** do personagem (descrição de statblock, linha de ficha, provérbio de terceiro) ou quando a fala existente não é dele;
- o arquivo é insumo do normalizador e **allowlist explícita** do gate B2: uma fala não-verbatim só é aceita se estiver registrada ali, com o verbete identificado por `id` e `nome`;
- o registro é versionado no git, revisável em diff — a fabricação silenciosa continua impossível, a fabricação **declarada** fica visível.

### 4. Preservação de conteúdo (sem perda)

Blocos existentes que não são nem fala do personagem nem reporte de Grunk (testemunhos: `Sir Galahad, o Humilhado`, `Thrumgall "Chifre-Quebrado"`, `Capitão Trovão das Marés`; citações de publicação: `A Voz das Marés, p. 18`; fichas: `Ficha canônica, p. 18`) são tratados assim:

- **testemunho de terceiro** → dobrado no reporte de Grunk com atribuição: `Thrumgall me garantiu: '<texto>'`;
- **citação da publicação / ficha** → descartada do bloco (o mesmo texto já está no parágrafo descritivo e no rodapé `Fonte:`), evitando duplicação.

Nenhum ator fica sem os dois blocos; nenhum texto único é perdido em silêncio.

### 5. Determinismo e idempotência

`scripts/normalize-biography-grunk.js`:

- lê `module.json`, itera **todos** os packs `Actor` (`!actors!`), ignora subdocumentos (`!actors.items!`, `!actors.effects!`);
- parsing tolerante (aspas `"`/`&quot;`, `&mdash;`, `<br />` e `<br>`);
- recompõe `bloco(#800000) + bloco(#006400) + resto` preservando o resto (parágrafo, rodapé, HTML complexo);
- **só grava quando o resultado difere** do valor atual → executar duas vezes produz zero escrita (idempotência verificável);
- `--dry-run` grava prévia em `.tmp/` sem tocar nos packs; `--pack <path>` restringe.

### 6. Gate B2 novo

```
para cada npc com biography em packs/publicacoes/**:
  exige bloco #800000 (ordem 1) com autor == actor.name
  exige bloco #006400 (ordem 2) com autor == 'Grunk Ferroforja, Goblin Escriba'
  exige corpo do reporte >= 80 caracteres e sem travessão interno
  se a fala do personagem não é verbatim do PDF:
      aceita somente se actorId estiver em scripts/data/biografias-voz-e-reporte.json
```

`Fonte:` e parágrafo Arial continuam exigidos. Nada afrouxa nos gates A2 (magia × poder) e C2 (CD).

### 7. Riscos e mitigação

| Risco | Mitigação |
|---|---|
| Assinatura "quase certa" volta por edição manual | gate compara string exata normalizada (sem acento, caixa) |
| Fala autoral virando regra silenciosa | allowlist versionada + artigo em `docs/memory/` |
| Churn de LevelDB nas 126 packs | `git status` antes/depois; só `packs/**` alterados; `audit:churn` confirma conteúdo idêntico nos não tocados |
| Perda de testemunho rico | dobra com atribuição em vez de descarte |
