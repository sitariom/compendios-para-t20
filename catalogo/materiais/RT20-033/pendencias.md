# Pendências — Fúlgor dos Deuses — Edição 33: Visita à Memória (RT20-033)

## Estado do material
- **Rastreabilidade PDF:** 100% (10/10) — `extracao.json` + `mapa_pdf_artefatos.json`.
- **Auditoria Cega (2ª passagem):** `CONCLUIDA` (`catalogo-runner --material RT20-033 --blind-audit`: 10 validados, 0 bloqueados, 0 escalonados).
- **Conformidade própria:** `npm run validate:fullgor33` → 318 verificações, 0 erros.
- **Gates globais:** `npm run audit` 100% · `npm run validate:fidelity` 3188/0 · `npm run validate:conformance` 613/0 · `npm run avrl` convergência na iteração #1.

## Aberto
- [ ] **Validação Playwright ao vivo** (`npm run validate:playwright -- --material RT20-033`) — exige Foundry VTT em execução com o módulo instalado.
- [ ] **Arte definitiva dos tokens.** O acervo 2-Minute Tabletop local não tem arte de *probo/inevitável* nem de *Klunc*; usados provisoriamente:
      `Probo` → `defensor-rochoso-desperto.png`; `Klunc` → `troggore.png`; perigos → `desabamento-dos-tuneis.png`, `constritora-arenosa.png`, `reabilitador.png`, `mestre-do-pesadelo.png`, `falange-espectral.png`.
      A regra de token exclusivo 2MTT foi respeitada (nenhum placeholder), mas a substituição pela arte exata fica pendente.
- [ ] **Migração hierárquica física** (`npm run catalogo:migrate:apply`) — os packs `rt20-033-*` já nasceram hierárquicos; não há documento legado a mover nesta edição.

## Decisões de fidelidade registradas
1. **ND do Probo = 11.** O selo `ND 11` vem intercalado na habilidade *Negar Recurso* no texto extraído (`… até ND 11 o fim da cena`), artefato de layout do PDF. O ND da ficha é 11 e o texto da habilidade foi transcrito como `… até o fim da cena`, sem o selo. O validador garante que `ND 11` não aparece no texto da habilidade.
2. **ND do Klunc = 13.** O selo aparece colado em `Tesouro Nenhum.ND 13`; o tesouro é `Nenhum.` e o ND é 13.
3. **`system.attributes.cd` do Klunc = 35.** A ficha não traz linha *Magias*; a única CD declarada é a de *Amigo de Klunc* (`CD para resistir 35`). Não foi usada fórmula: o valor é o CD transcrito do PDF.
4. **PM do Klunc = 0.** A ficha não publica linha de Pontos de Mana (o Probo publica 58). Registrado como ausente, não inventado.
5. **Sem packs de item.** A edição não publica nenhuma ficha de equipamento, artefato, poder ou parceiro; `module.json` declara apenas `rt20-033-ameacas`, `rt20-033-diarios`, `rt20-033-tabelas` e `rt20-033-macros`. Os equipamentos citados nas fichas existem como itens embutidos dos atores.
6. **Uma única tabela de rolagem.** O material publica só *Visões do Tomo da Memória* (1d6); as demais rolagens (1d20, 1d4, 1d100, 2d4, 10d6) são instruções de cena, não tabelas com resultados.
7. **`O Cartório da Compreensão`** não tem ND nem CD numérico no PDF; o ator hazard foi criado com `nd` vazio e as três declarações obrigatórias verbatim.
8. **Biografias com lastro.** Citações verbatim das falas das próprias fichas (p. 21/22) e dos diálogos de Thalgrimm (p. 5) e Tanna-Toh (p. 17). A persona *Grunk Ferroforja* não existe em RT20-033 e não foi usada.

## Correção de pipeline aplicada nesta integração
- `scripts/extract-db.py` passou a gravar o JSON em **UTF-8** (`sys.stdout.reconfigure`). Antes, o texto era emitido em cp1252 e decodificado como UTF-8, gerando mojibake (`Bárbaro` → `B�rbaro`), o que derrubava a rastreabilidade PDF (70%, 7/10) e enfraquecia os gates de verbatim. Após a correção: **100% (10/10)**.

## Pesquisa de arte 2-Minute Tabletop (2026-11-30)
- **Fontes consultadas:** acervo local (`assets/tokens/`, 119 arquivos 2MTT), `2minutetabletop.com` (artigos de token grátis), `tools.2minutetabletop.com/token-editor` (por tag e por token, ex.: `/edit/bouldergolem`).
- **Resultado da pesquisa:** os tokens em alta resolução do 2MTT são vendidos em bundles/patreon ("Token Collections", entrega por e-mail); as prévias abertas têm **241×240** (ex.: `Minotaur-Golem-Token.png`, 46 KB). O Token Editor serve **camadas PNG** (body/style/shadow) para composição no navegador, não um token final em alta resolução.
- **Atribuição feita (acervo local 2MTT, sem placeholder):**
  | Ficha | Token | Justificativa |
  |---|---|---|
  | Probo | `defensor-rochoso-desperto.png` | construct de pedra clara com runas geométricas — "corpo de pedra e metal polido, articulações geométricas" |
  | Klunc, o Bárbaro | `gaardak.png` | brutamontes com peles e presas (substituiu `troggore.png`, que é um **dragão**) |
  | A Ruína que Lembra | `desabamento-dos-tuneis.png` | ruína/colapso do templo |
  | Selva de Pedra | `isved-tigre.png` | fera predadora dos distritos abandonados (substituiu `constritora-arenosa`, uma serpente de areia) |
  | O Cartório da Compreensão | `reabilitador.png` | figura armada e institucional da Ordem Registrada |
  | Tomos Infinitos | `mestre-do-pesadelo.png` | presença predatória entre as estantes (ícone `itens/gerais/tomo-hermetico`) |
  | Batalhas Históricas | `falange-espectral.png` | formação militar materializada |
- **Pendência remanescente:** obter do pacote pago do 2MTT a arte definitiva de *probo/inevitável* e de um *bárbaro gigante*; basta gravar os PNGs em `assets/tokens/` e trocar o `tokenTexture` no injetor.
