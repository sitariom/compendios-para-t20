# Design: Arquitetura Hierárquica e Modelagem Canônica de RT20-033 (Visita à Memória)

## 1. Estrutura Hierárquica (`RT20-033`)
Packs sob `packs/revistas/revista-tormenta-20/fulgor-dos-deuses/edicao-33/`:
- `rt20-033-ameacas` (`Actor`): `fld33ProboOrdemA`, `fld33KluncBarbar`, `fld33RuinaLembra`, `fld33SelvaPedraA`, `fld33TomosInfini`, `fld33BatalhasHis`.
- `rt20-033-poderes` (`Item`): 7 bênçãos do Panteão + 6 memórias do Tomo da Memória (`fld33Bencao*`, `fld33Memoria*`).
- `rt20-033-diarios` (`JournalEntry`): `fld33DiarioVisit` (7 páginas).
- `rt20-033-tabelas` (`RollTable`): `fld33TabTomoMemo` (1d6), `fld33TabTerapolis` (1d6), `fld33TabKluncFra` (1d6).
- `rt20-033-macros` (`Macro`): `fld33MacroVisitM`.

## 2. Fórmulas & Modelagem
- **Probo (`fld33ProboOrdemA`, ND 11, Médio 1x1)**: `Def 40 (base 38 + Des 2)`, `PV 550`, `PM 58`, `CD 31`, `Desl 9m (6q)`, `Espada bastarda sagrada x3 +26 (1d10+23, 19, mais 2d6 frio)`, `cura acelerada 5`, `imunidade a frio`, `redução de dano 10`, `resistência a magia +5`, habilidades `Analisar Suspeito`, `Ler seus Direitos`, `Negar Recurso`, 4 magias individuais (`Disfarce Ilusório`, `Dissipar Magia`, `Imobilizar`, `Silêncio`), equipamento `Espada bastarda sagrada, loriga segmentada` (`equipado: false`).
- **Klunc, o Bárbaro (`fld33KluncBarbar`, ND 13, Grande 2x2)**: `Def 42 (base 41 + Des 1)`, `PV 410`, `Desl 6m (4q)`, `CD 35`, `Machado de guerra energético x3 +38 (3d6+35 essência, x3)`, `redução de dano 15`, habilidades `Amigo de Klunc`, `Klunc Mais Klunc`, `Klunc Não Morre`, `Klunc Quebra`, `Klunc Quase Ogro`, equipamento `Armadura completa de adamante defensora, machado de guerra aumentado energético magnífico` (`equipado: false`).
- **Perigos Complexos (`hazard`, ND 13)**: `A Ruína que Lembra` (p. 7), `Selva de Pedra` (p. 10), `Tomos Infinitos` (p. 14), `Batalhas Históricas` (p. 16).
