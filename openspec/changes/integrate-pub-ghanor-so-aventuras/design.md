# Design: `PUB-GHANOR-SO-AVENTURAS`

## Decisões Arquiteturais
1. **Zero Colisão com Legado Ghanor**: Verificado em `catalogo/artefatos.json` que os packs `Bestiário de Ghanor` (`61`), `O Livro das Buscas Ghanor` (`50`) e `Itens Ghanor` (`8`) não contêm as criaturas nem os itens exclusivos de *Só Aventuras*; portanto todos os artefatos são gerados diretamente sob `pub-gha-av-*` sem mutar os packs legados de outras publicações de Ghanor.
2. **DataModels v13+v14 Estritos**:
   - Atributos com `—` no PDF (*Cubo de Gelo*, *Os Pássaros*, *Sir Massimilliann*, *Verme da Areia* `Int —`; *Falange Espectral* `For —`) são normalizados para `-5`.
   - Itens equipados em NPCs têm `equipado: false`; `defesa.base = defesa.value - des.value`; habilidades de recarga/bando/enxame têm `ativacao.execucao` e `duracao.units` válidos e ícones de `scripts/valid-system-icons.json`.
3. **Série Hierárquica**: Registrado sob `Cenários Compatíveis (T20 JdA)` → `A Lenda de Ghanor — Só Aventuras`, coerente com `scripts/catalogo-init.js`.
