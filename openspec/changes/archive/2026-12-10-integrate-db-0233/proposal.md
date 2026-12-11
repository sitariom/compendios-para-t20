# Proposal: Integração Canônica de Dragão Brasil #233

## Contexto e Motivação
A edição **Dragão Brasil #233 (`DB-0233`, Novembro 2026)** traz conteúdo oficial extenso para Tormenta20 em quatro frentes:
1. **Ancestral: Ubani** (Thiago Rosa, p. 10–43): raça variante *Qareen Ubaneri* (`Linhagem Kipane`), tabela *Nomes Ubaneri (1d100)*, 4 *Origens Regionais de Ubani*, nova arma *Zipana*, nova classe *Místico* (habilidades de classe, 46 poderes, 6 guias elementais, tabela *Os Seis Elementos*), nova magia *Controlar Ar* (Divina 2) e 3 novas distinções (*Gêmeo do Trovão*, *Retalhador Panzajiri*, *Senhor das Chamas*).
2. **Supremo Tribunal Regreiro — Súmula de 11/2026** (p. 44–48): pareceres oficiais de regras Tormenta20.
3. **Breves Jornadas — Coração de Aço** (Daniel Duran, p. 50–58): aventura completa para 4º nível em Coridrian com 4 ameaças (*Glop de Óleo ND 1/2*, *Braço Mecânico ND 1*, *Axel ND 4*, *Kharad Mecanizado ND 4*), o perigo complexo *Atravessar o Galpão (ND 3)* com tabela de falhas 1d6, e o parceiro especial *Kharad*.
4. **Gazeta do Reinado #165** (p. 60–61): 3 ganchos de aventura canônicos (*Ânfora da Ganância*, *Imposto de Sangue em Maramorth*, *Luto e Silêncio na Ordem da Luz*).

## Escopo e Limites
- **Inclui**: Compêndios hierárquicos sob `packs/revistas/dragao-brasil/edicao-233/`: `db-0233-ameacas`, `db-0233-armas`, `db-0233-racas`, `db-0233-classes`, `db-0233-magias`, `db-0233-poderes`, `db-0233-diarios`, `db-0233-tabelas`.
- **Não Inclui**: Matérias de outros sistemas (*Caçadores Caçados* 3D&T, *Heróis Lendários* Daggerheart, *Fabula Ultima*), nem placeholders visuais (`mystery-man.svg`).

## Critérios de Sucesso
1. `npx openspec validate integrate-db-0233 --strict` passa com 0 falhas.
2. `npm run avrl`, `npm run audit`, `npm run validate:fidelity`, `npm run validate:conformance` e `npm run validate:db233` concluem com 0 erros.
3. `node scripts/catalogo-runner.js --material DB-0233 --blind-audit` conclui com 100% dos artefatos validados e 0 divergências.
