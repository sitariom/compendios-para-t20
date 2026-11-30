# Design: Arquitetura Hierárquica e Modelagem Canônica de RT20-033 (Visita à Memória)

## 1. Fonte e rastreabilidade
- PDF: `T20/Fullgor_dos_Deuses/RT20-33.pdf` (23 páginas; p. 23 vazia no extraído).
- Extração: `catalogo/materiais/RT20-033/extracao.json` (`scripts/extract-db.py`, 23 páginas / 71.422 caracteres).
- Digesto com página de origem de cada trecho: `catalogo/materiais/RT20-033/digest.md` (fonte de consulta das tabelas de perícia, bênçãos e visões).
- O texto extraído usa versaletes fragmentados (`fOrt`, `COrpO a COrpO`, `pOnt Os De viDa`) e hifenização de fim de linha (`imuni-\ndade`); a normalização remove somente esses artefatos tipográficos, nunca letras.

## 2. Estrutura Hierárquica (`RT20-033`)
Packs sob `packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-33/`:
- `rt20-033-ameacas` (`Actor`): `fld33ProboPatrul`, `fld33KluncBarbar`, `fld33RuinaLembra`, `fld33SelvaDePedr`, `fld33CartorioCom`, `fld33TomosInfini`, `fld33BatalhasHis`.
- `rt20-033-diarios` (`JournalEntry`): `fld33DiarioVisit` (7 páginas).
- `rt20-033-tabelas` (`RollTable`): `fld33TabVisaoTom` (1d6).
- `rt20-033-macros` (`Macro`): `fld33MacroVisita`.

Não há packs `equipamentos`/`poderes` nesta edição: o material não publica fichas de item nem parceiros (ver `digest.md` §4.4 e §8). Os equipamentos citados nas fichas são criados como itens embutidos dos atores.

## 3. Fórmulas & Modelagem (valores verbatim do PDF)

### 3.1 Probo — `fld33ProboPatrul` (p. 21)
- `Construto (inevitável) Médio`, **ND 11**, token `1x1` (Médio).
- `Defesa 40` → `defesa.base = 38` (`base + des = value`, Des 2).
- `PV 550`, `PM 58`, `Sentidos: visão no escuro`, `Deslocamento 9m (6q)`.
- Resistências verbatim: `cura acelerada 5, imunidade a frio, redução de dano 10, resistência a magia +5`.
- `CD 31` (`Magias — Como um clérigo de 11º nível (CD 31)`), 4 magias divinas: *Disfarce Ilusório* (3 PM), *Dissipar Magia* (3 PM), *Imobilizar* (7 PM), *Silêncio* (3 PM, sustentada).
- Ataque: `Corpo a Corpo Espada bastarda sagrada x3 +26 (1d10+23, 19, mais 2d6 frio).`
- Habilidades: *Analisar Suspeito* (Completa), *Ler seus Direitos* (Movimento, 3 PM, Fort CD 31), *Negar Recurso* (Movimento, 3 PM, Von CD 31).
- Atributos `For 5, Des 2, Con 3, Int 0, Sab 3, Car 1`; perícias `Conhecimento +9, Diplomacia +10, Intuição +10, Misticismo +9, Nobreza +9, Religião +10`; `Equipamento Espada bastarda sagrada, loriga segmentada.`; `Tesouro Nenhum.`
- **Nota de extração (ND):** o selo `ND 11` aparece intercalado na habilidade *Negar Recurso* (`até ND 11o fim da cena`), artefato de layout do PDF; o ND 11 é a etiqueta da ficha e **não** pertence ao texto da habilidade, que é transcrita como `até o fim da cena`.

### 3.2 Klunc, o Bárbaro — `fld33KluncBarba` (p. 22)
- `Humanoide (humano) Grande`, **ND 13**, token `2x2` (Grande).
- `Defesa 42` → `defesa.base = 41` (Des 1); `PV 410`; **PM ausente no PDF** → `0` e registrado em `pendencias.md`; **`cd: 35`** — a ficha não traz linha *Magias*, e a única CD declarada é a de *Amigo de Klunc* (`CD para resistir 35`), transcrita em vez de calculada por fórmula.
- `Iniciativa +11, Percepção +13`; `Deslocamento 6m (4q)`; `redução de dano 15`.
- Ataque: `Corpo a Corpo Machado de guerra energético x3 +38 (3d6+35 essência, x3).`
- Habilidades: *Amigo de Klunc* (Livre, 1×/dia, magia arcana até 4º círculo, `CD para resistir 35`), *Klunc mais Klunc* (Movimento, Colossal até o fim da cena, For +5, ataques `+43 (4d6+40 essência, x3)`), *Klunc não morre* (Reação, 1×/cena), *Klunc quebra* (+5 para quebrar, +2d8 contra construtos/objetos), *Klunk quase Ogro* (todo dano reduzido à metade).
- Atributos `For 11, Des 1, Con 8, Int -3, Sab 1, Car -1`; perícias `Atletismo +26, Intimidação +14`; `Tesouro Nenhum.`
- **Nota de extração (ND):** o selo `ND 13` aparece colado ao fim de `Tesouro Nenhum.ND 13`; é a etiqueta da ficha, não tesouro.

### 3.3 Perigos complexos (5) — modelados como `Actor` do tipo `hazard`
| Ficha | `_id` | ND | Contador | Página |
|---|---|---|---|---|
| A Ruína que Lembra | `fld33RuinaLembra` | 13 | 4 sucessos × 3 falhas; cada teste exige Von CD 28; Religião CD 30 vale 2 sucessos | p. 7 |
| Selva de Pedra | `fld33SelvaDePedr` | 13 | 5 × 3; falha 1 = –2 Percepção/Furtividade, falha 2 = `10d6+10` perfuração | p. 10–11 |
| O Cartório da Compreensão | `fld33CartorioCom` | — (ausente no PDF) | 3 declarações de personagens diferentes (Propósito/Responsabilidade/Finalidade) | p. 11 |
| Tomos Infinitos | `fld33TomosInfini` | 13 | 5 × 3; falha 1 = um desprevenido, falha 2 = todos desprevenidos | p. 14 |
| Batalhas Históricas | `fld33BatalhasHis` | 13 | 4 × 3; cada falha gera encontro `ND 10+1d4` | p. 16 |

`buildHazardActor` recebe `goal`, `effects` e `actions` com o texto verbatim: as tabelas de perícia entram como `<ul>` em `actions` (perícia + CD + efeito), preservando a ordem do PDF.

### 3.4 Diário — `fld33DiarioVisit` (7 páginas)
| # | Página | Conteúdo | PDF |
|---|---|---|---|
| 1 | Introdução | *Na Última Aventura…*, caixa *Reino de Tanna-Toh*, *Resumo da Aventura* | p. 3–4 |
| 2 | Parte 1 — O Portal Guardado | Ecos do Mundo Morto, A Ruína que Lembra, O Guardião do Portal (tanaloom) | p. 5–9 |
| 3 | Parte 2 — Cidade sem Fim | Selva de Pedra, Cartório da Compreensão, Patrulha da Ordem Registrada | p. 10–12 |
| 4 | Parte 3 — A Biblioteca dos Planos | O Panteão (bênçãos), Tomos Infinitos, Encontro Bárbaro | p. 13–15 |
| 5 | Parte 4 — História Viva | Batalhas Históricas, Deusa do Saber | p. 16–18 |
| 6 | Tomo da Memória e Conclusão | Cena 3, tabela de visões, gancho para *Mundo de Arsenal* | p. 19–20 |
| 7 | NPCs e Criaturas | Patrulha da Ordem Registrada (Probo) e Klunc, o Bárbaro | p. 21–22 |

Epígrafe da Parte 1 (`"Depois, não haverá mais ignorância para protegê-los do verdadeiro conhecimento".`, p. 5) é assinada por **Thalgrimm** no fluxo do texto — nenhuma persona inventada. Os `@UUID` das páginas apontam para os atores e a tabela desta edição.

### 3.5 Tabela — `fld33TabVisaoTom` (1d6, p. 19–20)
6 resultados verbatim: *A Primeira Cidade* (Conhecimento ou Religião CD 28), *Chamado às Armas* (Guerra ou Nobreza CD 28), *O Labirinto Que Ri* (Investigação ou Ladinagem CD 28), *Aliança do Caos* (Sobrevivência ou Intuição CD 28), *Império Renascido* (Conhecimento ou Vontade CD 28), *Horror Aberrante* (Misticismo ou Vontade **CD 30**).

### 3.6 Macro — `fld33MacroVisita`
Script v12–v14 (`DialogV2` com fallback `Dialog`): seletor de perigo (Ruína 4×3, Selva 5×3, Tomos 5×3, Batalhas 4×3), contadores de sucesso/falha com os efeitos escalonados acima, botão “2 sucessos” (Religião CD 30 da Ruína) e rolagem `1d6` das visões com a CD correta por resultado.

## 3.7 Correção do extrator (bug de encoding)
`scripts/extract-db.py` emitia o JSON em cp1252 e o pipeline o lia como UTF-8, produzindo mojibake (`Bárbaro` → `B?rbaro`). Com o texto corrompido, `buildSearchTerms` não casava nomes acentuados e a rastreabilidade PDF ficava em **70% (7/10)**; os gates de verbatim (B2) também ficavam cegos a trechos acentuados. O script passou a forçar `sys.stdout.reconfigure(encoding="utf-8")` e a extração de RT20-033 chegou a **100% (10/10)**.

## 4. Tokens e ícones
- Regra do projeto: `prototypeToken.texture.src` **somente** do acervo 2-Minute Tabletop (`assets/tokens/*.png`).
- `Probo` e `Klunc` não têm arte 2MTT correspondente no acervo local; a integração usa um token 2MTT existente de criatura equivalente e registra em `catalogo/materiais/RT20-033/pendencias.md` a substituição pendente pela arte definitiva. **Nenhum placeholder é aceito.**

## 5. Registro e validação
- `module.json`: 4 packs novos (`rt20-033-*`), total 108.
- `package.json`: `inject:fullgor33` e `validate:fullgor33`, ambos incluídos em `validate:all`/`ci:quality`.
- `scripts/catalogo-init.js`: `EDITION_METADATA['RT20-033']` (`pdfMatch: /RT20-33/i`).
- `scripts/validate-threat-sheet-fidelity.js` e `scripts/avrl-runner.js`: inclusão de `RT20-033` na varredura de fichas.
- `scripts/validate-fullgor33-compliance.js`: asserts de IDs 16-char, packs/quantidades, atributos e derivadas (`base + des = defesa`), CD, magias, tabelas e macro.

## 6. Riscos
- **Estatblock com números grandes** (PV 550/410): `validate:fidelity` recalcula perícias por `valor_ficha - meionivel - atributo - treino`; as perícias listadas no PDF são poucas (Probo 6, Klunc 2) e as demais precisam do preenchimento residual de 34 perícias sem contradizer a ficha.
- **ND do Probo** derivado de selo de layout: documentado acima; o validador fixa `ND 11` e a ficha não cita ND no corpo.
- **Somente 1 tabela**: o spec da campanha exigia 3 tabelas por edição; a delta spec desta edição declara 1 tabela por fidelidade ao material.
