# Proposal: Integração de A Lenda de Ghanor — Só Aventuras (`PUB-GHANOR-SO-AVENTURAS`)

## Why
`Tormenta_20_JdA_compativel_A-Lenda-de-Ghanor-So-aventuras.pdf` (115 páginas) traz 3 aventuras completas compatíveis com T20 JdA (*Matem Meu Monstro!*, *A Gárgula, o Feiticeiro e o Bebê*, *Piratas do Pálido Luar*), além de 19 fichas de ameaças/NPCs, 5 perigos complexos, armas e trajes especiais, tatuagens de marujo, regras de embarcações/bandos e tabelas de exploração marítima que ainda não constam nos compêndios do módulo.

## What Changes
- Criar os packs hierárquicos `packs/publicacoes/ghanor-so-aventuras/pub-gha-av-*`:
  - `pub-gha-av-ameacas`: 19 criaturas/NPCs com tokens 2MTT PNG e `34/34` perícias + 5 Perigos Complexos (`hazard`).
  - `pub-gha-av-armas`: *A Misericórdia de São Bernardo*, *Paradoxo*, *Pactífice*, *Harmonia Marcial*.
  - `pub-gha-av-equipamentos`: *O Sino de Býtovenn*, *Giornea Prieno*, *Zimarra Falsteri*, *Farsetto Mediusano*, *Brunea Banhada a Ouro*.
  - `pub-gha-av-poderes`: 2 parceiros (*Snúningur*, *Nismella de Fontine*) e 5 *Tatuagens de Marujo*.
  - `pub-gha-av-diarios`: Diário completo em 6 capítulos cobrindo 100% das 115 páginas do livro.
  - `pub-gha-av-tabelas`: 3 tabelas de rolagem (*Pescaria em Trondjen*, *Melhorias de Ferreiros Anões*, *Eventos dos Quatro Mares*).
- Registrar em `module.json` (`Cenários Compatíveis (T20 JdA)` → `A Lenda de Ghanor — Só Aventuras`) e `validate:pub:ghanor-so-aventuras` em `package.json`.
