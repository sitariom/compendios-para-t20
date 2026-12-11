# Design: Arquitetura Hierárquica e Modelagem Canônica de DB-0233

## 1. Estrutura Hierárquica (`DB-0233`)
Packs sob `packs/revistas/dragao-brasil/edicao-233/`:
- `db-0233-ameacas` (`Actor`): `gq8233GlopOleoAA` (ND `1/2`, `peq`), `gq8233BracoMecan` (ND `1`, `grd`), `gq8233AxelConstr` (ND `4`, `med`), `gq8233KharadMeca` (ND `4`, `grd`), `gq8233GalpaoHaza` (`hazard`, ND `3`).
- `db-0233-armas` (`Item` `arma`): `i8233ZipanaArmaA` (`Zipana`, Arma Marcial Leve, T$ 500, 1d4 Corte, Crítico 19, 1 Espaço).
- `db-0233-racas` (`Item` `race`): `i8233QareenUbanA` (`Qareen Ubaneri`).
- `db-0233-classes` (`Item` `classe`): `i8233ClasseMisti` (`Místico`).
- `db-0233-magias` (`Item` `magia`): `i8233ControlarAr` (`Controlar Ar`, Divina 2, Transmutação).
- `db-0233-poderes` (`Item` `poder`): 4 Origens Regionais de Ubani (`tipo: 'origem'`), 6 Linhagens Kipane (`tipo: 'racial'`), 9 Habilidades + 46 Poderes + 6 Guias Elementais do Místico (`tipo: 'classe'`), 3 Marcas + 15 Poderes das 3 Distinções (`tipo: 'distincao'`), e `Parceiro: Kharad` (`subtipo: 'parceiro'`).
- `db-0233-diarios` (`JournalEntry`): 4 diários (*Ancestral: Ubani*, *STR — Súmula de 11/2026*, *Aventura: Coração de Aço*, *Gazeta do Reinado #165*).
- `db-0233-tabelas` (`RollTable`): 3 tabelas (*Nomes Ubaneri 1d100* com 34 faixas, *Os Seis Elementos do Místico 1d6*, *Atravessar o Galpão — Falhas 1d6*).

## 2. Convenções Específicas
- `ND "1/2"` para *Glop de Óleo* (`tamanhos` `peq` `1x1`, `grd` `2x2`, `med` `1x1`).
- `Int -5` para *Braço Mecânico* (`Int —` no statblock).
- Todos os ataques sem acentos em `rolls[].parts[i][1]` (`impacto`, `eletricidade`, `fogo`, `corte`).
- `zipana` registrada em `isWeaponClause` (`scripts/create-entry.js`).
