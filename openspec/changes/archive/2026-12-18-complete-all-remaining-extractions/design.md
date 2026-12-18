# Design: Complete All Remaining Publication & Magazine Extractions

## Architecture Principles
1. **Zero Invented Data**: Every extracted actor, item, origin, power, room, hazard, or roll table derives verbatim from source PDF text (`extracao-layout.json.gz`, `tipografia.json.gz`, `extracao.json.gz`) and carries an explicit `Fonte: <Livro/Revista>, p. <P>` footer.
2. **PyMuPDF Multi-Column Typography When Needed**: Use `scripts/extract-pub-blocks.py` (`tipografia.json.gz`) for heading/font/column disambiguation on publications and magazines without PDFs missing.
3. **Canonical Tormenta20 v13/v14 DataModels**:
   - `Item:poder` (`geral`, `concedido`, `origem`, `distincao`, `racial`, `classe`, `ability`, `complicacao`)
   - `Item:consumivel` (`potion`, `alchemy`, `food`, `ammo`, `scroll`, `material`), `Item:arma`, `Item:equipamento`, `Item:tesouro`, `Item:classe`, `Item:race`
   - `Item:comodo` and `Item:mobilia` in `*-bases` packs (`residentes`, `preco`, `source`, `effects`)
   - `Actor:hazard` (`nd`, `detalhes.{goal,effects,actions}`) and `Actor:bases` (`tipo`, `porte`, `rooms`, `seguranca`, `residentes`, `detalhes.biography`)
4. **Module Manifest & Spec Conformance Sync**: Register all new hierarchical packs and `packFolders` via `scripts/lib/packs.js` (`registrarPack`) and recognize all suffixes (`consumiveis`, `tesouros`, `bases`, `armas`, `equipamentos`, etc.) in `scripts/validate-spec-conformance.js`.
