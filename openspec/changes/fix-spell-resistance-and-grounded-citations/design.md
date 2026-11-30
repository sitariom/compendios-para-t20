# Design: Resistência de Magia Canônica e Citações Ancoradas na Fonte

## Contexto

`system.resistencia` de um item `magia` no Tormenta20 (v1.5.x) é renderizado pelo partial `tormenta20.item-resistencia`:

| Campo | Rótulo na ficha | Convenção |
|---|---|---|
| `resistencia.txt` | *Ação de Resistência* | frase curta da magia (`Vontade parcial`, `Reflexos reduz à metade`) |
| `resistencia.atributo` | *CD Atributo / Bônus* | **atributo de conjuração do lançador** (define a CD) |
| `resistencia.bonus` | (bônus da CD) | 0 salvo aprimoramento que eleve a CD |
| `resistencia.pericia` | — (não renderizado) | vazio na convenção do sistema |

A CD exibida no statblock (`Magias (CD 22)`) vem de `actor.system.attributes.cd` (`templates/actor/parts/statblock.hbs`), não do item. Confirmado no export do sistema: *Bola de Fogo* → `{pericia: '', atributo: '', txt: 'Reflexos reduz à metade'}`; *Amedrontar* → `{pericia: '', atributo: 'int', txt: 'Vontade parcial'}`.

## Decisões

### D1 — Remover a inferência de atributo em `buildSpellItem`

`buildSpellItem` passa a **não** derivar `pericia`/`atributo` do texto da resistência. Quando `resistenciaAtributo` não é informado, aplica o default por tradição (`arc`→`int`, `div`→`sab`), que é o comportamento do próprio índice canônico. Motivo: a inferência produzia `sab`/`con`/`des` no campo de CD — exatamente o “campo com valor errado” observado em Zort-Wert.

### D2 — Texto da magia não repete a CD

`makeSpell` (injetor de Ghanor) **falha** se `description` ou `resistencia` contiverem `CD <n>`. O número pertence ao ator; repeti-lo no item duplica a informação e cria divergência quando a CD do ator muda. Os bullets de Ghanor passam a ser verbatim do PDF (`scripts/data/ghanor-magias-verbatim.json`), sem CD.

### D3 — `attributes.cd` só é verificada onde o PDF a declara

O número da CD deixa de viver no item. No ator, o Gate C2 procura a linha `Magias <nome> lança magias` (com fallback do nome completo para o primeiro token, porque o PDF escreve “Zort lança magias”) e exige `attributes.cd >= CD declarada`. Sem essa linha o gate **não opina**: a CD da ficha também serve às habilidades do statblock (`Fortitude CD 13`, `Fort CD 22`, `Fortitude CD 45`) e continua curada por `validate:fidelity`. Uma tentativa de zerar toda CD sem linha de conjuração foi revertida — apagava valores legítimos (Lacedon 13, Shatrur 22).

### D4 — Citação verbatim com atribuição com lastro

Contrato novo (delta em `actors-specification`):

- o **corpo** de cada blockquote MUST aparecer verbatim no texto extraído do PDF da publicação (normalização tolerante a hifenização de justificação);
- o **autor** MUST ser: (a) personagem/ser cujo nome apareça na fonte, (b) a própria publicação (`<título>, p. N`) ou (c) `Ficha canônica, p. N`.

`buildCanonicalBiography` deixa de ter persona default: `observadorAutor` é obrigatório e lança erro se ausente. A persona **Grunk Ferroforja** permanece válida apenas onde o material a apresenta (ameaças da Dragão Brasil), nunca por default.

### D5 — Fonte única de dados por publicação

- Ghanor: `scripts/data/ghanor-biografias.json` (citações verbatim + autoria + parágrafo descritivo), consumido pelo injetor;
- demais publicações: `scripts/normalize-biographies-from-pdf.js` reconstrói no pack a partir do `extracao.json` (idempotente, `--apply`).

O remediador reancora a citação na **mesma página** do statblock (prosa imediatamente anterior), descartando linhas de ficha e nomes de habilidade; nunca concatena páginas distintas — o que quebraria a checagem de verbatim.

## Fluxo do loop

```
inject → validate:conformance (A/A2/B/B2/C/C2) → AVRL → validate:all → ci:quality
                    ↘ biography:normalize (quando o PDF muda)
```

## Riscos e mitigação

- **Falso positivo de verbatim** por hifenização: `normDoc` colapsa `"des - locamento"` → `"deslocamento"` nos dois lados da comparação.
- **Atribuição legítima rejeitada**: a allowlist aceita prefixos de título das publicações e `Ficha canônica`; personagens são aceitos quando o nome existe no PDF.
- **Churn de LevelDB**: o remediador escreve apenas documentos alterados e o fluxo de higiene (`audit:churn`) segue valendo antes do commit.
